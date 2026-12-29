/*!
 * Finboard — Display preferences (currency + locale)
 * src/lib/prefs.ts
 *
 * One small store for the formatting preferences chosen in Settings. Amounts in
 * the engine and in saved scenarios are always kept in USD base units; this
 * module converts them for display and formats them with Intl.NumberFormat in
 * the active currency and locale.
 *
 * Conversion uses a static sample rate table (units per 1 USD) — replace the
 * CURRENCIES rates with a live feed in production.
 */

export interface CurrencyDef {
  code: string;
  label: string;
  symbol: string;
  /** Sample units of this currency per 1 USD. */
  rate: number;
  /** Currencies normally shown without minor units. */
  zeroDecimal?: boolean;
}

export const CURRENCIES: CurrencyDef[] = [
  { code: "USD", label: "US Dollar", symbol: "$", rate: 1 },
  { code: "EUR", label: "Euro", symbol: "€", rate: 0.92 },
  { code: "GBP", label: "British Pound", symbol: "£", rate: 0.79 },
  { code: "JPY", label: "Japanese Yen", symbol: "¥", rate: 156.0, zeroDecimal: true },
  { code: "KRW", label: "Korean Won", symbol: "₩", rate: 1380, zeroDecimal: true },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$", rate: 1.38 },
  { code: "AUD", label: "Australian Dollar", symbol: "A$", rate: 1.53 },
  { code: "CHF", label: "Swiss Franc", symbol: "Fr", rate: 0.89 },
  { code: "SGD", label: "Singapore Dollar", symbol: "S$", rate: 1.34 },
  { code: "INR", label: "Indian Rupee", symbol: "₹", rate: 84.5 },
  { code: "CNY", label: "Chinese Yuan", symbol: "¥", rate: 7.25 },
];

export const CURRENCY_MAP: Record<string, CurrencyDef> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c]),
);

export const LOCALES: { value: string; label: string }[] = [
  { value: "en-US", label: "English (United States)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "de-DE", label: "German (Germany)" },
  { value: "fr-FR", label: "French (France)" },
  { value: "es-ES", label: "Spanish (Spain)" },
  { value: "ko-KR", label: "Korean (South Korea)" },
  { value: "ja-JP", label: "Japanese (Japan)" },
  { value: "en-AU", label: "English (Australia)" },
  { value: "en-CA", label: "English (Canada)" },
  { value: "en-IN", label: "English (India)" },
];

export interface DisplayPrefs {
  /** ISO 4217 code from CURRENCIES. */
  currency: string;
  /** BCP 47 locale from LOCALES — controls separators, symbol placement and dates. */
  locale: string;
}

export const PREFS_KEY = "finboard.prefs.v1";
export const PREFS_EVENT = "finboard:prefs-changed";
export const DEFAULT_PREFS: DisplayPrefs = { currency: "USD", locale: "en-US" };

let active: DisplayPrefs = { ...DEFAULT_PREFS };

export function normalizePrefs(input: unknown): DisplayPrefs {
  const raw = (input && typeof input === "object" ? input : {}) as Partial<DisplayPrefs>;
  const currency = typeof raw.currency === "string" && CURRENCY_MAP[raw.currency] ? raw.currency : DEFAULT_PREFS.currency;
  const locale = typeof raw.locale === "string" && LOCALES.some((l) => l.value === raw.locale) ? raw.locale : DEFAULT_PREFS.locale;
  return { currency, locale };
}

/** Active prefs for formatting functions called outside React (registry, charts…). */
export function getPrefs(): DisplayPrefs {
  return active;
}

/** Apply prefs, persist to localStorage and notify subscribed components. */
export function setPrefs(next: Partial<DisplayPrefs>): DisplayPrefs {
  active = normalizePrefs({ ...active, ...next });
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(active));
    } catch {
      /* private mode — prefs still apply for the session */
    }
    window.dispatchEvent(new CustomEvent<DisplayPrefs>(PREFS_EVENT, { detail: active }));
  }
  return active;
}

/** Read saved prefs from localStorage into the active state. */
export function loadPrefs(): DisplayPrefs {
  if (typeof window === "undefined") return active;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) active = normalizePrefs(JSON.parse(raw));
  } catch {
    /* ignore malformed or blocked storage */
  }
  return active;
}

export function resetPrefs(): DisplayPrefs {
  active = { ...DEFAULT_PREFS };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PREFS_KEY);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent<DisplayPrefs>(PREFS_EVENT, { detail: active }));
  }
  return active;
}

export function currencyRate(code: string = active.currency): number {
  return CURRENCY_MAP[code]?.rate ?? 1;
}

