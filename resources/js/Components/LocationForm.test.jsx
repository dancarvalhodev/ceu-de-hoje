import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import LocationForm from './LocationForm';

// A small useForm that keeps the data in React state, enough to see the fields change
vi.mock('@inertiajs/react', async () => {
    const { useState } = await import('react');

    return {
        useForm: (initialData) => {
            const [data, setState] = useState(initialData);

            function setData(keyOrUpdater, value) {
                if (typeof keyOrUpdater === 'function') {
                    setState(keyOrUpdater);
                    return;
                }
                setState((previous) => ({ ...previous, [keyOrUpdater]: value }));
            }

            return { data, setData, submit: vi.fn(), processing: false, errors: {} };
        },
    };
});

const EMPTY_LOCATION = { name: '', latitude: '', longitude: '', timezone: 'America/Sao_Paulo' };

function renderForm() {
    render(
        <LocationForm
            location={EMPTY_LOCATION}
            timezones={['America/Sao_Paulo']}
            action="/locations"
            method="post"
            submitLabel="Cadastrar"
        />,
    );
}

function fakeGeolocation(getCurrentPosition) {
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
}

describe('LocationForm', () => {
    afterEach(() => {
        delete navigator.geolocation;
    });

    test('"Usar minha localização" fills latitude and longitude with six decimals', () => {
        fakeGeolocation((onSuccess) => onSuccess({ coords: { latitude: -23.5505199, longitude: -46.6333094 } }));
        renderForm();

        fireEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

        expect(screen.getByLabelText('Latitude')).toHaveValue(-23.55052);
        expect(screen.getByLabelText('Longitude')).toHaveValue(-46.633309);
        expect(screen.getByRole('status')).toHaveTextContent('Localização preenchida.');
    });

    test('a denied permission explains what to check', () => {
        fakeGeolocation((onSuccess, onError) => onError());
        renderForm();

        fireEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

        expect(screen.getByLabelText('Latitude')).toHaveValue(null);
        expect(screen.getByRole('status')).toHaveTextContent('Confira a permissão do navegador.');
    });

    test('a browser without geolocation says so', () => {
        renderForm();

        fireEvent.click(screen.getByRole('button', { name: 'Usar minha localização' }));

        expect(screen.getByRole('status')).toHaveTextContent('Seu navegador não informa a localização.');
    });
});
