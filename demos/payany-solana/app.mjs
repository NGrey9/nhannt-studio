import {
  SUPPORTED_CURRENCIES,
  CANONICAL_TOKENS,
  MERCHANT_PRESETS,
  TOKEN_MAP,
  formatFiat,
  computeCheckoutQuote,
  formatCompactUsd,
  isValidSolanaAddress,
  generateReferenceKey,
  buildSolanaPayUri,
  encodeCheckoutHash,
  decodeCheckoutHash,
  buildBlinkActionMetadata,
  renderQrSvg,
  evaluatePlainEnglishCheck,
  fetchMultiCurrencyPrices,
  fetchSolanaTokenPoolsBatch,
  fetchSolanaTokenSafetyData,
  searchSolanaTokens,
} from "./core/index.mjs";

const $ = (id) => document.getElementById(id);

const state = {
  mode: "pay", // "pay" | "safety"
  activePresetId: MERCHANT_PRESETS[0].id,
  currency: MERCHANT_PRESETS[0].currency,
  fiatAmount: MERCHANT_PRESETS[0].amount,
  merchantLabel: MERCHANT_PRESETS[0].label,
  memo: MERCHANT_PRESETS[0].memo,
  recipient: MERCHANT_PRESETS[0].recipient,
  reference: generateReferenceKey("saigon-coffee-initial"),
  selectedTokenSymbol: MERCHANT_PRESETS[0].suggestedToken,
  customToken: null, // { symbol, name, mint, decimals, priceUsd, reserveUsd, priceChange24h }
  pricesByCoinId: {},
  poolMetricsByMint: {},
  precheckedCoins: [],
  activeSafetyReport: null,
  activeSafetyRaw: null,
  connectedWallet: null,
  lastUpdated: null,
  ratesMode: "snapshot", // "snapshot" | "live"
  byokKey: "",
  byokIsPro: false,
  latestQuote: null,
  latestUri: "",
  latestBlink: null,
};

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shortAddr(addr) {
  if (!addr || addr.length < 12) return addr || "";
  return `${addr.slice(0, 5)}…${addr.slice(-5)}`;
}

function formatUsdSmart(val) {
  const n = Number(val) || 0;
  if (n >= 100) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (n >= 1) return `$${n.toFixed(2)}`;
  if (n >= 0.01) return `$${n.toFixed(4)}`;
  if (n > 0) return `$${n.toPrecision(3)}`;
  return "$0.00";
}

function setMode(nextMode) {
  state.mode = nextMode === "safety" ? "safety" : "pay";
  $("payView").classList.toggle("hidden", state.mode !== "pay");
  $("safetyView").classList.toggle("hidden", state.mode !== "safety");
  $("modePayBtn").classList.toggle("active", state.mode === "pay");
  $("modeSafetyBtn").classList.toggle("active", state.mode === "safety");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function populateCurrencies() {
  const sel = $("currencySelect");
  sel.innerHTML = SUPPORTED_CURRENCIES.map(
    (c) => `<option value="${c.code}">${c.flag} ${c.code} (${c.symbol})</option>`
  ).join("");
  sel.value = state.currency;
}

function renderPresets() {
  const wrap = $("presetsRow");
  wrap.innerHTML = MERCHANT_PRESETS.map((p) => {
    const active = state.activePresetId === p.id ? "active" : "";
    const cur = SUPPORTED_CURRENCIES.find((c) => c.code === p.currency);
    return `
      <button class="preset-pill ${active}" type="button" data-preset="${p.id}">
        <span>${cur?.flag || ""}</span>
        <span>${escapeHtml(p.label)}</span>
        <span class="preset-amt tabular">${escapeHtml(formatFiat(p.amount, p.currency))}</span>
      </button>
    `;
  }).join("");

  wrap.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = MERCHANT_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!preset) return;
      state.activePresetId = preset.id;
      state.currency = preset.currency;
      state.fiatAmount = preset.amount;
      state.merchantLabel = preset.label;
      state.memo = preset.memo;
      state.recipient = preset.recipient;
      state.selectedTokenSymbol = preset.suggestedToken;
      state.customToken = null;
      state.reference = generateReferenceKey(`${preset.id}-${Date.now()}`);
      syncMerchantInputsFromState();
      renderPresets();
      renderTokenGrid();
      renderCheckout();
      showToast(`Loaded preset: ${preset.label}`);
    });
  });
}

