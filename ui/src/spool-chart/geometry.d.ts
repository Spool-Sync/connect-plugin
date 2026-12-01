import type { TelemetryPoint } from '@prusa/connect-ui/domain';
import { type TimeTick } from './scale';
import type { ChartMarker, ChartRegion, ChartSeries, ChartThreshold } from '@prusa/connect-ui/primitives';
export declare const BOX = 1000;
export declare const lowestOf: (one: ChartSeries) => number;
export declare const highestOf: (one: ChartSeries) => number;
export declare const latestOf: (one: ChartSeries) => number;
/** The lines that have a reading to draw: not hidden, and not all gaps. */
export declare const drawnOf: (series: readonly ChartSeries[]) => ChartSeries[];
export declare const xLabel: (tick: TimeTick) => string;
export declare const valueText: (value: number, valueUnit: string | undefined) => string;
export interface PlotInput {
    readonly drawn: readonly ChartSeries[];
    readonly unit: string | undefined;
    readonly minStep: number | undefined;
    readonly threshold: ChartThreshold | undefined;
    readonly markers: readonly ChartMarker[] | undefined;
    readonly regions: readonly ChartRegion[] | undefined;
    readonly xDomain: readonly [number, number] | undefined;
}
export declare const plotOf: (input: PlotInput) => {
    yScale: import("./scale").ValueScale;
    xRange: readonly [number, number];
    xAt: (at: number) => number;
    yAt: (value: number) => number;
    lines: {
        id: string;
        path: string;
        dots: TelemetryPoint[];
    }[];
    bands: {
        left: number;
        width: number;
    }[];
    flags: {
        at: number;
        nearest: TelemetryPoint | undefined;
    }[];
    extras: string[];
};
