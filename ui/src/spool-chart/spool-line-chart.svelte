<!--
  Copied from @prusa/connect-ui 0.1.0-beta.1 (primitives/line-chart), by Prusa
  Research a.s., licensed under OCL v1.1 + Micro v1 + NoSaaS v1 + SWAtt v1, as
  this module is. geometry.js and scale.js beside it are that release's own,
  with their imports pointed at the package's public entry points.

  Changed: a line is drawn in its own `colour`, the spool's, and not in the
  next colour of the theme's palette, so the line of a red spool is red. A
  spool's colour may be the background's, as black is on the dark theme and
  white on the light one, so each line and dot sits on a faint halo of the
  text colour. A line with no colour takes the palette's. The threshold,
  markers, regions and legend toggles are left out: the usage chart has none.
-->
<script module lang="ts">
  import type { ChartSeries } from '@prusa/connect-ui/primitives';

  /** A line, and the colour it is drawn in: #rrggbb or #rrggbbaa. */
  export interface SpoolSeries extends ChartSeries {
    readonly colour?: string | undefined;
  }
</script>

<script lang="ts">
  import { t } from '@prusa/connect-ui/i18n';
  import { chartPalette } from '@prusa/connect-ui/primitives';

  import {
    BOX,
    drawnOf,
    highestOf,
    latestOf,
    lowestOf,
    plotOf,
    valueText,
    xLabel,
  } from './geometry';
  import { timeTicks } from './scale';

  let {
    series,
    label,
    unit,
    class: className,
  }: {
    series: readonly SpoolSeries[];
    /** What a reader who cannot see the lines is told the chart is. */
    label: string;
    /** The unit the values carry, for the axis. */
    unit?: string | undefined;
    class?: string | undefined;
  } = $props();

  /** #rrggbbaa drawn opaque: a line is never fainter than the spool. */
  const opaque = (hex: string): string =>
    /^#[0-9a-f]{8}$/i.test(hex) ? hex.slice(0, 7) : hex;

  /** The colour of a line, or the palette's class when it names none. */
  const hueOf = $derived((id: string) => {
    const at = series.findIndex((one) => one.id === id);
    const own = series[at]?.colour;
    if (own !== undefined && own !== '') {
      return { colour: opaque(own), palette: undefined };
    }

    return {
      colour: undefined,
      palette:
        chartPalette[(at < 0 ? 0 : at) % chartPalette.length] ?? chartPalette[0],
    };
  });

  const drawn = $derived(drawnOf(series));

  const plot = $derived(
    plotOf({
      drawn,
      unit,
      minStep: undefined,
      threshold: undefined,
      markers: undefined,
      regions: undefined,
      xDomain: undefined,
    }),
  );
  const xTicks = $derived(timeTicks(plot.xRange[0], plot.xRange[1]));

  const summary = $derived(
    drawn.map((one) => {
      const own = one.unit ?? unit;

      return {
        id: one.id,
        text: t('primitives.lineChart.summary', {
          name: one.label,
          latest: valueText(latestOf(one), own),
          lowest: valueText(lowestOf(one), own),
          highest: valueText(highestOf(one), own),
        }),
      };
    }),
  );
</script>

