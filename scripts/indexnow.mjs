#!/usr/bin/env node
/**
 * Tell IndexNow-participating search engines (Bing, Yandex, Seznam, Naver)
 * that these URLs changed, instead of waiting for a recrawl.
 *
 * The key is proven by serving it at https://zero8.dev/<key>.txt.
 */

const KEY = '7916dd6efae355acfd5e68e0b4fd8cc4';
const HOST = 'zero8.dev';

const urlList = [
	'https://zero8.dev/',
	'https://zero8.dev/about',
	'https://zero8.dev/contact',
	'https://zero8.dev/developers',
	'https://zero8.dev/privacy',
	'https://zero8.dev/work',
	'https://zero8.dev/blog',
	'https://zero8.dev/legal',
	'https://zero8.dev/llms.txt',
	'https://zero8.dev/openapi.json'
];

const res = await fetch('https://api.indexnow.org/indexnow', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList })
});

console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
if (!res.ok) console.log(await res.text());
