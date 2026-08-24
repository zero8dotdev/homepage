import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';

/** RFC 9116 security.txt. Expires one year out; bump on the yearly review. */
export const GET: RequestHandler = () =>
	new Response(
		`Contact: mailto:${siteConfig.email}
Expires: 2027-08-24T00:00:00.000Z
Preferred-Languages: en
Canonical: ${siteConfig.url}/.well-known/security.txt
Policy: ${siteConfig.url}/legal
`,
		{
			headers: {
				'Content-Type': 'text/plain; charset=utf-8',
				'Cache-Control': 'public, max-age=86400'
			}
		}
	);
