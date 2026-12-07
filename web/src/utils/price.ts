import type { Currency, ExchangeRate } from '../types';

// D9: prices live in UAH. Other currencies are display only, rounded to whole units and marked "≈".
// Without a rate for `currency` the price is shown in UAH, so a missing rate never hides a price.
export function formatPrice(uah: string | number, currency: Currency, rates: ExchangeRate[]): string {
  const value = Number(uah);
  const rate = rates.find((r) => r.currency === currency);
  if (currency === 'UAH' || !rate) {
    return `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} UAH`;
  }
  return `≈ ${Math.round(value / Number(rate.rate_to_uah)).toLocaleString()} ${currency}`;
}

export function currencyHint(uah: string | number, currency: Currency, rates: ExchangeRate[]): string {
  return currency !== 'UAH' && rates.some((r) => r.currency === currency)
    ? ` (${formatPrice(uah, currency, rates)})`
    : '';
}
