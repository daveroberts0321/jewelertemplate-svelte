// Shared fallback copy and branding. Subscriber hero, About, banners, and published posts
// come from JewelerCloud's Website Content API. The values here appear when a store has no
// Website Content record, and remain shared by every store using the same Worker build.

export const site = {
	// Slim bar above the header. Set to '' to hide it.
	announcement: 'A closer look at the collection',

	// Used in the <title> and the footer blurb.
	tagline: 'Fine jewelry, made to be kept.',

	// Home page hero.
	hero: {
		eyebrow: 'The collection',
		headline: 'Made to be kept forever.',
		text: 'Explore distinctive pieces, find the details that speak to you, and make one your own.',
		cta: 'Shop the collection'
	},

	// Three short promises under the hero.
	trust: [
		{ title: 'Explore the details', text: 'Take a closer look at each piece before you decide.' },
		{ title: 'Questions welcome', text: 'Reach out to the store for help with a piece or an order.' },
		{ title: 'Secure checkout', text: 'Complete your order through our secure checkout.' }
	],

	// "Our story" band on the home page and the About page.
	story: {
		eyebrow: 'Our story',
		title: 'A collection with character.',
		body: [
			'Every collection has its own point of view. Explore the pieces, details, and finishes that make this one distinctive.',
			'Whether you are marking a moment or simply looking for something new, take your time finding the piece that feels right.'
		]
	},

	// Policies page. Keep wording general unless the client gives you exact terms.
	policies: [
		{
			id: 'shipping',
			title: 'Shipping',
			text: 'Orders ship once payment is confirmed. Shipping options and prices are shown at checkout, and a tracking number is emailed when your order is on its way.'
		},
		{
			id: 'returns',
			title: 'Returns & exchanges',
			text: 'If something is not right, contact us and we will help. Made-to-order and engraved pieces may not be eligible for return.'
		},
		{
			id: 'care',
			title: 'Jewelry care',
			text: 'Store pieces separately, keep them away from harsh chemicals, and clean gently with a soft cloth.'
		}
	],

	// Social links in the footer. Leave '' to hide.
	social: { instagram: '', facebook: '', pinterest: '' },

	// Show a small "Powered by JewelerCloud" credit in the footer.
	poweredBy: true,

	// Optional color overrides for a client's brand. Any key left out keeps the template default
	// (see @theme in src/routes/app.css). Keys: ink, paper, panel, line, muted, gold, goldDeep.
	theme: {} as Partial<Record<'ink' | 'paper' | 'panel' | 'line' | 'muted' | 'gold' | 'goldDeep', string>>
};
