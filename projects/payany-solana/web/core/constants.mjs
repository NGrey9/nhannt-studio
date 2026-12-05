/**
 * PayAny canonical currencies, Solana payment tokens, and real-world merchant presets.
 * Zero external dependencies — shared identically between Node tests and browser UI.
 */

export const COINGECKO_ATTRIBUTION = Object.freeze({
  label: "Data by CoinGecko API",
  url: "https://www.coingecko.com/en/api",
});

export const SUPPORTED_CURRENCIES = Object.freeze([
  {
    code: "EUR",
    vsKey: "eur",
    symbol: "€",
    name: "Euro",
    flag: "🇪🇺",
    decimals: 2,
    locale: "de-DE",
    symbolPosition: "prefix",
    region: "Europe",
  },
  {
    code: "GBP",
    vsKey: "gbp",
    symbol: "£",
    name: "British Pound",
    flag: "🇬🇧",
    decimals: 2,
    locale: "en-GB",
    symbolPosition: "prefix",
    region: "United Kingdom",
  },
  {
    code: "CAD",
    vsKey: "cad",
    symbol: "C$",
    name: "Canadian Dollar",
    flag: "🇨🇦",
    decimals: 2,
    locale: "en-CA",
    symbolPosition: "prefix",
    region: "Canada",
  },
  {
    code: "AUD",
    vsKey: "aud",
    symbol: "A$",
    name: "Australian Dollar",
    flag: "🇦🇺",
    decimals: 2,
    locale: "en-AU",
    symbolPosition: "prefix",
    region: "Australia",
  },
  {
    code: "MYR",
    vsKey: "myr",
    symbol: "RM",
    name: "Malaysian Ringgit",
    flag: "🇲🇾",
    decimals: 2,
    locale: "en-MY",
    symbolPosition: "prefix",
    region: "Malaysia",
  },
  {
    code: "NGN",
    vsKey: "ngn",
    symbol: "₦",
    name: "Nigerian Naira",
    flag: "🇳🇬",
    decimals: 0,
    locale: "en-NG",
    symbolPosition: "prefix",
    region: "Nigeria",
  },
  {
    code: "PHP",
    vsKey: "php",
    symbol: "₱",
    name: "Philippine Peso",
    flag: "🇵🇭",
    decimals: 2,
    locale: "en-PH",
    symbolPosition: "prefix",
    region: "Philippines",
  },
  {
    code: "VND",
    vsKey: "vnd",
    symbol: "₫",
    name: "Vietnamese Dong",
    flag: "🇻🇳",
    decimals: 0,
    locale: "vi-VN",
    symbolPosition: "suffix",
    region: "Vietnam",
  },
  {
    code: "JPY",
    vsKey: "jpy",
    symbol: "¥",
    name: "Japanese Yen",
    flag: "🇯🇵",
    decimals: 0,
    locale: "ja-JP",
    symbolPosition: "prefix",
    region: "Japan",
  },
  {
    code: "USD",
    vsKey: "usd",
    symbol: "$",
    name: "US Dollar",
    flag: "🇺🇸",
    decimals: 2,
    locale: "en-US",
    symbolPosition: "prefix",
    region: "United States",
  },
]);

export const CURRENCY_MAP = Object.freeze(
  Object.fromEntries(SUPPORTED_CURRENCIES.map((c) => [c.code, c]))
);

/**
 * 10 canonical Solana payment tokens with verified mainnet SPL mint addresses
 * and CoinGecko API v3 coin IDs.
 */
