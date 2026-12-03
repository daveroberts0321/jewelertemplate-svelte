import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { storeJSON, storePost } from '$lib/server/api';
import { addLine, readCart, toApiLines, writeCart, MAX_QUANTITY } from '$lib/server/cart';
import type { CatalogItem, OptionGroup, PricedCart } from '$lib/types';

/**
 * Product page data: the product with all images and option groups, plus up to 4
 * related pieces (same category first, then the newest others) from the layout's catalog.
 */
export const load: PageServerLoad = async (event) => {
	const [detail, { products }] = await Promise.all([
		storeJSON<{ product: CatalogItem; images: { id: string; altText: string | null }[]; options: OptionGroup[] }>(
			event,
			`/products/${encodeURIComponent(event.params.id)}`
		),
		event.parent()
	]);
	const others = products.filter((p) => p.id !== detail.product.id);
	const sameCategory = others.filter((p) => p.categoryId && p.categoryId === detail.product.categoryId);
	const related = [...sameCategory, ...others.filter((p) => !sameCategory.includes(p))].slice(0, 4);
	return { ...detail, related };
};

export const actions: Actions = {
	/**
	 * Add to bag. Each option group is a <select name="option-<groupId>">.
	 * The API prices just this line first, so a missing ring size or a sold-out piece is
	 * reported here instead of later in the bag.
	 */
	add: async (event) => {
		// 1. Read quantity and chosen options from the form
		const form = await event.request.formData();
		const quantity = Math.min(Math.max(Number(form.get('quantity')) || 1, 1), MAX_QUANTITY);
		const optionValueIds: string[] = [];
		for (const [name, value] of form) {
			if (name.startsWith('option-') && typeof value === 'string' && value) optionValueIds.push(value);
		}
		const line = { p: event.params.id, q: quantity, o: optionValueIds };

		// 2. Validate with the API
		const check = await storePost<PricedCart>(event, '/cart', { lines: toApiLines([line]) });
		if (!check.ok || !check.data) return fail(503, { message: 'Please try again in a moment.' });
		const problem = check.data.lines[0]?.error;
		if (problem) return fail(400, { message: problem });

		// 3. Save to the cookie and go to the bag
		writeCart(event.cookies, addLine(readCart(event.cookies), line));
		redirect(303, '/cart');
	}
};
