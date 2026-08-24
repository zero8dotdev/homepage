/**
 * Minimal YAML serializer for the OpenAPI document.
 *
 * A dependency-free emitter is enough here: the input is our own plain
 * JSON-shaped object, so there are no anchors, dates, or custom tags to handle.
 */

const NEEDS_QUOTING = /^(?:$|[-?:,[\]{}#&*!|>'"%@`]|\s|.*:\s|.*\s#|(?:true|false|null|yes|no|on|off|~)$|[+-]?(?:\d|\.\d))/i;

function scalar(value: unknown): string {
	if (value === null || value === undefined) return 'null';
	if (typeof value === 'boolean' || typeof value === 'number') return String(value);
	const s = String(value);
	if (s.includes('\n')) {
		// Block scalar keeps multi-line descriptions readable.
		return '|-\n' + s.split('\n').map((l) => '  ' + l).join('\n');
	}
	return NEEDS_QUOTING.test(s) ? JSON.stringify(s) : s;
}

function emit(value: unknown, indent: string): string {
	if (Array.isArray(value)) {
		if (value.length === 0) return '[]';
		return value
			.map((item) => {
				if (item !== null && typeof item === 'object') {
					const body = emit(item, indent + '  ');
					return `${indent}- ${body.slice(indent.length + 2)}`;
				}
				return `${indent}- ${scalar(item)}`;
			})
			.join('\n');
	}

	if (value !== null && typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>);
		if (entries.length === 0) return '{}';
		return entries
			.map(([key, val]) => {
				const k = NEEDS_QUOTING.test(key) ? JSON.stringify(key) : key;
				if (val !== null && typeof val === 'object') {
					const nested = emit(val, indent + '  ');
					if (nested === '[]' || nested === '{}') return `${indent}${k}: ${nested}`;
					return `${indent}${k}:\n${nested}`;
				}
				const s = scalar(val);
				if (s.startsWith('|-')) {
					const [head, ...rest] = s.split('\n');
					return `${indent}${k}: ${head}\n${rest.map((l) => indent + l).join('\n')}`;
				}
				return `${indent}${k}: ${s}`;
			})
			.join('\n');
	}

	return `${indent}${scalar(value)}`;
}

export function toYaml(doc: unknown): string {
	return emit(doc, '');
}
