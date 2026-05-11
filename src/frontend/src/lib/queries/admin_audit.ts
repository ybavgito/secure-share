import { Api } from '#consts/backend';
import { createQuery } from '@tanstack/svelte-query';

export type AuditEvent = {
	id: string;
	action: string;
	status: string;
	actor_id?: string | null;
	actor_username?: string | null;
	resource_type?: string | null;
	resource_id?: string | null;
	detail?: string | null;
	ip_address?: string | null;
	created_at: string;
};

export type PaginatedAuditEvents = {
	items: AuditEvent[];
	total_items: number;
	start_index: number;
	end_index: number;
	total_pages: number;
	current_page: number;
	current_page_size: number;
	meta: Record<string, unknown>;
};

const queryKey = ['admin-audit'];

export const useAuditQuery = (page: () => number = () => 1, pageSize: number = 20) => {
	const audit = createQuery(() => ({
		queryKey: [...queryKey, page(), pageSize],
		queryFn: async () => {
			const url = new URL(Api.ADMIN.AUDIT, window.location.origin);
			url.searchParams.set('page', page().toString());
			url.searchParams.set('page_size', pageSize.toString());

			const res = await fetch(url.toString(), {
				credentials: 'include'
			});

			if (!res.ok) {
				throw new Error(`Failed to fetch audit events: ${res.statusText}`);
			}

			return res.json() as Promise<PaginatedAuditEvents>;
		},
		refetchInterval: 5000,
		retry: true
	}));

	return { audit };
};
