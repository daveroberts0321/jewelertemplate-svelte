// Mock of the JewelerCloud public storefront API, so the template can be developed and
// demoed without running the control app + Go container.
//   node scripts/mock-api.mjs        → http://127.0.0.1:8788/api/storefront/<any store id>/...
// Matches container_src/handler/storefront.go, cart.go, and checkout.go response shapes.
import { createServer } from 'node:http';

const PORT = 8788;
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

// 1. Sample data: two top-level categories (one with a subcategory) and a handful of pieces
const categories = [
	{ id: id(1), parentId: null, name: 'Rings', slug: 'rings' },
	{ id: id(2), parentId: id(1), name: 'Engagement', slug: 'engagement' },
	{ id: id(3), parentId: null, name: 'Necklaces', slug: 'necklaces' },
	{ id: id(4), parentId: null, name: 'Earrings', slug: 'earrings' }
];
const swatches = ['#c9a96e', '#b08d57', '#d8c3a5', '#8c6d3f', '#e4d5b7', '#a6844a', '#cbb28a', '#9b7b46'];
const names = [
	['Aurelia Solitaire', 2, 289000], ['Ember Signet', 1, 62000], ['Lumen Pendant', 3, 48000],
	['Halo Stud Earrings', 4, 34000], ['Vesper Band', 1, 91000], ['Seraphine Chain', 3, 27500],
	['Noor Drop Earrings', 4, 56000], ['Marlowe Eternity', 2, 412000], ['Iris Locket', 3, 69500],
	['Cinder Hoops', 4, null]
];
const products = names.map(([name, categoryId, priceCents], i) => ({
	id: id(100 + i),
	categoryId: id(categoryId),
	sku: `SKU-${1000 + i}`,
	name,
	description: `${name} is cast in recycled gold and finished by hand.\nMade to order in our studio.`,
	priceCents,
	available: i !== 5,
	imageId: id(200 + i)
}));
const options = [
	{ id: id(300), name: 'Ring size', required: true, values: ['5', '6', '7', '8', '9'].map((l, i) => ({ id: id(310 + i), label: l, priceDeltaCents: 0 })) },
	{ id: id(301), name: 'Engraving', required: false, values: [{ id: id(320), label: 'Add engraving', priceDeltaCents: 4000 }] }
];
const store = {
	id: 'demo', name: 'Lumen Jewelry', legalName: 'Lumen Jewelry LLC', email: 'hello@lumenjewelry.com',
	phone: '(555) 010-2030', hasStorefront: true, pickup: true,
	address: { street1: '120 Main Street', street2: '', city: 'Savannah', state: 'GA', zip: '31401' },
	hours: 'Tue–Fri 10am–6pm\nSat 10am–4pm\nSun & Mon closed'
};

const website = {
	content: {
		heroEyebrow: 'The collection', heroHeadline: 'A little light, every day.',
		heroText: 'Jewelry for the moments you want to remember and the days in between.',
		heroCta: 'Explore the pieces', heroMediaId: id(700),
		aboutEyebrow: 'The Lumen story', aboutTitle: 'Designed to stay with you.',
		aboutBody: '<p>We are drawn to pieces that feel personal from the first moment.</p><p>Explore a collection of modern forms, considered details, and everyday favorites.</p>',
		aboutMediaId: id(702)
	},
	banners: [{ id: id(710), title: 'The art of everyday jewelry', text: 'Discover pieces made to move with you.', linkLabel: 'Shop the collection', linkUrl: '/shop', mediaId: id(701) }],
	posts: [{ id: id(720), slug: 'finding-your-signature-piece', title: 'Finding your signature piece', excerpt: 'A few thoughts on choosing jewelry that feels like you.', coverMediaId: id(703), createdAt: new Date().toISOString() }],
	assets: [700, 701, 702, 703].map((n) => ({ id: id(n), contentType: 'image/svg+xml' }))
};
const post = { ...website.posts[0], content: '<p>Your signature piece is the one you reach for without thinking.</p><h2>Start with what you love</h2><p>Look for a shape, texture, or detail that feels familiar in the best way.</p>' };

