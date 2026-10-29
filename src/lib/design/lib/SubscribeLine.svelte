<script lang="ts">
	interface Props {
		email: string;
		/** Post title, noted in the email body so the list keeper knows what converted. */
		context?: string;
	}
	let { email, context = '' }: Props = $props();

	// Subscribe-by-email: the reader's own message is the opt-in record.
	// No form, no storage, nothing loaded — consistent with /contact's stance.
	const mailto = $derived.by(() => {
		const params = new URLSearchParams();
		params.set('subject', 'subscribe');
		params.set(
			'body',
			`Add me to the list.${context ? ` (Found you via: ${context})` : ''}`
		);
		return `mailto:${email}?${params.toString().replace(/\+/g, '%20')}`;
	});
</script>

<aside class="sub">
	<p class="sub-text">
		<span class="sub-kicker">NEW POSTS BY EMAIL</span>
		About one a month, only when something ships. Your reply is the whole signup.
	</p>
	<a class="sub-link" href={mailto}>Send &ldquo;subscribe&rdquo; &rarr;</a>
</aside>

<style>
	.sub {
		margin: var(--s-6) 0 0;
		padding: var(--s-5) 0;
		border-top: 1px solid var(--hairline);
		border-bottom: 1px solid var(--hairline);
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-5);
		flex-wrap: wrap;
	}
	.sub-text {
		margin: 0;
		font-size: 14px;
		line-height: var(--lh-base);
		color: var(--fg-muted);
		max-width: 56ch;
	}
	.sub-kicker {
		display: block;
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.08em;
		color: var(--fg-faint);
		margin-bottom: var(--s-1);
	}
	.sub-link {
		font-family: var(--font-mono);
		font-size: 13px;
		color: var(--accent);
		text-decoration: none;
		white-space: nowrap;
	}
	.sub-link:hover {
		color: var(--highlight-press);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