<div class={['flex flex-col gap-3', className]}>
  <div
    role="img"
    aria-label={label}
    class="flex h-64 w-full text-xs text-muted-foreground"
  >
    {#if drawn.length > 0}
      <div class="grid flex-none pe-2 pbs-2 pbe-6">
        {#each plot.yScale.ticks as tick (tick)}
          <span
            data-slot="line-chart-value"
            class="tick-y relative col-start-1 row-start-1 self-start text-end tabular-nums"
            style="--at: {plot.yAt(tick)}"
          >
            {valueText(tick, unit)}
          </span>
        {/each}
      </div>
    {/if}
    <div class="@container min-w-0 flex-1 pbs-2 pbe-6">
      <div class="relative size-full">
        <svg
          aria-hidden="true"
          class="absolute inset-0 size-full overflow-visible rtl:-scale-x-100"
        >
          {#if drawn.length > 0}
            {#each plot.yScale.ticks as tick (tick)}
              <line
                x1="0"
                x2="100%"
                y1="{plot.yAt(tick) * 100}%"
                y2="{plot.yAt(tick) * 100}%"
                class="stroke-border"
              />
            {/each}
          {/if}
          <svg
            viewBox="0 0 {BOX} {BOX}"
            preserveAspectRatio="none"
            width="100%"
            height="100%"
            class="overflow-visible"
          >
            {#each plot.lines as line (line.id)}
              {#if line.path !== ''}
                {@const hue = hueOf(line.id)}
                <path
                  d={line.path}
                  vector-effect="non-scaling-stroke"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  class="halo fill-none"
                />
                <path
                  d={line.path}
                  data-slot="line-chart-series"
                  data-series={line.id}
                  vector-effect="non-scaling-stroke"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  class={['fill-none stroke-2', hue.palette?.stroke]}
                  style:stroke={hue.colour}
                />
              {/if}
            {/each}
          </svg>
          {#each plot.lines as line (line.id)}
            {@const hue = hueOf(line.id)}
            {#each line.dots as dot, index (index)}
              {#if dot}
                <circle
                  cx="{plot.xAt(dot.at) * 100}%"
                  cy="{plot.yAt(dot.value) * 100}%"
                  r="3.5"
                  data-slot="line-chart-series"
                  class={['dot', hue.palette?.fill]}
                  style:fill={hue.colour}
                />
              {/if}
            {/each}
          {/each}
        </svg>
        {#each xTicks as tick, index (tick.at)}
          <!-- Every second label is left out where the plot is narrow. -->
          <span
            data-slot="line-chart-time"
            class={[
              'tick-x absolute mbs-1 whitespace-nowrap tabular-nums',
              index % 2 === 1 && '@max-md:hidden',
            ]}
            style="--at: {plot.xAt(tick.at)}"
          >
            {xLabel(tick)}
          </span>
        {/each}
      </div>
    </div>
  </div>

  {#if summary.length > 0}
    <ul class="sr-only">
      {#each plot.extras as text, index (index)}
        <li>{text}</li>
      {/each}
      {#each summary as line (line.id)}
        <li>{line.text}</li>
      {/each}
    </ul>
  {/if}

  {#if series.length > 0}
    <ul class="flex flex-wrap gap-x-4 gap-y-1">
      {#each series as one (one.id)}
        {@const hue = hueOf(one.id)}
        <li class="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            aria-hidden="true"
            data-slot="line-chart-swatch"
            class={['swatch size-2.5 shrink-0 rounded-full', hue.palette?.swatch]}
            style:background-color={hue.colour}
          ></span>
          {one.label}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  /* A faint ring of the text colour, so a spool as dark or as light as the
     background still shows. */
  .halo {
    stroke: color-mix(in oklab, currentColor 35%, transparent);
    stroke-width: 4px;
  }

  .dot {
    stroke: color-mix(in oklab, currentColor 35%, transparent);
    stroke-width: 1px;
  }

  .swatch {
    box-shadow: 0 0 0 1px color-mix(in oklab, currentColor 35%, transparent);
  }

  /*
   * Every y label shares one grid cell as tall as the plot, so the column is
   * as wide as the widest label.
   */
  .tick-y {
    inset-block-start: calc(var(--at) * 100%);
    translate: 0 -50%;
  }

  /*
   * An x label moves from its start edge at the start of the axis to its end
   * edge at the end, so no label runs past the plot.
   */
  .tick-x {
    inset-block-start: 100%;
    inset-inline-start: calc(var(--at) * 100%);
    translate: calc(var(--at) * -100%) 0;
  }

  .tick-x:dir(rtl) {
    translate: calc(var(--at) * 100%) 0;
  }
</style>
