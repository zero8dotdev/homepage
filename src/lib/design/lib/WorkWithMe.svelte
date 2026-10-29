<script lang="ts">
	interface Props {
		email: string;
		/** Post title, folded into the email subject so replies carry context. */
		context?: string;
	}
	let { email, context = '' }: Props = $props();

	const topics = [
		'Developer tooling',
		'Agent systems',
		'AI memory & context',
		'Something else'
	] as const;

	let topic = $state<(typeof topics)[number]>(topics[0]);
	let message = $state('');

	// No backend, no funnel: the "form" composes a plain email in the
	// reader's own mail client. Consistent with /contact's promise.
	const mailto = $derived.by(() => {
		const subject = `${topic}${context ? ` — re: ${context}` : ''}`;
		const params = new URLSearchParams();
		params.set('subject', subject);
		if (message.trim()) params.set('body', message.trim());
		return `mailto:${email}?${params.toString().replace(/\+/g, '%20')}`;
	});
</script>

<section class="wwm" aria-label="Work with me">
	<div class="wwm-kicker">WORK WITH ME</div>
	<h2 class="wwm-heading">Building something like this?</h2>
	<p class="wwm-sub">
		Developer tooling, agent systems, AI memory infrastructure. No forms, no funnels — this
		composes a plain email, and a plain email gets a real reply.
	</p>

	<div class="wwm-row">
		<label class="wwm-label" for="wwm-topic">It's about</label>
		<div class="wwm-chips" id="wwm-topic" role="radiogroup" aria-label="Topic">
			{#each topics as t (t)}
				<button
					type="button"
					class="wwm-chip"
					class:on={topic === t}
					role="radio"
					aria-checked={topic === t}
					onclick={() => (topic = t)}>{t}</button
				>
			{/each}
		</div>
	</div>

	<div class="wwm-row">
		<label class="wwm-label" for="wwm-msg">What are you building, and what's broken?</label>
		<textarea
			id="wwm-msg"
			class="wwm-text"
			rows="4"
			placeholder="Two or three sentences is plenty."
			bind:value={message}
		></textarea>
	</div>

	<div class="wwm-actions">
		<a class="wwm-send" href={mailto}>Compose the email</a>
		<span class="wwm-alt">or write directly: <a href="mailto:{email}">{email}</a></span>
	</div>
</section>

<style>
	.wwm {
		margin: var(--s-8) 0 0;
		padding: var(--s-7) var(--s-6);
		border: 1px solid var(--hairline);
		background: var(--bg-raised);
	}
	.wwm-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--accent);
		margin-bottom: var(--s-3);
	}
	.wwm-heading {
		font-family: var(--font-sans);
		font-size: clamp(20px, 2vw, 24px);
		font-weight: 700;
		letter-spacing: -0.02em;
		color: var(--fg-strong);
		margin: 0 0 var(--s-2);
	}
	.wwm-sub {
		font-size: 15px;
		line-height: var(--lh-base);
		color: var(--fg-muted);
		margin: 0 0 var(--s-6);
		max-width: 60ch;
	}
	.wwm-row {
		margin-bottom: var(--s-5);
	}
	.wwm-label {
		display: block;
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.04em;
		color: var(--fg-faint);
		margin-bottom: var(--s-2);
	}
	.wwm-chips {
		display: flex;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.wwm-chip {
		font-family: var(--font-mono);
		font-size: 12.5px;
		padding: var(--s-2) var(--s-4);
		border-radius: var(--r-pill);
		background: transparent;
		border: 1px solid var(--hairline-strong);
		color: var(--fg-muted);
		cursor: pointer;
		transition: all var(--dur-fast) var(--ease);
	}
	.wwm-chip:hover {
		border-color: var(--accent);
		color: var(--accent);
	}
	.wwm-chip.on {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--bg);
		font-weight: 600;
	}
	.wwm-text {
		width: 100%;
		font-family: var(--font-sans);
		font-size: 15px;
		line-height: var(--lh-base);
		color: var(--fg);
		background: var(--bg);
		border: 1px solid var(--hairline-strong);
		border-radius: var(--r-1);
		padding: var(--s-3) var(--s-4);
		resize: vertical;
	}
	.wwm-text:focus-visible {
		outline: none;
		border-color: var(--accent);
	}
	.wwm-actions {
		display: flex;
		align-items: center;
		gap: var(--s-5);
		flex-wrap: wrap;
	}
	.wwm-send {
		display: inline-flex;
		font-family: var(--font-sans);
		font-size: 14px;
		font-weight: 600;
		padding: 11px 18px;
		border-radius: var(--r-1);
		background: var(--accent);
		color: var(--bg);
		text-decoration: none;
		transition: background var(--dur-fast) var(--ease);
	}
	.wwm-send:hover {
		background: var(--accent-hover);
	}
	.wwm-alt {
		font-family: var(--font-mono);
		font-size: 12.5px;
		color: var(--fg-faint);
	}
	.wwm-alt a {
		color: var(--fg-muted);
	}
	.wwm-alt a:hover {
		color: var(--accent);
	}
	@media (max-width: 640px) {
		.wwm {
			padding: var(--s-6) var(--s-5);
		}
	}
</style>
