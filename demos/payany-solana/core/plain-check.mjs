/**
 * PayAny "Is This Coin Safe?" Plain-English Pre-Swap Safety Engine.
 * Translates raw GeckoTerminal Solana on-chain token & pool signals
 * (mint/freeze authority, pool age, liquidity depth, whale share, 24h buy/sell pressure)
 * into ONE giant consumer traffic light (GREEN / YELLOW / RED) + 4 human-readable cards.
 * ZERO DeFi jargon.
 */

import { formatCompactUsd } from "./quote-engine.mjs";

function parseBoolAuthority(value) {
  if (value === true) return "enabled";
  if (value === false) return "revoked";
  const str = String(value ?? "").trim().toLowerCase();
  if (str === "no" || str === "false" || str === "none" || str === "revoked") return "revoked";
  if (str === "yes" || str === "true" || str === "enabled" || str.length >= 32) return "enabled";
  return "unknown";
}

function formatAgeDuration(days) {
  if (!Number.isFinite(days) || days < 0) return "an unknown period";
  if (days < 1) {
    const hrs = Math.max(1, Math.round(days * 24));
    return `${hrs} ${hrs === 1 ? "hour" : "hours"}`;
  }
  if (days < 30) {
    const d = Math.round(days);
    return `${d} ${d === 1 ? "day" : "days"}`;
  }
  if (days < 365) {
    const mo = Math.round(days / 30);
    return `${mo} ${mo === 1 ? "month" : "months"}`;
  }
  const yrs = (days / 365).toFixed(1).replace(/\.0$/, "");
  return `${yrs} ${yrs === "1" ? "year" : "years"}`;
}

function formatAgeHuman(days) {
  if (!Number.isFinite(days) || days < 0) return "Unknown launch date";
  return `${formatAgeDuration(days)} old`;
}

/**
 * Evaluates raw Solana token & top-pool metadata from GeckoTerminal into a plain-English
 * consumer safety verdict (GREEN, YELLOW, or RED).
 *
 * @param {{
 *   address: string,
 *   symbol: string,
 *   name: string,
 *   priceUsd?: number,
 *   reserveUsd?: number,
 *   volume24hUsd?: number,
 *   priceChange24h?: number,
 *   poolCreatedAt?: string|null,
 *   mintAuthority?: string|boolean|null,
 *   freezeAuthority?: string|boolean|null,
 *   isHoneypot?: string|boolean|null,
 *   top10HolderPct?: number|null,
 *   holdersCount?: number|null,
 *   buys24h?: number,
 *   sells24h?: number,
 *   gtScore?: number|null,
 *   gtVerified?: boolean,
 *   isStablecoin?: boolean,
 *   nowMs?: number
 * }} input
 */
