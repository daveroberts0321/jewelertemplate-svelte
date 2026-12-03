<script lang="ts">
	import PageIntro from '$lib/components/PageIntro.svelte';
	let { data } = $props();
	const address = $derived(data.store.address);
	const mapsUrl = $derived(address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.store.name}, ${address.street1}, ${address.city}, ${address.state} ${address.zip}`)}` : '');
</script>

<svelte:head>
	<title>Contact · {data.store.name}</title>
	<meta name="description" content="Contact {data.store.name}{data.store.hasStorefront ? ', visit us in store,' : ''} or ask about a piece." />
</svelte:head>

<PageIntro eyebrow="Get in touch" title="Let's talk." description="Questions about a piece, an order, or a visit? We're here to help." />

<section class="wrap grid gap-12 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:gap-20 md:py-24">
	<div class="border-t border-line pt-5"><div class="eyebrow">Write or call</div>
		<div class="mt-7 grid gap-4 font-display text-[clamp(2rem,4vw,4rem)] leading-none">
			{#if data.store.email}<a class="break-all no-underline transition-colors hover:text-gold-deep" href="mailto:{data.store.email}">{data.store.email} <span aria-hidden="true">↗</span></a>{/if}
			{#if data.store.phone}<a class="no-underline transition-colors hover:text-gold-deep" href="tel:{data.store.phone}">{data.store.phone} <span aria-hidden="true">↗</span></a>{/if}
			{#if !data.store.email && !data.store.phone}<p class="text-muted">Contact details are coming soon.</p>{/if}
		</div>
	</div>
	{#if data.store.hasStorefront && address}
		<div class="border-t border-line pt-5"><div class="eyebrow">Visit us</div>
			<address class="mt-7 font-display text-3xl leading-tight not-italic">{address.street1}{address.street2 ? `, ${address.street2}` : ''}<br />{address.city}, {address.state} {address.zip}</address>
			<a class="text-link mt-6" href={mapsUrl} rel="noopener" target="_blank">Get directions <span aria-hidden="true">↗</span></a>
			{#if data.store.hours}<div class="mt-12 border-t border-line pt-5"><div class="eyebrow">Opening hours</div><p class="mt-5 leading-relaxed whitespace-pre-line text-muted">{data.store.hours}</p></div>{/if}
		</div>
	{/if}
</section>
