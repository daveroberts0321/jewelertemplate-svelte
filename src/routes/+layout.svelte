<script lang="ts">
	import './app.css';
	import { site } from '$lib/config';

	let { data, children } = $props();

	// 1. Top-level categories feed the header menu and the footer
	const menu = $derived(data.categories.filter((category) => !category.parentId));
	// 2. Optional per-client color overrides → one :root rule (config values are trusted, not user input)
	const themeCss = $derived(
		Object.entries(site.theme)
			.map(([key, value]) => `--color-${key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}:${value}`)
			.join(';')
	);
	const address = $derived(data.store.address);
	const socials = $derived(Object.entries(site.social).filter(([, url]) => url));
</script>

<svelte:head>
	<title>{data.store.name} · {site.tagline}</title>
	<meta name="description" content={data.website.content ? (data.website.content.heroText || site.tagline) : site.hero.text} />
	<meta property="og:site_name" content={data.store.name} />
	{#if themeCss}{@html `<style>:root{${themeCss}}</style>`}{/if}
	{#if data.development}<meta name="robots" content="noindex, nofollow" />{/if}
</svelte:head>

<a
	href="#main"
	class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:px-4 focus:py-2"
	>Skip to content</a
>

<!-- Layout: data.development (STOREFRONT_ENV binding), so nobody mistakes a development store for the live one -->
{#if data.development}
	<div class="bg-gold px-4 py-2 text-center text-[0.68rem] tracking-[0.16em] text-ink uppercase">Development store · not live</div>
{/if}

<!-- Layout: site.announcement -->
{#if site.announcement}
	<div class="bg-ink px-4 py-2 text-center text-[0.68rem] tracking-[0.16em] text-paper/90 uppercase">
		{site.announcement}
	</div>
{/if}

<!-- Layout: data.store.name, menu (category list), data.cartCount -->
<header class="relative z-30 border-b border-line bg-paper">
	<div class="wrap flex items-center gap-5 py-5 md:py-6">
		<!-- Mobile menu: a <details> element, so it works without JavaScript -->
		<details class="group relative lg:hidden">
			<summary class="flex cursor-pointer list-none items-center py-1 text-sm tracking-widest uppercase [&::-webkit-details-marker]:hidden">
				Menu
			</summary>
			<nav
				aria-label="Mobile"
				class="absolute top-full left-0 z-40 mt-4 grid w-72 gap-1 border border-line bg-paper p-5"
			>
				<form action="/shop" class="mb-3">
					<input class="field" type="search" name="q" placeholder="Search the collection" aria-label="Search" />
				</form>
				<a class="py-2 text-sm tracking-widest uppercase" href="/shop">All jewelry</a>
				{#each menu as category (category.id)}
					<a class="py-2 text-sm tracking-widest text-muted uppercase" href="/shop?category={category.slug}">{category.name}</a>
				{/each}
				<a class="py-2 text-sm tracking-widest text-muted uppercase" href="/about">Our story</a>
				{#if data.website.posts.length}<a class="py-2 text-sm tracking-widest text-muted uppercase" href="/blog">Journal</a>{/if}
				<a class="py-2 text-sm tracking-widest text-muted uppercase" href="/contact">Contact</a>
			</nav>
		</details>

		<a href="/" class="display max-w-[48vw] min-w-0 truncate text-[clamp(1.7rem,3vw,2.6rem)] font-medium leading-none no-underline lg:max-w-[32vw]">{data.store.name}</a>

		<!-- Desktop menu -->
		<nav aria-label="Main navigation" class="ml-auto hidden items-center gap-7 whitespace-nowrap lg:flex">
			<a class="text-[0.72rem] tracking-[0.13em] uppercase hover:text-gold-deep" href="/shop">Shop</a>
			<a class="text-[0.72rem] tracking-[0.13em] text-muted uppercase hover:text-gold-deep" href="/about">Our story</a>
			{#if data.website.posts.length}<a class="text-[0.72rem] tracking-[0.13em] text-muted uppercase hover:text-gold-deep" href="/blog">Journal</a>{/if}
			<a class="text-[0.72rem] tracking-[0.13em] text-muted uppercase hover:text-gold-deep" href="/contact">Contact</a>
		</nav>

		<!-- Search field shows from xl up; smaller screens search from the Shop page or the mobile menu -->
		<form action="/shop" class="hidden w-40 border-b border-line xl:block">
			<input class="w-full border-0 bg-transparent py-2 text-xs outline-none placeholder:text-muted" type="search" name="q" placeholder="Search pieces" aria-label="Search" />
		</form>

		<a
			href="/cart"
			class="ml-auto flex items-center gap-2 text-[0.72rem] tracking-[0.12em] uppercase hover:text-gold-deep lg:ml-2"
			aria-label="Bag, {data.cartCount} items"
		>
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
				<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" />
			</svg>
			<span class="hidden sm:inline">Bag</span>
			<span class="grid min-w-5 place-items-center bg-ink px-1 text-[0.65rem] leading-5 text-paper">{data.cartCount}</span>
		</a>
	</div>
	{#if menu.length}
		<nav aria-label="Categories" class="hidden border-t border-line/60 lg:block">
			<div class="wrap flex items-center gap-8 overflow-x-auto py-3 text-[0.68rem] tracking-[0.14em] uppercase whitespace-nowrap">
				<span class="text-gold-deep">Collections</span>
				{#each menu as category (category.id)}<a class="text-muted transition-colors hover:text-ink" href="/shop?category={category.slug}">{category.name}</a>{/each}
			</div>
		</nav>
	{/if}
</header>

<main id="main">
	{@render children()}
</main>

<!-- Layout: data.store (contact + address + hours), menu, site.social -->
<footer class="mt-24 bg-ink text-paper/80">
	<div class="wrap border-b border-paper/15 py-16 md:py-20">
		<div class="eyebrow !text-gold">The collection continues</div>
		<div class="mt-5 flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
			<div><div class="display max-w-4xl text-[clamp(3.8rem,8vw,8rem)] text-paper [overflow-wrap:anywhere]">{data.store.name}</div><p class="mt-5 text-sm text-paper/60">{site.tagline}</p></div>
			<a class="inline-flex items-center gap-7 border-b border-paper/70 pb-2 text-xs tracking-[0.13em] text-paper uppercase no-underline hover:border-gold hover:text-gold" href="/shop">Explore all pieces <span aria-hidden="true">↗</span></a>
		</div>
	</div>
	<div class="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
		<div><div class="eyebrow !text-gold">Stay connected</div><p class="mt-4 max-w-xs text-sm leading-relaxed text-paper/65">Discover more from {data.store.name}.</p>
			{#if socials.length}<div class="mt-6 flex flex-wrap gap-4 text-xs tracking-widest uppercase">{#each socials as [name, url] (name)}<a class="hover:text-gold" href={url} rel="noopener" target="_blank">{name} ↗</a>{/each}</div>{/if}
		</div>
		<nav aria-label="Footer collections"><h2 class="eyebrow !text-gold">Shop</h2><ul class="mt-4 grid gap-2.5 text-sm"><li><a class="hover:text-gold" href="/shop">All jewelry</a></li>{#each menu as category (category.id)}<li><a class="hover:text-gold" href="/shop?category={category.slug}">{category.name}</a></li>{/each}</ul></nav>
		<nav aria-label="Footer information"><h2 class="eyebrow !text-gold">Information</h2><ul class="mt-4 grid gap-2.5 text-sm"><li><a class="hover:text-gold" href="/about">Our story</a></li>{#if data.website.posts.length}<li><a class="hover:text-gold" href="/blog">Journal</a></li>{/if}<li><a class="hover:text-gold" href="/policies">Shipping &amp; returns</a></li><li><a class="hover:text-gold" href="/contact">Contact</a></li><li><a class="hover:text-gold" href="/cart">Your bag</a></li></ul></nav>
		<div><h2 class="eyebrow !text-gold">{data.store.hasStorefront ? 'Visit us' : 'Get in touch'}</h2><address class="mt-4 grid gap-2.5 text-sm not-italic">
			{#if data.store.hasStorefront && address}<span>{address.street1}{address.street2 ? `, ${address.street2}` : ''}<br />{address.city}, {address.state} {address.zip}</span>{/if}
			{#if data.store.phone}<a class="hover:text-gold" href="tel:{data.store.phone}">{data.store.phone}</a>{/if}
			{#if data.store.email}<a class="break-all hover:text-gold" href="mailto:{data.store.email}">{data.store.email}</a>{/if}
		</address></div>
	</div>

	<div class="border-t border-paper/10">
		<div class="wrap flex flex-wrap justify-between gap-3 py-6 text-[0.7rem] tracking-[0.1em] text-paper/50 uppercase">
			<span>© {new Date().getFullYear()} {data.store.legalName ?? data.store.name}</span>
			{#if site.poweredBy}<span>Powered by JewelerCloud</span>{/if}
		</div>
	</div>
</footer>
