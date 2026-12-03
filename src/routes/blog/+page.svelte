<script lang="ts">
	import PageIntro from '$lib/components/PageIntro.svelte';
	import { contentMedia } from '$lib/website';
	let { data } = $props();
</script>

<svelte:head>
	<title>Journal · {data.store.name}</title>
	<meta name="description" content="Stories and ideas from {data.store.name}." />
</svelte:head>

<PageIntro eyebrow="The journal" title="Stories to explore." description={`A closer look at the world of ${data.store.name}.`} />

<section class="wrap grid gap-x-6 gap-y-12 py-14 md:grid-cols-2 md:py-20 lg:grid-cols-3">
	{#each data.website.posts as post (post.id)}
		<a href="/blog/{post.slug}" class="group block min-w-0 no-underline">
			{#if post.coverMediaId}<img src={contentMedia(post.coverMediaId)} alt="" loading="lazy" class="aspect-[4/3] w-full bg-panel object-cover" />{:else}<div class="aspect-[4/3] bg-panel"></div>{/if}
			<div class="eyebrow mt-5">Journal</div><h2 class="mt-3 font-display text-4xl leading-none transition-colors group-hover:text-gold-deep">{post.title}</h2>
			{#if post.excerpt}<p class="mt-4 text-sm leading-relaxed text-muted">{post.excerpt}</p>{/if}
			<span class="text-link mt-6">Read story <span aria-hidden="true">↗</span></span>
		</a>
	{:else}
		<div class="col-span-full border-t border-line py-16"><h2 class="display text-5xl">More stories soon.</h2><a class="text-link mt-7" href="/shop">Explore the collection <span aria-hidden="true">↗</span></a></div>
	{/each}
</section>
