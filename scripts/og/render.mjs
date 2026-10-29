// Base OG card renderer.
// One layout, one palette, one font loader. Variant-specific content (kicker,
// title, accent tail, footer) is produced by scripts/og/variants.mjs and
// passed into baseTemplate() here.
//
// Every card on the site renders through this file so the visual identity
// stays coherent across surfaces.

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { MARK_PATH } from '../../src/lib/og/mark.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
export const ROOT = resolve(__dirname, '../..');

// ── Fonts ──────────────────────────────────────────────────────────────────
const FONT_PATHS = {
	onestRegular: resolve(ROOT, 'node_modules/@fontsource/onest/files/onest-latin-400-normal.woff'),
	onestBold: resolve(ROOT, 'node_modules/@fontsource/onest/files/onest-latin-700-normal.woff'),
	geistMono: resolve(ROOT, 'node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff')
};

export async function loadFonts() {
	const [regular, bold, mono] = await Promise.all([
		readFile(FONT_PATHS.onestRegular),
		readFile(FONT_PATHS.onestBold),
		readFile(FONT_PATHS.geistMono)
	]);
	return [
		{ name: 'Onest', data: regular, weight: 400, style: 'normal' },
		{ name: 'Onest', data: bold, weight: 700, style: 'normal' },
		{ name: 'Geist Mono', data: mono, weight: 400, style: 'normal' }
	];
}

// ── Palette ────────────────────────────────────────────────────────────────
export function getPalette(theme = 'dark') {
	const isDark = theme === 'dark';
	return {
		bg: isDark ? '#121212' : '#F5F2ED',
		surface: isDark ? '#212121' : '#FFFFFF',
		fg: isDark ? '#FFFFFF' : '#121212',
		accent: isDark ? '#FF8C73' : '#D9745E',
		muted: isDark ? '#FFB8A8' : '#2E2E2E',
		faint: isDark ? 'rgba(255,184,168,0.35)' : 'rgba(18,18,18,0.3)',
		dotFill: isDark ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)'
	};
}

// ── Helpers ────────────────────────────────────────────────────────────────
function dotGridDataUri(fill) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="1.5" cy="1.5" r="1.2" fill="${fill}"/></svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Lightweight virtual-node helper. satori accepts the same object shape React
// produces, but we don't need JSX or React — plain objects work.
function h(type, props = {}, ...children) {
	return { type, props: { ...(props ?? {}), children: children.flat() } };
}

// ── Base template ──────────────────────────────────────────────────────────
// Every variant calls this with content props. Layout is fixed; only the
// strings + accent placement change.
//
// Props:
//   kicker      — small mono uppercase label, top left  (required)
//   title       — main headline                          (required)
//   accentTail  — last words rendered in accent color    (optional)
//   footer      — small mono row, bottom left            (optional)
//   palette     — output of getPalette(theme)            (required)
export function baseTemplate({ kicker, title, accentTail, footer, palette }) {
	const PADX = 96;
	const dotUri = dotGridDataUri(palette.dotFill);

	const titleStyle = {
		display: 'flex',
		flexWrap: 'wrap',
		fontSize: 80,
		fontWeight: 700,
		lineHeight: 1.05,
		letterSpacing: '-0.03em',
		color: palette.fg,
		maxWidth: '1000px'
	};

	const titleNode = accentTail
		? h(
				'div',
				{ style: titleStyle },
				// Satori collapses a trailing space inside the first span, so the gap
				// is a margin. On the right of the leading span it shows mid-line but
				// disappears at a line break, so a wrapped accent stays flush left.
				h('span', { style: { marginRight: '0.24em' } }, title),
				h('span', { style: { color: palette.accent } }, accentTail)
			)
		: h('div', { style: titleStyle }, title);

	return h(
		'div',
		{
			style: {
				width: 1200,
				height: 630,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: `64px ${PADX}px`,
				background: palette.bg,
				backgroundImage: `url("${dotUri}")`,
				backgroundSize: '24px 24px',
				fontFamily: 'Onest'
			}
		},
		// Top: logo squircle + kicker
		h(
			'div',
			{ style: { display: 'flex', flexDirection: 'column', gap: 64 } },
			h(
				'div',
				{
					style: {
						width: 56,
						height: 56,
						borderRadius: 12,
						background: palette.surface,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center'
					}
				},
				h(
					'svg',
					{ width: 34, height: 34, viewBox: '0 0 522 522' },
					h('path', { d: MARK_PATH, fill: palette.accent })
				)
			),
			h(
				'div',
				{
					style: {
						display: 'flex',
						fontFamily: 'Geist Mono',
						fontSize: 22,
						letterSpacing: '0.08em',
						color: palette.accent
					}
				},
				kicker
			)
		),
		// Middle: title (variant-specific)
		titleNode,
		// Bottom: footer + watermark
		h(
			'div',
			{ style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' } },
			h(
				'div',
				{ style: { display: 'flex', fontFamily: 'Geist Mono', fontSize: 22, color: palette.muted } },
				footer || ' '
			),
			h(
				'div',
				{ style: { display: 'flex', fontFamily: 'Geist Mono', fontSize: 22, color: palette.faint } },
				'zero8.dev'
			)
		)
	);
}

// The Onest/Geist Mono latin subsets have no arrow glyphs — swap the ones
// frontmatter actually uses for characters the fonts carry.
function sanitize(s) {
	return typeof s === 'string' ? s.replace(/\s*→\s*/g, ' – ') : s;
}

// ── Render base → PNG buffer ───────────────────────────────────────────────
export async function renderCard(props, fonts, theme = 'dark') {
	const palette = getPalette(theme);
	const node = baseTemplate({
		...props,
		title: sanitize(props.title),
		accentTail: sanitize(props.accentTail),
		kicker: sanitize(props.kicker),
		footer: sanitize(props.footer),
		palette
	});
	const svg = await satori(node, { width: 1200, height: 630, fonts });
	return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
