import { Api } from '#consts/backend';
import { createQuery, useQueryClient } from '@tanstack/svelte-query';

export type FileShare = {
	id: string;
	file_id: string;
	user_id: string;
	permission: 'view';
	created_at: string;
	username?: string | null;
	email?: string | null;
	role?: string | null;
};

const queryKey = ['file-shares'];

export const useFileSharesQuery = (fileId: () => string | null | undefined) => {
	const queryClient = useQueryClient();

	const shares = createQuery(() => ({
		queryKey: [...queryKey, fileId()],
		enabled: Boolean(fileId()),
		queryFn: async () => {
			const id = fileId();
			if (!id) return [];

			const res = await fetch(Api.FILE_SHARES(id), {
				credentials: 'include'
			});

			if (!res.ok) {
				throw new Error('Failed to fetch file shares');
			}

			return res.json() as Promise<FileShare[]>;
		}
	}));

	const shareFile = async (userId: string) => {
		const id = fileId();
		if (!id) throw new Error('No file selected');

		const res = await fetch(Api.FILE_SHARES(id), {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			credentials: 'include',
			body: JSON.stringify({
				user_id: userId,
				permission: 'view'
			})
		});

		if (!res.ok) {
			const error = await res.json().catch(() => ({}));
			throw new Error(error.detail || 'Failed to share file');
		}

		const data = (await res.json()) as FileShare;
		await queryClient.invalidateQueries({ queryKey: [...queryKey, id] });
		return data;
	};

	const revokeShare = async (shareId: string) => {
		const id = fileId();
		if (!id) throw new Error('No file selected');

		const res = await fetch(Api.FILE_SHARE_DELETE(id, shareId), {
			method: 'DELETE',
			credentials: 'include'
		});

		if (!res.ok) {
			const error = await res.json().catch(() => ({}));
			throw new Error(error.detail || 'Failed to revoke share');
		}

		const data = (await res.json()) as FileShare;
		await queryClient.invalidateQueries({ queryKey: [...queryKey, id] });
		return data;
	};

	return {
		shares,
		shareFile,
		revokeShare
	};
};
