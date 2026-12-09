import { Body, Equator, Horizon, Observer, SearchRiseSet } from 'astronomy-engine';

const MINIMUM_ALTITUDE = 10;
const STEP_MINUTES = 10;

const PLANETS = [
    { body: Body.Mercury, name: 'Mercúrio' },
    { body: Body.Venus, name: 'Vênus' },
    { body: Body.Mars, name: 'Marte' },
    { body: Body.Jupiter, name: 'Júpiter' },
    { body: Body.Saturn, name: 'Saturno' },
    { body: Body.Uranus, name: 'Urano' },
    { body: Body.Neptune, name: 'Netuno' },
];

const RISE = 1;
const SET = -1;

export function findNight(latitude, longitude, date) {
    const observer = new Observer(latitude, longitude, 0);

    const lastSunset = SearchRiseSet(Body.Sun, observer, SET, date, -1);
    const lastSunrise = SearchRiseSet(Body.Sun, observer, RISE, date, -1);
    if (lastSunset === null || lastSunrise === null) {
        return null;
    }

    let sunset = lastSunset;
    const sunIsUp = lastSunrise.date > lastSunset.date;
    if (sunIsUp) {
        sunset = SearchRiseSet(Body.Sun, observer, SET, date, 1);
    }
    if (sunset === null) {
        return null;
    }

    const sunrise = SearchRiseSet(Body.Sun, observer, RISE, sunset, 1);
    if (sunrise === null) {
        return null;
    }

    return { start: sunset.date, end: sunrise.date };
}

export function visiblePlanets(latitude, longitude, date) {
    const night = findNight(latitude, longitude, date);
    if (night === null) {
        return [];
    }

    const observer = new Observer(latitude, longitude, 0);
    const visible = [];

    for (const planet of PLANETS) {
        const maxAltitude = highestAltitude(planet.body, observer, night);
        if (maxAltitude >= MINIMUM_ALTITUDE) {
            visible.push({ body: planet.body, name: planet.name, maxAltitude });
        }
    }

    return visible;
}

function highestAltitude(body, observer, night) {
    const step = STEP_MINUTES * 60 * 1000;
    let highest = -90;

    for (let time = night.start.getTime(); time <= night.end.getTime(); time += step) {
        const altitude = altitudeAt(body, observer, new Date(time));
        if (altitude > highest) {
            highest = altitude;
        }
    }

    return highest;
}

function altitudeAt(body, observer, date) {
    const position = Equator(body, date, observer, true, true);
    const sky = Horizon(date, observer, position.ra, position.dec, 'normal');

    return sky.altitude;
}