// 2. A generated SVG "photo" per image id, so the grid and gallery have something to show
function photo(imageId) {
	const n = Number(imageId.slice(-3)) - 200;
	const c = swatches[Math.abs(n) % swatches.length];
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><radialGradient id="g" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#2a221a"/></radialGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="400" r="${110 + (n % 3) * 20}" fill="none" stroke="#f7f3ec" stroke-width="14" opacity=".85"/><path d="M400 250l45 60-45 40-45-40z" fill="#f7f3ec" opacity=".9"/></svg>`;
}

const price = (cart) => {
	const lines = cart.lines.map((l) => {
		const p = products.find((x) => x.id === l.productId);
		if (!p) return { ...l, name: 'Unknown', options: '', imageId: null, quantity: l.quantity, unitPriceCents: 0, lineTotalCents: 0, error: 'This piece is no longer available.' };
		const picked = options.flatMap((g) => g.values).filter((v) => (l.optionValueIds ?? []).includes(v.id));
		const isRing = p.categoryId === id(1) || p.categoryId === id(2);
		const error = !p.available ? 'This piece is sold out.' : isRing && !(l.optionValueIds ?? []).some((v) => options[0].values.some((x) => x.id === v)) ? 'Please choose a ring size.' : undefined;
		const unit = (p.priceCents ?? 0) + picked.reduce((s, v) => s + v.priceDeltaCents, 0);
		return { productId: p.id, optionValueIds: l.optionValueIds, name: p.name, options: picked.map((v) => v.label).join(', '), imageId: p.imageId, quantity: l.quantity, unitPriceCents: unit, lineTotalCents: unit * l.quantity, error };
	});
	const subtotalCents = lines.reduce((s, l) => s + (l.error ? 0 : l.lineTotalCents), 0);
	const discountCents = cart.couponCode === 'WELCOME10' ? Math.round(subtotalCents * 0.1) : 0;
	return { lines, subtotalCents, discountCents, totalCents: subtotalCents - discountCents, couponCode: discountCents ? cart.couponCode : undefined, couponError: cart.couponCode && !discountCents ? 'That code is not valid.' : undefined };
};

const json = (res, data, status = 200) => {
	res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' });
	res.end(JSON.stringify(data));
};
const body = (req) => new Promise((resolve) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => resolve(s ? JSON.parse(s) : {})); });

// 3. Routes under /api/storefront/:storeId
createServer(async (req, res) => {
	const url = new URL(req.url, 'http://x');
	const contentPath = url.pathname.match(/^\/api\/store-content\/[^/]+(\/media\/[^/]+)?$/);
	if (req.method === 'GET' && contentPath) {
		if (contentPath[1]) { res.writeHead(200, { 'Content-Type': 'image/svg+xml' }); return res.end(photo(contentPath[1].slice(7))); }
		return url.searchParams.get('post') === post.slug ? json(res, { post }) : url.searchParams.has('post') ? json(res, { error: 'Not found' }, 404) : json(res, website);
	}
	const path = url.pathname.replace(/^\/api\/storefront\/[^/]+/, '');
	if (req.method === 'GET' && path === '') return json(res, { store, categories, products: products.filter((p) => true) });
	const product = path.match(/^\/products\/(.+)$/);
	if (req.method === 'GET' && product) {
		const p = products.find((x) => x.id === product[1]);
		if (!p) return json(res, { error: 'Not found' }, 404);
		const ring = p.categoryId === id(1) || p.categoryId === id(2);
		const imgs = [p.imageId, id(200 + ((Number(p.imageId.slice(-3)) - 200 + 1) % 10)), id(200 + ((Number(p.imageId.slice(-3)) - 200 + 2) % 10))];
		return json(res, { store, product: p, images: imgs.map((i) => ({ id: i, altText: null })), options: ring ? options : [] });
	}
	if (req.method === 'GET' && path.startsWith('/media/')) {
		res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
		return res.end(photo(path.slice(7)));
	}
	if (req.method === 'POST' && path === '/cart') return json(res, price(await body(req)));
	if (req.method === 'POST' && path === '/checkout') return json(res, { url: 'http://127.0.0.1:5173/order/success' });
	json(res, { error: 'Not found' }, 404);
}).listen(PORT, '127.0.0.1', () => console.log(`Mock storefront API on http://127.0.0.1:${PORT}`));
