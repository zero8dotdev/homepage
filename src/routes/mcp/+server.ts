import type { RequestHandler } from '@sveltejs/kit';
import { handleRpc, SERVER_INFO, TOOLS, PROTOCOL_VERSIONS, INSTRUCTIONS } from '$lib/server/mcp';
import { siteConfig } from '$lib/data/site';

const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',
	'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version'
};

const accepts = (request: Request, type: string) =>
	(request.headers.get('accept') ?? '').toLowerCase().includes(type);

const jsonResponse = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS, ...extra }
	});

/** Frame JSON-RPC replies as Server-Sent Events and close — nothing here pushes later. */
function sseResponse(messages: unknown[], extra: Record<string, string> = {}) {
	const body = messages.map((m) => `event: message\ndata: ${JSON.stringify(m)}\n\n`).join('');
	return new Response(body, {
		status: 200,
		headers: {
			'Content-Type': 'text/event-stream; charset=utf-8',
			'Cache-Control': 'no-store, no-transform',
			Connection: 'keep-alive',
			'X-Accel-Buffering': 'no',
			...CORS,
			...extra
		}
	});
}

/**
 * Streamable HTTP MCP endpoint.
 *
 * Stateless: no session is issued and none is required, because a Worker has
 * nowhere honest to keep one. Each POST carries a complete JSON-RPC message.
 * The reply is JSON, or SSE-framed when the client asked only for a stream.
 */
export const POST: RequestHandler = async ({ request }) => {
	const wantsSse = accepts(request, 'text/event-stream');
	const wantsJson = accepts(request, 'application/json') || accepts(request, '*/*');
	const sseOnly = wantsSse && !wantsJson;

	let payload: unknown;
	try {
		payload = await request.json();
	} catch {
		return jsonResponse(
			{ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error: body is not valid JSON.' } },
			400
		);
	}

	const messages = Array.isArray(payload) ? payload : [payload];
	const replies = messages
		.map((m) => handleRpc((m ?? {}) as Record<string, unknown>))
		.filter((r): r is Record<string, unknown> => r !== null);

	// A batch of pure notifications gets an Accepted with no body, per the spec.
	if (replies.length === 0) return new Response(null, { status: 202, headers: CORS });

	// Echo the negotiated protocol version so a client can verify the handshake
	// from headers alone.
	const initialized = messages.find(
		(m) => (m as Record<string, unknown>)?.method === 'initialize'
	) as Record<string, unknown> | undefined;
	const negotiated = initialized
		? String((replies[0]?.result as Record<string, unknown>)?.protocolVersion ?? PROTOCOL_VERSIONS[1])
		: (request.headers.get('mcp-protocol-version') ?? PROTOCOL_VERSIONS[1]);
	const extra = { 'MCP-Protocol-Version': negotiated };

	if (sseOnly) return sseResponse(replies, extra);
	return jsonResponse(Array.isArray(payload) ? replies : replies[0], 200, extra);
};

/**
 * GET opens the server→client stream. Nothing here pushes, so the stream sends
 * a comment and closes rather than holding a socket open forever. Clients that
 * are not asking for a stream get a plain description of the server, which also
 * makes the endpoint readable in a browser.
 */
export const GET: RequestHandler = ({ request }) => {
	if (accepts(request, 'text/event-stream')) {
		return new Response(': zero8.dev MCP server — no server-initiated messages\n\n', {
			status: 200,
			headers: {
				'Content-Type': 'text/event-stream; charset=utf-8',
				'Cache-Control': 'no-store, no-transform',
				'X-Accel-Buffering': 'no',
				...CORS
			}
		});
	}

	return jsonResponse({
		name: SERVER_INFO.name,
		title: SERVER_INFO.title,
		version: SERVER_INFO.version,
		transport: 'streamable-http',
		endpoint: `${siteConfig.url}/mcp`,
		protocol_versions: PROTOCOL_VERSIONS,
		authentication: { type: 'none', required: false },
		instructions: INSTRUCTIONS,
		tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema })),
		server_card: `${siteConfig.url}/.well-known/mcp/server-card.json`,
		registry_manifest: `${siteConfig.url}/server.json`,
		documentation: `${siteConfig.url}/developers`,
		note: 'POST JSON-RPC 2.0 messages to this URL. Stateless and read-only; no session id is issued.'
	});
};

export const OPTIONS: RequestHandler = () => new Response(null, { status: 204, headers: CORS });
