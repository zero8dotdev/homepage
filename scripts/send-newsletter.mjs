#!/usr/bin/env node
/**
 * Send a newsletter issue with per-recipient tracking.
 *
 * Each recipient gets their own KV record in CLICKS (written via wrangler),
 * and their own pixel (/pixel/<id>), tracked CTA (/t/<id>, redirecting to
 * the record's `url`) and one-click unsubscribe (/unsubscribe/<id>).
 * Sending goes through the authenticated `gws` CLI (Gmail API), one
 * individualized message per recipient — no BCC.
 *
 * Usage:
 *   node scripts/send-newsletter.mjs \
 *     --recipients recipients.json \      # [{ "email": "...", "name": "..." }, ...]
 *     --html issue.html --text issue.txt \# templates with {{recipientId}} / {{trackedUrl}} / {{pixelUrl}} / {{unsubUrl}}
 *     --subject "..." --url https://zero8.dev/blog/<slug> \
 *     --campaign newsletter-001 \
 *     [--dry-run]                         # build everything, write nothing, send nothing
 */

import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

const HOST = 'https://zero8.dev';
const KV_NAMESPACE_ID = '8386b8b4885642e882667c6d79ee3575'; // CLICKS
const FROM = 'Ashutosh Tripathi <hello@zero8.dev>';

function arg(name, fallback) {
	const i = process.argv.indexOf(`--${name}`);
	if (i === -1) return fallback;
	return process.argv[i + 1];
}
const DRY = process.argv.includes('--dry-run');

const recipientsPath = arg('recipients');
const htmlPath = arg('html');
const textPath = arg('text');
const subject = arg('subject');
const url = arg('url');
const campaign = arg('campaign', 'newsletter');

if (!recipientsPath || !htmlPath || !textPath || !subject || !url) {
	console.error('Missing required args. See the header comment for usage.');
	process.exit(1);
}

const recipients = JSON.parse(await readFile(recipientsPath, 'utf8'));
const htmlTpl = await readFile(htmlPath, 'utf8');
const textTpl = await readFile(textPath, 'utf8');

function fill(tpl, vars) {
	return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');
}

// Minimal multipart/alternative MIME, base64url-encoded for the Gmail API.
function buildRaw({ to, subject, text, html, unsubUrl }) {
	const boundary = 'b-' + randomBytes(8).toString('hex');
	const mime = [
		`From: ${FROM}`,
		`To: ${to}`,
		`Subject: ${subject}`,
		`List-Unsubscribe: <${unsubUrl}>, <mailto:hello@zero8.dev?subject=unsubscribe>`,
		`List-Unsubscribe-Post: List-Unsubscribe=One-Click`,
		'MIME-Version: 1.0',
		`Content-Type: multipart/alternative; boundary="${boundary}"`,
		'',
		`--${boundary}`,
		'Content-Type: text/plain; charset="utf-8"',
		'Content-Transfer-Encoding: base64',
		'',
		Buffer.from(text, 'utf8').toString('base64'),
		`--${boundary}`,
		'Content-Type: text/html; charset="utf-8"',
		'Content-Transfer-Encoding: base64',
		'',
		Buffer.from(html, 'utf8').toString('base64'),
		`--${boundary}--`
	].join('\r\n');
	return Buffer.from(mime, 'utf8').toString('base64url');
}

let sent = 0;
for (const r of recipients) {
	const id = randomBytes(12).toString('hex');
	const record = {
		id,
		email: r.email,
		name: r.name ?? '',
		campaign,
		url,
		sentAt: new Date().toISOString()
	};

	const vars = {
		recipientId: id,
		trackedUrl: `${HOST}/t/${id}`,
		pixelUrl: `${HOST}/pixel/${id}`,
		unsubUrl: `${HOST}/unsubscribe/${id}`
	};

	const html = fill(htmlTpl, vars);
	const text = fill(textTpl, vars);
	const raw = buildRaw({ to: r.email, subject, text, html, unsubUrl: vars.unsubUrl });

	if (DRY) {
		console.log(`[dry-run] ${r.email} → id ${id} (KV write + send skipped)`);
		continue;
	}

	// 1. KV record first, so tracking URLs resolve before the mail lands.
	await exec('npx', [
		'wrangler', 'kv', 'key', 'put', id, JSON.stringify(record),
		'--namespace-id', KV_NAMESPACE_ID, '--remote'
	], { env: { ...process.env, NODE_OPTIONS: '--dns-result-order=ipv4first' } });

	// 2. Send via the authenticated gws CLI.
	await exec('gws', [
		'gmail', 'users', 'messages', 'send',
		'--params', JSON.stringify({ userId: 'me' }),
		'--json', JSON.stringify({ raw })
	]);

	sent += 1;
	console.log(`sent ${r.email} → id ${id}`);
	await new Promise((res) => setTimeout(res, 1500)); // gentle pacing
}

console.log(DRY ? `[dry-run] ${recipients.length} recipient(s) prepared.` : `✓ sent ${sent}/${recipients.length}`);
