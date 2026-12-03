<script lang="ts">
	import { contentMedia } from '$lib/website';
	let { data } = $props();
</script>

<svelte:head>
	<title>{data.post.title} · {data.store.name}</title>
	<meta name="description" content={data.post.excerpt} />
	{#if data.post.coverMediaId}<meta property="og:image" content="{data.origin}{contentMedia(data.post.coverMediaId)}" />{/if}
</svelte:head>

<article class="wrap max-w-5xl py-12 md:py-20">
	<a class="text-link" href="/blog"><span aria-hidden="true">←</span> Back to journal</a>
	<div class="eyebrow mt-12">{data.store.name} / Journal</div>
	<h1 class="display mt-5 max-w-4xl text-[clamp(3.8rem,7vw,7rem)]">{data.post.title}</h1>
	{#if data.post.excerpt}<p class="mt-7 max-w-2xl border-l border-gold pl-5 text-lg leading-relaxed text-muted">{data.post.excerpt}</p>{/if}
	{#if data.post.coverMediaId}<img src={contentMedia(data.post.coverMediaId)} alt="" class="mt-12 max-h-[42rem] w-full bg-panel object-cover" />{/if}
	<!-- Published post HTML is sanitized by JewelerCloud before it is saved. -->
	<div class="rich-content mx-auto mt-14 max-w-3xl md:mt-20">{@html data.post.content}</div>
	<div class="mt-16 border-t border-line pt-8"><a class="text-link" href="/blog">More from the journal <span aria-hidden="true">↗</span></a></div>
</article>
