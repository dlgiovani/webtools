/**
 * A small recursive-descent evaluator for arithmetic with named functions and a
 * single free variable `x`, so the same expression can be evaluated once for a
 * result and repeatedly for a plot.
 *
 * Deliberately not `eval`: this parses a fixed grammar, so nothing a visitor types
 * can reach the page's scope.
 */

export type Scope = Record<string, number>;

export const CONSTANTS: Scope = {
	pi: Math.PI,
	e: Math.E,
	tau: Math.PI * 2
};

type Unary = (value: number) => number;

export const FUNCTIONS: Record<string, Unary | ((...args: number[]) => number)> = {
	sin: Math.sin,
	cos: Math.cos,
	tan: Math.tan,
	asin: Math.asin,
	acos: Math.acos,
	atan: Math.atan,
	sinh: Math.sinh,
	cosh: Math.cosh,
	tanh: Math.tanh,
	sqrt: Math.sqrt,
	cbrt: Math.cbrt,
	abs: Math.abs,
	exp: Math.exp,
	ln: Math.log,
	log: Math.log10,
	log2: Math.log2,
	floor: Math.floor,
	ceil: Math.ceil,
	round: Math.round,
	sign: Math.sign,
	min: Math.min,
	max: Math.max,
	pow: Math.pow,
	atan2: Math.atan2,
	hypot: Math.hypot,
	mod: (a: number, b: number) => a % b
};

type Token =
	| { kind: 'number'; value: number }
	| { kind: 'name'; value: string }
	| { kind: 'op'; value: string }
	| { kind: 'punct'; value: '(' | ')' | ',' };

export class ExpressionError extends Error {}

/** Superscripts, from both Latin-1 (¹²³) and the Superscripts block (⁰⁴–⁹⁺⁻). */
const SUPERSCRIPTS: Record<string, string> = {
	'⁰': '0',
	'¹': '1',
	'²': '2',
	'³': '3',
	'⁴': '4',
	'⁵': '5',
	'⁶': '6',
	'⁷': '7',
	'⁸': '8',
	'⁹': '9',
	'⁺': '+',
	'⁻': '-'
};

const SUPERSCRIPT_RUN = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g;

/**
 * Rewrites `x²` as `x^(2)` before tokenising, so a typed superscript means what it
 * looks like. The brackets matter: `x²³` is x to the 23rd, and `x⁻¹` is a reciprocal,
 * both of which would bind wrongly without them.
 */
export function expandSuperscripts(input: string): string {
	return input.replace(SUPERSCRIPT_RUN, (run) => {
		const digits = Array.from(run)
			.map((character) => SUPERSCRIPTS[character])
			.join('');
		return `^(${digits})`;
	});
}

function tokenise(input: string): Token[] {
	const tokens: Token[] = [];
	let at = 0;

	while (at < input.length) {
		const char = input[at];

		if (/\s/.test(char)) {
			at += 1;
			continue;
		}

		if (/[0-9.]/.test(char)) {
			const match = /^\d*\.?\d+(?:[eE][+-]?\d+)?/.exec(input.slice(at));
			if (!match) throw new ExpressionError(`Bad number at ${at + 1}`);
			tokens.push({ kind: 'number', value: Number(match[0]) });
			at += match[0].length;
			continue;
		}

		if (/[A-Za-z_]/.test(char)) {
			const match = /^[A-Za-z_]\w*/.exec(input.slice(at))!;
			tokens.push({ kind: 'name', value: match[0].toLowerCase() });
			at += match[0].length;
			continue;
		}

		if (char === '(' || char === ')' || char === ',') {
			tokens.push({ kind: 'punct', value: char });
			at += 1;
			continue;
		}

		if ('+-*/^%'.includes(char)) {
			tokens.push({ kind: 'op', value: char });
			at += 1;
			continue;
		}

		throw new ExpressionError(`Unexpected character "${char}"`);
	}

	return tokens;
}

