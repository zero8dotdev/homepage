import type { RequestHandler } from '@sveltejs/kit';
import { projects } from '$lib/data/site';
import { json, apiError, OPTIONS as PREFLIGHT } from '$lib/server/http';
import { projectId } from '$lib/server/content';

export const GET: RequestHandler = ({ params }) => {
	const id = params.id!;
	const project = projects.find((p) => projectId(p.name) === id);

	if (!project) {
		return apiError('not_found', `No project with id "${id}".`, 'List valid ids at /api/v1/projects.', {
			requested_id: id,
			available_ids: projects.map((p) => projectId(p.name))
		});
	}

	return json({
		id,
		name: project.name,
		description: project.description,
		role: project.role,
		stack: project.stack,
		status: project.status,
		featured: project.featured,
		version: project.badge ?? null,
		url: project.href
	});
};

export const OPTIONS = PREFLIGHT;
