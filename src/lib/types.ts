// Shapes returned by the JewelerCloud public storefront API
// (container_src/handler/storefront.go and cart.go in jewelercloud).

// What the storefront shows about the business (publicStoreInfo in storefront.go).
export interface StoreInfo {
	id: string;
	name: string;
	legalName: string | null;
	email: string | null;
	phone: string | null;
	hasStorefront: boolean;
	pickup: boolean; // local pickup offered at checkout
	address?: { street1: string; street2: string; city: string; state: string; zip: string } | null;
	hours?: string | null;
}

// Public content managed in JewelerCloud's Website Content screen.
export interface WebsiteContent {
	content: {
		heroEyebrow: string;
		heroHeadline: string;
		heroText: string;
		heroCta: string;
		heroMediaId: string | null;
		aboutEyebrow: string;
		aboutTitle: string;
		aboutBody: string;
		aboutMediaId: string | null;
	} | null;
	banners: { id: string; title: string; text: string; linkLabel: string; linkUrl: string; mediaId: string | null }[];
	posts: { id: string; slug: string; title: string; excerpt: string; coverMediaId: string | null; createdAt: string }[];
	assets: { id: string; contentType: string }[];
}

export type WebsitePost = WebsiteContent['posts'][number] & { content: string };

export interface Category {
	id: string;
	parentId: string | null;
	name: string;
	slug: string;
}

export interface CatalogItem {
	id: string;
	categoryId: string | null;
	sku: string;
	name: string;
	description: string | null;
	priceCents: number | null; // null = price temporarily unavailable
	available: boolean;
	imageId: string | null;
}

export interface OptionGroup {
	id: string;
	name: string;
	required: boolean;
	values: { id: string; label: string; priceDeltaCents: number }[];
}

export interface PricedLine {
	productId: string;
	optionValueIds: string[] | null;
	name: string;
	options: string;
	imageId: string | null;
	quantity: number;
	unitPriceCents: number;
	lineTotalCents: number;
	error?: string;
}

export interface PricedCart {
	lines: PricedLine[];
	subtotalCents: number;
	discountCents: number;
	totalCents: number;
	couponCode?: string;
	couponError?: string;
}

// Home-page category tile: a category with a product count and a picture.
export interface CategoryTile extends Category {
	count: number;
	imageId: string | null;
}
