import { render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import PlanetList from './PlanetList';

const PLANETS = [
    { body: 'Jupiter', name: 'Júpiter', altitude: 43.4, nakedEye: true },
    { body: 'Uranus', name: 'Urano', altitude: 38.3, nakedEye: false },
];

describe('PlanetList', () => {
    test('shows each planet with how to see it', () => {
        render(<PlanetList planets={PLANETS} />);

        const items = screen.getAllByRole('listitem');
        expect(items).toHaveLength(2);
        expect(within(items[0]).getByText('Júpiter')).toBeInTheDocument();
        expect(within(items[0]).getByText('a olho nu')).toBeInTheDocument();
        expect(within(items[1]).getByText('Urano')).toBeInTheDocument();
        expect(within(items[1]).getByText('com telescópio')).toBeInTheDocument();
    });

    test('says so when no planet is above the horizon', () => {
        render(<PlanetList planets={[]} />);

        expect(screen.getByText('Nenhum planeta acima do horizonte agora.')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });
});
