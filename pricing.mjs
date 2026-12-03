// Public-marketing-only pricing logic. No payment or private user data.
export const PLAN_INR = Object.freeze({monthly: 199, annual: 1499});
export const YEARLY_SAVING_INR = 199 * 12 - PLAN_INR.annual;

export function identifyCountryCurrency(response) {
  if (!response || typeof response !== 'object') return null;
  const code = typeof response.countryCode === 'string'
    ? response.countryCode.toUpperCase() : null;
  const currencies = response.country?.currencies;
  const first = Array.isArray(currencies) ? currencies[0] : null;
  const currency = typeof first?.code === 'string' && /^[A-Z]{3}$/.test(first.code)
    ? first.code : null;
  const name = typeof response.country?.name === 'string'
    ? response.country.name : null;
  if (!code || !/^[A-Z]{2}$/.test(code)) return null;
  return {countryCode:code,currencyCode:currency,countryName:name};
}

export function priceInCurrency(amountINR, currency, rates) {
  if (!Number.isFinite(amountINR) || amountINR <= 0) return null;
  if (currency === 'INR') return amountINR;
  if (!/^[A-Z]{3}$/.test(currency || '')) return null;
  const rate = rates?.[currency];
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return null;
  }
  return Math.round(amountINR * rate * 100) / 100;
}

export function percentAnnualSaving() {
  return Math.round(YEARLY_SAVING_INR / (PLAN_INR.monthly * 12) * 100);
}

export function safeSampleName(raw) {
  const cleaned = String(raw || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 22);
  return cleaned || 'Little One';
}

export function storeLandingUrl(store) {
  if (store !== 'android' && store !== 'ios') return null;
  return 'https://onceupon.co.in/download/?store=' + store;
}
