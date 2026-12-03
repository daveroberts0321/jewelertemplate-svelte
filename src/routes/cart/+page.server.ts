import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { storePost } from '$lib/server/api';
import { readCart, readCoupon, toApiLines, writeCart, writeCoupon, MAX_QUANTITY } from '$lib/server/cart';
import type { PricedCart } from '$lib/types';

/** The bag always shows prices calculated by the API, never stored ones. */
export const load: PageServerLoad = async (event) => {
	const lines = readCart(event.cookies);
	const couponCode = readCoupon(event.cookies);
	if (lines.length === 0) return { cart: null, couponCode, unavailable: false };
	const priced = await storePost<PricedCart>(event, '/cart', { lines: toApiLines(lines), couponCode });
	return { cart: priced.ok ? priced.data : null, couponCode, unavailable: !priced.ok };
};

/** Reads the hidden `index` field that says which bag line a button refers to. */
function lineIndex(form: FormData, count: number): number | null {
	const index = Number(form.get('index'));
	return Number.isInteger(index) && index >= 0 && index < count ? index : null;
}

export const actions: Actions = {
	/** Change a line's quantity (0 removes it). */
	update: async ({ request, cookies }) => {
		const form = await request.formData();
		const lines = readCart(cookies);
		const index = lineIndex(form, lines.length);
		if (index === null) return fail(400, { message: 'That item is no longer in your bag.' });
		const quantity = Math.min(Math.max(Math.trunc(Number(form.get('quantity')) || 0), 0), MAX_QUANTITY);
		if (quantity === 0) lines.splice(index, 1);
		else lines[index].q = quantity;
		writeCart(cookies, lines);
	},

	/** Remove one line. */
	remove: async ({ request, cookies }) => {
		const form = await request.formData();
		const lines = readCart(cookies);
		const index = lineIndex(form, lines.length);
		if (index !== null) lines.splice(index, 1);
		writeCart(cookies, lines);
	},

	/** Save a promo code; the next load shows whether it applies. A blank code clears it. */
	coupon: async ({ request, cookies }) => {
		const form = await request.formData();
		const code = String(form.get('code') ?? '').trim().toUpperCase().slice(0, 30);
		writeCoupon(cookies, code);
	},

	/** Create the order and send the shopper to Stripe Checkout. */
	checkout: async (event) => {
		const form = await event.request.formData();
		const email = String(form.get('email') ?? '').trim();
		// "ship" or "pickup"; the API only accepts pickup for stores with a physical storefront.
		const fulfillment = form.get('fulfillment') === 'pickup' ? 'pickup' : 'ship';
		const lines = readCart(event.cookies);
		if (lines.length === 0) return fail(400, { message: 'Your bag is empty.', email });
		const result = await storePost<{ url: string }>(event, '/checkout', {
			lines: toApiLines(lines),
			couponCode: readCoupon(event.cookies),
			email,
			fulfillment
		});
		if (!result.ok || !result.data?.url) {
			return fail(result.status, { message: result.data?.error ?? 'Checkout is unavailable right now.', email });
		}
		// The bag is cleared on the success page, so "back" from Stripe keeps it intact.
		redirect(303, result.data.url);
	}
};
