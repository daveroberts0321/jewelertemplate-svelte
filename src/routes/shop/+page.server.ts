import type { PageServerLoad } from './$types';

const PER_PAGE = 24;
const SORTS = ['newest', 'price-asc', 'price-desc', 'name'] as const;
type Sort = (typeof SORTS)[number];

/**
 * Shop page: filters the catalog by ?category=<slug>, ?q=<search>, sorts by ?sort=, and pages by ?page=.
 * All of it happens here on the server from the layout's catalog, so it works without JavaScript.
 */
export const load: PageServerLoad = async ({ parent, url }) => {
	const { categories, products } = await parent();

	// 1. Read and clean the query string
	const slug = url.searchParams.get('category') ?? '';
	const q = (url.searchParams.get('q') ?? '').trim().slice(0, 60);
	const requested = url.searchParams.get('sort') as Sort;
	const sort: Sort = SORTS.includes(requested) ? requested : 'newest';

	// 2. Category filter (a parent category includes its subcategories)
	const selected = categories.find((category) => category.slug === slug) ?? null;
	const subcategories = selected ? categories.filter((c) => c.parentId === selected.id) : [];
	let shown = products;
	if (selected) {
		const ids = new Set([selected.id, ...subcategories.map((c) => c.id)]);
		shown = shown.filter((p) => p.categoryId && ids.has(p.categoryId));
	}

	// 3. Search by name, SKU, or description
	if (q) {
		const needle = q.toLowerCase();
		shown = shown.filter((p) => `${p.name} ${p.sku} ${p.description ?? ''}`.toLowerCase().includes(needle));
	}

	// 4. Sort (unpriced items always last); "newest" keeps the API order
	if (sort !== 'newest') {
		const price = (p: (typeof shown)[number], missing: number) => p.priceCents ?? missing;
		shown = [...shown].sort((a, b) =>
			sort === 'name'
				? a.name.localeCompare(b.name)
				: sort === 'price-asc'
					? price(a, Infinity) - price(b, Infinity)
					: price(b, -Infinity) - price(a, -Infinity)
		);
	}

	// 5. Page the result and build prev/next links that keep the current filters
	const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
	const page = Math.min(Math.max(Number(url.searchParams.get('page')) || 1, 1), pages);
	const link = (n: number) => {
		const params = new URLSearchParams(url.searchParams);
		if (n > 1) params.set('page', String(n));
		else params.delete('page');
		const query = params.toString();
		return '/shop' + (query ? `?${query}` : '');
	};

	return {
		selected,
		subcategories,
		q,
		sort,
		total: shown.length,
		items: shown.slice((page - 1) * PER_PAGE, page * PER_PAGE),
		page,
		pages,
		prev: page > 1 ? link(page - 1) : null,
		next: page < pages ? link(page + 1) : null
	};
};
