// Per-page-type variants. Each function produces the content props that
// scripts/og/render.mjs:baseTemplate accepts.
//
// Adding a new page type? Add a function here and one call in generate-og.mjs.
// No template changes needed.

const KICKER = {
	HOME:    'ZERO8.DEV · ASHUTOSH TRIPATHI',
	WORK:    'ZERO8.DEV · WORK',
	WRITING: 'ZERO8.DEV · WRITING',
	POST:    'ZERO8.DEV · WRITING',
	TAG:     'ZERO8.DEV · WRITING · TAG'
};

// Homepage card
export function home() {
	return {
		kicker: KICKER.HOME,
		title: 'I build software people can',
		accentTail: 'reason about.',
		footer: 'Developer tools · AI-native systems'
	};
}

// /work page card
export function work() {
	return {
		kicker: KICKER.WORK,
		title: 'Selected work · active and shipped.',
		footer: 'Developer tools · AI infrastructure'
	};
}

// /blog index card
export function writing(posts) {
	return {
		kicker: KICKER.WRITING,
		title: 'Notes on building software people can',
		accentTail: 'reason about.',
		footer: `${posts.length} essays · long-form`
	};
}

// /blog/[slug] post card
export function post(p) {
	const tags = Array.isArray(p.tags) ? p.tags.slice(0, 4).join(' · ') : '';
	return {
		kicker: KICKER.POST,
		title: p.title,
		footer: tags
	};
}

// /blog/tag/[tag] card
export function tag(name, count) {
	return {
		kicker: KICKER.TAG,
		title: 'Writing on',
		accentTail: name,
		footer: `${count} ${count === 1 ? 'essay' : 'essays'}`
	};
}
