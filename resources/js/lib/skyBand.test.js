import { describe, expect, test } from 'vitest';
import { skyBand } from './skyBand';

describe('skyBand', () => {
    test.each([
        [0, 'poor'],
        [3.9, 'poor'],
        [4, 'fair'],
        [6.9, 'fair'],
        [7, 'good'],
        [10, 'good'],
    ])('a score of %s is %s', (score, expected) => {
        expect(skyBand(score)).toBe(expected);
    });

    test.each([undefined, null])('without a score (%s) it uses the good band, the default gradient', (score) => {
        expect(skyBand(score)).toBe('good');
    });
});
