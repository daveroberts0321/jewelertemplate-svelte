<script lang="ts">
	import { priceLabel } from '$lib/format';
	import type { CatalogItem } from '$lib/types';

	// A product tile used by the home page, shop grid, and "you may also like" row.
	let { product }: { product: CatalogItem } = $props();
</script>

<!-- ProductCard: product (name, priceCents, imageId, available) -->
<a href="/products/{product.id}" class="group block min-w-0 no-underline">
	<div class="relative aspect-[4/4.8] overflow-hidden bg-panel">
		{#if product.imageId}
			<img
				src="/media/{product.imageId}"
				alt={product.name}
				loading="lazy"
				class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
			/>
		{:else}
			<div class="grid h-full place-items-center p-4 text-center font-display text-2xl text-muted/60 italic">
				A piece made for you
			</div>
		{/if}
		{#if !product.available}
			<span class="absolute top-3 left-3 bg-ink px-2.5 py-1 text-[0.62rem] tracking-[0.14em] text-paper uppercase">Sold out</span>
		{/if}
	</div>
	<div class="mt-4 flex items-baseline justify-between gap-3 border-b border-transparent pb-3 transition-colors group-hover:border-line">
		<h3 class="font-display text-[1.55rem] leading-tight font-medium">{product.name}</h3>
		<span class="font-display text-lg whitespace-nowrap text-muted">{priceLabel(product.priceCents)}</span>
	</div>
</a>
