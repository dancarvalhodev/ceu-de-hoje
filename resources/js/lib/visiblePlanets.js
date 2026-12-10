import { Body, Equator, Horizon, Observer } from 'astronomy-engine';

const MINIMUM_ALTITUDE = 10;

const PLANETS = [
    { body: Body.Mercury, name: 'Mercúrio', brightEnoughForNakedEye: true },
    { body: Body.Venus, name: 'Vênus', brightEnoughForNakedEye: true },
    { body: Body.Mars, name: 'Marte', brightEnoughForNakedEye: true },
    { body: Body.Jupiter, name: 'Júpiter', brightEnoughForNakedEye: true },
    { body: Body.Saturn, name: 'Saturno', brightEnoughForNakedEye: true },
    { body: Body.Uranus, name: 'Urano', brightEnoughForNakedEye: false },
    { body: Body.Neptune, name: 'Netuno', brightEnoughForNakedEye: false },
];

export function visiblePlanets(latitude, longitude, date) {
    const observer = new Observer(latitude, longitude, 0);
    const isNight = altitudeAt(Body.Sun, observer, date) < 0;
    const visible = [];
    const hidden = [];

    for (const planet of PLANETS) {
        const altitude = altitudeAt(planet.body, observer, date);
        const result = { body: planet.body, name: planet.name, altitude, visibility: 'none' };

        if (altitude < MINIMUM_ALTITUDE) {
            hidden.push(result);
            continue;
        }

        result.visibility = 'telescope';
        if (isNight && planet.brightEnoughForNakedEye) {
            result.visibility = 'naked-eye';
        }
        visible.push(result);
    }

    return [...visible, ...hidden];
}

function altitudeAt(body, observer, date) {
    const position = Equator(body, date, observer, true, true);
    const sky = Horizon(date, observer, position.ra, position.dec, 'normal');

    return sky.altitude;
}
