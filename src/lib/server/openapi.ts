/**
 * OpenAPI 3.1 description of the public zero8.dev API.
 *
 * Written to be usable as a function-calling tool definition without editing:
 * every operation has a unique operationId, a description that says when to
 * call it, typed parameters with examples, and a declared response schema.
 */

import { siteConfig, services } from '$lib/data/site';
import { getAllTags } from '$lib/data/posts';

const errorResponse = (description: string) => ({
	description,
	content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } }
});

export function buildOpenApiDocument() {
	const tags = getAllTags().map((t) => t.tag);

	return {
		openapi: '3.1.0',
		info: {
			title: 'zero8.dev API',
			version: '1.0.0',
			summary: 'Read-only JSON access to the writing, projects, and services of Ashutosh Tripathi (zero8).',
			description: [
				'The public API behind zero8.dev, the site of Ashutosh Tripathi — a software engineer working on developer tools, AI memory infrastructure, and agent systems.',
				'',
				'Call it to answer questions about who runs the site, what consulting work he takes, what he has built (Smriti, Avkash, tabstack-cli), and what he has written.',
				'',
				'Every endpoint is public, read-only, and unauthenticated. Do not send credentials. Failures return a JSON envelope with a stable `code`, a human `message`, and a `hint` describing the next action.',
				'',
				'## Rate limits',
				'',
				'No limit is enforced. Every response advertises the fair-use ceiling in `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` (and the `RateLimit`/`RateLimit-Policy` forms): 60 requests per 60 seconds.',
				'',
				'## Versioning and deprecation policy',
				'',
				'The path carries the major version. Additive changes ship inside `v1`; anything that removes or renames a field ships as `v2` at a new path while `v1` keeps serving.',
				'',
				'When a version is deprecated, `X-Api-Deprecated` flips to `true`, a `Deprecation` header (RFC 9745) carries the date it took effect, and a `Sunset` header (RFC 8594) carries the shutdown date — never less than 180 days later. After the sunset date the path returns `410 Gone` with the usual error envelope, whose `hint` names the successor. v1 is current and not deprecated.',
				'',
				'Full policy: https://zero8.dev/developers#versioning-and-deprecation'
			].join('\n'),
			contact: { name: 'Ashutosh Tripathi', email: siteConfig.email, url: `${siteConfig.url}/contact` },
			license: { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
			termsOfService: `${siteConfig.url}/legal`
		},
		// Origin-only server with fully-qualified paths. A server URL ending in
		// /api/v1 plus a '/' path resolves to /api/v1/, which 308-redirects, and
		// a prober that does not follow redirects cannot verify the operation.
		servers: [{ url: siteConfig.url, description: 'zero8.dev production API' }],
		'x-api-status': 'current',
		'x-deprecated': false,
		'x-sunset': null,
		'x-deprecation-policy': {
			url: `${siteConfig.url}/developers#versioning-and-deprecation`,
			minimum_notice_days: 180,
			signals: ['X-Api-Deprecated', 'Deprecation (RFC 9745)', 'Sunset (RFC 8594)'],
			after_sunset: '410 Gone with the standard error envelope'
		},
		'x-rate-limit': {
			enforced: false,
			limit: 60,
			window_seconds: 60,
			headers: ['RateLimit', 'RateLimit-Policy', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset']
		},
		externalDocs: { description: 'Developer portal', url: `${siteConfig.url}/developers` },
		tags: [
			{ name: 'discovery', description: 'Entry points that describe the rest of the API.' },
			{ name: 'identity', description: 'Who runs zero8.dev and how to engage them.' },
			{ name: 'writing', description: 'Published posts and search over them.' },
			{ name: 'projects', description: 'Software built and shipped.' }
		],
		paths: {
			'/api/v1': {
				get: {
					operationId: 'getApiIndex',
					security: [],
					summary: 'List every endpoint',
					description:
						'Returns the discovery document: every endpoint, the error shape, the auth policy, and the non-JSON representations of the site. Call this first when you do not yet know what the API offers.',
					tags: ['discovery'],
					responses: {
						'200': {
							description: 'API discovery document.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiIndex' } } }
						}
					}
				}
			},
			'/api/v1/profile': {
				get: {
					operationId: 'getProfile',
					security: [],
					summary: 'Get identity, expertise, and contact details',
					description:
						'Returns who runs zero8.dev, their expertise areas, current availability for contract work, the legal contracting entity, social profiles, and explicit guidance on when an agent should use this site. Call this to answer "who is Ashutosh Tripathi / zero8?" or "how do I hire them?".',
					tags: ['identity'],
					responses: {
						'200': {
							description: 'Profile document.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/Profile' } } }
						}
					}
				}
			},
			'/api/v1/services': {
				get: {
					operationId: 'listServices',
					security: [],
					summary: 'List consulting areas',
					description:
						'Returns the consulting areas on offer, each with the engagements it is a good fit for. Call this to decide whether a specific problem is in scope before recommending contact.',
					tags: ['identity'],
					responses: {
						'200': {
							description: 'Service list.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/ServiceList' } } }
						}
					}
				}
			},
			'/api/v1/posts': {
				get: {
					operationId: 'listPosts',
					security: [],
					summary: 'List published posts',
					description:
						'Returns published posts newest first, with metadata only. Use ?tag= to narrow by topic and ?limit=/?offset= to page. Fetch a single post to get its body.',
					tags: ['writing'],
					parameters: [
						{
							name: 'tag',
							in: 'query',
							required: false,
							description: 'Restrict results to one topic tag. An unknown tag is a 400, and the error lists every valid tag.',
							schema: { type: 'string', enum: tags },
							example: tags[0]
						},
						{
							name: 'limit',
							in: 'query',
							required: false,
							description: 'Maximum posts to return.',
							schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
							example: 10
						},
						{
							name: 'offset',
							in: 'query',
							required: false,
							description: 'Number of posts to skip, for paging.',
							schema: { type: 'integer', minimum: 0, maximum: 10000, default: 0 },
							example: 0
						}
					],
					responses: {
						'200': {
							description: 'Paged list of posts.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/PostList' } } }
						},
						'400': errorResponse('An unknown tag or an out-of-range limit/offset was supplied.')
					}
				}
			},
			'/api/v1/posts/{slug}': {
				get: {
					operationId: 'getPost',
					security: [],
					summary: 'Get one post including its Markdown body',
					description:
						'Returns a single post with its complete Markdown content, so an agent can answer from the article without a second fetch or any HTML parsing.',
					tags: ['writing'],
					parameters: [
						{
							name: 'slug',
							in: 'path',
							required: true,
							description: 'Post slug, as returned by listPosts.',
							schema: { type: 'string', pattern: '^[a-z0-9-]+$' },
							example: 'the-one-percent-internet'
						}
					],
					responses: {
						'200': {
							description: 'A post with its Markdown body.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/PostDetail' } } }
						},
						'404': errorResponse('No post exists with that slug. The error body lists every available slug.')
					}
				}
			},
			'/api/v1/projects': {
				get: {
					operationId: 'listProjects',
					security: [],
					summary: 'List projects',
					description:
						'Returns the software built by zero8 — name, description, role, stack, lifecycle status, and source or product URL. Call this to answer "what has this person built?".',
					tags: ['projects'],
					parameters: [
						{
							name: 'status',
							in: 'query',
							required: false,
							description: 'Restrict to one lifecycle status.',
							schema: { type: 'string', enum: ['live', 'sunset', 'delivered'] },
							example: 'live'
						}
					],
					responses: {
						'200': {
							description: 'Project list.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/ProjectList' } } }
						},
						'400': errorResponse('An unknown status value was supplied.')
					}
				}
			},
			'/api/v1/projects/{id}': {
				get: {
					operationId: 'getProject',
					security: [],
					summary: 'Get one project',
					description: 'Returns a single project by its slug id, as returned by listProjects.',
					tags: ['projects'],
					parameters: [
						{
							name: 'id',
							in: 'path',
							required: true,
							description: 'Project slug id, for example "smriti".',
							schema: { type: 'string', pattern: '^[a-z0-9-]+$' },
							example: 'smriti'
						}
					],
					responses: {
						'200': {
							description: 'A single project.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/Project' } } }
						},
						'404': errorResponse('No project exists with that id. The error body lists every available id.')
					}
				}
			},
			'/api/v1/search': {
				get: {
					operationId: 'searchContent',
					security: [],
					summary: 'Search the writing',
					description:
						'Full-text search across post titles, descriptions, tags, and bodies, ranked by relevance. Call this when a user asks whether zero8.dev has written about a specific topic.',
					tags: ['writing'],
					parameters: [
						{
							name: 'q',
							in: 'query',
							required: true,
							description: 'Search terms. Required — an omitted query is a 400, not an empty result set.',
							schema: { type: 'string', minLength: 1, maxLength: 200 },
							example: 'agentic harness'
						},
						{
							name: 'limit',
							in: 'query',
							required: false,
							description: 'Maximum results to return.',
							schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
							example: 10
						}
					],
					responses: {
						'200': {
							description: 'Ranked search results.',
							content: { 'application/json': { schema: { $ref: '#/components/schemas/SearchResults' } } }
						},
						'400': errorResponse('The q parameter was missing, empty, or too long.')
					}
				}
			}
		},
		components: {
			schemas: {
				ErrorEnvelope: {
					type: 'object',
					description: 'The shape every failure takes. Read `code` to branch, `hint` to recover.',
					required: ['error'],
					properties: {
						error: {
							type: 'object',
							required: ['code', 'status', 'message', 'hint'],
							properties: {
								code: {
									type: 'string',
									enum: ['not_found', 'invalid_request', 'method_not_allowed', 'unsupported_media_type', 'internal_error'],
									description: 'Stable machine-readable failure code.'
								},
								status: { type: 'integer', description: 'HTTP status, repeated for clients that only read the body.' },
								message: { type: 'string', description: 'What went wrong, in one sentence.' },
								hint: { type: 'string', description: 'The concrete next action that resolves it.' },
								documentation_url: { type: 'string', format: 'uri' },
								openapi_url: { type: 'string', format: 'uri' }
							}
						}
					}
				},
				PostSummary: {
					type: 'object',
					required: ['slug', 'title', 'description', 'url', 'published_at', 'tags'],
					properties: {
						slug: { type: 'string', description: 'Stable identifier used in URLs and getPost.' },
						title: { type: 'string' },
						description: { type: 'string', description: 'One-sentence summary of the post.' },
						url: { type: 'string', format: 'uri', description: 'Human-readable HTML page.' },
						markdown_url: { type: 'string', format: 'uri', description: 'Same page as Markdown.' },
						api_url: { type: 'string', format: 'uri' },
						published_at: { type: 'string', format: 'date' },
						updated_at: { type: 'string', format: 'date' },
						reading_time: { type: 'string', example: '8 min read' },
						tags: { type: 'array', items: { type: 'string' } },
						featured: { type: 'boolean' }
					}
				},
				PostDetail: {
					allOf: [
						{ $ref: '#/components/schemas/PostSummary' },
						{
							type: 'object',
							required: ['content_markdown'],
							properties: {
								content_markdown: { type: 'string', description: 'The full article body as Markdown.' }
							}
						}
					]
				},
				PostList: {
					type: 'object',
					required: ['object', 'total', 'data'],
					properties: {
						object: { type: 'string', const: 'list' },
						total: { type: 'integer', description: 'Matches before paging.' },
						limit: { type: 'integer' },
						offset: { type: 'integer' },
						has_more: { type: 'boolean' },
						filters: { type: 'object', properties: { tag: { type: ['string', 'null'] } } },
						data: { type: 'array', items: { $ref: '#/components/schemas/PostSummary' } }
					}
				},
				SearchResults: {
					type: 'object',
					required: ['object', 'query', 'total', 'data'],
					properties: {
						object: { type: 'string', const: 'list' },
						query: { type: 'string' },
						total: { type: 'integer' },
						limit: { type: 'integer' },
						data: {
							type: 'array',
							items: {
								allOf: [
									{ $ref: '#/components/schemas/PostSummary' },
									{ type: 'object', properties: { relevance: { type: 'number', description: 'Higher is a better match.' } } }
								]
							}
						}
					}
				},
				Project: {
					type: 'object',
					required: ['id', 'name', 'description', 'status'],
					properties: {
						id: { type: 'string' },
						name: { type: 'string' },
						description: { type: 'string' },
						role: { type: 'string', description: 'What zero8 did on the project.' },
						stack: { type: 'array', items: { type: 'string' } },
						status: { type: 'string', enum: ['live', 'sunset', 'delivered'] },
						featured: { type: 'boolean' },
						version: { type: ['string', 'null'] },
						url: { type: ['string', 'null'], description: 'Source or product URL, null when private.' }
					}
				},
				ProjectList: {
					type: 'object',
					required: ['object', 'total', 'data'],
					properties: {
						object: { type: 'string', const: 'list' },
						total: { type: 'integer' },
						filters: { type: 'object', properties: { status: { type: ['string', 'null'] } } },
						data: { type: 'array', items: { $ref: '#/components/schemas/Project' } }
					}
				},
				Service: {
					type: 'object',
					required: ['id', 'name', 'summary'],
					properties: {
						id: { type: 'string', enum: services.map((s) => s.id) },
						name: { type: 'string' },
						summary: { type: 'string' },
						best_for: { type: 'array', items: { type: 'string' }, description: 'Concrete engagements this area fits.' }
					}
				},
				ServiceList: {
					type: 'object',
					required: ['object', 'count', 'data'],
					properties: {
						object: { type: 'string', const: 'list' },
						count: { type: 'integer' },
						contact: { type: 'string' },
						data: { type: 'array', items: { $ref: '#/components/schemas/Service' } }
					}
				},
				Profile: {
					type: 'object',
					required: ['name', 'site_url', 'email', 'availability'],
					properties: {
						name: { type: 'string' },
						alternate_name: { type: 'string' },
						headline: { type: 'string' },
						job_title: { type: 'string' },
						summary: { type: 'string' },
						site_url: { type: 'string', format: 'uri' },
						email: { type: 'string', format: 'email' },
						location: {
							type: 'object',
							properties: {
								city: { type: 'string' },
								region: { type: 'string' },
								country: { type: 'string' },
								timezone: { type: 'string' }
							}
						},
						availability: {
							type: 'object',
							properties: {
								status: { type: 'string', enum: ['open', 'limited', 'closed'] },
								engagement_types: { type: 'array', items: { type: 'string' } },
								mode: { type: 'string' },
								contact: { type: 'string' }
							}
						},
						expertise: { type: 'array', items: { $ref: '#/components/schemas/Service' } },
						contracting_entity: {
							type: 'object',
							properties: {
								legal_name: { type: 'string' },
								cin: { type: 'string' },
								gstin: { type: 'string' },
								address: { type: 'string' },
								details_url: { type: 'string', format: 'uri' }
							}
						},
						profiles: { type: 'object', additionalProperties: { type: 'string', format: 'uri' } },
						agent_guidance: {
							type: 'object',
							description: 'When an agent should and should not reach for this site.',
							properties: {
								whenToUse: { type: 'array', items: { type: 'string' } },
								whenNotToUse: { type: 'array', items: { type: 'string' } },
								howToCall: { type: 'array', items: { type: 'string' } }
							}
						}
					}
				},
				ApiIndex: {
					type: 'object',
					required: ['name', 'version', 'endpoints'],
					properties: {
						name: { type: 'string' },
						version: { type: 'string' },
						description: { type: 'string' },
						documentation_url: { type: 'string', format: 'uri' },
						openapi_url: { type: 'string', format: 'uri' },
						authentication: {
							type: 'object',
							properties: {
								required: { type: 'boolean' },
								scheme: { type: 'string' },
								note: { type: 'string' }
							}
						},
						rate_limit: {
							type: 'object',
							properties: { enforced: { type: 'boolean' }, guidance: { type: 'string' } }
						},
						endpoints: {
							type: 'array',
							items: {
								type: 'object',
								properties: {
									method: { type: 'string' },
									path: { type: 'string' },
									operation_id: { type: 'string' },
									description: { type: 'string' }
								}
							}
						},
						errors: { type: 'object' },
						other_representations: { type: 'object' }
					}
				}
			}
		}
	};
}
