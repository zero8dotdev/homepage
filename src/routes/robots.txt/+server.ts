import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';

const U = siteConfig.url;

// Everything here is public and meant to be read by machines, so the policy is
// simply "allow" — listed agent-by-agent because some crawlers only honour a
// rule that names them explicitly.
const AGENTS = [
	'*',
	'Googlebot',
	'Google-Extended',
	'Bingbot',
	'DuckDuckBot',
	'Applebot',
	'Applebot-Extended',
	'GPTBot',
	'ChatGPT-User',
	'OAI-SearchBot',
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'anthropic-ai',
	'PerplexityBot',
	'Perplexity-User',
	'Gemini-Deep-Research',
	'CCBot',
	'cohere-ai',
	'DeepSeekBot',
	'MistralAI-User',
	'Meta-ExternalAgent',
	'Amazonbot',
	'YouBot',
	'ora-agent',
	'Bytespider',
	'Timpibot',
	'Diffbot'
];

export const GET: RequestHandler = () => {
	const robots = `${AGENTS.map((a) => `User-agent: ${a}\nAllow: /`).join('\n\n')}

# Machine-readable guides for agents:
#   ${U}/llms.txt                        site guide in one request
#   ${U}/llms-full.txt                   the same, with every post inlined
#   ${U}/.well-known/agent-instructions  when to use this site, and how
#   ${U}/openapi.json                    OpenAPI 3.1 for the public read-only API
# Any page also answers to Accept: text/markdown, or a .md suffix.

Sitemap: ${U}/sitemap.xml
`;

	return new Response(robots, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
