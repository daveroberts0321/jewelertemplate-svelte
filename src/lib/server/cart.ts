import type { Cookies } from '@sveltejs/kit';

/**
 * The cart lives in a cookie on the store's own domain, so the Worker stays stateless.
 * It only holds IDs and quantities; prices always come from the API (cart.go).
 *   p = productId, q = quantity, o = chosen option value IDs
 */
export interface CookieLine {
	p: string;
	q: number;
	o: string[];
}

const CART = 'jc_cart';
const COUPON = 'jc_coupon';
const MAX_LINES = 15; // must match maxCartLines in cart.go
export const MAX_QUANTITY = 10; // must match maxLineQuantity in cart.go
const cookieOptions = { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 } as const;

/** Reads and sanity-checks the cart cookie; anything malformed becomes an empty bag. */
export function readCart(cookies: Cookies): CookieLine[] {
	try {
		const parsed = JSON.parse(cookies.get(CART) ?? '[]');
		if (!Array.isArray(parsed)) return [];
		return parsed
			.filter((line) => typeof line?.p === 'string' && Number.isInteger(line?.q) && Array.isArray(line?.o))
			.slice(0, MAX_LINES);
	} catch {
		return [];
	}
}

/** Saves the cart cookie (30 days). */
export function writeCart(cookies: Cookies, lines: CookieLine[]) {
	cookies.set(CART, JSON.stringify(lines.slice(0, MAX_LINES)), cookieOptions);
}

/** Adds a line, or raises the quantity of an identical line (same product + options). */
export function addLine(lines: CookieLine[], line: CookieLine): CookieLine[] {
	const key = (l: CookieLine) => l.p + '|' + [...l.o].sort().join(',');
	const existing = lines.find((l) => key(l) === key(line));
	if (existing) {
		existing.q = Math.min(existing.q + line.q, MAX_QUANTITY);
		return lines;
	}
	return [...lines, line];
}

/** Cookie lines → the {productId, quantity, optionValueIds} shape the API expects. */
export function toApiLines(lines: CookieLine[]) {
	return lines.map((l) => ({ productId: l.p, quantity: l.q, optionValueIds: l.o }));
}

/** The saved promo code, or ''. */
export function readCoupon(cookies: Cookies): string {
	return cookies.get(COUPON) ?? '';
}

/** Saves a promo code; a blank code clears it. */
export function writeCoupon(cookies: Cookies, code: string) {
	if (code) cookies.set(COUPON, code, cookieOptions);
	else cookies.delete(COUPON, { path: '/' });
}

/** Empties the bag and promo code (called after a successful payment). */
export function clearCart(cookies: Cookies) {
	cookies.delete(CART, { path: '/' });
	cookies.delete(COUPON, { path: '/' });
}
