// Server-rendered only: no client-side JavaScript is shipped. Every interaction is a plain
// HTML form POST to a SvelteKit form action, which keeps each store Worker a single file
// with no static assets (see svelte.config.js).
export const csr = false;
