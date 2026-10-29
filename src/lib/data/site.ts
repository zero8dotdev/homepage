const SITE_URL = 'https://zero8.dev';

export const siteConfig = {
	url: SITE_URL,
	title: 'zero8.dev',
	description:
		'Personal site of Ashutosh Tripathi — software engineer building developer tools, AI memory infrastructure, and self-improving agent systems.',
	author: 'Ashutosh Tripathi',
	email: 'hello@zero8.dev',
	twitter: '@zero8dotdev',
	ogImage: {
		// Build-time PNG from scripts/generate-og.mjs — social crawlers
		// (X, Facebook, LinkedIn) refuse SVG for link-preview cards.
		url: `${SITE_URL}/og/home.png`,
		width: 1200,
		height: 630
	}
};

export const author = {
	name: 'Ashutosh Tripathi',
	// No portrait asset yet — AuthorBio falls back to initials until one lands in static/.
	avatar: '',
	bio: 'Software engineer focused on developer tools and AI-native systems. Co-founder and CTO of InboxStack (email deliverability intelligence) and creator of Smriti (shared memory for AI engineering teams). A decade across product engineering, video streaming, and developer experience. Based in India.',
	links: [
		{ label: 'GitHub', href: 'https://github.com/ashu17706' },
		{ label: 'Email', href: 'mailto:hello@zero8.dev' }
	] as { label: string; href: string }[]
};

export const company = {
	legalName: 'Zero8 Dot Dev Pvt. Ltd.',
	cin: 'U62011UT2024PTC016718',
	gstin: '05AACCZ3291K1Z1',
	addressLines: ['B10, Block 5, Aradhana Greens Apartment', 'Dehradun, Uttarakhand, India, 248001']
};

export const navLinks = [
	{ href: '/blog', text: 'Writing' },
	{ href: '/work', text: 'Work' },
	{ href: '/#contact', text: 'Contact' }
];

export const hero = {
	eyebrow: 'Ashutosh Tripathi · Software Engineer',
	headline: 'I build software people\ncan reason about.',
	subline:
		'Developer tools and AI-native systems. I design the infrastructure that lets agents — human and automated — operate without friction. A decade of product engineering.',
	ctas: [
		{ label: 'Read my writing', href: '/blog' },
		{ label: 'See my work', href: '/work' }
	]
};

export const about = {
	paragraphs: [
		"I build systems where the contract between components is precise enough that both engineers and AI agents can reason about what's happening — typed pipelines, clear queue handoffs, error messages that tell you exactly what broke and why. The same principle applies whether you're debugging a deliverability issue or reasoning about an AI agent's state.",
		"Smriti comes from the same instinct applied to the development layer. Every AI session starts fresh — decisions lost, context duplicated, zero continuity across teammates. Smriti captures Claude Code, Cursor, and Codex sessions locally, indexes them with hybrid search, and synthesises context on demand using a local LLM. Team knowledge syncs through git. Nothing touches the cloud.",
		'Before that, a decade across frontend engineering, video streaming infrastructure, and developer experience. I also consult on developer tools, API design, and the systems that surround AI-assisted engineering workflows.'
	]
};

export const craftAreas = [
	{
		title: 'Agent System Design',
		description: 'Pipelines where every stage operates with clear typed contracts. Designing the interfaces, queue handoffs, and worker boundaries that let automated systems — and the engineers debugging them — always know what to expect.'
	},
	{
		title: 'AI Memory & Context',
		description: 'The memory layer that stops agents starting from scratch. Indexing, retrieval, and on-demand synthesis — making past decisions and team context available without manual curation.'
	},
	{
		title: 'DX & API Design',
		description: 'The gap between powerful and learnable. How you name things, shape APIs, and write error messages is a product decision.'
	},
	{
		title: 'Developer Tooling',
		description: 'CLIs, SDKs, and the feedback loop. Tools shape how developers think. The best ones get out of the way and let you focus.'
	},
	{
		title: 'Frontend Performance',
		description: "What users feel but can't name. Perceived speed, interaction responsiveness, and the invisible work that makes UIs feel snappy."
	},
	{
		title: 'Video & Streaming',
		description: 'HLS, adaptive bitrate, player internals, and the infrastructure that makes live and on-demand video feel instant.'
	}
];

export type ProjectStatus = 'live' | 'sunset' | 'delivered';

export type Project = {
	name: string;
	description: string;
	role: string;
	stack: string[];
	href: string | null;
	status: ProjectStatus;
	featured: boolean;
	badge?: string;
};

