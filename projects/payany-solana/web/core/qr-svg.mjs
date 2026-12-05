/**
 * Pure Zero-Dependency ISO/IEC 18004 QR Code Matrix & SVG Generator.
 * Supports Byte mode (UTF-8), Versions 1–14, Error Correction Levels L and M,
 * exact GF(256) Reed-Solomon error correction, all 8 ISO mask patterns + penalty scoring,
 * and crisp inline SVG rendering for scannable Solana Pay QR codes.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

export function rsEncode(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) {
      rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
    }
    rem[ecCount - 1] = gfMul(gen[ecCount], factor);
  }
  return rem;
}

const ALIGNMENT_CENTERS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
};

// Format EC level bits per ISO/IEC 18004: L = 01 (1), M = 00 (0)
const EC_FORMAT_BITS = {
  L: 1,
  M: 0,
};

// Table: version -> { total, ecPerBlock, groups: [[count, dataPerBlock], ...] }
const VERSION_SPEC = {
  L: {
    1: { total: 26, ecPerBlock: 7, groups: [[1, 19]] },
    2: { total: 44, ecPerBlock: 10, groups: [[1, 34]] },
    3: { total: 70, ecPerBlock: 15, groups: [[1, 55]] },
    4: { total: 100, ecPerBlock: 20, groups: [[1, 80]] },
    5: { total: 134, ecPerBlock: 26, groups: [[1, 108]] },
    6: { total: 172, ecPerBlock: 18, groups: [[2, 68]] },
    7: { total: 196, ecPerBlock: 20, groups: [[2, 78]] },
    8: { total: 242, ecPerBlock: 24, groups: [[2, 97]] },
    9: { total: 292, ecPerBlock: 30, groups: [[2, 116]] },
    10: { total: 346, ecPerBlock: 18, groups: [[2, 68], [2, 69]] },
    11: { total: 404, ecPerBlock: 20, groups: [[4, 81]] },
    12: { total: 466, ecPerBlock: 24, groups: [[2, 92], [2, 93]] },
    13: { total: 532, ecPerBlock: 26, groups: [[4, 107]] },
    14: { total: 581, ecPerBlock: 30, groups: [[3, 115], [1, 116]] },
  },
  M: {
    1: { total: 26, ecPerBlock: 10, groups: [[1, 16]] },
    2: { total: 44, ecPerBlock: 16, groups: [[1, 28]] },
    3: { total: 70, ecPerBlock: 26, groups: [[1, 44]] },
    4: { total: 100, ecPerBlock: 18, groups: [[2, 32]] },
    5: { total: 134, ecPerBlock: 24, groups: [[2, 43]] },
    6: { total: 172, ecPerBlock: 16, groups: [[4, 27]] },
    7: { total: 196, ecPerBlock: 18, groups: [[4, 31]] },
    8: { total: 242, ecPerBlock: 22, groups: [[2, 38], [2, 39]] },
    9: { total: 292, ecPerBlock: 22, groups: [[3, 36], [2, 37]] },
    10: { total: 346, ecPerBlock: 26, groups: [[4, 43], [1, 44]] },
    11: { total: 404, ecPerBlock: 30, groups: [[1, 50], [4, 51]] },
    12: { total: 466, ecPerBlock: 22, groups: [[6, 36], [2, 37]] },
    13: { total: 532, ecPerBlock: 22, groups: [[8, 37], [1, 38]] },
    14: { total: 581, ecPerBlock: 24, groups: [[4, 40], [5, 41]] },
  },
};

function getDataCapacityBytes(version, ecLevel) {
  const spec = VERSION_SPEC[ecLevel][version];
  return spec.groups.reduce((sum, [count, dataLen]) => sum + count * dataLen, 0);
}

function chooseVersion(byteLength, ecLevel) {
  for (let v = 1; v <= 14; v++) {
    const capBits = getDataCapacityBytes(v, ecLevel) * 8;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLength * 8;
    if (neededBits <= capBits) return v;
  }
  throw new Error(`QR payload too long (${byteLength} bytes) for Versions 1-14 level ${ecLevel}`);
}

function encodeDataCodewords(bytes, version, ecLevel) {
  const dataCapacity = getDataCapacityBytes(version, ecLevel);
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };

  // Byte mode indicator (0100)
  pushBits(0b0100, 4);
  // Character count indicator
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  // Payload bytes
  for (const b of bytes) pushBits(b, 8);

  // Terminator up to 4 zeros
  const totalBits = dataCapacity * 8;
  const termLen = Math.min(4, totalBits - bits.length);
  for (let i = 0; i < termLen; i++) bits.push(0);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
    codewords.push(val);
  }

  // Alternating pad bytes 0xEC, 0x11
  let padToggle = true;
  while (codewords.length < dataCapacity) {
    codewords.push(padToggle ? 0xec : 0x11);
    padToggle = !padToggle;
  }
  return Uint8Array.from(codewords);
}

function buildFinalCodewords(dataCodewords, version, ecLevel) {
  const spec = VERSION_SPEC[ecLevel][version];
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  let maxDataLen = 0;

  for (const [blockCount, dataLen] of spec.groups) {
    maxDataLen = Math.max(maxDataLen, dataLen);
    for (let b = 0; b < blockCount; b++) {
      const slice = dataCodewords.slice(offset, offset + dataLen);
      offset += dataLen;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
    }
  }

  const out = [];
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) out.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const block of ecBlocks) {
      out.push(block[i]);
    }
  }
  return Uint8Array.from(out);
}

function computeFormatBits(ecLevel, maskPattern) {
  const data = (EC_FORMAT_BITS[ecLevel] << 3) | (maskPattern & 0x7);
  let rem = data << 10;
  const gen = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >>> i) & 1) rem ^= gen << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version) {
  let rem = version << 12;
  const gen = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((rem >>> i) & 1) rem ^= gen << (i - 12);
  }
  return (version << 12) | rem;
}

function createEmptyGrid(size) {
  const modules = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunction = Array.from({ length: size }, () => new Uint8Array(size));
  return { modules, isFunction };
}

function setFunctionModule(grid, r, c, dark) {
  grid.modules[r][c] = dark ? 1 : 0;
  grid.isFunction[r][c] = 1;
}

function drawFinderPattern(grid, top, left) {
  const size = grid.modules.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = top + dr;
      const c = left + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      setFunctionModule(grid, r, c, inOuter && (onBorder || inInner));
    }
  }
}

function drawAlignmentPattern(grid, centerR, centerC) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setFunctionModule(grid, centerR + dr, centerC + dc, dist !== 1);
    }
  }
}

function drawFunctionPatterns(grid, version) {
  const size = grid.modules.length;

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFunctionModule(grid, 6, i, i % 2 === 0);
    setFunctionModule(grid, i, 6, i % 2 === 0);
  }

  // Three finder patterns + separators
  drawFinderPattern(grid, 0, 0);
  drawFinderPattern(grid, 0, size - 7);
  drawFinderPattern(grid, size - 7, 0);

  // Alignment patterns
  const centers = ALIGNMENT_CENTERS[version] || [];
  for (let i = 0; i < centers.length; i++) {
    for (let j = 0; j < centers.length; j++) {
      // Skip corners overlapping the 3 finder patterns
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === centers.length - 1) ||
        (i === centers.length - 1 && j === 0)
      ) {
        continue;
      }
      drawAlignmentPattern(grid, centers[i], centers[j]);
    }
  }

  // Reserve format info areas (filled after mask selection)
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setFunctionModule(grid, 8, i, false);
      setFunctionModule(grid, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFunctionModule(grid, 8, size - 1 - i, false);
  }
  for (let i = 0; i < 7; i++) {
    setFunctionModule(grid, size - 1 - i, 8, false);
  }
  // Always-dark module at (4*version + 9, 8)
  setFunctionModule(grid, size - 8, 8, true);

  // Version information for version >= 7
  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunctionModule(grid, a, b, bit);
      setFunctionModule(grid, b, a, bit);
    }
  }
}

function drawFormatBits(grid, ecLevel, maskPattern) {
  const size = grid.modules.length;
  const bits = computeFormatBits(ecLevel, maskPattern);
  const bitAt = (idx) => ((bits >>> idx) & 1) === 1;

  // Copy 1: around top-left finder (ISO/IEC 18004 Figure 25, MSB bit 14 at (8,0) -> LSB bit 0 at (0,8))
  setFunctionModule(grid, 8, 0, bitAt(14));
  setFunctionModule(grid, 8, 1, bitAt(13));
  setFunctionModule(grid, 8, 2, bitAt(12));
  setFunctionModule(grid, 8, 3, bitAt(11));
  setFunctionModule(grid, 8, 4, bitAt(10));
  setFunctionModule(grid, 8, 5, bitAt(9));
  setFunctionModule(grid, 8, 7, bitAt(8));
  setFunctionModule(grid, 8, 8, bitAt(7));
  setFunctionModule(grid, 7, 8, bitAt(6));
  setFunctionModule(grid, 5, 8, bitAt(5));
  setFunctionModule(grid, 4, 8, bitAt(4));
  setFunctionModule(grid, 3, 8, bitAt(3));
  setFunctionModule(grid, 2, 8, bitAt(2));
  setFunctionModule(grid, 1, 8, bitAt(1));
  setFunctionModule(grid, 0, 8, bitAt(0));

  // Copy 2: bottom-left vertical (bits 14..8) + top-right horizontal (bits 7..0)
  for (let i = 0; i < 7; i++) {
    setFunctionModule(grid, size - 1 - i, 8, bitAt(14 - i));
  }
  setFunctionModule(grid, size - 8, 8, true); // Always-dark module
  for (let i = 0; i < 8; i++) {
    setFunctionModule(grid, 8, size - 8 + i, bitAt(7 - i));
  }
}

function placeDataCodewords(grid, codewords) {
  const size = grid.modules.length;
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // Skip vertical timing column
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (!grid.isFunction[r][c]) {
          let dark = 0;
          if (bitIndex < totalBits) {
            dark = (codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1;
            bitIndex++;
          }
          grid.modules[r][c] = dark;
        }
      }
    }
    upward = !upward;
  }
}

function maskCondition(pattern, r, c) {
  switch (pattern) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function applyMask(grid, pattern) {
  const size = grid.modules.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid.isFunction[r][c] && maskCondition(pattern, r, c)) {
        grid.modules[r][c] ^= 1;
      }
    }
  }
}

function computePenalty(modules) {
  const size = modules.length;
  let penalty = 0;

  // Rule 1: runs of 5+ same-color modules in rows and columns
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const color = modules[r][c];
      if (
        color === modules[r][c + 1] &&
        color === modules[r + 1][c] &&
        color === modules[r + 1][c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 3: finder-like pattern 10111010000 or 00001011101
  const matchFinderLike = (arr) => {
    let hits = 0;
    for (let i = 0; i <= arr.length - 11; i++) {
      const p1 =
        arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 &&
        arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 &&
        arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
      const p2 =
        arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 &&
        arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 &&
        arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
      if (p1 || p2) hits++;
    }
    return hits * 40;
  };
  for (let r = 0; r < size; r++) penalty += matchFinderLike(modules[r]);
  for (let c = 0; c < size; c++) {
    const col = new Uint8Array(size);
    for (let r = 0; r < size; r++) col[r] = modules[r][c];
    penalty += matchFinderLike(col);
  }

  // Rule 4: dark ratio balance
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) darkCount += modules[r][c];
  }
  const percent = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(percent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Generates an ISO/IEC 18004 QR Code matrix for any UTF-8 string.
 * @param {string} text
 * @param {{ ecLevel?: 'L'|'M' }} [options]
 */
