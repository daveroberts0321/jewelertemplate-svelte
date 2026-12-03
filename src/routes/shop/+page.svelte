<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import PageIntro from '$lib/components/PageIntro.svelte';

	let { data } = $props();
	const top = $derived(data.categories.filter((category) => !category.parentId));
	const activeTop = $derived(data.selected?.parentId ?? data.selected?.id ?? null);
	const heading = $derived(data.q ? `Results for “${data.q}”` : (data.selected?.name ?? 'The collection'));
	const subcategories = $derived(data.categories.filter((category) => category.parentId === activeTop));
</script>

<svelte:head>
	<title>{heading} · {data.store.name}</title>
	{#if data.q}<meta name="robots" content="noindex" />{/if}
</svelte:head>

<PageIntro eyebrow={data.selected ? 'Selected collection' : 'Discover'} title={heading} description="Pieces to explore, keep, and make your own." />

<div class="wrap pt-8 md:pt-10">
	<nav aria-label="Shop categories" class="flex gap-7 overflow-x-auto border-b border-line pb-5 text-[0.72rem] font-medium tracking-[0.11em] uppercase whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
		<a class:shop-nav-active={!data.selected} class="shop-nav-link" href="/shop">All pieces</a>
		{#each top as category (category.id)}
			<a class:shop-nav-active={activeTop === category.id} class="shop-nav-link" href="/shop?category={category.slug}">{category.name}</a>
		{/each}
	</nav>
	{#if subcategories.length && activeTop}
		<nav aria-label="Subcategories" class="flex flex-wrap gap-x-6 gap-y-3 border-b border-line py-4 text-xs text-muted">
			{#each subcategories as sub (sub.id)}<a class:text-ink={data.selected?.id === sub.id} class="hover:text-gold-deep" href="/shop?category={sub.slug}">{sub.name}</a>{/each}
		</nav>
	{/if}

	<form action="/shop" class="grid gap-4 py-7 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.28fr)_auto] sm:items-end">
		{#if data.selected}<input type="hidden" name="category" value={data.selected.slug} />{/if}
		<label class="label">Search the collection<input class="field" type="search" name="q" value={data.q} placeholder="What are you looking for?" /></label>
		<label class="label">Sort by<select class="field" name="sort">
			<option value="newest" selected={data.sort === 'newest'}>Newest first</option>
			<option value="price-asc" selected={data.sort === 'price-asc'}>Price: low to high</option>
			<option value="price-desc" selected={data.sort === 'price-desc'}>Price: high to low</option>
			<option value="name" selected={data.sort === 'name'}>Name</option>
		</select></label>
		<button class="btn-ghost" type="submit">Apply <span aria-hidden="true">↗</span></button>
	</form>

	<div class="flex items-center justify-between gap-4 border-t border-line py-5 text-xs tracking-[0.1em] text-muted uppercase">
		<span>{data.total} {data.total === 1 ? 'piece' : 'pieces'}</span>
		{#if data.q || data.selected}<a class="border-b border-muted hover:text-ink" href="/shop">Clear filters</a>{/if}
	</div>

	<div class="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:gap-y-14">
		{#each data.items as product (product.id)}<ProductCard {product} />{:else}
			<div class="col-span-full border-b border-line py-16 md:py-24"><div class="eyebrow">No matches</div><h2 class="display mt-4 text-5xl">Nothing here just yet.</h2><p class="mt-5 text-muted">Try another search or browse the full collection.</p><a class="btn mt-8" href="/shop">Explore all pieces</a></div>
		{/each}
	</div>

	{#if data.pages > 1}
		<nav aria-label="Pagination" class="mt-14 flex items-center justify-between gap-3 border-t border-line pt-6 text-sm">
			{#if data.prev}<a class="btn-ghost" href={data.prev}>Previous</a>{:else}<span></span>{/if}
			<span class="text-muted">{data.page} / {data.pages}</span>
			{#if data.next}<a class="btn-ghost" href={data.next}>Next</a>{:else}<span></span>{/if}
		</nav>
	{/if}
</div>
