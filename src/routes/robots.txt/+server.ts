import type { RequestHandler } from './$types';
import { isDevelopment } from '$lib/server/api';

/** robots.txt: crawl the shop, skip the bag and checkout, point to the sitemap. Development stores block all crawling. */
export const GET: RequestHandler = (event) => {
	const headers = { 'Content-Type': 'text/plain' };
	// 1. Development stores are not for search engines
	if (isDevelopment(event)) return new Response('User-agent: *\nDisallow: /\n', { headers });
	// 2. Live stores: shop open, bag and checkout closed, sitemap listed
	return new Response(`User-agent: *\nDisallow: /cart\nDisallow: /order\n\nSitemap: ${event.url.origin}/sitemap.xml\n`, { headers });
};
