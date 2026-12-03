<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import { site } from '$lib/config';
	import { priceLabel } from '$lib/format';
	import { contentMedia, contentPreview, isVideo } from '$lib/website';

	let { data } = $props();
	const address = $derived(data.store.address);
	const content = $derived(data.website.content);
	const heroEyebrow = $derived(content ? content.heroEyebrow : site.hero.eyebrow);
	const heroText = $derived(content ? content.heroText : site.hero.text);
	const heroCta = $derived(content ? content.heroCta : site.hero.cta);
	const aboutSummary = $derived(content ? contentPreview(content.aboutBody, 420) : site.story.body.join(' '));
</script>

<svelte:head>
	<title>{data.store.name} · {content ? content.heroHeadline : site.tagline}</title>
	<meta property="og:title" content={data.store.name} />
	<meta property="og:description" content={heroText || site.tagline} />
	{#if content?.heroMediaId && !isVideo(data.website, content.heroMediaId)}<meta property="og:image" content="{data.origin}{contentMedia(content.heroMediaId)}" />
	{:else if data.featured?.imageId}<meta property="og:image" content="{data.origin}/media/{data.featured.imageId}" />{/if}
</svelte:head>

<section class="home-hero bg-ink text-paper">
	<div class="wrap home-hero-grid">
		<div class="home-hero-copy">
			<div class="flex items-center gap-4"><span class="h-px w-9 bg-gold"></span><span class="eyebrow !text-gold">{data.store.name}{heroEyebrow ? ` / ${heroEyebrow}` : ''}</span></div>
			<h1 class="display mt-9 max-w-[11ch] text-[clamp(4.2rem,8.4vw,9rem)]">{content ? content.heroHeadline : site.hero.headline}</h1>
			{#if heroText}<div class="mt-8 max-w-sm border-l border-gold/70 pl-5 text-sm leading-relaxed text-paper/70 md:mt-12 md:text-base">{heroText}</div>{/if}
			{#if heroCta}<a class="home-hero-link mt-10" href="/shop"><span>{heroCta}</span><span aria-hidden="true">↗</span></a>{/if}
		</div>
		{#if content?.heroMediaId}
			<div class="home-hero-image">
				{#if isVideo(data.website, content.heroMediaId)}<video src={contentMedia(content.heroMediaId)} class="h-full w-full object-cover" autoplay muted loop playsinline controls preload="metadata"></video>
				{:else}<img src={contentMedia(content.heroMediaId)} alt="" fetchpriority="high" class="h-full w-full object-cover" />{/if}
			</div>
		{:else if data.featured}
			<a href="/products/{data.featured.id}" class="home-hero-image group" aria-label="View {data.featured.name}">
				<img src="/media/{data.featured.imageId}" alt={data.featured.name} fetchpriority="high" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
				<div class="home-hero-image-caption">
					<span class="eyebrow !text-paper/70">Featured piece</span>
					<span class="font-display text-2xl leading-none md:text-3xl">{data.featured.name}</span>
					<span class="text-xs text-paper/80">{priceLabel(data.featured.priceCents)}</span>
				</div>
			</a>
		{:else}
			<div class="home-hero-placeholder"><span class="font-display text-[clamp(3rem,6vw,6rem)] italic">{data.store.name}</span></div>
		{/if}
	</div>
	<div class="wrap flex items-center justify-between gap-4 border-t border-paper/15 py-4 text-[0.65rem] tracking-[0.18em] text-paper/55 uppercase">
		<span>Objects of affection</span><span>Discover the collection <span aria-hidden="true">↓</span></span>
	</div>
</section>

{#if data.website.banners.length}
	<section class="wrap section-space" aria-label="Featured stories">
		<div class="grid gap-5 md:grid-cols-2">
			{#each data.website.banners as banner (banner.id)}
				<article class="banner-card grid min-w-0 overflow-hidden bg-panel" class:banner-full={data.website.banners.length === 1} class:banner-wide={data.website.banners.length === 1 && !!banner.mediaId}>
					{#if banner.mediaId}<div class="aspect-[16/10] overflow-hidden bg-ink/5">
						{#if isVideo(data.website, banner.mediaId)}<video src={contentMedia(banner.mediaId)} class="h-full w-full object-cover" muted loop playsinline controls preload="metadata"></video>
						{:else}<img src={contentMedia(banner.mediaId)} alt="" loading="lazy" class="h-full w-full object-cover" />{/if}
					</div>{/if}
					<div class="flex flex-col items-start justify-center p-7 md:p-10"><div class="eyebrow">From the studio</div><h2 class="display mt-4 text-[clamp(2.6rem,4vw,4.5rem)]">{banner.title}</h2>
						{#if banner.text}<p class="mt-4 max-w-lg text-sm leading-relaxed text-muted">{banner.text}</p>{/if}
						{#if banner.linkUrl && banner.linkLabel}<a class="text-link mt-7" href={banner.linkUrl}>{banner.linkLabel} <span aria-hidden="true">↗</span></a>{/if}
					</div>
				</article>
			{/each}
		</div>
	</section>
{/if}

{#if data.tiles.length}
	<section class="wrap section-space">
		<div class="section-heading">
			<div><div class="eyebrow">01 / Explore</div><h2 class="display mt-3 text-[clamp(3.2rem,6vw,5.7rem)]">Find your thing.</h2></div>
			<a class="text-link" href="/shop">Explore all pieces <span aria-hidden="true">↗</span></a>
		</div>
		<div class="category-grid mt-9" class:category-three={data.tiles.length === 3} class:category-two={data.tiles.length === 2} class:category-one={data.tiles.length === 1}>
			{#each data.tiles.slice(0, 5) as tile, i (tile.id)}
				<a href="/shop?category={tile.slug}" class:category-feature={i === 0 && data.tiles.length >= 5} class="category-tile group">
					{#if tile.imageId}<img src="/media/{tile.imageId}" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />{:else}<span class="category-placeholder font-display italic">{tile.name}</span>{/if}
					<div class="category-caption"><span class="font-display text-[clamp(2rem,3vw,3.3rem)] leading-none">{tile.name}</span><span class="flex items-center gap-3 text-[0.65rem] tracking-[0.13em] uppercase">{tile.count} {tile.count === 1 ? 'piece' : 'pieces'} <span aria-hidden="true">↗</span></span></div>
				</a>
			{/each}
		</div>
	</section>
{/if}

<section class="wrap section-space">
	<div class="section-heading">
		<div><div class="eyebrow">02 / Just arrived</div><h2 class="display mt-3 text-[clamp(3.2rem,6vw,5.7rem)]">The latest pieces.</h2></div>
		<a class="text-link" href="/shop">Shop the collection <span aria-hidden="true">↗</span></a>
	</div>
	<div class="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
		{#each data.arrivals.slice(0, 4) as product (product.id)}<ProductCard {product} />{:else}
			<div class="col-span-full border-y border-line py-14"><p class="font-display text-3xl">The collection is coming soon.</p><a href="/contact" class="text-link mt-5">Get in touch <span aria-hidden="true">↗</span></a></div>
		{/each}
	</div>
</section>

{#if data.focus}
	<section class="wrap section-space">
		<div class="grid bg-ink text-paper md:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
			<a href="/products/{data.focus.id}" class="group block aspect-[4/4.2] overflow-hidden bg-panel md:aspect-auto" aria-label="View {data.focus.name}">
				<img src="/media/{data.focus.imageId}" alt={data.focus.name} loading="lazy" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
			</a>
			<div class="flex flex-col items-start justify-center px-7 py-12 sm:px-12 md:px-[clamp(2rem,5vw,5.5rem)] md:py-20">
				<div class="eyebrow !text-gold">03 / In focus</div>
				<h2 class="display mt-7 text-[clamp(3.8rem,6vw,6.5rem)]">{data.focus.name}</h2>
				<p class="mt-6 max-w-sm text-sm leading-relaxed text-paper/70">{data.focus.description?.split('\n')[0] ?? 'Discover the details of this piece from the collection.'}</p>
				<p class="mt-5 font-display text-2xl">{priceLabel(data.focus.priceCents)}</p>
				<a class="mt-9 inline-flex items-center gap-8 border-b border-paper/70 pb-2 text-xs tracking-[0.13em] uppercase no-underline hover:border-gold hover:text-gold" href="/products/{data.focus.id}">Discover the piece <span aria-hidden="true">↗</span></a>
			</div>
		</div>
	</section>
{/if}

<section class="story-section mt-20 bg-panel md:mt-28">
	<div class="wrap grid gap-12 py-16 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-20 md:py-28">
		<div><div class="eyebrow">{data.focus ? '04' : '03'}{(content ? content.aboutEyebrow : site.story.eyebrow) ? ` / ${content ? content.aboutEyebrow : site.story.eyebrow}` : ''}</div><h2 class="display mt-5 max-w-[11ch] text-[clamp(3.5rem,7vw,7rem)]">{content ? content.aboutTitle : site.story.title}</h2></div>
		<div class="flex flex-col justify-end border-t border-line pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-12">
			{#if aboutSummary}<p class="text-base leading-relaxed text-muted">{aboutSummary}</p>{/if}
			<a class="text-link mt-9" href="/about">Discover our story <span aria-hidden="true">↗</span></a>
		</div>
	</div>
</section>

{#if data.website.posts.length}
	<section class="wrap section-space">
		<div class="section-heading"><div><div class="eyebrow">From the journal</div><h2 class="display mt-3 text-[clamp(3.2rem,6vw,5.7rem)]">Stories to explore.</h2></div><a class="text-link" href="/blog">Read the journal <span aria-hidden="true">↗</span></a></div>
		<div class="mt-9 grid gap-8 md:grid-cols-3">{#each data.website.posts.slice(0, 3) as post (post.id)}
			<a href="/blog/{post.slug}" class="group block no-underline">{#if post.coverMediaId}<img src={contentMedia(post.coverMediaId)} alt="" loading="lazy" class="aspect-[4/3] w-full object-cover" />{:else}<div class="aspect-[4/3] bg-panel"></div>{/if}<div class="eyebrow mt-5">Journal</div><h3 class="mt-3 font-display text-3xl leading-none group-hover:text-gold-deep">{post.title}</h3><p class="mt-3 text-sm leading-relaxed text-muted">{post.excerpt}</p></a>
		{/each}</div>
	</section>
{/if}

<section class="wrap grid gap-8 pt-16 md:grid-cols-3 md:gap-12 md:pt-20">
	{#each site.trust as item, i (item.title)}
		<div class="border-t border-line pt-4"><span class="eyebrow">0{i + 1}</span><h2 class="mt-4 font-display text-3xl leading-none">{item.title}</h2><p class="mt-3 max-w-xs text-sm leading-relaxed text-muted">{item.text}</p></div>
	{/each}
</section>

{#if data.store.hasStorefront && address}
	<section class="wrap grid gap-8 border-t border-line pt-14 md:mt-20 md:grid-cols-[1fr_1fr] md:pt-16">
		<div><div class="eyebrow">Visit us</div><h2 class="display mt-4 max-w-md text-5xl">See the pieces in person.</h2></div>
		<div class="grid gap-4 text-sm leading-relaxed text-muted md:grid-cols-2">
			<address class="not-italic">{address.street1}{address.street2 ? `, ${address.street2}` : ''}<br />{address.city}, {address.state} {address.zip}{#if data.store.phone}<br /><a class="underline underline-offset-4" href="tel:{data.store.phone}">{data.store.phone}</a>{/if}</address>
			{#if data.store.hours}<p class="whitespace-pre-line">{data.store.hours}</p>{/if}
		</div>
	</section>
{/if}