function syncMerchantInputsFromState() {
  $("billAmountInput").value = state.fiatAmount;
  $("currencySelect").value = state.currency;
  $("merchantNameInput").value = state.merchantLabel;
  $("memoInput").value = state.memo;
  $("recipientInput").value = state.recipient;
}

function renderTokenGrid() {
  const wrap = $("tokenGrid");
  const isCustomActive = Boolean(state.customToken);
  wrap.innerHTML = CANONICAL_TOKENS.map((t) => {
    const active = !isCustomActive && state.selectedTokenSymbol === t.symbol ? "active" : "";
    const sub = t.isStable ? "Stable" : t.isNative ? "Native" : "SPL";
    return `
      <button
        class="token-chip ${active}"
        type="button"
        role="radio"
        aria-checked="${active ? "true" : "false"}"
        data-token="${t.symbol}"
        title="${escapeHtml(t.name)} — ${escapeHtml(t.tagline)}"
      >
        <span class="token-chip-sym">${escapeHtml(t.symbol)}</span>
        <span class="token-chip-sub">${sub}</span>
      </button>
    `;
  }).join("");

  wrap.querySelectorAll("[data-token]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedTokenSymbol = btn.dataset.token;
      state.customToken = null;
      $("customMintInput").value = "";
      renderTokenGrid();
      renderCheckout();
    });
  });
}

function getActiveTokenObject() {
  if (state.customToken) return state.customToken;
  return TOKEN_MAP[state.selectedTokenSymbol] || TOKEN_MAP.USDC;
}

function renderCheckout() {
  const validAddr = isValidSolanaAddress(state.recipient);
  const statusEl = $("recipientStatus");
  statusEl.textContent = validAddr ? "✓ Valid Solana address" : "✕ Enter a 32-byte Solana address";
  statusEl.className = validAddr ? "valid-tag" : "invalid-tag";

  const amountNum = Number(state.fiatAmount);
  if (!(amountNum > 0) || !Object.keys(state.pricesByCoinId).length) return;

  const activeToken = getActiveTokenObject();
  let quote;
  try {
    quote = computeCheckoutQuote({
      fiatAmount: amountNum,
      currency: state.currency,
      token: activeToken,
      pricesByCoinId: state.pricesByCoinId,
      poolMetricsByMint: state.poolMetricsByMint,
      merchantLabel: state.merchantLabel || "PayAny Merchant",
    });
  } catch (err) {
    showToast(err.message);
    return;
  }

  state.latestQuote = quote;

  $("usdApproxLabel").textContent = `≈ $${quote.orderUsd.toFixed(2)} USD`;
  $("settlementSentence").textContent = quote.settlementSummary.plainSentence;

  $("checkoutMerchant").textContent = quote.merchantLabel;
  $("checkoutLocalAmount").textContent = quote.fiatFormatted;
  $("checkoutMemo").textContent = state.memo || "Instant Solana Pay Checkout";
  $("checkoutUsdPill").textContent = `≈ $${quote.orderUsd.toFixed(2)} USD`;
  $("priceSourceTag").textContent = quote.priceSource;

  $("quoteTotalToken").textContent = quote.totalTokenFormatted;
  $("quoteRateLine").textContent = quote.tokenRateLabel;
  $("quoteCushionLine").textContent = quote.cushion.plainLabel;
  $("quoteVolBadge").textContent = quote.volatility.badge;

  const healthPill = $("quoteHealthPill");
  healthPill.className = `health-pill ${quote.paymentHealth.level}`;
  const shortHealth =
    quote.paymentHealth.level === "green"
      ? `${quote.paymentHealth.label} · $${formatCompactUsd(quote.reserveUsd)} liquidity`
      : `${quote.paymentHealth.label} · ${quote.volatility.badge}`;
  $("quoteHealthText").textContent = shortHealth;

  // Build spec-compliant Solana Pay URI + render pure ISO/IEC 18004 SVG QR Code
  const effectiveRecipient = validAddr ? state.recipient : MERCHANT_PRESETS[0].recipient;
  const uri = buildSolanaPayUri({
    recipient: effectiveRecipient,
    amount: quote.totalTokenAmount,
    splToken: quote.token.mint,
    isNativeSol: quote.token.isNative,
    reference: state.reference,
    label: quote.merchantLabel,
    message: `${quote.fiatFormatted}${state.memo ? ` — ${state.memo}` : ""} (via PayAny)`,
    decimals: quote.token.decimals,
  });
  state.latestUri = uri;

  const qr = renderQrSvg(uri, { ecLevel: "M" });
  $("qrSvgWrap").innerHTML = qr.svg;
  $("qrCaption").textContent = `Scan with Phantom · ${quote.token.symbol} (QR v${qr.version})`;
  $("solanaPayUriPreview").textContent = uri;
  $("openWalletUriLink").href = uri;

  // Update Solana Blink preview
  const blink = buildBlinkActionMetadata({
    quote,
    recipient: effectiveRecipient,
    memo: state.memo,
  });
  state.latestBlink = blink;
  $("blinkTitle").textContent = blink.title;
  $("blinkDesc").textContent = blink.description;
  $("blinkActionsRow").innerHTML = blink.links.actions
    .map(
      (act, idx) =>
        `<button class="btn ${idx === 0 ? "btn-primary" : "btn-soft"} btn-sm" type="button" data-blink-idx="${idx}">${escapeHtml(
          act.label
        )}</button>`
    )
    .join("");
  $("blinkActionsRow")
    .querySelectorAll("[data-blink-idx]")
    .forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.blinkIdx === "1") {
          state.selectedTokenSymbol = "USDC";
          state.customToken = null;
          renderTokenGrid();
          renderCheckout();
          showToast("Switched Blink checkout to USDC");
        } else {
          openReceiptModal();
        }
      });
    });
  $("blinkJsonPre").textContent = JSON.stringify(blink, null, 2);
}

