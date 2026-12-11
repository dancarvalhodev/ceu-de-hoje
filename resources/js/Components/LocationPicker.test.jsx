import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { router } from '@inertiajs/react';
import LocationPicker from './LocationPicker';

vi.mock('@inertiajs/react', () => ({
    router: { get: vi.fn() },
}));

const LOCATIONS = [
    { id: 1, name: 'São Paulo' },
    { id: 2, name: 'Sítio em Cunha' },
];

describe('LocationPicker', () => {
    test('starts on the selected location', () => {
        render(<LocationPicker locations={LOCATIONS} selectedId={2} skyUrl="/sky" />);

        expect(screen.getByLabelText('Local')).toHaveValue('2');
    });

    test('choosing another location visits the sky page with it in the URL', () => {
        render(<LocationPicker locations={LOCATIONS} selectedId={1} skyUrl="/sky" />);

        fireEvent.change(screen.getByLabelText('Local'), { target: { value: '2' } });

        expect(router.get).toHaveBeenCalledWith('/sky', { location: '2' }, { preserveScroll: true });
    });
});
