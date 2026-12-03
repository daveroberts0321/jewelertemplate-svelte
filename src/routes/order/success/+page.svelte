<script lang="ts">
	import PageIntro from '$lib/components/PageIntro.svelte';
	let { data } = $props();
</script>

<svelte:head>
	<title>Thank you · {data.store.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<!-- Order confirmation: data.store (email, phone) -->
<PageIntro eyebrow="Order received" title="Thank you." description="Your order is on its way to becoming yours." />
<section class="wrap py-16 md:py-24">
	<div class="max-w-xl border-t border-line pt-7"><div class="eyebrow">What happens next</div>
	<p class="mt-6 text-lg leading-relaxed text-muted">Your payment went through and a receipt is on its way to your inbox. The store will be in touch with the next steps for your order.</p>
	{#if data.store.email}
		<p class="mt-5 text-sm text-muted">Questions? <a class="underline underline-offset-4" href="mailto:{data.store.email}">{data.store.email}</a></p>
	{/if}
	<a class="btn mt-9" href="/shop">Keep exploring <span aria-hidden="true">↗</span></a></div>
</section>
