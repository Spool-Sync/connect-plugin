/** A value axis: the range it spans and the values it labels, lowest first. */
export interface ValueScale {
    readonly low: number;
    readonly high: number;
    readonly ticks: readonly number[];
}
/**
 * Round ticks that cover every value from `low` to `high`. The step is 1, 2,
 * 2.5 or 5 times a power of ten, and never under `minStep`. A flat
 * line gets a range around its value, so it is drawn in the middle and not
 * along an edge. Where `minStep` is given, any range narrower than it is
 * centred with `minStep` on each side, so sensor noise is not stretched to the
 * full height.
 */
export declare const valueScale: (low: number, high: number, count?: number, minStep?: number) => ValueScale;
/** A time axis: the instants it labels, and whether a label names the day. */
export interface TimeTick {
    readonly at: number;
    /** True where the label is a date: a step of a day or more, or midnight. */
    readonly day: boolean;
}
/**
 * Ticks on the local clock for the instants from `from` to `to`, at most
 * `count` of them where the steps allow it. An empty or reversed range has
 * none.
 */
export declare const timeTicks: (from: number, to: number, count?: number) => readonly TimeTick[];
