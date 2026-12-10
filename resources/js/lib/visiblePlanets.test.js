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

    test('when no planet is 10 degrees up, all seven are listed as not visible', () => {
        // Mercury at 7.17 and Mars at 7.53 degrees, the closest ones.
        const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, new Date('2025-01-15T08:00:00Z'));

        expect(planets).toHaveLength(7);
        expect(planets.every((planet) => planet.visibility === 'none')).toBe(true);
    });

    test.each([
        // Sun at -2.83 degrees, Mercury at 11.92.
        ['2025-01-14T08:20:00Z', 'naked-eye'],
        // Sun at 2.07 degrees, Mercury at 17.27.
        ['2025-01-14T08:45:00Z', 'telescope'],
    ])('at %s, with Mercury up, sunrise turns it into %s', (instant, expected) => {
        const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, new Date(instant));
        const mercury = planets.find((planet) => planet.body === 'Mercury');

        expect(mercury.visibility).toBe(expected);
    });

    test('works in the northern hemisphere', () => {
        // Lisbon (38.72, -9.14). Saturn at 9.21 and Venus at 5.46 degrees are just too low.
        const planets = visiblePlanets(38.72, -9.14, new Date('2025-01-13T21:00:00Z'));

        expect(planets.map((planet) => [planet.name, planet.visibility])).toEqual([
            ['Marte', 'naked-eye'],
            ['Júpiter', 'naked-eye'],
            ['Urano', 'telescope'],
            ['Netuno', 'telescope'],
            ['Mercúrio', 'none'],
            ['Vênus', 'none'],
            ['Saturno', 'none'],
        ]);
    });
});
