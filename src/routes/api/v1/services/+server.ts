import type { RequestHandler } from '@sveltejs/kit';
import { services, siteConfig } from '$lib/data/site';
import { json, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** Consulting areas, each with the engagements it is actually a good fit for. */
export const GET: RequestHandler = () =>
	json({
		object: 'list',
		count: services.length,
		contact: `mailto:${siteConfig.email}`,
		data: services.map((s) => ({
			id: s.id,
			name: s.name,
			summary: s.summary,
			best_for: s.bestFor
		}))
	});

export const OPTIONS = PREFLIGHT;
