import { describe, expect, test } from 'vitest';
import { visiblePlanets } from './visiblePlanets';

// Reference values from JPL Horizons (https://ssd.jpl.nasa.gov/horizons/), observer at
// São Paulo (-23.55, -46.63, 0 m), refracted apparent elevation.
const SAO_PAULO = { latitude: -23.55, longitude: -46.63 };
const AFTERNOON = new Date('2025-01-13T18:00:00Z');
const EVENING = new Date('2025-01-14T01:00:00Z');

function planetsAt(date) {
    return visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, date);
}

describe('visiblePlanets', () => {
    test('in the afternoon it lists the planets 10 degrees or more above the horizon', () => {
        const names = planetsAt(AFTERNOON).map((planet) => planet.name);

        // Uranus is at 6.5 degrees, still too low.
        expect(names).toEqual(['Mercúrio', 'Vênus', 'Saturno', 'Netuno']);
    });

    test('in daylight every planet needs a telescope', () => {
        const nakedEye = planetsAt(AFTERNOON).filter((planet) => planet.nakedEye);

        expect(nakedEye).toEqual([]);
    });

    test('in the evening it lists the planets 10 degrees or more above the horizon', () => {
        const names = planetsAt(EVENING).map((planet) => planet.name);

        // Neptune is at 6.6 degrees, already too low.
        expect(names).toEqual(['Marte', 'Júpiter', 'Urano']);
    });

    test('at night the bright planets are naked eye, but Uranus still needs a telescope', () => {
        const nakedEye = Object.fromEntries(planetsAt(EVENING).map((planet) => [planet.name, planet.nakedEye]));

        expect(nakedEye).toEqual({ Marte: true, Júpiter: true, Urano: false });
    });

    test.each([
        ['Jupiter', 43.42],
        ['Mars', 29.23],
    ])('the altitude of %s matches JPL Horizons', (body, expected) => {
        const planet = planetsAt(EVENING).find((candidate) => candidate.body === body);

        expect(Math.abs(planet.altitude - expected)).toBeLessThanOrEqual(0.5);
    });
});
