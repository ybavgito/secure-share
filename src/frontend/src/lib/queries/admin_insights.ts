import { Api } from '#consts/backend';
import { createQuery } from '@tanstack/svelte-query';

export type SecurityMetric = {
	label: string;
	value: number;
	tone: 'safe' | 'risk' | 'neutral' | string;
};

export type SecuritySignal = {
	title: string;
	detail: string;
	severity: 'low' | 'medium' | 'high' | string;
};

export type SecurityRecommendation = {
	title: string;
	detail: string;
	priority: 'low' | 'medium' | 'high' | string;
};

export type SecurityInsights = {
	title: string;
	summary: string;
	risk_score: number;
	risk_level: 'low' | 'medium' | 'high' | string;
	model_note: string;
	metrics: SecurityMetric[];
	signals: SecuritySignal[];
	recommendations: SecurityRecommendation[];
};

const queryKey = ['admin-ai-insights'];

export const useAiInsightsQuery = () => {
	const insights = createQuery(() => ({
		queryKey,
		queryFn: async () => {
			const res = await fetch(Api.ADMIN.AI_INSIGHTS, {
				credentials: 'include'
			});

			if (!res.ok) {
				throw new Error(`Failed to fetch AI insights: ${res.statusText}`);
			}

			return res.json() as Promise<SecurityInsights>;
		},
		refetchInterval: 10000,
		retry: true
	}));

	return { insights };
};