/* ==========================================
   MODE 2: PLAIN-ENGLISH COIN SAFETY CHECK
   ========================================== */
function renderSampleCoins() {
  const wrap = $("sampleCoinsRow");
  wrap.innerHTML = state.precheckedCoins
    .map((item) => {
      const r = item.report;
      const isActive = state.activeSafetyReport?.address === r.address ? "active" : "";
      return `
        <button class="sample-coin-pill ${isActive}" type="button" data-sample-mint="${escapeHtml(r.address)}">
          <span class="dot-${r.verdict.color}"></span>
          <span>${escapeHtml(r.symbol)}</span>
          <span style="opacity: 0.72; font-weight: 600;">${escapeHtml(item.tag)}</span>
        </button>
      `;
    })
    .join("");

  wrap.querySelectorAll("[data-sample-mint]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = state.precheckedCoins.find((c) => c.report.address === btn.dataset.sampleMint);
      if (found) {
        renderSafetyReport(found.report, found.raw);
        renderSampleCoins();
      }
    });
  });
}

function renderSafetyReport(report, raw = null) {
  state.activeSafetyReport = report;
  state.activeSafetyRaw = raw;

  const card = $("verdictCard");
  card.className = `verdict-card ${report.verdict.color}`;

  const light = $("verdictLight");
  light.className = `verdict-light ${report.verdict.color}`;
  light.textContent = report.verdict.badge;

  $("verdictCoinTitle").textContent = `${report.name} (${report.symbol})`;
  $("verdictSummary").textContent = report.verdict.summary;
  $("verdictPrice").textContent = formatUsdSmart(report.priceUsd);
  $("verdictReserve").textContent = `Liquidity: $${formatCompactUsd(report.reserveUsd)} · ${report.ageLabel}`;

  const statusText = { green: "Looks Good", yellow: "Heads Up", red: "Watch Out" };
  $("qaGrid").innerHTML = report.cards
    .map(
      (c) => `
      <article class="qa-card">
        <div class="qa-q">
          <span>${escapeHtml(c.question)}</span>
          <span class="qa-status-tag ${c.status}">${statusText[c.status] || c.status}</span>
        </div>
        <h3 class="qa-headline">${escapeHtml(c.headline)}</h3>
        <p class="qa-detail">${escapeHtml(c.detail)}</p>
      </article>
    `
    )
    .join("");

  $("verdictBullets").innerHTML = report.bullets
    .map((b) => `<li>${escapeHtml(b)}</li>`)
    .join("");
}

