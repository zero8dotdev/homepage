import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';
import { json, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** Unversioned root. Names the current version instead of 404ing. */
export const GET: RequestHandler = () =>
	json({
		name: 'zero8.dev API',
		current_version: 'v1',
		index: `${siteConfig.url}/api/v1`,
		openapi: `${siteConfig.url}/openapi.json`,
		documentation: `${siteConfig.url}/developers`,
		authentication: { required: false, scheme: 'none' },
		hint: 'Start at /api/v1 — it lists every endpoint.'
	});

export const OPTIONS = PREFLIGHT;
