<script lang="ts">
	import type {
		SidechatCurrentUser,
		SidechatGroup,
		SidechatPostOrComment,
		SidechatPostsAndCursor
	} from 'sidechat.js/src/types';
	import { Skeleton } from '$lib/components/ui/skeleton';
	import Post from './Post.svelte';
	import Button from '$lib/components/ui/button/button.svelte';

	const { data } = $props();
	const { client } = data;

	// Last element on the stack is the cursor that retrieves the current page
	let cursorStack: string[] = $state(['']);

	let groupId: string | null = $state(null);

	// TODO: handle hot/top/new
	let fetchedPosts: Promise<SidechatPostsAndCursor> = $derived(
		(async () => {
			if (groupId === null) {
				const updates: {
					// SidechatAPIClient#getUpdates is untyped, so stub it
					group: SidechatGroup;
					top_posts: SidechatPostsAndCursor;
					hot_posts: SidechatPostsAndCursor;
					new_posts: SidechatPostsAndCursor;
				} = await client.getUpdates();

				groupId = updates.group.id;

				// Return early if we want the cursor-less posts
				if (cursorStack.at(-1) === '') return updates.new_posts;
			}

			return await client.getGroupPosts(groupId, 'recent', cursorStack.at(-1));
		})()
	);
</script>

{#snippet navBtns(nextCursor: string | null)}
	<div class="flex justify-between">
		<!-- TODO: move getGroupPosts.then to $effect in script block -->
		<Button
			type="submit"
			class="cursor-pointer"
			disabled={cursorStack.length <= 1}
			onclick={() => {
				if (cursorStack.length <= 1) return;

				cursorStack.pop();
			}}>Previous</Button
		>
		<Button
			type="submit"
			class="cursor-pointer"
			onclick={() => {
				cursorStack = [''];
			}}>Back to start</Button
		>
		<Button
			type="submit"
			class="cursor-pointer"
			disabled={nextCursor === null}
			onclick={() => {
				if (nextCursor === null) return;

				cursorStack.push(nextCursor);
			}}>Next</Button
		>
	</div>
{/snippet}

{#snippet postsView(posts: SidechatPostsAndCursor | null)}
	{@render navBtns(posts?.cursor ?? null)}
	<div class="my-5 grid grid-cols-1 justify-center gap-5">
		{#key posts}
			{#each posts?.posts ?? new Array(24).fill(null) as post}
				<Post {client} {post} />
			{/each}
		{/key}
	</div>
	{@render navBtns(posts?.cursor ?? null)}
{/snippet}

<div class="mx-auto my-10 w-4xl">
	{#await fetchedPosts}
		{@render postsView(null)}
	{:then posts}
		{@render postsView(posts)}
	{/await}
</div>
