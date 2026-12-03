<script lang="ts">
	import { money } from '$lib/format';
	import PageIntro from '$lib/components/PageIntro.svelte';

	let { data, form } = $props();
	const cart = $derived(data.cart);
	const pickup = $derived(data.store.pickup);
	// Checkout is blocked while any line has a problem (sold out, missing option)
	const blocked = $derived(!cart || cart.lines.some((line) => line.error) || !!cart.couponError);
</script>

<svelte:head>
	<title>Your bag · {data.store.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PageIntro eyebrow="Your selection" title="Your bag." description="A few good things, all in one place. Review your pieces before checkout." />

<!-- Bag: cart (load: API-priced lines), form.message (actions) -->
{#if !cart || cart.lines.length === 0}
	<section class="wrap py-20 md:py-28">
		<div class="max-w-xl border-t border-line pt-8"><div class="eyebrow">Nothing here yet</div><h2 class="display mt-5 text-5xl">{data.unavailable ? 'Your bag is unavailable.' : 'The good part starts here.'}</h2>
		<p class="mt-5 text-muted">{data.unavailable ? 'Please try again in a moment.' : 'Explore the collection and add a piece that speaks to you.'}</p>
		<a class="btn mt-9" href="/shop">Explore the collection <span aria-hidden="true">↗</span></a></div>
	</section>
{:else}
	<div class="wrap grid gap-12 py-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(19rem,0.8fr)] lg:gap-16">
		<ul>
			{#each cart.lines as line, index (index)}
				<li class="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-5 border-b border-line py-6 first:pt-0 sm:grid-cols-[7rem_minmax(0,1fr)_auto]">
					<div class="aspect-[4/5] overflow-hidden bg-panel">
						{#if line.imageId}<img src="/media/{line.imageId}" alt="" class="h-full w-full object-cover" />{/if}
					</div>
					<div>
						<a class="font-display text-2xl leading-tight font-medium no-underline hover:text-gold-deep" href="/products/{line.productId}">{line.name}</a>
						{#if line.options}<div class="mt-1 text-sm text-muted">{line.options}</div>{/if}
						{#if line.error}<p class="notice mt-2" role="alert">{line.error}</p>{/if}
						<div class="mt-4 flex flex-wrap items-center gap-5">
							<form method="POST" action="?/update" class="flex items-center gap-2">
								<input type="hidden" name="index" value={index} />
								<input class="field w-16 !px-2 !py-1.5" type="number" name="quantity" value={line.quantity} min="0" max="10" aria-label="Quantity" />
								<button type="submit" class="text-sm text-muted underline underline-offset-4 hover:text-ink">Update</button>
							</form>
							<form method="POST" action="?/remove">
								<input type="hidden" name="index" value={index} />
								<button type="submit" class="text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
							</form>
						</div>
					</div>
					<div class="col-start-2 font-display text-xl sm:col-start-auto">{line.error ? '—' : money(line.lineTotalCents)}</div>
				</li>
			{/each}
		</ul>

		<aside class="h-fit border-t-2 border-ink bg-panel p-6 md:p-8 lg:sticky lg:top-8">
			<h2 class="display mb-5 text-4xl">Order summary</h2>
			<div class="flex justify-between py-2 text-sm"><span>Subtotal</span><span>{money(cart.subtotalCents)}</span></div>
			{#if cart.discountCents > 0}
				<div class="flex justify-between py-2 text-sm"><span>Discount ({cart.couponCode})</span><span>−{money(cart.discountCents)}</span></div>
			{/if}
			<div class="mt-3 flex justify-between gap-3 border-t border-line pt-5 font-medium"><span>Total before shipping &amp; tax</span><span class="font-display text-xl">{money(cart.totalCents)}</span></div>

			<!-- Promo code: action ?/coupon -->
			<form method="POST" action="?/coupon" class="mt-6 flex gap-2">
				<input class="field" name="code" value={data.couponCode} placeholder="Gift or promo code" aria-label="Promo code" />
				<button class="btn-ghost !px-4" type="submit">Apply</button>
			</form>
			{#if cart.couponError}<p class="notice mt-3" role="alert">{cart.couponError}</p>{/if}

			<!-- Checkout: action ?/checkout → Stripe -->
			<form method="POST" action="?/checkout" class="mt-6 grid gap-4">
				{#if pickup}
					<fieldset class="grid gap-2 border-0 p-0">
						<legend class="mb-2 text-[0.72rem] tracking-[0.08em] text-muted uppercase">Delivery</legend>
						<label class="flex items-center gap-3 text-sm"><input type="radio" name="fulfillment" value="ship" checked /> Ship to me</label>
						<label class="flex items-center gap-3 text-sm"><input type="radio" name="fulfillment" value="pickup" /> Free pickup at {data.store.address?.city ?? 'our store'}</label>
					</fieldset>
				{/if}
				<input class="field" type="email" name="email" required autocomplete="email" placeholder="Your email" value={form?.email ?? ''} aria-label="Email" />
				{#if form?.message}<p class="notice" role="alert">{form.message}</p>{/if}
				<button class="btn justify-between" type="submit" disabled={blocked}>Checkout securely <span aria-hidden="true">↗</span></button>
				<p class="text-xs text-muted">{pickup ? 'Shipping (if any) and tax' : 'Shipping and tax'} are calculated on the next step.</p>
			</form>
			<p class="mt-4 text-center"><a class="text-sm text-muted underline underline-offset-4 hover:text-ink" href="/shop">Continue shopping</a></p>
		</aside>
	</div>
{/if}
