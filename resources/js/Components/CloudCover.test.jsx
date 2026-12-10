import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import CloudCover from './CloudCover';

describe('CloudCover', () => {
    test.each([
        [0, 'Céu limpo'],
        [10, 'Céu limpo'],
        [11, 'Poucas'],
        [30, 'Poucas'],
        [31, 'Parcial'],
        [70, 'Parcial'],
        [71, 'Nublado'],
        [100, 'Nublado'],
    ])('%s%% of clouds reads as "%s"', (cloudCover, expected) => {
        render(<CloudCover cloudCover={cloudCover} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
    });

    test('shows the percentage of the sky under clouds', () => {
        render(<CloudCover cloudCover={12} />);

        expect(screen.getByText('12% do céu')).toBeInTheDocument();
    });

    test('says the value is the cloud cover right now', () => {
        render(<CloudCover cloudCover={63} />);

        expect(screen.getByText('Nuvens agora')).toBeInTheDocument();
    });
});
