/** Money is stored as integer cents to avoid floating-point drift; the API speaks decimal amounts. */
export const toCents = (amount: number) => Math.round(amount * 100);
export const fromCents = (cents: number) => cents / 100;