export const CANONICAL_TOKENS = Object.freeze([
  {
    symbol: "USDC",
    name: "USD Coin",
    coingeckoId: "usd-coin",
    mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    decimals: 6,
    isNative: false,
    isStable: true,
    accent: "#2775CA",
    tagline: "Digital dollar · Zero price wobble",
  },
  {
    symbol: "SOL",
    name: "Solana",
    coingeckoId: "solana",
    mint: "So11111111111111111111111111111111111111112",
    decimals: 9,
    isNative: true,
    isStable: false,
    accent: "#14B8A6",
    tagline: "Native Solana · Deepest liquidity",
  },
  {
    symbol: "JUP",
    name: "Jupiter",
    coingeckoId: "jupiter-exchange-solana",
    mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    decimals: 6,
    isNative: false,
    isStable: false,
    accent: "#10B981",
    tagline: "Popular Solana ecosystem token",
  },
  {
    symbol: "BONK",
    name: "Bonk",
    coingeckoId: "bonk",
    mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    decimals: 5,
    isNative: false,
    isStable: false,
    accent: "#F59E0B",
    tagline: "Community favorite · Fast swap",
  },
  {
    symbol: "RAY",
    name: "Raydium",
    coingeckoId: "raydium",
    mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R",
    decimals: 6,
    isNative: false,
    isStable: false,
    accent: "#3B82F6",
    tagline: "Established Solana liquidity token",
  },
  {
    symbol: "WIF",
    name: "dogwifhat",
    coingeckoId: "dogwifcoin",
    mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
    decimals: 6,
    isNative: false,
    isStable: false,
    accent: "#D97706",
    tagline: "High-activity meme coin",
  },
  {
    symbol: "JTO",
    name: "Jito",
    coingeckoId: "jito-governance-token",
    mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL",
    decimals: 9,
    isNative: false,
    isStable: false,
    accent: "#059669",
    tagline: "Solana staking governance token",
  },
  {
    symbol: "ORCA",
    name: "Orca",
    coingeckoId: "orca",
    mint: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE",
    decimals: 6,
    isNative: false,
    isStable: false,
    accent: "#EA580C",
    tagline: "Consumer-friendly Solana DEX token",
  },
  {
    symbol: "PAXG",
    name: "PAX Gold",
    coingeckoId: "pax-gold",
    mint: "5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW",
    decimals: 8,
    isNative: false,
    isStable: false,
    accent: "#CA8A04",
    tagline: "Gold-backed token · Thinner Solana pool",
  },
  {
    symbol: "USDY",
    name: "Ondo US Dollar Yield",
    coingeckoId: "ondo-us-dollar-yield",
    mint: "A1KLoBrKBde8Ty9qtNQUtq3C2ortoC3u7twggz7sEto6",
    decimals: 6,
    isNative: false,
    isStable: true,
    accent: "#0F766E",
    tagline: "Yield-bearing dollar token",
  },
]);

export const TOKEN_MAP = Object.freeze(
  Object.fromEntries(CANONICAL_TOKENS.map((t) => [t.symbol, t]))
);

export const TOKEN_BY_MINT = Object.freeze(
  Object.fromEntries(CANONICAL_TOKENS.map((t) => [t.mint, t]))
);

/**
 * Tactile everyday merchant presets spanning global local currencies.
 */
export const MERCHANT_PRESETS = Object.freeze([
  {
    id: "saigon-coffee",
    label: "Saigon Specialty Coffee",
    city: "Ho Chi Minh City",
    currency: "VND",
    amount: 185000,
    memo: "2x Phin Sua Da & Croissant · Table 4",
    recipient: "H6ARHf6YXhGYeQfUzQNGk6rDNnLBQKrenN712K4AQJEG",
    suggestedToken: "JUP",
  },
  {
    id: "manila-design",
    label: "Manila Design Sprint",
    city: "Makati, Manila",
    currency: "PHP",
    amount: 8500,
    memo: "Brand kit deposit — Invoice #204",
    recipient: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    suggestedToken: "SOL",
  },
  {
    id: "london-bakery",
    label: "London Sourdough Bakery",
    city: "Shoreditch, London",
    currency: "GBP",
    amount: 18.5,
    memo: "Country loaf, flat white & cardamom bun",
    recipient: "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
    suggestedToken: "USDC",
  },
  {
    id: "lagos-freelance",
    label: "Lagos Freelance Milestone",
    city: "Lekki, Lagos",
    currency: "NGN",
    amount: 95000,
    memo: "Mobile UI prototype — Milestone 1",
    recipient: "GThUX1Atko4tqhN2NaiTazWSeFWMuiUiswQrunPiLaEZ",
    suggestedToken: "BONK",
  },
  {
    id: "kl-cowork",
    label: "KL Co-Working Day Pass",
    city: "Bangsar, Kuala Lumpur",
    currency: "MYR",
    amount: 65,
    memo: "Hot desk + fast Wi-Fi + espresso",
    recipient: "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T",
    suggestedToken: "RAY",
  },
  {
    id: "berlin-vintage",
    label: "Berlin Vinyl & Cafe",
    city: "Kreuzberg, Berlin",
    currency: "EUR",
    amount: 42.9,
    memo: "2x Vinyl LPs + oat cappuccino",
    recipient: "5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1",
    suggestedToken: "USDY",
  },
]);

export function formatFiat(amount, currencyCode) {
  const cur = CURRENCY_MAP[String(currencyCode || "USD").toUpperCase()] || CURRENCY_MAP.USD;
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${cur.symbol}0`;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: cur.decimals,
    maximumFractionDigits: cur.decimals,
  }).format(num);
  return cur.symbolPosition === "suffix"
    ? `${formatted} ${cur.symbol}`
    : `${cur.symbol}${formatted}`;
}

export function formatTokenAmount(amount, symbol = "") {
  const num = Number(amount);
  if (!Number.isFinite(num) || num === 0) return symbol ? `0 ${symbol}` : "0";
  const abs = Math.abs(num);
  let maxDecimals = 4;
  if (abs >= 10000) maxDecimals = 0;
  else if (abs >= 100) maxDecimals = 2;
  else if (abs >= 1) maxDecimals = 4;
  else if (abs >= 0.01) maxDecimals = 5;
  else maxDecimals = 6;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(num);
  return symbol ? `${formatted} ${symbol}` : formatted;
}
