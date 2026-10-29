// Orchestrator. Reads frontmatter, calls variant functions, writes PNGs.
// Layout + style lives in scripts/og/render.mjs.
// Variant content lives in scripts/og/variants.mjs.

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { loadFonts, renderCard, ROOT } from './og/render.mjs';
import * as variants from './og/variants.mjs';

const POSTS_DIR = resolve(ROOT, 'src/content/blog');
const OUT_DIR = resolve(ROOT, 'static/og');

// ── Frontmatter parser (no deps) ───────────────────────────────────────────
function parseFrontmatter(source) {
	const match = /^---\n([\s\S]*?)\n---/.exec(source);
	if (!match) return {};
	const out = {};
	for (const line of match[1].split('\n')) {
		const m = /^(\w+)\s*:\s*(.*)$/.exec(line);
		if (!m) continue;
		let [, key, value] = m;
		value = value.trim();
		if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
		if (value.startsWith('[') && value.endsWith(']')) {
			value = value
				.slice(1, -1)
				.split(',')
				.map((s) => s.trim().replace(/^["']|["']$/g, ''))
				.filter(Boolean);
		}
		if (value === 'true') value = true;
		if (value === 'false') value = false;
		out[key] = value;
	}
	return out;
}

async function getAllPosts() {
	const files = await readdir(POSTS_DIR);
	const posts = [];
	for (const file of files) {
		if (!file.endsWith('.svx')) continue;
		const src = await readFile(resolve(POSTS_DIR, file), 'utf8');
		const fm = parseFrontmatter(src);
		if (fm.draft) continue;
		posts.push({ slug: file.replace(/\.svx$/, ''), ...fm });
	}
	return posts;
}

async function writePng(path, buffer) {
	await mkdir(dirname(path), { recursive: true });
	await writeFile(path, buffer);
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
	const fonts = await loadFonts();
	const posts = await getAllPosts();

	const surfaces = [
		{ path: 'home.png',    props: variants.home() },
		{ path: 'work.png',    props: variants.work() },
		{ path: 'writing.png', props: variants.writing(posts) }
	];

	// One per post
	for (const p of posts) {
		surfaces.push({
			path: `blog/${p.slug}.png`,
			props: variants.post(p)
		});
	}

	// One per unique tag — union of every post's `tags` array.
	// The /blog/tag/[tag] route filters by tags[], so every tag is a reachable URL.
	const tagCounts = {};
	for (const p of posts) {
		const all = Array.isArray(p.tags) ? p.tags : [];
		const set = new Set(all);
		if (p.tag) set.add(p.tag);
		for (const t of set) {
			tagCounts[t] = (tagCounts[t] ?? 0) + 1;
		}
	}
	for (const [name, count] of Object.entries(tagCounts)) {
		surfaces.push({
			path: `blog/tag/${name}.png`,
			props: variants.tag(name, count)
		});
	}

	// Render all surfaces in parallel
	await Promise.all(
		surfaces.map(async ({ path, props }) => {
			const png = await renderCard(props, fonts);
			await writePng(resolve(OUT_DIR, path), png);
		})
	);

	console.log(`✓ generated ${surfaces.length} OG card${surfaces.length === 1 ? '' : 's'} → static/og/`);
}

main().catch((err) => {
	console.error('og generation failed:', err);
	process.exit(1);
});
