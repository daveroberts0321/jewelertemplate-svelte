// Bindings each store Worker receives (set by jewelercloud when it uploads the Worker).
declare global {
	namespace App {
		interface Platform {
			env: {
				STORE_ID: string; // this store's jewelry_store.id
				API_ORIGIN: string; // control app origin, e.g. https://jewelercloud.com
				STOREFRONT_RELEASE: string; // build hash, handy when debugging
				STOREFRONT_ENV?: 'production' | 'development'; // optional: unset means production
			};
		}
	}
}

export {};