export function evaluatePlainEnglishCheck(input) {
  const nowMs = Number(input.nowMs || Date.now());
  const symbol = String(input.symbol || "TOKEN").toUpperCase();
  const name = String(input.name || symbol);
  const reserveUsd = Math.max(0, Number(input.reserveUsd) || 0);
  const volume24hUsd = Math.max(0, Number(input.volume24hUsd) || 0);
  const priceUsd = Math.max(0, Number(input.priceUsd) || 0);
  const priceChange24h = Number(input.priceChange24h) || 0;
  const buys24h = Math.max(0, Number(input.buys24h) || 0);
  const sells24h = Math.max(0, Number(input.sells24h) || 0);
  const top10Pct =
    input.top10HolderPct !== null && input.top10HolderPct !== undefined && Number.isFinite(Number(input.top10HolderPct))
      ? Number(input.top10HolderPct)
      : null;

  const mintAuth = parseBoolAuthority(input.mintAuthority);
  const freezeAuth = parseBoolAuthority(input.freezeAuthority);
  const honeypotFlag = String(input.isHoneypot || "").toLowerCase() === "yes" || input.isHoneypot === true;

  let ageDays = null;
  if (input.poolCreatedAt) {
    const ts = Date.parse(input.poolCreatedAt);
    if (Number.isFinite(ts)) {
      ageDays = Math.max(0, (nowMs - ts) / (1000 * 60 * 60 * 24));
    }
  }

  // Known regulated stablecoins (e.g. USDC, USDY) legitimately hold compliance mint/freeze keys
  const isRegulatedIssuer =
    Boolean(input.isStablecoin) ||
    ["USDC", "USDT", "USDY", "PYUSD", "PAXG"].includes(symbol);

  const redFlags = [];
  const yellowFlags = [];
  const bullets = [];

  // 1. Cash-out ease (liquidity depth)
  let cashOutCard;
  if (reserveUsd >= 500_000) {
    cashOutCard = {
      id: "cashout",
      question: "Can you cash out easily?",
      status: "green",
      headline: "Yes — very easy to buy or sell",
      detail: `Over $${formatCompactUsd(reserveUsd)} sits ready for instant trades, so everyday amounts go through smoothly.`,
    };
    bullets.push(`Easy to exit: $${formatCompactUsd(reserveUsd)} in active trading liquidity means smooth swaps.`);
  } else if (reserveUsd >= 50_000) {
    yellowFlags.push("moderate_liquidity");
    cashOutCard = {
      id: "cashout",
      question: "Can you cash out easily?",
      status: "yellow",
      headline: "Fine for small amounts",
      detail: `About $${formatCompactUsd(reserveUsd)} is available to trade. Stick to smaller everyday amounts to avoid price slippage.`,
    };
    bullets.push(`Medium trading pool ($${formatCompactUsd(reserveUsd)}) — fine for small purchases, risky for large orders.`);
  } else {
    redFlags.push("thin_liquidity");
    cashOutCard = {
      id: "cashout",
      question: "Can you cash out easily?",
      status: "red",
      headline: "Hard to sell cleanly",
      detail: `Only $${formatCompactUsd(reserveUsd)} sits in the main trading pool. Trying to cash out could lose a big chunk of value.`,
    };
    bullets.push(`Very shallow trading pool ($${formatCompactUsd(reserveUsd)}). You could lose value just trying to sell.`);
  }

  // 2. Coin track record (pool age)
  let ageCard;
  if (ageDays !== null && ageDays >= 90) {
    const dur = formatAgeDuration(ageDays);
    ageCard = {
      id: "age",
      question: "How old is this coin?",
      status: "green",
      headline: `Established (${formatAgeHuman(ageDays)})`,
      detail: `Actively traded on Solana for ${dur}, well past the risky launch window.`,
    };
    bullets.push(`Proven track record: actively trading on Solana for ${dur}.`);
  } else if (ageDays !== null && ageDays >= 14) {
    const dur = formatAgeDuration(ageDays);
    yellowFlags.push("young_pool");
    ageCard = {
      id: "age",
      question: "How old is this coin?",
      status: "yellow",
      headline: `Still young (${formatAgeHuman(ageDays)})`,
      detail: `This trading pool launched ${dur} ago. Newer coins swing much harder than established ones.`,
    };
    bullets.push(`Relatively new (${dur} since launch) — expect sharper price swings.`);
  } else if (ageDays !== null) {
    const dur = formatAgeDuration(ageDays);
    redFlags.push("brand_new");
    ageCard = {
      id: "age",
      question: "How old is this coin?",
      status: "red",
      headline: `Brand new (${formatAgeHuman(ageDays)})`,
      detail: `Launched just ${dur} ago. Brand-new coins carry the highest risk of sudden drops or rug pulls.`,
    };
    bullets.push(`Brand-new launch (${dur} ago) — most newly launched coins drop sharply within days.`);
  } else {
    yellowFlags.push("unknown_age");
    ageCard = {
      id: "age",
      question: "How old is this coin?",
      status: "yellow",
      headline: "Launch date unclear",
      detail: "We couldn't confirm when the main Solana pool opened. Double-check the coin address before buying.",
    };
  }

  // 3. Creator control (mint / freeze / honeypot)
  let controlCard;
  if (honeypotFlag) {
    redFlags.push("honeypot");
    controlCard = {
      id: "control",
      question: "Can the creator print or freeze it?",
      status: "red",
      headline: "Warning — selling may be blocked",
      detail: "On-chain checks flagged possible honeypot behavior. Avoid buying this token.",
    };
    bullets.push("Danger: flagged as a potential honeypot where buyers cannot sell back.");
  } else if (mintAuth === "revoked" && freezeAuth === "revoked") {
    controlCard = {
      id: "control",
      question: "Can the creator print or freeze it?",
      status: "green",
      headline: "No — supply & wallets are locked",
      detail: "The creator gave up both printing and freezing keys, so nobody can secretly print extra coins or lock your wallet.",
    };
    bullets.push("Creator keys are permanently turned off — no surprise coin printing or wallet freezes.");
  } else if (isRegulatedIssuer) {
    controlCard = {
      id: "control",
      question: "Can the creator print or freeze it?",
      status: "green",
      headline: "Managed by regulated issuer",
      detail: `${name} is backed by real-world reserves, so its regulated issuer retains standard minting and compliance controls.`,
    };
    bullets.push(`Standard for ${symbol}: regulated issuer controls minting to keep 1:1 asset backing.`);
  } else if (mintAuth === "enabled" || freezeAuth === "enabled") {
    if (mintAuth === "enabled" && freezeAuth === "enabled") {
      redFlags.push("mint_and_freeze_active");
    } else {
      redFlags.push("authority_active");
    }
    const abilities = [
      mintAuth === "enabled" ? "print unlimited new coins" : null,
      freezeAuth === "enabled" ? "freeze your wallet balance" : null,
    ]
      .filter(Boolean)
      .join(" and ");
    controlCard = {
      id: "control",
      question: "Can the creator print or freeze it?",
      status: "red",
      headline: "Yes — creator still holds admin keys",
      detail: `The token creator can still ${abilities}. For everyday tokens, those controls should be turned off.`,
    };
    bullets.push(`Watch out: the creator still has permission to ${abilities}.`);
  } else {
    yellowFlags.push("unknown_control");
    controlCard = {
      id: "control",
      question: "Can the creator print or freeze it?",
      status: "yellow",
      headline: "Permissions not fully verified",
      detail: "On-chain authority metadata wasn't reported yet. Stick to tiny amounts until verified.",
    };
  }

  // 4. Today's crowd mood (24h buys vs sells + 24h price change + top holders note)
  const totalTrades = buys24h + sells24h;
  const sellShare = totalTrades > 0 ? sells24h / totalTrades : 0.5;
  let moodCard;

  if (
    !isRegulatedIssuer &&
    totalTrades >= 20 &&
    ((sellShare >= 0.68 && priceChange24h <= -8) || priceChange24h <= -25)
  ) {
    redFlags.push("heavy_selling");
    moodCard = {
      id: "mood",
      question: "Are people mostly buying or selling today?",
      status: "red",
      headline: "Heavy selling pressure today",
      detail: `${Math.round(sellShare * 100)}% of recent trades (${sells24h.toLocaleString()} sells vs ${buys24h.toLocaleString()} buys) are exits, with price ${priceChange24h.toFixed(1)}% in 24h.`,
    };
    bullets.push(`Heavy selling right now (${Math.round(sellShare * 100)}% sells) — prices can fall further quickly.`);
  } else if (totalTrades < 10) {
    yellowFlags.push("quiet_trading");
    moodCard = {
      id: "mood",
      question: "Are people mostly buying or selling today?",
      status: "yellow",
      headline: "Very quiet trading today",
      detail: `Only ${totalTrades} trades recorded in the last 24 hours ($${formatCompactUsd(volume24hUsd)} volume).`,
    };
    bullets.push(`Low daily activity (${totalTrades} trades today), so quotes may lag slightly.`);
  } else if (
    Math.abs(priceChange24h) >= 12 ||
    (!isRegulatedIssuer && sellShare >= 0.6)
  ) {
    yellowFlags.push("choppy_mood");
    moodCard = {
      id: "mood",
      question: "Are people mostly buying or selling today?",
      status: "yellow",
      headline: priceChange24h < 0 ? "Bumpy — moving fast today" : "Fast-moving — lots of action",
      detail: `${buys24h.toLocaleString()} buys vs ${sells24h.toLocaleString()} sells today (${priceChange24h >= 0 ? "+" : ""}${priceChange24h.toFixed(1)}% over 24h).`,
    };
    bullets.push(`Active swings today (${priceChange24h >= 0 ? "+" : ""}${priceChange24h.toFixed(1)}% in 24h) — don't spend more than you're comfortable seeing fluctuate.`);
  } else {
    moodCard = {
      id: "mood",
      question: "Are people mostly buying or selling today?",
      status: "green",
      headline: isRegulatedIssuer
        ? "Steady price · normal everyday flow"
        : sellShare <= 0.48
          ? "Healthy buying interest"
          : "Balanced everyday trading",
      detail: `${buys24h.toLocaleString()} buys and ${sells24h.toLocaleString()} sells in the last 24 hours ($${formatCompactUsd(volume24hUsd)} traded).`,
    };
    bullets.push(`Healthy daily activity: ${buys24h.toLocaleString()} buys and ${sells24h.toLocaleString()} sells in the past 24 hours.`);
  }

  // Optional whale concentration warning (skip for known exchange/treasury blue-chips with gtVerified + >$1M liquidity)
  if (top10Pct !== null && top10Pct >= 75 && !input.gtVerified && reserveUsd < 500_000) {
    yellowFlags.push("whale_concentration");
    bullets.push(`Top 10 wallets hold ${top10Pct.toFixed(0)}% of supply — one big holder selling could move the price sharply.`);
  }

  // Determine overall traffic-light verdict
  let verdict;
  if (redFlags.length >= 1) {
    verdict = {
      color: "red",
      badge: "RED · Risky — Think Twice",
      shortTitle: "Risky — Think Twice",
      summary: `${name} (${symbol}) triggered ${redFlags.length} major warning${redFlags.length > 1 ? "s" : ""}. Be extra careful before swapping real money into it.`,
    };
  } else if (yellowFlags.length >= 1) {
    verdict = {
      color: "yellow",
      badge: "YELLOW · Heads Up",
      shortTitle: "Heads Up",
      summary: `${name} (${symbol}) looks tradeable for small amounts, but has ${yellowFlags.length} thing${yellowFlags.length > 1 ? "s" : ""} worth noticing first.`,
    };
  } else {
    verdict = {
      color: "green",
      badge: "GREEN · Looks Good",
      shortTitle: "Looks Good",
      summary: `${name} (${symbol}) has deep liquidity, a solid Solana track record, and clean on-chain safety checks.`,
    };
  }

  return {
    address: input.address,
    symbol,
    name,
    priceUsd,
    reserveUsd,
    volume24hUsd,
    priceChange24h: Number(priceChange24h.toFixed(2)),
    ageDays: ageDays !== null ? Number(ageDays.toFixed(1)) : null,
    ageLabel: formatAgeHuman(ageDays),
    gtScore: input.gtScore != null ? Math.round(Number(input.gtScore)) : null,
    holdersCount: input.holdersCount ?? null,
    top10HolderPct: top10Pct,
    verdict,
    cards: [cashOutCard, ageCard, controlCard, moodCard],
    bullets: bullets.slice(0, 4),
    flags: { red: redFlags, yellow: yellowFlags },
  };
}
