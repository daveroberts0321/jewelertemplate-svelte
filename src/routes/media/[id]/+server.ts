import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { storeApi } from '$lib/server/api';

/**
 * Product images: proxied from the platform (which reads them from R2) so they are
 * served from the store's own domain.
 */
export const GET: RequestHandler = async (event) => {
	// Only UUIDs are valid image IDs
	if (!/^[0-9a-f-]{36}$/.test(event.params.id)) error(404, 'Not found');
	const response = await storeApi(event, `/media/${event.params.id}`);
	if (!response.ok) error(404, 'Not found');
	return new Response(response.body, {
		headers: {
			'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=3600',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
