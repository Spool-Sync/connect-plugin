import type { TelemetryPoint } from '@prusa/connect-ui/domain';
/**
 * Splits a line into the runs that are drawn joined. A point whose value is
 * `NaN` is a gap: it is dropped and the line breaks there. The line also
 * breaks between two neighbours that lie on either side of a break instant,
 * and a break that falls on a point starts the next run at that point.
 */
export declare const segmentsOf: (points: readonly TelemetryPoint[], breaks: readonly number[]) => TelemetryPoint[][];
