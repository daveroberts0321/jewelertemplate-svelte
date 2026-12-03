import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { storeContentApi } from '$lib/server/api';
import type { WebsitePost } from '$lib/types';

/** Loads only published posts listed by the public Website Content API. */
export const load: PageServerLoad = async (event) => {
	const { website } = await event.parent();
	if (!website.posts.some((post) => post.slug === event.params.slug)) error(404, 'Story not found');
	const response = await storeContentApi(event, `?post=${encodeURIComponent(event.params.slug)}`);
	if (response.status === 404) error(404, 'Story not found');
	if (!response.ok) error(503, 'Story temporarily unavailable');
	const { post } = await response.json() as { post: WebsitePost };
	return { post };
};
