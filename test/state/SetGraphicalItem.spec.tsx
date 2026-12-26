import React, { StrictMode } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { Bar, BarChart, RadialBar, RadialBarChart } from '../../src';
import { useAppSelector } from '../../src/state/hooks';

const data = [{ a: 1, b: 2, c: 3 }];

const readBars = (container: Element, attribute: 'x' | 'y') =>
  ['a', 'b', 'c'].map(name => Number(container.querySelector(`.bar-${name} path`)?.getAttribute(attribute)));

describe('order of graphical items', () => {
  const renderBars = (keys: ReadonlyArray<string>, stackId?: string) => (
    <BarChart width={300} height={300} data={data}>
      {keys.map(key => (
        <Bar key={key} className={`bar-${key}`} dataKey={key} stackId={stackId} isAnimationActive={false} />
      ))}
    </BarChart>
  );

  it.each([
    { removed: 'the first Bar', rest: ['b', 'c'] },
    { removed: 'a Bar in the middle', rest: ['a', 'c'] },
    { removed: 'two Bars', rest: ['c'] },
  ])('should put $removed back in place in the group', ({ rest }) => {
    const { container, rerender } = render(renderBars(['a', 'b', 'c']));
    const before = readBars(container, 'x');

    rerender(renderBars(rest));
    rerender(renderBars(['a', 'b', 'c']));

    expect(before).toEqual([...before].sort((x1, x2) => x1 - x2));
    expect(readBars(container, 'x')).toEqual(before);
  });

  it('should put a Bar back in its place in the stack', () => {
    const { container, rerender } = render(renderBars(['a', 'b', 'c'], 'stack'));
    const before = readBars(container, 'y');

    rerender(renderBars(['b', 'c'], 'stack'));
    rerender(renderBars(['a', 'b', 'c'], 'stack'));

    expect(readBars(container, 'y')).toEqual(before);
  });

  it('should put a Bar back in its place in StrictMode', () => {
    const { container, rerender } = render(renderBars(['a', 'b', 'c']), { wrapper: StrictMode });
    const before = readBars(container, 'x');

    rerender(renderBars(['b', 'c']));
    rerender(renderBars(['a', 'b', 'c']));

    expect(readBars(container, 'x')).toEqual(before);
  });

  it('should put a polar item back in its place', () => {
    let order: ReadonlyArray<unknown> | undefined;
    const Spy = (): null => {
      order = useAppSelector(state => state.graphicalItems.polarItems)?.map(item => item.dataKey);
      return null;
    };
    const renderRadialBars = (keys: ReadonlyArray<string>) => (
      <RadialBarChart width={300} height={300} data={data}>
        {keys.map(key => (
          <RadialBar key={key} dataKey={key} isAnimationActive={false} />
        ))}
        <Spy />
      </RadialBarChart>
    );
    const { rerender } = render(renderRadialBars(['a', 'b', 'c']));

    rerender(renderRadialBars(['b', 'c']));
    rerender(renderRadialBars(['a', 'b', 'c']));

    expect(order).toEqual(['a', 'b', 'c']);
  });
});