async function inspectTokenByMint(mint, switchToSafety = true) {
  const clean = String(mint || "").trim();
  if (!isValidSolanaAddress(clean)) {
    showToast("Please enter a valid Solana token mint address.");
    return null;
  }

  // Instant hit if already in live snapshot
  const cached = state.precheckedCoins.find((c) => c.report.address === clean);
  if (cached) {
    renderSafetyReport(cached.report, cached.raw);
    renderSampleCoins();
    if (switchToSafety) setMode("safety");
    return cached;
  }

  showToast("Checking live Solana on-chain signals…");
  try {
    const raw = await fetchSolanaTokenSafetyData(clean);
    const canonical = CANONICAL_TOKENS.find((t) => t.mint === clean);
    const report = evaluatePlainEnglishCheck({
      ...raw,
      isStablecoin: canonical?.isStable || false,
    });
    renderSafetyReport(report, raw);
    renderSampleCoins();
    if (switchToSafety) setMode("safety");
    showToast(`Checked ${report.symbol}: ${report.verdict.shortTitle}`);
    return { raw, report };
  } catch (err) {
    showToast(err.message || "Could not fetch token safety info right now.");
    return null;
  }
}

async function handleSafetySearch() {
  const q = $("safetySearchInput").value.trim();
  if (!q) return;

  const matchesWrap = $("safetySearchMatches");
  matchesWrap.classList.add("hidden");
  matchesWrap.innerHTML = "";

  // Direct mint paste
  if (isValidSolanaAddress(q)) {
    await inspectTokenByMint(q, true);
    return;
  }

  // Exact match on canonical symbol or snapshot
  const upper = q.toUpperCase();
  const canonical = CANONICAL_TOKENS.find(
    (t) => t.symbol.toUpperCase() === upper || t.name.toUpperCase() === upper
  );
  if (canonical) {
    await inspectTokenByMint(canonical.mint, true);
    return;
  }

  // Live GeckoTerminal Solana search
  showToast(`Searching Solana tokens for "${q}"…`);
  try {
    const hits = await searchSolanaTokens(q);
    if (!hits.length) {
      showToast(`No Solana tokens found for "${q}". Try pasting the mint address.`);
      return;
    }
    if (hits.length === 1) {
      await inspectTokenByMint(hits[0].mint, true);
      return;
    }
    matchesWrap.innerHTML = hits
      .map(
        (h) => `
        <button class="sample-coin-pill" type="button" data-hit-mint="${escapeHtml(h.mint)}">
          <span>${escapeHtml(h.symbol)}</span>
          <span style="opacity:0.7;font-weight:600;">${escapeHtml(h.poolName)} · $${formatCompactUsd(h.reserveUsd)}</span>
        </button>
      `
      )
      .join("");
    matchesWrap.classList.remove("hidden");
    matchesWrap.querySelectorAll("[data-hit-mint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        matchesWrap.classList.add("hidden");
        inspectTokenByMint(btn.dataset.hitMint, true);
      });
    });
  } catch {
    showToast("Live search briefly rate-limited — try pasting the token mint or pick a sample below.");
  }
}

/* ==========================================
   RECEIPT MODAL + PNG EXPORT + WALLET CONNECT
   ========================================== */
function openReceiptModal() {
  const q = state.latestQuote;
  if (!q) return;

  const receiptId = `PA-${state.reference.slice(0, 8).toUpperCase()}`;
  const nowStr = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  $("receiptHeading").textContent = "Payment Confirmed";
  $("receiptSubhead").textContent = `${q.merchantLabel} received ${q.fiatFormatted} in full`;

  const rows = [
    ["Receipt ID", receiptId],
    ["Merchant", q.merchantLabel],
    ["Bill Total", `${q.fiatFormatted} (≈ $${q.orderUsd.toFixed(2)} USD)`],
    ["Paid With", q.totalTokenFormatted],
    ["Live Rate", q.tokenRateLabel],
    ["Swap Cushion", q.cushion.plainLabel],
    ["Order Note", state.memo || "—"],
    ["Payer Wallet", state.connectedWallet ? shortAddr(state.connectedWallet) : "Simulated Consumer Wallet"],
    ["Solana Reference", shortAddr(state.reference)],
    ["Timestamp", nowStr],
  ];

  $("receiptRows").innerHTML = rows
    .map(([k, v]) => `<div class="receipt-row"><span>${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></div>`)
    .join("");

  $("receiptModal").classList.remove("hidden");
}

