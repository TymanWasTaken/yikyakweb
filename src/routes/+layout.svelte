<script lang="ts">
	import '../app.css';

	import SunIcon from '@lucide/svelte/icons/sun';
	import MoonIcon from '@lucide/svelte/icons/moon';

	import { ModeWatcher, toggleMode } from 'mode-watcher';
	import Button from '$lib/components/ui/button/button.svelte';
	import * as NavigationMenu from '$lib/components/ui/navigation-menu';
	import { refreshAll } from '$app/navigation';

	let { children, data } = $props();
</script>

<div class="flex w-full justify-between bg-slate-300 p-3 dark:bg-slate-900">
	<div class="ml-0">
		<NavigationMenu.Root>
			<NavigationMenu.List class="space-x-2">
				<NavigationMenu.Item>
					<NavigationMenu.Link>
						<a href="/">Home</a>
					</NavigationMenu.Link>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Link>
						<a href="/app">App</a>
					</NavigationMenu.Link>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</div>
	<div class="mr-0">
		<NavigationMenu.Root>
			<NavigationMenu.List class="space-x-2">
				<NavigationMenu.Item>
					<NavigationMenu.Link>
						{#if data.client.userToken}
							<button
								type="button"
								onclick={async () => {
									localStorage.removeItem('token');
									await refreshAll();
								}}>Logout</button
							>
						{:else}
							<a href="/login">Login</a>
						{/if}
					</NavigationMenu.Link>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<Button onclick={toggleMode} variant="outline" size="icon">
						<SunIcon
							class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 !transition-all dark:scale-0 dark:-rotate-90"
						/>
						<MoonIcon
							class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 !transition-all dark:scale-100 dark:rotate-0"
						/>
						<span class="sr-only">Toggle theme</span>
					</Button>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</div>
</div>

<ModeWatcher />
{@render children()}
