import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import MoonPhase from './MoonPhase';

describe('MoonPhase', () => {
    test('shows the name of the phase', () => {
        render(<MoonPhase name="Crescente" illumination={0.634} />);

        expect(screen.getByText('Crescente')).toBeInTheDocument();
    });

    test.each([
        [0, '0% iluminada'],
        [0.634, '63% iluminada'],
        [1, '100% iluminada'],
    ])('shows %s as %s', (illumination, expected) => {
        render(<MoonPhase name="Cheia" illumination={illumination} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
    });
});
