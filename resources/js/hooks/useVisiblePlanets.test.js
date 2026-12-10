import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { visiblePlanets } from '../lib/visiblePlanets';
import useVisiblePlanets from './useVisiblePlanets';

const NOW = new Date('2025-01-13T18:00:00Z');

describe('useVisiblePlanets', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(NOW);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('returns the planets in the sky now for the given location', () => {
        const { result } = renderHook(() => useVisiblePlanets(-23.55, -46.63));

        expect(result.current).toEqual(visiblePlanets(-23.55, -46.63, NOW));
    });

    test('returns an empty list when there is no location', () => {
        const { result } = renderHook(() => useVisiblePlanets(undefined, undefined));

        expect(result.current).toEqual([]);
    });

    test('does not recalculate when the page redraws with the same location', () => {
        const { result, rerender } = renderHook(() => useVisiblePlanets(-23.55, -46.63));
        const firstResult = result.current;

        rerender();

        expect(result.current).toBe(firstResult);
    });
});
