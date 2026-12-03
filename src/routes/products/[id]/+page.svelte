<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import { site } from '$lib/config';
	import { money, priceLabel } from '$lib/format';

	let { data, form } = $props();
	const product = $derived(data.product);
	const category = $derived(data.categories.find((item) => item.id === product.categoryId));
	const description = $derived(product.description?.slice(0, 160) ?? `${product.name} from ${data.store.name}.`);

	// Product structured data for search engines. "<" is escaped so the JSON can't close the tag.
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'Product',
			name: product.name,
			sku: product.sku,
			description: product.description ?? undefined,
			image: data.images.map((image) => `${data.origin}/media/${image.id}`),
			offers: product.priceCents === null ? undefined : {
				'@type': 'Offer',
				priceCurrency: 'USD',
				price: (product.priceCents / 100).toFixed(2),
				availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
			}
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	<title>{product.name} · {data.store.name}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={product.name} />
	<meta property="og:description" content={description} />
	{#if data.images[0]}<meta property="og:image" content="{data.origin}/media/{data.images[0].id}" />{/if}
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<!-- Breadcrumb: data.store.name, product.name -->
<nav aria-label="Breadcrumb" class="wrap flex flex-wrap items-center gap-3 pt-7 text-[0.68rem] tracking-[0.12em] text-muted uppercase">
	<a class="hover:text-gold-deep" href="/shop">The collection</a> <span aria-hidden="true">/</span>
	{#if category}<a class="hover:text-gold-deep" href="/shop?category={category.slug}">{category.name}</a><span aria-hidden="true">/</span>{/if}
	<span class="text-ink">{product.name}</span>
</nav>

<section class="wrap grid gap-10 pt-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-16">
	<!-- Gallery: data.images. A swipeable strip; thumbnails are plain #anchors, so no JavaScript -->
	<div>
		<div class="flex snap-x snap-mandatory overflow-x-auto scroll-smooth bg-panel [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
			{#each data.images as image, i (image.id)}
				<img
					id="photo-{i}"
					src="/media/{image.id}"
					alt={image.altText ?? product.name}
					class="aspect-[4/4.6] w-full shrink-0 snap-center object-cover"
				/>
			{:else}
				<div class="grid aspect-[4/4.6] w-full place-items-center font-display text-3xl text-muted/60 italic">A piece made for you</div>
			{/each}
		</div>
		{#if data.images.length > 1}
			<ul class="mt-3 grid grid-cols-5 gap-3">
				{#each data.images as image, i (image.id)}
					<li>
						<a href="#photo-{i}" aria-label="Show photo {i + 1}" class="block aspect-square overflow-hidden bg-panel opacity-80 hover:opacity-100">
							<img src="/media/{image.id}" alt="" loading="lazy" class="h-full w-full object-cover" />
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<!-- Details + buy form: product, data.options (load), form.message (add action) -->
	<div class="lg:sticky lg:top-8 lg:self-start lg:pt-4">
		<div class="eyebrow">{category?.name ?? 'The collection'} / {product.sku}</div>
		<h1 class="display mt-4 text-[clamp(3.8rem,5vw,6.5rem)]">{product.name}</h1>
		<p class="mt-7 border-b border-line pb-7 font-display text-3xl">{priceLabel(product.priceCents)}</p>
		{#if product.description}<p class="mt-7 max-w-lg leading-relaxed whitespace-pre-line text-muted">{product.description}</p>{/if}

		{#if product.available && product.priceCents !== null}
			<form method="POST" action="?/add" class="mt-8 grid max-w-md gap-5">
				{#each data.options as group (group.id)}
					<label class="label">
						{group.name}{group.required ? '' : ' (optional)'}
						<select class="field" name="option-{group.id}" required={group.required}>
							<option value="">{group.required ? 'Choose…' : 'None'}</option>
							{#each group.values as value (value.id)}
								<option value={value.id}>{value.label}{value.priceDeltaCents ? ` (+${money(value.priceDeltaCents)})` : ''}</option>
							{/each}
						</select>
					</label>
				{/each}
				<label class="label">
					Quantity
					<input class="field" type="number" name="quantity" value="1" min="1" max="10" />
				</label>
				{#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
				<button class="btn justify-between" type="submit">Add to bag <span aria-hidden="true">↗</span></button>
			</form>
		{:else}
			<p class="notice mt-8 max-w-md">
				This piece is currently unavailable.
				{#if data.store.email}<a class="underline underline-offset-4" href="mailto:{data.store.email}?subject={encodeURIComponent(product.name)}">Ask about it</a>.{/if}
			</p>
		{/if}

		<!-- Shipping & care: site.policies (config) -->
		<div class="mt-11 border-t border-line">
			{#each site.policies as policy (policy.id)}
				<details class="group border-b border-line py-4">
					<summary class="flex cursor-pointer list-none items-center justify-between text-sm tracking-[0.12em] uppercase [&::-webkit-details-marker]:hidden">
						{policy.title}
						<span class="text-lg leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
					</summary>
					<p class="mt-3 text-sm leading-relaxed text-muted">{policy.text}</p>
				</details>
			{/each}
		</div>
	</div>
</section>

<!-- Related: data.related (load: same category first) -->
{#if data.related.length}
	<section class="wrap pt-24">
		<h2 class="display border-b border-line pb-5 text-4xl">You may also like</h2>
		<div class="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
			{#each data.related as item (item.id)}<ProductCard product={item} />{/each}
		</div>
	</section>
{/if}
