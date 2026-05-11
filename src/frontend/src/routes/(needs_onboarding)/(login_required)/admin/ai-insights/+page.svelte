<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { Progress } from '$lib/components/ui/progress';
	import { useAiInsightsQuery } from '#queries/admin_insights';
	import { BrainCircuit, CheckCircle2, Lightbulb, Radar, ShieldAlert } from '@lucide/svelte';

	const { insights } = useAiInsightsQuery();

	function toneClass(tone: string) {
		if (tone === 'risk') return 'text-destructive';
		if (tone === 'safe') return 'text-emerald-600 dark:text-emerald-400';
		return 'text-foreground';
	}

	function badgeVariant(value: string): 'destructive' | 'secondary' | 'outline' {
		if (value === 'high') return 'destructive';
		if (value === 'medium') return 'secondary';
		return 'outline';
	}
</script>

<div class="flex items-center justify-between space-y-2 pb-6">
	<div>
		<h2 class="text-3xl font-bold tracking-tight">AI Security Insights</h2>
		<p class="text-muted-foreground">
			Local risk analysis for authentication, downloads, file activity, and admin changes.
		</p>
	</div>
</div>

{#if insights.isLoading}
	<Card.Root>
		<Card.Content class="py-10 text-center text-muted-foreground">
			Analyzing recent security events...
		</Card.Content>
	</Card.Root>
{:else if insights.error}
	<Card.Root>
		<Card.Content class="py-10 text-center text-muted-foreground">
			Failed to load AI insights: {insights.error.message}
		</Card.Content>
	</Card.Root>
{:else if insights.data}
	<div class="grid gap-6">
		<Card.Root class="overflow-hidden">
			<Card.Header class="gap-3">
				<div class="flex items-center justify-between gap-4">
					<div class="flex items-center gap-3">
						<div
							class="flex h-11 w-11 items-center justify-center rounded-xl border bg-primary/10 text-primary"
						>
							<BrainCircuit class="h-5 w-5" />
						</div>
						<div>
							<Card.Title>{insights.data.title}</Card.Title>
							<Card.Description>{insights.data.summary}</Card.Description>
						</div>
					</div>
					<Badge variant={badgeVariant(insights.data.risk_level)} class="capitalize">
						{insights.data.risk_level} risk
					</Badge>
				</div>
			</Card.Header>
			<Card.Content class="grid gap-6">
				<div class="space-y-3">
					<div class="flex items-end justify-between gap-4">
						<div>
							<p class="text-sm font-medium text-muted-foreground">Risk score</p>
							<p class="text-4xl font-bold tracking-tight">{insights.data.risk_score}/100</p>
						</div>
						<Radar class="h-10 w-10 text-primary/70" />
					</div>
					<Progress value={insights.data.risk_score} />
				</div>

				<p class="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
					{insights.data.model_note}
				</p>
			</Card.Content>
		</Card.Root>

		<div class="grid gap-4 md:grid-cols-3">
			{#each insights.data.metrics as metric}
				<Card.Root>
					<Card.Content class="p-4">
						<p class="text-sm text-muted-foreground">{metric.label}</p>
						<p class={`mt-2 text-3xl font-bold ${toneClass(metric.tone)}`}>{metric.value}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>

		<div class="grid gap-6 xl:grid-cols-2">
			<Card.Root>
				<Card.Header>
					<Card.Title class="flex items-center gap-2">
						<ShieldAlert class="h-5 w-5" />
						Signals
					</Card.Title>
					<Card.Description>Patterns found in recent metadata and audit events.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-3">
					{#each insights.data.signals as signal}
						<div class="rounded-lg border bg-background p-4">
							<div class="flex items-center justify-between gap-3">
								<p class="font-semibold">{signal.title}</p>
								<Badge variant={badgeVariant(signal.severity)} class="capitalize">
									{signal.severity}
								</Badge>
							</div>
							<p class="mt-2 text-sm text-muted-foreground">{signal.detail}</p>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title class="flex items-center gap-2">
						<Lightbulb class="h-5 w-5" />
						Recommended Actions
					</Card.Title>
					<Card.Description>Security moves to explain during the project demo.</Card.Description>
				</Card.Header>
				<Card.Content class="grid gap-3">
					{#each insights.data.recommendations as recommendation}
						<div class="rounded-lg border bg-background p-4">
							<div class="flex items-center justify-between gap-3">
								<p class="flex items-center gap-2 font-semibold">
									<CheckCircle2 class="h-4 w-4 text-primary" />
									{recommendation.title}
								</p>
								<Badge variant={badgeVariant(recommendation.priority)} class="capitalize">
									{recommendation.priority}
								</Badge>
							</div>
							<p class="mt-2 text-sm text-muted-foreground">{recommendation.detail}</p>
						</div>
					{/each}
				</Card.Content>
			</Card.Root>
		</div>
	</div>
{/if}
