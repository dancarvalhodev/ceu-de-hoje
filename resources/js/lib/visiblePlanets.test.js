import { describe, expect, test } from 'vitest';
import { visiblePlanets } from './visiblePlanets';

// Reference values from JPL Horizons (https://ssd.jpl.nasa.gov/horizons/), observer at
// São Paulo (-23.55, -46.63, 0 m), refracted apparent elevation.
const SAO_PAULO = { latitude: -23.55, longitude: -46.63 };
const AFTERNOON = new Date('2025-01-13T18:00:00Z');
const EVENING = new Date('2025-01-14T01:00:00Z');

function visibilityAt(date) {
    const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, date);

    return planets.map((planet) => [planet.name, planet.visibility]);
}

describe('visiblePlanets', () => {
    test('in daylight the planets 10 degrees or more up need a telescope, and come first', () => {
        // Uranus is at 6.5 degrees, still too low.
        expect(visibilityAt(AFTERNOON)).toEqual([
            ['Mercúrio', 'telescope'],
            ['Vênus', 'telescope'],
            ['Saturno', 'telescope'],
            ['Netuno', 'telescope'],
            ['Marte', 'none'],
            ['Júpiter', 'none'],
            ['Urano', 'none'],
        ]);
    });

    test('at night the bright planets are naked eye, but Uranus still needs a telescope', () => {
        // Neptune is at 6.6 degrees, already too low.
        expect(visibilityAt(EVENING)).toEqual([
            ['Marte', 'naked-eye'],
            ['Júpiter', 'naked-eye'],
            ['Urano', 'telescope'],
            ['Mercúrio', 'none'],
            ['Vênus', 'none'],
            ['Saturno', 'none'],
            ['Netuno', 'none'],
        ]);
    });

    test.each([
        ['Jupiter', 43.42],
        ['Mars', 29.23],
    ])('the altitude of %s matches JPL Horizons', (body, expected) => {
        const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, EVENING);
        const planet = planets.find((candidate) => candidate.body === body);

        expect(Math.abs(planet.altitude - expected)).toBeLessThanOrEqual(0.5);
    });
});
