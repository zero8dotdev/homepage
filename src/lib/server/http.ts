/**
 * Shared HTTP helpers for the public zero8.dev API.
 *
 * Every response an agent can hit is JSON, every failure carries a stable
 * machine-readable `code`, a human `message`, and a `hint` that says what to
 * do next. Agents cannot recover from an HTML error page.
 */

export const API_VERSION = 'v1';
export const API_DOCS = 'https://zero8.dev/developers';
export const OPENAPI_URL = 'https://zero8.dev/openapi.json';

export type ApiErrorCode =
	| 'not_found'
	| 'invalid_request'
	| 'method_not_allowed'
	| 'unsupported_media_type'
	| 'internal_error';

const STATUS_FOR: Record<ApiErrorCode, number> = {
	not_found: 404,
	invalid_request: 400,
	method_not_allowed: 405,
	unsupported_media_type: 415,
	internal_error: 500
};

/**
 * Fair-use ceiling. Nothing is enforced today, but the limit is advertised on
 * every response (RFC 9331 `RateLimit-*`, plus the older `X-RateLimit-*` spelling)
 * so a client can pace itself instead of discovering a limit by tripping one.
 */
export const RATE_LIMIT = { limit: 60, window: 60 };

const DEPRECATION_POLICY = 'https://zero8.dev/developers#versioning-and-deprecation';

const BASE_HEADERS: Record<string, string> = {
	'Content-Type': 'application/json; charset=utf-8',
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
	'Access-Control-Allow-Headers': 'Accept, Content-Type',
	'Access-Control-Expose-Headers':
		'RateLimit, RateLimit-Policy, RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset, X-Api-Version, Link',
	'X-Api-Version': API_VERSION,
	'X-Api-Deprecated': 'false',
	'RateLimit-Policy': `default;q=${RATE_LIMIT.limit};w=${RATE_LIMIT.window}`,
	RateLimit: `default;r=${RATE_LIMIT.limit};t=${RATE_LIMIT.window}`,
	'RateLimit-Limit': String(RATE_LIMIT.limit),
	'RateLimit-Remaining': String(RATE_LIMIT.limit),
	'RateLimit-Reset': String(RATE_LIMIT.window),
	'X-RateLimit-Limit': String(RATE_LIMIT.limit),
	'X-RateLimit-Remaining': String(RATE_LIMIT.limit),
	'X-RateLimit-Reset': String(RATE_LIMIT.window),
	Link: [
		`<${OPENAPI_URL}>; rel="service-desc"; type="application/vnd.oai.openapi+json"`,
		`<${API_DOCS}>; rel="service-doc"; type="text/html"`,
		`<${DEPRECATION_POLICY}>; rel="deprecation"; type="text/html"`,
		'<https://zero8.dev/.well-known/api-catalog>; rel="api-catalog"'
	].join(', ')
};

/** 200 JSON with caching and CORS already set. */
export function json(data: unknown, init: { status?: number; maxAge?: number } = {}) {
	const { status = 200, maxAge = 300 } = init;
	return new Response(JSON.stringify(data, null, 2) + '\n', {
		status,
		headers: {
			...BASE_HEADERS,
			'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=86400`
		}
	});
}

/** Structured JSON failure. Never returns HTML. */
export function apiError(
	code: ApiErrorCode,
	message: string,
	hint: string,
	extra: Record<string, unknown> = {}
) {
	const status = STATUS_FOR[code];
	return new Response(
		JSON.stringify(
			{
				error: {
					code,
					status,
					message,
					hint,
					documentation_url: API_DOCS,
					openapi_url: OPENAPI_URL,
					...extra
				}
			},
			null,
			2
		) + '\n',
		{
			status,
			headers: { ...BASE_HEADERS, 'Cache-Control': 'no-store' }
		}
	);
}

/** Parse a bounded integer query param, or throw a structured error response. */
export function intParam(
	url: URL,
	name: string,
	fallback: number,
	min: number,
	max: number
): number | Response {
	const raw = url.searchParams.get(name);
	if (raw === null || raw === '') return fallback;
	const value = Number(raw);
	if (!Number.isInteger(value) || value < min || value > max) {
		return apiError(
			'invalid_request',
			`Query parameter "${name}" must be an integer between ${min} and ${max}.`,
			`Retry with ?${name}=${fallback}, or omit it to use the default.`,
			{ parameter: name, received: raw }
		);
	}
	return value;
}

/** Preflight/OPTIONS handler shared by every API route. */
export const OPTIONS = () =>
	new Response(null, { status: 204, headers: { ...BASE_HEADERS, 'Content-Type': 'text/plain' } });