export function compile(source: string): (scope?: Scope) => number {
	// A leading `y =` is how people write a curve, so accept and discard it.
	const tokens = tokenise(expandSuperscripts(source.replace(/^\s*y\s*=\s*/i, '')));
	let at = 0;

	const peek = () => tokens[at];
	const eat = (kind: Token['kind'], value?: string) => {
		const token = tokens[at];
		if (!token || token.kind !== kind || (value !== undefined && token.value !== value)) {
			return false;
		}
		at += 1;
		return true;
	};

	type Node = (scope: Scope) => number;

	function parsePrimary(): Node {
		const token = peek();
		if (!token) throw new ExpressionError('Unexpected end of expression');

		if (token.kind === 'number') {
			at += 1;
			return () => token.value;
		}

		if (token.kind === 'op' && (token.value === '-' || token.value === '+')) {
			at += 1;
			const operand = parseUnary();
			return token.value === '-' ? (scope) => -operand(scope) : operand;
		}

		if (token.kind === 'punct' && token.value === '(') {
			at += 1;
			const inner = parseExpression();
			if (!eat('punct', ')')) throw new ExpressionError('Missing closing bracket');
			return inner;
		}

		if (token.kind === 'name') {
			at += 1;
			const name = token.value;

			if (eat('punct', '(')) {
				const args: Node[] = [];
				if (!eat('punct', ')')) {
					do {
						args.push(parseExpression());
					} while (eat('punct', ','));
					if (!eat('punct', ')')) throw new ExpressionError('Missing closing bracket');
				}

				const fn = FUNCTIONS[name];
				if (!fn) throw new ExpressionError(`Unknown function "${name}"`);
				return (scope) => (fn as (...values: number[]) => number)(...args.map((a) => a(scope)));
			}

			return (scope) => {
				if (name in scope) return scope[name];
				if (name in CONSTANTS) return CONSTANTS[name];
				throw new ExpressionError(`Unknown name "${name}"`);
			};
		}

		throw new ExpressionError(`Unexpected token "${String(token.value)}"`);
	}

	function parseUnary(): Node {
		return parsePower();
	}

	/** Exponentiation binds tighter than multiplication and is right-associative. */
	function parsePower(): Node {
		const base = parsePrimary();
		if (eat('op', '^')) {
			const exponent = parseUnary();
			return (scope) => base(scope) ** exponent(scope);
		}
		return base;
	}

	function parseTerm(): Node {
		let left = parseUnary();

		for (;;) {
			const token = peek();
			if (token?.kind === 'op' && '*/%'.includes(token.value)) {
				at += 1;
				const right = parseUnary();
				const operator = token.value;
				const previous = left;
				left =
					operator === '*'
						? (scope) => previous(scope) * right(scope)
						: operator === '/'
							? (scope) => previous(scope) / right(scope)
							: (scope) => previous(scope) % right(scope);
				continue;
			}

			// Implicit multiplication, so `2x` and `3sin(x)` read the way people write them.
			if (token && (token.kind === 'number' || token.kind === 'name' || (token.kind === 'punct' && token.value === '('))) {
				const right = parseUnary();
				const previous = left;
				left = (scope) => previous(scope) * right(scope);
				continue;
			}

			return left;
		}
	}

	function parseExpression(): Node {
		let left = parseTerm();

		for (;;) {
			const token = peek();
			if (token?.kind === 'op' && (token.value === '+' || token.value === '-')) {
				at += 1;
				const right = parseTerm();
				const previous = left;
				left =
					token.value === '+'
						? (scope) => previous(scope) + right(scope)
						: (scope) => previous(scope) - right(scope);
				continue;
			}
			return left;
		}
	}

	const root = parseExpression();
	if (at < tokens.length) {
		throw new ExpressionError(`Unexpected "${String(tokens[at].value)}"`);
	}

	return (scope: Scope = {}) => root(scope);
}

export function usesVariable(source: string): boolean {
	return /\bx\b/i.test(source);
}
