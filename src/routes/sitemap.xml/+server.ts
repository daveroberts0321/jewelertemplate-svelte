import type { RequestHandler } from './$types';
import { storeContentApi, storeJSON } from '$lib/server/api';
import type { CatalogItem, Category, WebsiteContent } from '$lib/types';

/** sitemap.xml: static pages, categories, and every active product, for search engines. */
export const GET: RequestHandler = async (event) => {
	const { categories, products } = await storeJSON<{ categories: Category[]; products: CatalogItem[] }>(event, '');
	const website = await storeContentApi(event).then((response) => response.ok ? response.json() as Promise<WebsiteContent> : null).catch(() => null);
	const base = event.url.origin;
	const paths = [
		'/',
		'/shop',
		'/about',
		'/contact',
		'/policies',
		...(website?.posts.length ? ['/blog', ...website.posts.map((post) => `/blog/${encodeURIComponent(post.slug)}`)] : []),
		...categories.map((c) => `/shop?category=${encodeURIComponent(c.slug)}`),
		...products.map((p) => `/products/${p.id}`)
	];
	// "&" in category URLs must be escaped inside XML
	const urls = paths.map((path) => `<url><loc>${(base + path).replace(/&/g, '&amp;')}</loc></url>`).join('');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } }
	);
};
