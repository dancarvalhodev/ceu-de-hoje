import { describe, expect, test } from 'vitest';
import { findNight, visiblePlanets } from './visiblePlanets';

// Reference values from JPL Horizons (https://ssd.jpl.nasa.gov/horizons/), observer at
// São Paulo (-23.55, -46.63, 0 m), refracted apparent elevation, night of 2025-01-13.
const SAO_PAULO = { latitude: -23.55, longitude: -46.63 };
const SUNSET = new Date('2025-01-13T21:59:00Z');
const SUNRISE = new Date('2025-01-14T08:33:00Z');

const AFTERNOON = new Date('2025-01-13T18:00:00Z');
const AFTER_MIDNIGHT = new Date('2025-01-14T05:00:00Z');

function minutesBetween(first, second) {
    return Math.abs(first.getTime() - second.getTime()) / 60000;
}

describe('findNight', () => {
    test('in the afternoon, the night starts at the next sunset', () => {
        const night = findNight(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTERNOON);

        expect(minutesBetween(night.start, SUNSET)).toBeLessThanOrEqual(2);
        expect(minutesBetween(night.end, SUNRISE)).toBeLessThanOrEqual(2);
    });

    test('after midnight, the night started at yesterday\'s sunset', () => {
        const night = findNight(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTER_MIDNIGHT);

        expect(minutesBetween(night.start, SUNSET)).toBeLessThanOrEqual(2);
        expect(minutesBetween(night.end, SUNRISE)).toBeLessThanOrEqual(2);
    });
});

describe('visiblePlanets', () => {
    test('lists the planets that reach 10 degrees during the night', () => {
        const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTERNOON);

        const names = planets.map((planet) => planet.name);
        expect(names).toEqual(['Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno']);
    });

    test.each([
        ['Jupiter', 44.78],
        ['Mars', 41.53],
    ])('the highest altitude of %s matches JPL Horizons', (body, expected) => {
        const planets = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTERNOON);

        const planet = planets.find((candidate) => candidate.body === body);
        expect(Math.abs(planet.maxAltitude - expected)).toBeLessThanOrEqual(0.5);
    });

    test('gives the same answer in the afternoon and after midnight of the same night', () => {
        const afternoon = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTERNOON);
        const afterMidnight = visiblePlanets(SAO_PAULO.latitude, SAO_PAULO.longitude, AFTER_MIDNIGHT);

        expect(afterMidnight.map((planet) => planet.body)).toEqual(afternoon.map((planet) => planet.body));
    });
});
