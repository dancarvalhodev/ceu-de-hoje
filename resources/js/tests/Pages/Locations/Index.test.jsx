import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { router } from '@inertiajs/react';
import { confirmDelete } from '../../../lib/confirmDelete';
import Index from '../../../Pages/Locations/Index';

vi.mock('@inertiajs/react', () => ({
    router: { delete: vi.fn() },
    Link: ({ href, className, children }) => <a href={href} className={className}>{children}</a>,
}));

vi.mock('../../../lib/confirmDelete', () => ({
    confirmDelete: vi.fn(),
}));

const LOCATION = {
    id: 3,
    name: 'Sítio em Cunha',
    latitude: -23.074,
    longitude: -44.959,
    timezone: 'America/Sao_Paulo',
    editUrl: '/locations/3/edit',
    destroyUrl: '/locations/3',
};

describe('Locations/Index', () => {
    afterEach(() => {
        vi.clearAllMocks();
    });

    test('confirming the dialog deletes the location', async () => {
        confirmDelete.mockResolvedValue(true);
        render(<Index locations={[LOCATION]} createUrl="/locations/create" />);

        fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

        expect(confirmDelete).toHaveBeenCalledWith('Sítio em Cunha');
        await waitFor(() => expect(router.delete).toHaveBeenCalledWith('/locations/3'));
    });

    test('cancelling the dialog keeps the location', async () => {
        confirmDelete.mockResolvedValue(false);
        render(<Index locations={[LOCATION]} createUrl="/locations/create" />);

        fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

        await waitFor(() => expect(confirmDelete).toHaveBeenCalled());
        expect(router.delete).not.toHaveBeenCalled();
    });

    test('without locations it says there is none yet', () => {
        render(<Index locations={[]} createUrl="/locations/create" />);

        expect(screen.getByText('Você ainda não cadastrou nenhum lugar de onde observa o céu.')).toBeInTheDocument();
    });
});
