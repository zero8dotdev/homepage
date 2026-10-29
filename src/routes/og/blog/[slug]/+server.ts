import type { RequestHandler } from '@sveltejs/kit';
import { getAllPosts } from '$lib/data/posts';
import { MARK_PATH } from '$lib/og/mark.js';

function wrapTitle(title: string, maxChars = 28): string[] {
	const words = title.split(' ');
	const lines: string[] = [];
	let current = '';
	for (const word of words) {
		if ((current + ' ' + word).trim().length > maxChars && current) {
			lines.push(current.trim());
			current = word;
		} else {
			current = current ? current + ' ' + word : word;
		}
	}
	if (current) lines.push(current.trim());
	return lines.slice(0, 3);
}

function logoMark(fill: string): string {
	return `<path fill="${fill}" d="${MARK_PATH}"/>`;
}

export const GET: RequestHandler = ({ params, url }) => {
	const posts = getAllPosts();
	const post = posts.find((p) => p.slug === params.slug);

	const theme = url.searchParams.get('theme') ?? 'dark';
	const isDark = theme !== 'light';

	const bg = isDark ? '#121212' : '#F5F2ED';
	const surface = isDark ? '#212121' : '#FFFFFF';
	const fg = isDark ? '#FFFFFF' : '#121212';
	const accent = isDark ? '#FF8C73' : '#D9745E';
	const muted = isDark ? '#FFB8A8' : '#2E2E2E';
	const faint = isDark ? 'rgba(255,184,168,0.35)' : 'rgba(18,18,18,0.3)';
	const dotFill = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
	const markFill = isDark ? '#FF8C73' : '#121212';

	const title = post?.title ?? 'zero8.dev';
	const tags = post?.tags?.slice(0, 4).join(' · ') ?? '';
	const lines = wrapTitle(title);
	const fontSize = lines.some((l) => l.length > 22) ? 68 : 80;
	const lineH = fontSize * 1.15;
	const headlineY = 280;

	const mono = "'Geist Mono', 'JetBrains Mono', 'Courier New', monospace";
	const sans = "'Onest', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

	const titleLines = lines
		.map(
			(line, i) =>
				`<text x="96" y="${headlineY + i * lineH}"
          font-family="${sans}" font-weight="700"
          font-size="${fontSize}" letter-spacing="-0.03em" fill="${fg}">${line}</text>`
		)
		.join('\n');

	const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.2" fill="${dotFill}"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="${bg}"/>
  <rect width="1200" height="630" fill="url(#dots)"/>

  <g transform="translate(96, 64) scale(0.078)">
    <rect width="522" height="522" rx="96" fill="${surface}"/>
    <g transform="translate(62, 62) scale(0.7624)">
      ${logoMark(markFill)}
    </g>
  </g>

  <text x="96" y="176"
    font-family="${mono}" font-size="18" letter-spacing="0.08em"
    fill="${accent}">&#x25B2; ZERO8.DEV · WRITING</text>

  ${titleLines}

  ${tags ? `<text x="96" y="530" font-family="${mono}" font-size="18" fill="${muted}">${tags}</text>` : ''}

  <text x="1104" y="582"
    font-family="${mono}" font-size="18" fill="${faint}" text-anchor="end">zero8.dev</text>
</svg>`;

	return new Response(svg, {
		headers: {
			'Content-Type': 'image/svg+xml',
			'Cache-Control': 'public, max-age=86400'
		}
	});
};
