export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', label: 'INR ₹', symbol: '₹', rateFromUSD: 1, roundTo: 1 },
  USD: { code: 'USD', label: 'USD $', symbol: '$', rateFromUSD: 85, roundTo: 1 },
  PKR: { code: 'PKR', label: 'PKR Rs', symbol: 'Rs ', rateFromUSD: 3.3, roundTo: 50 },
  GBP: { code: 'GBP', label: 'GBP £', symbol: '£', rateFromUSD: 105, roundTo: 1 },
};

export function formatPrice(amountINR: number, currency: CurrencyCode): string {
  if (currency === 'INR') {
    return `₹${amountINR.toLocaleString('en-IN')}`;
  }
  if (currency === 'USD') {
    return `$${Math.max(2, Math.round(amountINR / 85))}`;
  }
  if (currency === 'GBP') {
    return `£${Math.max(1, Math.round(amountINR / 105))}`;
  }
  const pkr = Math.round((amountINR * 3.3) / 50) * 50;
  return `Rs ${Math.max(300, pkr).toLocaleString('en-US')}`;
}