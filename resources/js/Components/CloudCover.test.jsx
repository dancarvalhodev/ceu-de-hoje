import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import CloudCover from './CloudCover';

describe('CloudCover', () => {
    test.each([
        [0, '0%'],
        [63, '63%'],
        [100, '100%'],
    ])('shows %s as %s', (cloudCover, expected) => {
        render(<CloudCover cloudCover={cloudCover} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
    });

    test('says the value is the cloud cover right now', () => {
        render(<CloudCover cloudCover={63} />);

        expect(screen.getByText('Nuvens agora')).toBeInTheDocument();
    });
});
