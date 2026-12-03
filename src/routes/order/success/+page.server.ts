import type { PageServerLoad } from './$types';
import { clearCart } from '$lib/server/cart';

/**
 * Stripe sends shoppers here after paying. The order itself is confirmed by the signed
 * Stripe webhook in jewelercloud, not by this page; this page only empties the bag.
 */
export const load: PageServerLoad = async ({ cookies }) => {
	clearCart(cookies);
	return {};
};
