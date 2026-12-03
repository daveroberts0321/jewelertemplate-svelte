<script lang="ts">
	import { page } from '$app/state';
</script>

<!-- Error page: page.status, page.error.message -->
<section class="wrap py-28 text-center">
	<div class="eyebrow">{page.status}</div>
	<h1 class="display mt-5 text-6xl">{page.status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="mx-auto mt-5 max-w-md text-muted">{page.error?.message}</p>
	<p class="mt-8"><a class="btn" href="/shop">Back to the collection</a></p>
</section>
