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
        <form onSubmit={handleSubmit} className="mt-6 max-w-md space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm">Nome</label>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    required
                    autoFocus
                    placeholder="Ex.: Sítio em Cunha"
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                />
                {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="latitude" className="block text-sm">Latitude</label>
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
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                    />
                    {errors.latitude && <p className="mt-1 text-sm text-red-400">{errors.latitude}</p>}
                </div>

                <div>
                    <label htmlFor="longitude" className="block text-sm">Longitude</label>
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
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                    />
                    {errors.longitude && <p className="mt-1 text-sm text-red-400">{errors.longitude}</p>}
                </div>
            </div>

            <div>
                <button type="button" onClick={fillWithCurrentPosition} className="py-2 text-sm text-indigo-400 hover:underline">
                    Usar minha localização
                </button>
                <p className="mt-1 text-sm text-slate-400">{geolocationStatus}</p>
            </div>

            <div>
                <label htmlFor="timezone" className="block text-sm">Fuso horário</label>
                <select
                    id="timezone"
                    value={data.timezone}
                    onChange={(event) => setData('timezone', event.target.value)}
                    required
                    className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                >
                    {timezones.map((timezone) => (
                        <option key={timezone} value={timezone}>{timezone}</option>
                    ))}
                </select>
                {errors.timezone && <p className="mt-1 text-sm text-red-400">{errors.timezone}</p>}
            </div>

            <button
                type="submit"
                disabled={processing}
                className="w-full rounded bg-indigo-600 px-4 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-50 sm:w-auto sm:py-2"
            >
                {submitLabel}
            </button>
        </form>
    );
}
