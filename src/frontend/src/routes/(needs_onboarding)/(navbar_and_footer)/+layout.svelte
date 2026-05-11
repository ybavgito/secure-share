<script lang="ts">
	import {
		SunIcon,
		MoonIcon,
		LogOut,
		UserCog,
		SlidersVertical,
		Link,
		Users,
		Activity,
		Gauge,
		Info
	} from 'lucide-svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import { toggleMode } from 'mode-watcher';
	import * as Avatar from '$lib/components/ui/avatar';
	import * as Dropdown from '$lib/components/ui/dropdown-menu';
	import { useAuth } from '#queries/auth';
	import { mode } from 'mode-watcher';
	import { Label } from '$lib/components/ui/label';
	import { Switch } from '$lib/components/ui/switch';
	import { kebab_to_initials } from '#functions/string-conversion';
	import { make_libravatar_url } from '#functions/libravatar';
	import { page } from '$app/state';
	import * as Tooltip from '$lib/components/ui/tooltip';
	import favicon from '$lib/assets/logo.svg';
	import type { Component, ComponentType } from 'svelte';
	const { user: userData } = useAuth();

	let { children } = $props();

	let initials = $derived(kebab_to_initials(userData.data?.username ?? ''));

	let flagForRestart = $state(false);

	let hashedAvatar = $state('');

	$effect(() => {
		const email = userData.data?.email ?? '';
		make_libravatar_url(email).then((url) => {
			if ((userData.data?.email ?? '') === email) {
				hashedAvatar = url;
			}
		});
	});

	function programmedNavigation(event: Event) {
		const anchorElement = event.currentTarget as HTMLAnchorElement;
		const href = anchorElement.getAttribute('href');
		if (href === page.url.pathname) {
			// Switch between true and false
			flagForRestart = !flagForRestart;
		}
	}
	type LinkItem = {
		name: string;
		href: string;
		icon: Component<any> | ComponentType;
		order: number;
	};

	const adminLinks = [
		{
			href: '/admin/config',
			name: 'Config',
			icon: SlidersVertical,
			order: 2
		},
		{
			href: '/admin/user',
			name: 'Customize User',
			icon: UserCog,
			order: 1
		},

		{
			href: '/admin/urls',
			name: 'Outstanding URLs',
			icon: Link,
			order: 3
		},
		{
			href: '/admin/users',
			name: 'Users',
			icon: Users,
			order: 4
		},
		{
			href: '/admin/audit',
			name: 'Audit',
			icon: Activity,
			order: 5
		}
	];
	let rightFooterLinks: LinkItem[] = $state([]);
	let leftFooterLinks: LinkItem[] = $state([
		{
			href: '/speedtest',
			name: 'Speedtest',
			icon: Gauge,
			order: 2
		},
		{
			href: '/information',
			name: 'Information about the instance',
			icon: Info,
			order: 1
		}
	]);
	let isDark = $state<boolean>(mode.current === 'dark');

	function handleCheckedChange(checked: boolean) {
		if ((checked && mode.current !== 'dark') || (!checked && mode.current === 'dark')) {
			toggleMode();
		}
	}

</script>

{#snippet footerLink(footer_item: LinkItem)}
	<div style="order:{footer_item.order}">
		<Tooltip.Provider delayDuration={100}>
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button
						variant="ghost"
						size="icon"
						aria-label={footer_item.name}
						class="transition-colors hover:text-foreground"
						href={footer_item.href}
					>
						<footer_item.icon />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content>{footer_item.name}</Tooltip.Content>
			</Tooltip.Root>
		</Tooltip.Provider>
	</div>
{/snippet}

<div
	class="relative flex min-h-svh min-w-screen flex-col overflow-hidden bg-background text-foreground"
>
	<!-- Top Bar -->
	<header
		class="sticky top-0 z-50 flex items-center justify-between bg-transparent p-4 backdrop-blur-md transition-colors duration-500"
	>
		<a href="/" class="flex items-center gap-2" onclick={programmedNavigation}>
			<img src={favicon} alt="logo" class="h-6 w-6" />
			<h1 class="text-2xl font-bold md:text-xl">SecureShare</h1>
		</a>

		<div class="flex items-center gap-2">
			{#if userData.data}
				<Dropdown.Root>
					<Dropdown.Trigger>
						<div class="my-0.5">
							<Avatar.Root>
								{#if userData.data.email}
									{#key hashedAvatar}
										<Avatar.Image src={hashedAvatar} alt="@{userData.data.username}" />
									{/key}
								{/if}
								<Avatar.Fallback>{initials}</Avatar.Fallback>
							</Avatar.Root>
						</div>
					</Dropdown.Trigger>

					<Dropdown.Content align="end" sideOffset={4} class="w-48">
						<Dropdown.Item onSelect={(e) => e.preventDefault()}>
							<div class="flex w-full items-center justify-between gap-2">
								<Label class="cursor-pointer" onclick={toggleMode}>Theme</Label>

								<Button onclick={toggleMode} variant="outline" size="icon" class="relative">
									<SunIcon
										class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
									/>
									<MoonIcon
										class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
									/>
									<span class="sr-only">Toggle theme</span>
								</Button>
							</div>
						</Dropdown.Item>

						{#if userData.data.role === 'admin'}
							<Dropdown.Separator />
							<Dropdown.Sub>
								<Dropdown.SubTrigger>Admin</Dropdown.SubTrigger>
								<Dropdown.SubContent>
									{#each adminLinks as item}
										<Dropdown.Item>
											<a
												href={item.href}
												class="flex w-full items-center gap-2"
												style="order:{item.order}"
											>
												<item.icon />
												{item.name}
											</a>
										</Dropdown.Item>
									{/each}
									<!-- <Dropdown.Separator /> -->
								</Dropdown.SubContent>
							</Dropdown.Sub>
						{/if}
						<Dropdown.Item class="mt-1 flex items-center gap-2" variant="destructive">
							<a href="/logout?next={page.url.pathname}" class="flex w-full items-center gap-2">
								<LogOut class="h-4 w-4" />
								Logout
							</a>
						</Dropdown.Item>
					</Dropdown.Content>
				</Dropdown.Root>
			{:else}
				<Button variant="outline" size="sm" href="/login?next={page.url.pathname}">Login</Button>
				<Button
					variant="outline"
					size="icon"
					onclick={(e) => {
						e.preventDefault();
						toggleMode();
					}}
				>
					<SunIcon
						class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
					/>
					<MoonIcon
						class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
					/>
					<span class="sr-only">Toggle theme</span>
				</Button>
			{/if}
		</div>
	</header>

	<!-- Main Content -->
	{#key flagForRestart}
		<main class="relative flex flex-1 items-center justify-center overflow-hidden p-4">
			<div class="relative z-10 w-full max-w-5xl shadow-[0_0_15px_-12px_var(--primary)]">
				{@render children()}
			</div>
		</main>
	{/key}

	<!-- Footer -->
	<footer class="bg-transparent p-4 backdrop-blur-md transition-colors duration-500">
		<div class="mx-auto w-full">
			<nav class="flex flex-row items-center justify-between text-sm text-muted-foreground">
				<div class="flex flex-wrap items-center gap-2 md:gap-6">
					{#each leftFooterLinks as item}
						{@render footerLink(item)}
					{/each}
				</div>
				<div class="flex flex-wrap items-center gap-2 md:gap-6">
					{#each rightFooterLinks as item}
						{@render footerLink(item)}
					{/each}
				</div>
			</nav>
		</div>
	</footer>
</div>
