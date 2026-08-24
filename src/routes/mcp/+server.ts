import type { RequestHandler } from '@sveltejs/kit';
import { handleRpc, SERVER_INFO, TOOLS, PROTOCOL_VERSIONS, INSTRUCTIONS } from '$lib/server/mcp';
import { siteConfig } from '$lib/data/site';

const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version',
	'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version'
};

const jsonResponse = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS }
	});

/**
 * Streamable HTTP MCP endpoint.
 *
 * Stateless: no session is issued and none is required, because a Worker has
 * nowhere honest to keep one. Each POST carries a complete JSON-RPC message.
 */
export const POST: RequestHandler = async ({ request }) => {
	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return jsonResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: body is not valid JSON.' } }, 400);
	}

	const messages = Array.isArray(payload) ? payload : [payload];
	const replies = messages
		.map((m) => handleRpc((m ?? {}) as Record<string, unknown>))
		.filter((r): r is Record<string, unknown> => r !== null);

	// A batch of pure notifications gets an Accepted with no body, per the spec.
	if (replies.length === 0) return new Response(null, { status: 202, headers: CORS });

	return jsonResponse(Array.isArray(payload) ? replies : replies[0]);
};

/**
 * GET is where a Streamable HTTP client would open an SSE stream. Nothing here
 * pushes, so rather than hold a socket open forever we answer with a plain
 * description of the server — which also makes the endpoint useful in a browser.
 */
export const GET: RequestHandler = () =>
	jsonResponse({
		name: SERVER_INFO.name,
		title: SERVER_INFO.title,
		version: SERVER_INFO.version,
		transport: 'streamable-http',
		endpoint: `${siteConfig.url}/mcp`,
		protocol_versions: PROTOCOL_VERSIONS,
		authentication: { type: 'none', required: false },
		instructions: INSTRUCTIONS,
		tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description })),
		server_card: `${siteConfig.url}/.well-known/mcp/server-card.json`,
		documentation: `${siteConfig.url}/developers`,
		note: 'POST JSON-RPC 2.0 messages to this URL. This server is stateless and read-only; no SSE stream is opened.'
	});

export const OPTIONS: RequestHandler = () => new Response(null, { status: 204, headers: CORS });