function downloadReceiptPng() {
  const q = state.latestQuote;
  if (!q) return;

  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 920;
  const ctx = canvas.getContext("2d");

  // Daylight cream background
  ctx.fillStyle = "#FAF9F6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // White card
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(40, 40, 680, 840, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(15, 23, 42, 0.1)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Emerald circle check
  ctx.fillStyle = "#ECFDF5";
  ctx.beginPath();
  ctx.arc(380, 130, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#059669";
  ctx.font = "800 40px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✓", 380, 144);

  ctx.fillStyle = "#0F172A";
  ctx.font = "800 32px sans-serif";
  ctx.fillText("PayAny Receipt", 380, 214);

  ctx.fillStyle = "#475569";
  ctx.font = "600 18px sans-serif";
  ctx.fillText(`${q.merchantLabel} · Instant Solana Pay Settlement`, 380, 248);

  // Highlight amount
  ctx.fillStyle = "#059669";
  ctx.font = "800 44px sans-serif";
  ctx.fillText(q.fiatFormatted, 380, 324);

  ctx.fillStyle = "#475569";
  ctx.font = "700 20px sans-serif";
  ctx.fillText(`Paid ${q.totalTokenFormatted}`, 380, 360);

  // Divider
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(84, 396);
  ctx.lineTo(676, 396);
  ctx.stroke();

  const lines = [
    ["Receipt ID", `PA-${state.reference.slice(0, 8).toUpperCase()}`],
    ["Merchant", q.merchantLabel],
    ["Local Bill", `${q.fiatFormatted} (~$${q.orderUsd.toFixed(2)} USD)`],
    ["Token Paid", q.totalTokenFormatted],
    ["Live Rate", q.tokenRateLabel],
    ["Swap Cushion", q.cushion.plainLabel],
    ["Order Note", (state.memo || "—").slice(0, 36)],
    ["Solana Reference", shortAddr(state.reference)],
    ["Date", new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })],
  ];

  let y = 446;
  for (const [label, value] of lines) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748B";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(label, 84, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 18px sans-serif";
    ctx.fillText(value, 676, y);
    y += 42;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#059669";
  ctx.font = "700 16px sans-serif";
  ctx.fillText("Data by CoinGecko API · coingecko.com/en/api", 380, 846);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = `payany-receipt-${state.reference.slice(0, 8).toLowerCase()}.png`;
  a.click();
  showToast("Downloaded PNG receipt!");
}

async function handleWalletConnect() {
  const provider = window.phantom?.solana || window.solflare || window.solana;
  if (!provider) {
    $("walletNote").textContent =
      "No Phantom or Solflare extension detected in this browser — scan the QR on mobile or click 'Simulate Instant Receipt'!";
    showToast("Scan the QR with Phantom mobile or simulate a receipt.");
    return;
  }
  try {
    const resp = await provider.connect();
    const pubkey = resp?.publicKey?.toString() || provider.publicKey?.toString();
    if (pubkey) {
      state.connectedWallet = pubkey;
      $("connectWalletBtn").textContent = `Connected: ${shortAddr(pubkey)}`;
      $("walletNote").textContent = `Wallet ${shortAddr(pubkey)} connected. Scan the QR or tap Simulate Instant Receipt to verify settlement.`;
      showToast(`Connected ${shortAddr(pubkey)}`);
    }
  } catch {
    showToast("Wallet connection cancelled.");
  }
}

/* ==========================================
   LIVE DATA LOADING & SNAPSHOT BOOT
   ========================================== */
async function loadSnapshot() {
  const res = await fetch("./snapshot_data.json");
  if (!res.ok) throw new Error("Snapshot missing");
  const snap = await res.json();
  state.pricesByCoinId = snap.pricesByCoinId || {};
  state.poolMetricsByMint = snap.poolMetricsByMint || {};
  state.precheckedCoins = snap.precheckedCoins || [];
  state.lastUpdated = snap.generatedAt;
  state.ratesMode = "snapshot";
  updateRatePill();
}

async function refreshLiveRates({ silent = false } = {}) {
  const statusEl = $("rateStatusText");
  statusEl.textContent = "Refreshing…";
  try {
    const [prices, pools] = await Promise.all([
      fetchMultiCurrencyPrices({
        apiKey: state.byokKey,
        isPro: state.byokIsPro,
      }),
      fetchSolanaTokenPoolsBatch(),
    ]);
    state.pricesByCoinId = prices;
    state.poolMetricsByMint = { ...state.poolMetricsByMint, ...pools };
    state.lastUpdated = new Date().toISOString();
    state.ratesMode = "live";
    updateRatePill();
    renderCheckout();
    if (!silent) showToast("Refreshed live CoinGecko FX & Solana pools!");
  } catch {
    updateRatePill();
    if (!silent) showToast("Using verified CoinGecko snapshot (API rate limit cooled down shortly).");
  }
}

