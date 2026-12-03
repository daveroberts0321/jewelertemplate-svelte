import type { PageServerLoad } from './$types';
import type { CategoryTile } from '$lib/types';

/**
 * Home page data: category tiles (count + picture) and the newest pieces.
 * The catalog comes from the layout load; nothing is fetched again here.
 */
export const load: PageServerLoad = async ({ parent }) => {
	const { categories, products } = await parent();

	// 1. One tile per top-level category, counting products in its subcategories too
	const tiles: CategoryTile[] = categories
		.filter((category) => !category.parentId)
		.map((category) => {
			const ids = new Set([category.id, ...categories.filter((c) => c.parentId === category.id).map((c) => c.id)]);
			const items = products.filter((p) => p.categoryId && ids.has(p.categoryId));
			return { ...category, count: items.length, imageId: items.find((p) => p.imageId)?.imageId ?? null };
		})
		.filter((tile) => tile.count > 0);

	// 2. Products arrive newest first, so the first few are "new arrivals"
	const arrivals = products.slice(0, 8);

	// 3. The hero shows the newest piece that has a photo
	const featured = products.find((p) => p.imageId && p.available) ?? null;
	const focus = products.find((p) => p.imageId && p.id !== featured?.id && p.available) ?? null;

	return { tiles, arrivals, featured, focus };
};
