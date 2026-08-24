import type { RequestHandler } from '@sveltejs/kit';
import { projects, type ProjectStatus } from '$lib/data/site';
import { json, apiError, OPTIONS as PREFLIGHT } from '$lib/server/http';
import { projectId } from '$lib/server/content';

const STATUSES: ProjectStatus[] = ['live', 'sunset', 'delivered'];

/** Projects, optionally narrowed to a lifecycle status. */
export const GET: RequestHandler = ({ url }) => {
	const status = url.searchParams.get('status');

	if (status && !STATUSES.includes(status as ProjectStatus)) {
		return apiError(
			'invalid_request',
			`Unknown status "${status}".`,
			'Retry with ?status=live, ?status=sunset, or ?status=delivered — or omit it to list every project.',
			{ parameter: 'status', received: status, allowed_values: STATUSES }
		);
	}

	const data = projects
		.filter((p) => !status || p.status === status)
		.map((p) => ({
			id: projectId(p.name),
			name: p.name,
			description: p.description,
			role: p.role,
			stack: p.stack,
			status: p.status,
			featured: p.featured,
			version: p.badge ?? null,
			url: p.href
		}));

	return json({ object: 'list', total: data.length, filters: { status: status ?? null }, data });
};

export const OPTIONS = PREFLIGHT;