function updateRatePill() {
  const t = state.lastUpdated
    ? new Date(state.lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";
  $("rateStatusText").textContent =
    state.ratesMode === "live" ? `Live Rates · ${t}` : `Verified Rates · ${t}`;
}

function applySharedHashIfPresent() {
  const decoded = decodeCheckoutHash(window.location.hash);
  if (!decoded) return;
  state.activePresetId = null;
  state.merchantLabel = decoded.merchantLabel;
  state.recipient = decoded.recipient;
  state.currency = decoded.currency;
  state.fiatAmount = decoded.fiatAmount;
  state.selectedTokenSymbol = TOKEN_MAP[decoded.tokenSymbol] ? decoded.tokenSymbol : "USDC";
  state.memo = decoded.memo;
  if (decoded.reference) state.reference = decoded.reference;
  syncMerchantInputsFromState();
  $("sharedBannerText").textContent = `Opened 1-Tap Checkout Link for ${decoded.merchantLabel} (${formatFiat(
    decoded.fiatAmount,
    decoded.currency
  )})`;
  $("sharedBanner").classList.remove("hidden");
  if (decoded.customMint) {
    $("customMintInput").value = decoded.customMint;
    loadCustomMintIntoCheckout(decoded.customMint);
  }
}

async function loadCustomMintIntoCheckout(mint) {
  const clean = String(mint || "").trim();
  if (!isValidSolanaAddress(clean)) {
    showToast("Please paste a valid Solana SPL token mint address.");
    return;
  }
  const canonical = CANONICAL_TOKENS.find((t) => t.mint === clean);
  if (canonical) {
    state.selectedTokenSymbol = canonical.symbol;
    state.customToken = null;
    renderTokenGrid();
    renderCheckout();
    showToast(`Selected ${canonical.symbol}`);
    return;
  }

  showToast("Pricing custom Solana token via GeckoTerminal + CoinGecko FX…");
  try {
    const raw = await fetchSolanaTokenSafetyData(clean);
    if (!(raw.priceUsd > 0)) {
      showToast("No active Solana trading price found for that token.");
      return;
    }
    state.customToken = {
      symbol: raw.symbol,
      name: raw.name,
      mint: raw.address,
      decimals: raw.decimals,
      coingeckoId: raw.coingeckoId,
      isNative: false,
      isStable: false,
      priceUsd: raw.priceUsd,
      reserveUsd: raw.reserveUsd,
      priceChange24h: raw.priceChange24h,
    };
    renderTokenGrid();
    renderCheckout();
    showToast(`Live quote ready for ${raw.symbol}!`);
  } catch (err) {
    showToast(err.message || "Could not price that token mint right now.");
  }
}

function wireEvents() {
  $("modePayBtn").addEventListener("click", () => setMode("pay"));
  $("modeSafetyBtn").addEventListener("click", () => setMode("safety"));

  $("refreshRatesBtn").addEventListener("click", () => refreshLiveRates({ silent: false }));

  $("billAmountInput").addEventListener("input", (e) => {
    state.activePresetId = null;
    state.fiatAmount = e.target.value;
    renderPresets();
    renderCheckout();
  });

  $("currencySelect").addEventListener("change", (e) => {
    state.activePresetId = null;
    state.currency = e.target.value;
    renderPresets();
    renderCheckout();
  });

  $("merchantNameInput").addEventListener("input", (e) => {
    state.activePresetId = null;
    state.merchantLabel = e.target.value;
    renderPresets();
    renderCheckout();
  });

  $("memoInput").addEventListener("input", (e) => {
    state.memo = e.target.value;
    renderCheckout();
  });

  $("recipientInput").addEventListener("input", (e) => {
    state.recipient = e.target.value.trim();
    renderCheckout();
  });

  $("copyShareLinkBtn").addEventListener("click", async () => {
    try {
      const hash = encodeCheckoutHash({
        merchantLabel: state.merchantLabel,
        recipient: state.recipient,
        currency: state.currency,
        fiatAmount: Number(state.fiatAmount),
        tokenSymbol: getActiveTokenObject().symbol,
        memo: state.memo,
        reference: state.reference,
        customMint: state.customToken?.mint || undefined,
      });
      const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
      window.history.replaceState(null, "", hash);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      showToast("1-Tap Checkout Link copied & updated in address bar!");
    } catch (err) {
      showToast(err.message);
    }
  });

  $("toggleBlinkBtn").addEventListener("click", () => {
    $("blinkDrawer").classList.toggle("hidden");
  });

  $("dismissSharedBtn").addEventListener("click", () => {
    $("sharedBanner").classList.add("hidden");
    window.history.replaceState(null, "", window.location.pathname);
  });

  $("loadCustomMintBtn").addEventListener("click", () => {
    loadCustomMintIntoCheckout($("customMintInput").value);
  });

  $("copyUriBtn").addEventListener("click", async () => {
    if (!state.latestUri) return;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(state.latestUri);
    }
    showToast("Solana Pay URI copied!");
  });

  $("connectWalletBtn").addEventListener("click", handleWalletConnect);
  $("simulateReceiptBtn").addEventListener("click", openReceiptModal);
  $("closeReceiptBtn").addEventListener("click", () => $("receiptModal").classList.add("hidden"));
  $("printReceiptBtn").addEventListener("click", () => window.print());
  $("downloadReceiptPngBtn").addEventListener("click", downloadReceiptPng);

  $("receiptModal").addEventListener("click", (e) => {
    if (e.target === $("receiptModal")) $("receiptModal").classList.add("hidden");
  });

  // Cross-link from Checkout into Plain-English Coin Check
  $("checkSelectedSafetyBtn").addEventListener("click", () => {
    const tok = getActiveTokenObject();
    inspectTokenByMint(tok.mint, true);
  });

  // Safety Check Mode actions
  $("runSafetyCheckBtn").addEventListener("click", handleSafetySearch);
  $("safetySearchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSafetySearch();
  });

  $("useCoinInCheckoutBtn").addEventListener("click", () => {
    const rep = state.activeSafetyReport;
    if (!rep) return;
    const canonical = CANONICAL_TOKENS.find((t) => t.mint === rep.address);
    if (canonical) {
      state.selectedTokenSymbol = canonical.symbol;
      state.customToken = null;
    } else if (state.activeSafetyRaw && state.activeSafetyRaw.priceUsd > 0) {
      state.customToken = {
        symbol: rep.symbol,
        name: rep.name,
        mint: rep.address,
        decimals: state.activeSafetyRaw.decimals || 6,
        coingeckoId: state.activeSafetyRaw.coingeckoId || null,
        isNative: false,
        isStable: false,
        priceUsd: rep.priceUsd,
        reserveUsd: rep.reserveUsd,
        priceChange24h: rep.priceChange24h,
      };
    }
    renderTokenGrid();
    renderCheckout();
    setMode("pay");
    showToast(`Checkout switched to ${rep.symbol}`);
  });

  // Optional session-only BYOK CoinGecko API key modal
  $("openByokBtn").addEventListener("click", () => $("byokModal").classList.remove("hidden"));
  $("closeByokBtn").addEventListener("click", () => $("byokModal").classList.add("hidden"));
  $("byokModal").addEventListener("click", (e) => {
    if (e.target === $("byokModal")) $("byokModal").classList.add("hidden");
  });
  $("saveByokBtn").addEventListener("click", async () => {
    state.byokKey = $("byokKeyInput").value.trim();
    state.byokIsPro = $("byokProCheck").checked;
    $("byokModal").classList.add("hidden");
    await refreshLiveRates({ silent: false });
  });
  $("clearByokBtn").addEventListener("click", async () => {
    state.byokKey = "";
    state.byokIsPro = false;
    $("byokKeyInput").value = "";
    $("byokProCheck").checked = false;
    $("byokModal").classList.add("hidden");
    await refreshLiveRates({ silent: false });
  });

  window.addEventListener("hashchange", () => {
    applySharedHashIfPresent();
    renderTokenGrid();
    renderCheckout();
  });
}

async function boot() {
  populateCurrencies();
  renderPresets();
  renderTokenGrid();
  wireEvents();

  try {
    await loadSnapshot();
  } catch (err) {
    console.warn("Snapshot boot fallback:", err);
  }

  applySharedHashIfPresent();
  renderCheckout();

  if (state.precheckedCoins.length) {
    renderSampleCoins();
    renderSafetyReport(state.precheckedCoins[0].report, state.precheckedCoins[0].raw);
  }

  // Silently upgrade to live CoinGecko + GeckoTerminal rates right after instant first paint
  refreshLiveRates({ silent: true });
}

boot();
