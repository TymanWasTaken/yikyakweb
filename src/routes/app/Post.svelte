<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import * as HoverCard from '$lib/components/ui/hover-card/index.js';
	import type { SidechatPostOrComment, SidechatVoteString } from 'sidechat.js/src/types';
	import MessageSquareMoreIcon from '@lucide/svelte/icons/message-square-more';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import { Skeleton } from '$lib/components/ui/skeleton';
	import * as timeUtils from '$lib/utils/time';
	import type { SidechatAPIClient } from 'sidechat.js';

	const voteColors = {
		none: undefined, // TODO make this cleaner
		upvote: 'lightcoral',
		downvote: 'lightskyblue'
	};

	const {
		post: initialPost,
		client
	}: { post: SidechatPostOrComment | null; client: SidechatAPIClient } = $props();

	let post = $state(initialPost);

	const onVoteClick = async (type: SidechatVoteString) => {
		if (post === null) return undefined;

		await client.setVote(post.id, post.vote_status === type ? 'none' : type);

		post = await client.getPost(post.id);
	};
</script>

<Card.Root class="w-full">
	<Card.Header>
		{@const avatarClasses = 'h-10 w-10 rounded-lg flex justify-center items-center'.split(' ')}

		<div class="flex gap-4">
			{#if post !== null && 'conversation_icon' in post.identity}
				{@const conversation_icon = post.identity.conversation_icon as {
					emoji: string;
					color: string;
					secondary_color: string;
				}}
				<div
					class={[...avatarClasses, 'border-solid', 'border-3']}
					style:background-color={conversation_icon.color}
					style:border-color={conversation_icon.secondary_color}
				>
					{conversation_icon.emoji}
				</div>
			{:else}
				<div class={[...avatarClasses, 'bg-accent']}>?</div>
			{/if}

			{#if post !== null}
				<p class="grow">{post.identity.posted_with_username ? post.identity.name : post.alias}</p>
			{:else}
				<Skeleton class="h-5 w-50" />
			{/if}

			{#if post !== null}
				<HoverCard.Root>
					<HoverCard.Trigger
						>{timeUtils.getRelativeTimeString(new Date(post.created_at))}</HoverCard.Trigger
					>
					<HoverCard.Content>
						{timeUtils.formatDateLong(new Date(post.created_at))}
					</HoverCard.Content>
				</HoverCard.Root>
			{:else}
				<Skeleton class="h-5 w-10" />
			{/if}
		</div>
	</Card.Header>
	<Card.Content class="grow"
		>{#if post !== null}
			{post.text}
		{:else}
			<div class="grid grid-rows-2 gap-2">
				<Skeleton class="h-5 w-full" />
				<Skeleton class="h-5 w-full" />
			</div>
		{/if}</Card.Content
	>
	<Card.Footer>
		<div class="flex w-full justify-between">
			<div class="ml-0 flex gap-4">
				<span class="flex items-center gap-1"
					><MessageSquareMoreIcon class="size-5" /> {post?.comment_count ?? '?'}</span
				>
			</div>
			<div class="mr-0 flex items-center gap-2">
				<ArrowUpIcon
					onclick={() => onVoteClick('upvote')}
					class="size-5 cursor-pointer"
					color={post?.vote_status === 'upvote' ? voteColors['upvote'] : undefined}
				/>
				<p style:color={voteColors[post?.vote_status ?? 'none']}>{post?.vote_total ?? '?'}</p>
				<ArrowDownIcon
					onclick={() => onVoteClick('downvote')}
					class="size-5 cursor-pointer"
					color={post?.vote_status === 'downvote' ? voteColors['downvote'] : undefined}
				/>
			</div>
		</div>
	</Card.Footer>
</Card.Root>
