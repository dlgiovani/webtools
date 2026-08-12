import type { Dictionary } from './en-gb';

/**
 * Widens the literal string types of the English dictionary back to `string`,
 * so translations must match its *shape* without matching its *values*.
 */
export type Translated<T = Dictionary> = {
	[K in keyof T]: T[K] extends string ? string : Translated<T[K]>;
};
