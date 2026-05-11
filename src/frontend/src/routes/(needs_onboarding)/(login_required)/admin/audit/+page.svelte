<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import * as Pagination from '$lib/components/ui/pagination';
	import * as Table from '$lib/components/ui/table';
	import { Badge } from '$lib/components/ui/badge';
	import { useAuditQuery } from '#queries/admin_audit';

	let currentPage = $state(1);
	const pageSize = 20;

	const { audit } = useAuditQuery(() => currentPage, pageSize);
	let totalItems = $derived(audit.data?.total_items ?? 0);

	function formatDate(dateStr?: string) {
		if (!dateStr) return 'N/A';
		return new Date(dateStr).toLocaleString(undefined, {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
	}
</script>

<div class="flex items-center justify-between space-y-2 pb-6">
	<div>
		<h2 class="text-3xl font-bold tracking-tight">Audit Log</h2>
		<p class="text-muted-foreground">Review authentication, file, and admin activity.</p>
	</div>
</div>

<Card.Root>
	<Card.Content class="p-0">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>Status</Table.Head>
					<Table.Head>Action</Table.Head>
					<Table.Head>Actor</Table.Head>
					<Table.Head>Resource</Table.Head>
					<Table.Head>Detail</Table.Head>
					<Table.Head>Time</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#if audit.isLoading}
					<Table.Row>
						<Table.Cell colspan={6} class="py-8 text-center text-muted-foreground">
							Loading audit events...
						</Table.Cell>
					</Table.Row>
				{:else if audit.error}
					<Table.Row>
						<Table.Cell colspan={6} class="py-8 text-center text-muted-foreground">
							Failed to load audit events: {audit.error.message}
						</Table.Cell>
					</Table.Row>
				{:else if !audit.data?.items || audit.data.items.length === 0}
					<Table.Row>
						<Table.Cell colspan={6} class="py-8 text-center text-muted-foreground">
							No audit events found.
						</Table.Cell>
					</Table.Row>
				{:else}
					{#each audit.data.items as event}
						<Table.Row>
							<Table.Cell>
								<Badge variant={event.status === 'success' ? 'secondary' : 'destructive'}>
									{event.status}
								</Badge>
							</Table.Cell>
							<Table.Cell class="font-medium">{event.action}</Table.Cell>
							<Table.Cell>{event.actor_username || 'anonymous'}</Table.Cell>
							<Table.Cell>
								{#if event.resource_type}
									{event.resource_type}
								{:else}
									-
								{/if}
							</Table.Cell>
							<Table.Cell class="max-w-70 truncate">{event.detail || event.resource_id || '-'}</Table.Cell>
							<Table.Cell>{formatDate(event.created_at)}</Table.Cell>
						</Table.Row>
					{/each}
				{/if}
			</Table.Body>
		</Table.Root>
	</Card.Content>
</Card.Root>

<div class="flex items-center justify-end py-4">
	<Pagination.Root count={totalItems} perPage={pageSize} bind:page={currentPage}>
		{#snippet children({ pages, currentPage })}
			<Pagination.Content>
				<Pagination.Item>
					<Pagination.PrevButton />
				</Pagination.Item>
				{#each pages as page (page.key)}
					{#if page.type === 'ellipsis'}
						<Pagination.Item>
							<Pagination.Ellipsis />
						</Pagination.Item>
					{:else}
						<Pagination.Item>
							<Pagination.Link {page} isActive={currentPage === page.value}>
								{page.value}
							</Pagination.Link>
						</Pagination.Item>
					{/if}
				{/each}
				<Pagination.Item>
					<Pagination.NextButton />
				</Pagination.Item>
			</Pagination.Content>
		{/snippet}
	</Pagination.Root>
</div>
