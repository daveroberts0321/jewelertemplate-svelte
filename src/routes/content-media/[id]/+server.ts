import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { storeContentApi } from '$lib/server/api';

/** Proxies a subscriber's uploaded image or video through the store domain. */
export const GET: RequestHandler = async (event) => {
	if (!/^[0-9a-f-]{36}$/i.test(event.params.id)) error(404, 'Not found');
	const response = await storeContentApi(event, `/media/${event.params.id}`);
	if (!response.ok) error(404, 'Not found');
	return new Response(response.body, {
		headers: {
			'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=3600',
			'X-Content-Type-Options': 'nosniff',
			'Content-Disposition': 'inline'
		}
	});
};
