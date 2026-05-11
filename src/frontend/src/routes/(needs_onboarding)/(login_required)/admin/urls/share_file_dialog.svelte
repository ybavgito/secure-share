<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { useUsersQuery } from '#queries/admin_users';
	import { useFileSharesQuery } from '#queries/file_shares';
	import type { FileInfo } from '#queries/files';
	import { LoaderCircle, Share2, Trash2, Users } from 'lucide-svelte';
	import { toast } from 'svelte-sonner';

	let {
		open = $bindable(false),
		file
	}: {
		open: boolean;
		file: FileInfo | null;
	} = $props();

	let selectedUserId = $state('');
	let isSharing = $state(false);
	let revokingShareId = $state<string | null>(null);

	const { users } = useUsersQuery(() => 1, 100);
	const { shares, shareFile, revokeShare } = useFileSharesQuery(() => file?.id);

	let sharedUserIds = $derived(new Set((shares.data ?? []).map((share) => share.user_id)));
	let eligibleUsers = $derived(
		(users.data?.items ?? []).filter(
			(user) =>
				user.role !== 'admin' &&
				user.id !== file?.owner_id &&
				!sharedUserIds.has(user.id)
		)
	);

	$effect(() => {
		if (!open) {
			selectedUserId = '';
			isSharing = false;
			revokingShareId = null;
		}
	});

	async function handleShare() {
		if (!selectedUserId) {
			toast.error('Select a user first.');
			return;
		}

		try {
			isSharing = true;
			await shareFile(selectedUserId);
			toast.success('Download access granted.');
			selectedUserId = '';
		} catch (e: any) {
			toast.error(e.message || 'Failed to share file.');
		} finally {
			isSharing = false;
		}
	}

	async function handleRevoke(shareId: string) {
		try {
			revokingShareId = shareId;
			await revokeShare(shareId);
			toast.success('Download access revoked.');
		} catch (e: any) {
			toast.error(e.message || 'Failed to revoke share.');
		} finally {
			revokingShareId = null;
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header class="space-y-3 pb-2">
			<div class="flex h-11 w-11 items-center justify-center rounded-lg border bg-muted/40">
				<Share2 class="size-5" />
			</div>
			<div>
				<Dialog.Title>Share File</Dialog.Title>
				<Dialog.Description>
					Grant a specific user permission to open this encrypted download link.
				</Dialog.Description>
			</div>
		</Dialog.Header>

		<div class="space-y-5">
			<div class="rounded-md border bg-muted/20 p-3">
				<p class="truncate text-sm font-medium" title={file?.filename}>{file?.filename ?? 'File'}</p>
				<p class="mt-1 text-xs text-muted-foreground">
					Only admins, the owner, and users listed below can download it.
				</p>
			</div>

			<div class="grid gap-2">
				<label for="share-user" class="text-sm font-medium">Grant access</label>
				<div class="flex gap-2">
					<select
						id="share-user"
						bind:value={selectedUserId}
						class="h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
						disabled={isSharing || users.isLoading || eligibleUsers.length === 0}
					>
						<option value="">
							{eligibleUsers.length === 0 ? 'No eligible users' : 'Select a user'}
						</option>
						{#each eligibleUsers as user (user.id)}
							<option value={user.id}>
								{user.username}{user.email ? ` (${user.email})` : ''} - {user.role}
							</option>
						{/each}
					</select>
					<Button onclick={handleShare} disabled={isSharing || !selectedUserId}>
						{#if isSharing}
							<LoaderCircle class="mr-2 size-4 animate-spin" />
							Sharing
						{:else}
							<Share2 class="mr-2 size-4" />
							Share
						{/if}
					</Button>
				</div>
			</div>

			<div class="space-y-2">
				<div class="flex items-center gap-2 text-sm font-medium">
					<Users class="size-4" />
					Shared users
				</div>
				<div class="rounded-md border">
					{#if shares.isLoading}
						<div class="flex items-center gap-2 p-4 text-sm text-muted-foreground">
							<LoaderCircle class="size-4 animate-spin" />
							Loading shares...
						</div>
					{:else if shares.error}
						<div class="p-4 text-sm text-destructive">Unable to load shares.</div>
					{:else if !shares.data || shares.data.length === 0}
						<div class="p-4 text-sm text-muted-foreground">
							No one has explicit access yet.
						</div>
					{:else}
						{#each shares.data as share (share.id)}
							<div class="flex items-center justify-between gap-3 border-b p-3 last:border-b-0">
								<div class="min-w-0">
									<p class="truncate text-sm font-medium">{share.username}</p>
									<p class="truncate text-xs text-muted-foreground">
										{share.email ?? share.role ?? 'viewer'} - {share.permission}
									</p>
								</div>
								<Button
									variant="ghost"
									size="icon"
									class="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
									onclick={() => handleRevoke(share.id)}
									disabled={revokingShareId === share.id}
									title="Revoke access"
								>
									{#if revokingShareId === share.id}
										<LoaderCircle class="size-4 animate-spin" />
									{:else}
										<Trash2 class="size-4" />
									{/if}
								</Button>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		</div>

		<Dialog.Footer>
			<Button variant="outline" onclick={() => (open = false)}>Done</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
