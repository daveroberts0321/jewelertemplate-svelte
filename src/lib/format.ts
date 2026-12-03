const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** 12345 → "$123.45" */
export function money(cents: number): string {
	return usd.format(cents / 100);
}

/** A card's price label: the price, or a polite fallback while the metal price is unavailable. */
export function priceLabel(cents: number | null): string {
	return cents === null ? 'Price on request' : money(cents);
}
