<script lang="ts">
	import PageIntro from '$lib/components/PageIntro.svelte';
	import { site } from '$lib/config';
	let { data } = $props();
</script>

<svelte:head><title>Shipping &amp; returns · {data.store.name}</title></svelte:head>

<PageIntro eyebrow="The details" title="Good to know." description="Information about shipping, returns, and looking after your pieces." />

<section class="wrap py-12 md:py-20">
	{#each site.policies as policy, i (policy.id)}
		<div id={policy.id} class="grid gap-5 border-t border-line py-9 md:grid-cols-[5rem_minmax(0,0.8fr)_minmax(0,1fr)] md:gap-10 md:py-12">
			<span class="eyebrow">0{i + 1}</span><h2 class="display text-4xl md:text-5xl">{policy.title}</h2><p class="max-w-xl text-base leading-relaxed text-muted">{policy.text}</p>
		</div>
	{/each}
	{#if data.store.email}<div class="border-t border-line py-9"><span class="eyebrow">Still have a question?</span><p class="mt-4 font-display text-3xl">We are happy to help.</p><a class="text-link mt-5" href="mailto:{data.store.email}">Contact us <span aria-hidden="true">↗</span></a></div>{/if}
</section>