export function currencySymbol(code: string = active.currency): string {
  return CURRENCY_MAP[code]?.symbol ?? "$";
}

export function isZeroDecimal(code: string): boolean {
  return Boolean(CURRENCY_MAP[code]?.zeroDecimal);
}

/** Convert a USD-base amount into the given display currency (default: active). */
export function convertFromUsd(usd: number, code: string = active.currency): number {
  const n = Number(usd);
  if (!Number.isFinite(n)) return 0;
  return n * currencyRate(code);
}

/** Convert an amount typed in the display currency back into the USD base. */
export function convertToUsd(value: number, code: string = active.currency): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const rate = currencyRate(code);
  if (!rate) return n;
  return Math.round((n / rate) * 100) / 100;
}

/** Round a display-currency amount to sensible precision (integers for KRW/JPY). */
export function roundDisplayAmount(value: number, code: string = active.currency): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  if (isZeroDecimal(code)) return Math.round(n);
  return Math.round(n * 100) / 100;
}

/** USD base → display currency, rounded for an input field. */
export function toDisplayInput(usd: number, code: string = active.currency): number {
  return roundDisplayAmount(convertFromUsd(usd, code), code);
}

function safeFormat(format: () => string, fallback: () => string): string {
  try {
    return format();
  } catch {
    return fallback();
  }
}

/**
 * Format a USD-base amount in the active display currency + locale.
 * `decimals` is the number of minor units requested (ignored for KRW/JPY, which always show whole units).
 */
export function formatDisplayMoney(
  usd: number,
  options: { decimals?: number; currency?: string; locale?: string } = {},
): string {
  const code = options.currency || active.currency;
  const locale = options.locale || active.locale;
  const decimals = isZeroDecimal(code) ? 0 : (options.decimals ?? 0);
  const value = convertFromUsd(usd, code);
  const def = CURRENCY_MAP[code];
  return safeFormat(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(value),
    () => `${def?.symbol ?? "$"}${value.toFixed(decimals)}`,
  );
}

/** Format an amount that is already denominated in `currency` (no conversion — e.g. currency converter results). */
export function formatAmount(
  value: number,
  currency: string,
  options: { decimals?: number; locale?: string } = {},
): string {
  const locale = options.locale || active.locale;
  const decimals = isZeroDecimal(currency) ? 0 : (options.decimals ?? 0);
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  const def = CURRENCY_MAP[currency];
  return safeFormat(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(n),
    () => `${n < 0 ? "-" : ""}${def?.symbol ?? ""}${Math.abs(n).toFixed(decimals)}`,
  );
}

/** Compact money for chart legends/axes: $12.4K, ₩127M … (converted from USD base). */
export function compactDisplayMoney(usd: number, options: { currency?: string; locale?: string } = {}): string {
  const code = options.currency || active.currency;
  const locale = options.locale || active.locale;
  const value = convertFromUsd(usd, code);
  return safeFormat(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: code,
        notation: "compact",
        minimumFractionDigits: 0,
        maximumFractionDigits: 1,
      }).format(value),
    () => `${currencySymbol(code)}${Math.round(value)}`,
  );
}

export function formatDisplayNumber(value: number, options: { decimals?: number; locale?: string } = {}): string {
  const locale = options.locale || active.locale;
  const decimals = options.decimals === undefined ? 0 : options.decimals;
  const n = Number.isFinite(Number(value)) ? Number(value) : 0;
  return safeFormat(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(n),
    () => n.toFixed(decimals),
  );
}

export function formatDisplayPercent(value: number, options: { decimals?: number; locale?: string } = {}): string {
  const decimals = options.decimals === undefined ? 1 : options.decimals;
  return `${formatDisplayNumber(value, { decimals, locale: options.locale })}%`;
}

export function formatDisplayDate(iso: string | Date, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  if (!Number.isFinite(date.getTime())) return "";
  return safeFormat(
    () => new Intl.DateTimeFormat(active.locale, options).format(date),
    () => date.toLocaleDateString("en-US", options),
  );
}

/** A human sample of the current prefs for the Settings preview card. */
export function prefsPreview(prefs: DisplayPrefs = active): { money: string; number: string; date: string } {
  const locale = prefs.locale;
  const currency = prefs.currency;
  return {
    money: formatAmount(12345.67, currency, { decimals: 2, locale }),
    number: formatDisplayNumber(1234567.89, { decimals: 2, locale }),
    date: formatDisplayDate("2026-12-29T09:00:00.000Z", { weekday: "short", year: "numeric", month: "long", day: "numeric" })
      .replace(/^.*?, /, ""),
  };
}
