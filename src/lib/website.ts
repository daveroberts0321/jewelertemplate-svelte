import type { WebsiteContent } from './types';

/** Keeps subscriber media on the storefront domain. */
export const contentMedia = (id: string) => `/content-media/${encodeURIComponent(id)}`;

/** Uploaded media types come from the Website Content API. */
export const isVideo = (website: WebsiteContent, id: string) =>
	website.assets.some((asset) => asset.id === id && asset.contentType.startsWith('video/'));

/** The editor stores sanitized HTML; older plain-text content is still supported. */
export const isRichText = (value: string) => /<[a-z][\s\S]*>/i.test(value);

/** A short plain-text preview for meta descriptions and home-page summaries. */
export const contentPreview = (value: string, limit = 240) =>
	value.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, limit);
