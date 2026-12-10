import { useState } from 'react';
import { useForm } from '@inertiajs/react';

function browserTimezone(timezones, fallback) {
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (timezones.includes(detected)) {
        return detected;
    }

    return fallback;
}

export default function LocationForm({ location, timezones, action, method, submitLabel, detectTimezone = false }) {
    let initialTimezone = location.timezone;
    if (detectTimezone) {
        initialTimezone = browserTimezone(timezones, location.timezone);
    }

    const { data, setData, submit, processing, errors } = useForm({ ...location, timezone: initialTimezone });
    const [geolocationStatus, setGeolocationStatus] = useState('');

    function handleSubmit(event) {
        event.preventDefault();
        submit(method, action);
    }

    function fillWithCurrentPosition() {
        if (!('geolocation' in navigator)) {
            setGeolocationStatus('Seu navegador não informa a localização.');
            return;
        }

        setGeolocationStatus('Buscando sua localização...');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                // The callback runs later, so it builds on the latest data, not the data from the click
                setData((previous) => ({
                    ...previous,
                    latitude: position.coords.latitude.toFixed(6),
                    longitude: position.coords.longitude.toFixed(6),
                    timezone: browserTimezone(timezones, previous.timezone),
                }));
                setGeolocationStatus('Localização preenchida.');
            },
            () => {
                setGeolocationStatus('Não foi possível obter a localização. Confira a permissão do navegador.');
            },
        );
    }

    return (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm text-haze">Nome</label>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    required
                    autoFocus
                    placeholder="Ex.: Sítio em Cunha"
                    className="field"
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="latitude" className="block text-sm text-haze">Latitude</label>
                    <input
                        id="latitude"
                        type="number"
                        step="any"
                        min="-90"
                        max="90"
                        value={data.latitude}
                        onChange={(event) => setData('latitude', event.target.value)}
                        required
                        placeholder="-23.074"
                        className="field"
                    />
                    {errors.latitude && <p className="field-error">{errors.latitude}</p>}
                </div>

                <div>
                    <label htmlFor="longitude" className="block text-sm text-haze">Longitude</label>
                    <input
                        id="longitude"
                        type="number"
                        step="any"
                        min="-180"
                        max="180"
                        value={data.longitude}
                        onChange={(event) => setData('longitude', event.target.value)}
                        required
                        placeholder="-44.959"
                        className="field"
                    />
                    {errors.longitude && <p className="field-error">{errors.longitude}</p>}
                </div>
            </div>

            <div>
                <button type="button" onClick={fillWithCurrentPosition} className="py-3 text-sm font-semibold underline">
                    Usar minha localização
                </button>
                <p className="mt-1 text-sm text-mist">{geolocationStatus}</p>
            </div>

            <div>
                <label htmlFor="timezone" className="block text-sm text-haze">Fuso horário</label>
                <select
                    id="timezone"
                    value={data.timezone}
                    onChange={(event) => setData('timezone', event.target.value)}
                    required
                    className="field"
                >
                    {timezones.map((timezone) => (
                        <option key={timezone} value={timezone} className="bg-dusk-night">{timezone}</option>
                    ))}
                </select>
                {errors.timezone && <p className="field-error">{errors.timezone}</p>}
            </div>

            <button type="submit" disabled={processing} className="button-primary">
                {submitLabel}
            </button>
        </form>
    );
}
