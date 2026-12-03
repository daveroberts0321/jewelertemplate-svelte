import { error, type RequestEvent } from '@sveltejs/kit';

/**
 * Calls the JewelerCloud public storefront API for this store:
 *   {API_ORIGIN}/api/storefront/{STORE_ID}{path}
 * STORE_ID and API_ORIGIN are plain-text bindings (wrangler.jsonc locally, set per store on the platform).
 */
export function storeApi(event: RequestEvent, path: string, init?: RequestInit): Promise<Response> {
	const env = event.platform?.env;
	if (!env?.STORE_ID || !env.API_ORIGIN) error(500, 'Store is not configured');
	return fetch(`${env.API_ORIGIN}/api/storefront/${encodeURIComponent(env.STORE_ID)}${path}`, init);
}

/**
 * True when this Worker is a development store (STOREFRONT_ENV = "development").
 * Unset or any other value counts as production, so stores uploaded without the binding stay live.
 */
export function isDevelopment(event: RequestEvent): boolean {
	// 1. Read the plain-text binding and compare it to the one development value
	return event.platform?.env?.STOREFRONT_ENV === 'development';
}

/** Calls the public Website Content endpoint for this store. */
export function storeContentApi(event: RequestEvent, path = '', init?: RequestInit): Promise<Response> {
	const env = event.platform?.env;
	if (!env?.STORE_ID || !env.API_ORIGIN) error(500, 'Store is not configured');
	return fetch(`${env.API_ORIGIN}/api/store-content/${encodeURIComponent(env.STORE_ID)}${path}`, init);
}

/** GET JSON from the store API (cached at the edge for 60s), turning failures into an error page. */
export async function storeJSON<T>(event: RequestEvent, path: string): Promise<T> {
	// `cf` is a Cloudflare-only fetch option, so it needs a cast.
	const response = await storeApi(event, path, { cf: { cacheTtl: 60, cacheEverything: true } } as RequestInit);
	if (response.status === 404) error(404, 'Not found');
	if (!response.ok) error(503, 'This store is temporarily unavailable');
	return response.json() as Promise<T>;
}

/** POST JSON to the store API. Returns the parsed body and status; never throws on 4xx. */
export async function storePost<T>(event: RequestEvent, path: string, body: unknown) {
	const response = await storeApi(event, path, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
	const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
	return { ok: response.ok, status: response.status, data };
}