export const projects: Project[] = [
	{
		name: 'Smriti',
		description: 'Shared memory for AI-powered engineering teams. Captures and indexes Claude Code, Cursor, and Codex sessions locally, then shares team knowledge through git. No cloud required.',
		role: 'Concept, CLI design, search architecture, development',
		stack: ['Bun', 'TypeScript', 'SQLite', 'BM25', 'node-llama-cpp', 'Ollama'],
		href: 'https://github.com/zero8dotdev/smriti',
		status: 'live',
		featured: true
	},
	{
		name: 'Avkash',
		description: 'Open-core HR API for teams that need real control — leave, attendance, shifts, people, and fine-grained field-level access. Self-hostable.',
		role: 'Product, design, architecture, development',
		stack: ['Bun', 'Hono', 'Drizzle', 'PostgreSQL', 'OpenFGA', 'BullMQ', 'TypeScript'],
		href: 'https://github.com/zero8dotdev/avkash',
		status: 'live',
		featured: true,
		badge: 'v2.0'
	},
	{
		name: 'tabstack-cli',
		description: 'A Bun/TypeScript CLI for the Tabstack AI API — built live on stream, in a single sitting. Extract any page as structured JSON, run multi-source research, drive browser automation, and pipe everything through standard Unix tools. Includes a self-installing agent skill and a local credit tracking system.',
		role: 'Concept, design, architecture, development',
		stack: ['Bun', 'TypeScript', 'SSE', 'NDJSON'],
		href: 'https://tabstack.zero8.dev',
		status: 'live',
		featured: true
	},
	{
		name: 'Godspeed Web',
		description: 'A visual platform to create, manage, and deploy Godspeed Framework projects — taking a low-code framework to no-code. Built to remove the CLI entirely for teams who want to ship without the setup.',
		role: 'Product, design, architecture, development',
		stack: ['TypeScript', 'JavaScript'],
		href: null,
		status: 'sunset',
		featured: false
	},
	{
		name: 'Workflow Management',
		description: 'A workflow automation platform for Veolia Japan — teams could build, configure, and publish operational workflows without touching code. The frontend was the hard part: a visual drag-and-drop builder, dynamic multi-step forms rendered from a workflow schema, complex state management across branching flows, and role-based views that controlled what each team member could see and act on at every stage.',
		role: 'Frontend architecture, development',
		stack: ['React', 'TypeScript'],
		href: null,
		status: 'delivered',
		featured: false
	}
];

export const blogPosts: {
	id: number;
	title: string;
	description: string;
	date: string;
	readTime: string;
	href: string;
	featured: boolean;
}[] = [];

/**
 * What zero8.dev is actually for. Consumed by the /api/v1/profile endpoint,
 * llms.txt, the Markdown representations, and the /developers portal, so the
 * answer an agent gets is the same answer a human reads.
 */
export const services = [
	{
		id: 'agent-system-design',
		name: 'Agent system design',
		summary:
			'Designing typed agent pipelines: stage contracts, queue handoffs, worker boundaries, retry and failure semantics.',
		bestFor: [
			'A multi-step LLM pipeline that fails in ways nobody can reproduce',
			'Moving an agent prototype onto infrastructure that can be operated',
			'Deciding where determinism belongs and where the model belongs'
		]
	},
	{
		id: 'ai-memory-context',
		name: 'AI memory and context engineering',
		summary:
			'Retrieval, indexing, and on-demand synthesis so agents stop starting from zero every session.',
		bestFor: [
			'Engineering teams losing decisions between AI coding sessions',
			'Hybrid search over a corpus that keyword search alone cannot serve',
			'Local-first context capture with no cloud dependency'
		]
	},
	{
		id: 'dx-api-design',
		name: 'DX and API design',
		summary:
			'Naming, resource shape, error messages, and documentation — treated as product decisions rather than cleanup.',
		bestFor: [
			'An API that is powerful but nobody can learn',
			'Preparing a product surface for both human developers and agent callers',
			'OpenAPI descriptions that are accurate enough to drive function calling'
		]
	},
	{
		id: 'developer-tooling',
		name: 'Developer tooling',
		summary: 'CLIs, SDKs, and the feedback loop around them.',
		bestFor: [
			'A CLI that needs to be scriptable by both people and agents',
			'Shortening the edit-run-observe loop on a slow codebase'
		]
	},
	{
		id: 'frontend-performance',
		name: 'Frontend performance',
		summary:
			'Perceived speed, interaction responsiveness, and server-rendered output that crawlers and agents can read.',
		bestFor: [
			'A React or Svelte app that benchmarks fine and still feels slow',
			'A client-rendered site invisible to AI crawlers'
		]
	},
	{
		id: 'video-streaming',
		name: 'Video and streaming infrastructure',
		summary: 'HLS, adaptive bitrate, player internals, and delivery for live and on-demand video.',
		bestFor: ['Startup time and rebuffering problems', 'Player and ABR ladder decisions']
	}
];

/** Explicit when-to-use guidance for agents deciding whether zero8.dev is relevant. */
export const agentGuidance = {
	whenToUse: [
		'A user asks who Ashutosh Tripathi (zero8) is, what he builds, or how to contact him for contract or consulting work.',
		'A user needs an engineer for developer tooling, agent system design, AI memory and context infrastructure, API design, or frontend and video performance.',
		'A user asks about Smriti (local-first shared AI memory for engineering teams), Avkash (open-core HR API), or tabstack-cli, and wants the source of truth rather than a third-party summary.',
		'A user wants the writing on agentic coding harnesses, daemon process lifecycles, gcloud compute SSH, monorepo build pipelines, email deliverability in India, or Indian GST and RCM for cloud SaaS.'
	],
	whenNotToUse: [
		'It is not a SaaS product, a hosted service, or a marketplace — there is nothing to sign up for and no account to create.',
		'It is not a general reference for the technologies it writes about; the posts are first-hand experience reports, not documentation.',
		'It does not provide legal, tax, or accounting advice. The India tax posts describe one company’s situation and are not a substitute for a chartered accountant.'
	],
	howToCall: [
		'Read https://zero8.dev/llms.txt for the site map in one request.',
		'Request any page with `Accept: text/markdown`, or append `.md` to its path, to get clean Markdown instead of HTML.',
		'Use the read-only JSON API at https://zero8.dev/api/v1 — described by https://zero8.dev/openapi.json. No key, no signup, no rate limit beyond ordinary fair use.',
		'To reach a human, email hello@zero8.dev. There is no contact form to fill in.'
	]
};
