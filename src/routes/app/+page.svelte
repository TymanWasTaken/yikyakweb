<script lang="ts">
	import type {
		SidechatCurrentUser,
		SidechatGroup,
		SidechatPostsAndCursor
	} from 'sidechat.js/src/types';
	import { Skeleton } from '$lib/components/ui/skeleton';
	import Post from './Post.svelte';

	const { data } = $props();
	const { client } = data;

	const groupsPromise = (client.getCurrentUser() as Promise<SidechatCurrentUser>)
		.then((u) =>
			Promise.all(
				u.memberships.map((m) => client.getGroupMetadata(m.groupId) as Promise<SidechatGroup>)
			)
		)
		.then((gs) => gs.filter((g) => g !== undefined));
</script>

<div class="my-10">
	<div class="grid grid-rows-1 justify-center gap-5">
		{#await groupsPromise.then((gs) => client.getGroupPosts(gs.find((g) => g.name === 'Home')!.id, 'recent') as Promise<SidechatPostsAndCursor>)}
			{#each Array(6).keys() as _}
				<Post {client} post={null} />
			{/each}
		{:then posts}
			{#each posts.posts.filter((p) => p.type === 'post') as post}
				<Post {client} {post} />
			{/each}
		{:catch e}
			{e}
		{/await}
	</div>
</div>
