<script lang="ts">
	import PageIntro from '$lib/components/PageIntro.svelte';
	import { site } from '$lib/config';
	import { contentMedia, contentPreview, isRichText, isVideo } from '$lib/website';
	let { data } = $props();
	const story = $derived(data.website.content);
	const aboutBody = $derived(story ? story.aboutBody : site.story.body.join('\n\n'));
	const metaDescription = $derived(contentPreview(aboutBody, 160) || site.tagline);
</script>

<svelte:head>
	<title>Our story · {data.store.name}</title>
	<meta name="description" content={metaDescription} />
</svelte:head>

<PageIntro eyebrow={story ? story.aboutEyebrow : site.story.eyebrow} title={story ? story.aboutTitle : site.story.title} description={`Get to know ${data.store.name}.`} />

<section class="wrap grid gap-12 py-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-20 md:py-24">
	<div><div class="eyebrow">A closer look</div><h2 class="display mt-5 max-w-[12ch] text-[clamp(3.5rem,6vw,6rem)]">{data.store.name}</h2></div>
	<div class="flex flex-col items-start justify-center border-t border-line pt-8 md:border-t-0 md:border-l md:pl-12">
		{#if aboutBody && isRichText(aboutBody)}
			<!-- Website Content is sanitized by JewelerCloud before it is saved. -->
			<div class="rich-content w-full">{@html aboutBody}</div>
		{:else if aboutBody}<div class="space-y-6 text-lg leading-relaxed text-muted">{#each aboutBody.split(/\n\n+/) as paragraph, i (i)}<p>{paragraph}</p>{/each}</div>{/if}
		<a class="btn mt-9" href="/shop">Explore the collection <span aria-hidden="true">↗</span></a>
	</div>
</section>

{#if story?.aboutMediaId}
	<section class="wrap pb-16 md:pb-24">
		{#if isVideo(data.website, story.aboutMediaId)}<video src={contentMedia(story.aboutMediaId)} class="max-h-[42rem] w-full bg-panel object-cover" controls muted preload="metadata"></video>
		{:else}<img src={contentMedia(story.aboutMediaId)} alt="" loading="lazy" class="max-h-[42rem] w-full bg-panel object-cover" />{/if}
	</section>
{/if}

<section class="bg-panel py-16 md:py-20">
	<div class="wrap"><div class="eyebrow">Good to know</div><div class="mt-7 grid gap-8 md:grid-cols-3 md:gap-12">
		{#each site.trust as item, i (item.title)}
			<div class="border-t border-line pt-5"><span class="eyebrow">0{i + 1}</span><h3 class="mt-5 font-display text-3xl leading-none">{item.title}</h3><p class="mt-3 text-sm leading-relaxed text-muted">{item.text}</p></div>
		{/each}
	</div></div>
</section>
