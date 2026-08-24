import type { RequestHandler } from '@sveltejs/kit';

// IndexNow ownership key. Serving this file at the site root proves to
// participating search engines (Bing, Yandex, Seznam, Naver) that submissions
// signed with this key really come from zero8.dev.
export const GET: RequestHandler = () =>
	new Response('7916dd6efae355acfd5e68e0b4fd8cc4', {
		headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
	});
