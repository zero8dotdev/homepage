import type { RequestHandler } from '@sveltejs/kit';
import { agentInstructions } from '$lib/server/markdown';

/** Dedicated when-to-use guidance for agents, at a well-known path. */
export const GET: RequestHandler = () =>
	new Response(agentInstructions(), {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
