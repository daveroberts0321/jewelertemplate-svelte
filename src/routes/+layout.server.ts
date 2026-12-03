import type { LayoutServerLoad } from './$types';
import { isDevelopment, storeContentApi, storeJSON } from '$lib/server/api';
import { readCart } from '$lib/server/cart';
import type { CatalogItem, Category, StoreInfo, WebsiteContent } from '$lib/types';

const emptyWebsite: WebsiteContent = { content: null, banners: [], posts: [], assets: [] };

/**
 * Every page needs the store info, category menu, and bag count, so the catalog is
 * fetched once here. Pages reuse `products` through `data` / `parent()` instead of refetching.
 */
export const load: LayoutServerLoad = async (event) => {
	// 1. Store, categories, and active products from the platform API
	const [catalog, website] = await Promise.all([
		storeJSON<{ store: StoreInfo; categories: Category[]; products: CatalogItem[] }>(event, ''),
		storeContentApi(event, '', { cf: { cacheTtl: 60, cacheEverything: true } } as RequestInit)
			.then((response) => response.ok ? response.json() as Promise<WebsiteContent> : emptyWebsite)
			.catch(() => emptyWebsite)
	]);
	// 2. Bag count from the cart cookie
	const cartCount = readCart(event.cookies).reduce((sum, line) => sum + line.q, 0);
	// 3. Development flag (STOREFRONT_ENV binding) so the layout can mark non-live stores
	return { ...catalog, website, cartCount, origin: event.url.origin, development: isDevelopment(event) };
};
