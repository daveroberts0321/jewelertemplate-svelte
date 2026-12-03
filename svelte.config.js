import adapter from '@sveltejs/adapter-cloudflare';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter(),
		// Inline all CSS into the HTML. With `csr = false` (src/routes/+layout.ts) a store
		// needs no static files, so the build is one worker.js the platform can upload to
		// Workers for Platforms (container_src/handler/deploy.go in jewelercloud).
		inlineStyleThreshold: Infinity
	}
};

export default config;
