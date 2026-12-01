import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';

import setup from '../index';
import { stubHost } from '../test/host';
import SpoolLineChart from './spool-line-chart.svelte';

const day = (d: number) => Date.parse(`2026-11-${String(d).padStart(2, '0')}`);

const draw = async () => {
  const stub = stubHost([{ status: 200, body: {} }]);
  void setup(stub.host);
  await render(SpoolLineChart, {
    label: 'Filament usage',
    unit: 'g',
    series: [
      {
        id: 'red',
        label: 'Fiberlogy Easy PLA (Red)',
        colour: '#ff0000ff',
        points: [
          { at: day(1), value: 900 },
          { at: day(2), value: 800 },
        ],
      },
      {
        id: 'black',
        label: 'Prusament PETG (Jet Black)',
        colour: '#000000',
        points: [
          { at: day(1), value: 500 },
          { at: day(2), value: 450 },
        ],
      },
      {
        id: 'none',
        label: 'No colour',
        points: [
          { at: day(1), value: 300 },
          { at: day(2), value: 200 },
        ],
      },
    ],
  });
};

const line = (id: string) =>
  document.querySelector<SVGPathElement>(
    `path[data-slot="line-chart-series"][data-series="${id}"]`,
  );

describe('the spool usage chart', () => {
  it("draws each line in its spool's colour, opaque, and the legend to match", async () => {
    await draw();

    await expect.poll(() => line('red')).not.toBeNull();
    expect(getComputedStyle(line('red')!).stroke).toBe('rgb(255, 0, 0)');
    expect(getComputedStyle(line('black')!).stroke).toBe('rgb(0, 0, 0)');

    const swatches = [
      ...document.querySelectorAll<HTMLElement>('[data-slot="line-chart-swatch"]'),
    ];
    expect(swatches.map((s) => s.style.backgroundColor)).toEqual([
      'rgb(255, 0, 0)',
      'rgb(0, 0, 0)',
      '',
    ]);
  });

  it('gives a line with no colour the palette, and every line a halo', async () => {
    await draw();

    await expect.poll(() => line('none')).not.toBeNull();
    expect(line('none')!.style.stroke).toBe('');
    expect(line('none')!.getAttribute('class')).toMatch(/stroke-/);
    expect(document.querySelectorAll('path.halo')).toHaveLength(3);
  });
});
