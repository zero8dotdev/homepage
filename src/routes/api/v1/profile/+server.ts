import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig, company, services, agentGuidance } from '$lib/data/site';
import { profiles } from '$lib/data/schema';
import { json, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** Identity, availability, and contact — the answer to "who is this and can they help me?". */
export const GET: RequestHandler = () =>
	json({
		name: siteConfig.author,
		alternate_name: 'zero8',
		headline: 'I build software people can reason about.',
		job_title: 'Software Engineer',
		summary:
			'Software engineer with a decade of product engineering, working on developer tools, AI memory infrastructure, and self-improving agent systems. Fully remote and async, based in Dehradun, Uttarakhand, India.',
		site_url: siteConfig.url,
		email: siteConfig.email,
		location: { city: 'Dehradun', region: 'Uttarakhand', country: 'IN', timezone: 'Asia/Kolkata' },
		availability: {
			status: 'open',
			engagement_types: ['contract', 'consulting', 'advisory'],
			mode: 'remote',
			contact: `mailto:${siteConfig.email}`
		},
		expertise: services.map((s) => ({ id: s.id, name: s.name, summary: s.summary })),
		contracting_entity: {
			legal_name: company.legalName,
			cin: company.cin,
			gstin: company.gstin,
			address: company.addressLines.join(', '),
			details_url: `${siteConfig.url}/legal`
		},
		profiles: {
			github: profiles.github,
			github_org: profiles.githubOrg,
			x: profiles.x,
			linkedin: profiles.linkedin
		},
		agent_guidance: agentGuidance
	});

export const OPTIONS = PREFLIGHT;
