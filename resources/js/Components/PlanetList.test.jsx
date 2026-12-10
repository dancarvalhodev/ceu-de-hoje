import { render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import PlanetList from './PlanetList';

const PLANETS = [
    { body: 'Jupiter', name: 'Júpiter', altitude: 43.4, visibility: 'naked-eye' },
    { body: 'Uranus', name: 'Urano', altitude: 38.3, visibility: 'telescope' },
    { body: 'Saturn', name: 'Saturno', altitude: -0.6, visibility: 'none' },
];

describe('PlanetList', () => {
    test.each([
        [0, 'Júpiter', 'a olho nu'],
        [1, 'Urano', 'com telescópio'],
        [2, 'Saturno', 'não visível de nenhuma forma'],
    ])('item %s shows %s as "%s"', (index, name, label) => {
        render(<PlanetList planets={PLANETS} />);

        const item = screen.getAllByRole('listitem')[index];
        expect(within(item).getByText(name)).toBeInTheDocument();
        expect(within(item).getByText(label)).toBeInTheDocument();
    });

    test('explains that the list is an estimate', () => {
        render(<PlanetList planets={PLANETS} />);

        expect(screen.getByText(/Esta lista é uma estimativa/)).toBeInTheDocument();
    });

    test('a planet that cannot be seen is grayed out', () => {
        render(<PlanetList planets={PLANETS} />);

        const items = screen.getAllByRole('listitem');
        expect(items[0]).not.toHaveClass('text-slate-500');
        expect(items[2]).toHaveClass('text-slate-500');
    });
});