export function generateQrMatrix(text, { ecLevel = "M" } = {}) {
  const level = ecLevel === "L" ? "L" : "M";
  const bytes = new TextEncoder().encode(String(text || ""));
  const version = chooseVersion(bytes.length, level);
  const size = version * 4 + 17;

  const dataCodewords = encodeDataCodewords(bytes, version, level);
  const finalCodewords = buildFinalCodewords(dataCodewords, version, level);

  const grid = createEmptyGrid(size);
  drawFunctionPatterns(grid, version);
  placeDataCodewords(grid, finalCodewords);

  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestModules = null;

  for (let mask = 0; mask < 8; mask++) {
    applyMask(grid, mask);
    drawFormatBits(grid, level, mask);
    const penalty = computePenalty(grid.modules);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = grid.modules.map((row) => Uint8Array.from(row));
    }
    // Undo mask before testing next pattern
    applyMask(grid, mask);
  }

  return {
    version,
    size,
    ecLevel: level,
    maskPattern: bestMask,
    byteLength: bytes.length,
    modules: bestModules,
  };
}

/**
 * Renders a crisp, high-contrast inline SVG QR code suitable for Phantom/Solflare scanning.
 */
export function renderQrSvg(
  text,
  {
    ecLevel = "M",
    quietZone = 4,
    darkColor = "#0F172A",
    lightColor = "#FFFFFF",
    ariaLabel = "Solana Pay QR Code",
  } = {}
) {
  const qr = generateQrMatrix(text, { ecLevel });
  const totalSize = qr.size + quietZone * 2;
  const pathParts = [];

  for (let r = 0; r < qr.size; r++) {
    let c = 0;
    while (c < qr.size) {
      if (qr.modules[r][c] === 1) {
        const start = c;
        while (c < qr.size && qr.modules[r][c] === 1) c++;
        const len = c - start;
        pathParts.push(`M${start + quietZone},${r + quietZone}h${len}v1h-${len}z`);
      } else {
        c++;
      }
    }
  }

  const safeLabel = String(ariaLabel).replace(/"/g, "&quot;");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" ` +
    `role="img" aria-label="${safeLabel}" shape-rendering="crispEdges">` +
    `<rect width="${totalSize}" height="${totalSize}" fill="${lightColor}" rx="2"/>` +
    `<path d="${pathParts.join("")}" fill="${darkColor}"/>` +
    `</svg>`;

  return {
    ...qr,
    svg,
  };
}
