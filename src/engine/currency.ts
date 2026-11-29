export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'JPY' | 'CNY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rate: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', rate: 1 },
  { code: 'INR', symbol: '₹', rate: 85 },
  { code: 'EUR', symbol: '€', rate: 0.92 },
  { code: 'GBP', symbol: '£', rate: 0.79 },
  { code: 'JPY', symbol: '¥', rate: 152 },
  { code: 'CNY', symbol: '¥', rate: 7.25 },
];

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

function roundNice(val: number): number {
  if (val === 0) return 0;
  if (val >= 10000) return Math.round(val / 500) * 500;
  if (val >= 1000) return Math.round(val / 50) * 50;
  if (val >= 100) return Math.round(val / 10) * 10;
  return Math.round(val);
}

export function formatAmount(usd: number, code: CurrencyCode): string {
  const cfg = getCurrencyConfig(code);
  const converted = roundNice(usd * cfg.rate);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export function convertUsdText(text: string, code: CurrencyCode): string {
  if (code === 'USD') return text;
  // Matches $1,200 or $45
  return text.replace(/\$(\d[\d,]*)/g, (_, numStr: string) => {
    const usd = Number(numStr.replace(/,/g, ''));
    return Number.isNaN(usd) ? `$${numStr}` : formatAmount(usd, code);
  });
}
