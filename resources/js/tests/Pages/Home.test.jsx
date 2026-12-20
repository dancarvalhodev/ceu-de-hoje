import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { usePage } from '@inertiajs/react';
import Home from '../../Pages/Home';

vi.mock('@inertiajs/react', () => ({
    usePage: vi.fn(),
    Link: ({ href, className, children }) => <a href={href} className={className}>{children}</a>,
}));

const URLS = {
    home: 'http://localhost',
    sky: 'http://localhost/sky',
    locations: 'http://localhost/locations',
    login: 'http://localhost/login',
    register: 'http://localhost/register',
    logout: 'http://localhost/logout',
};

function renderHome(user) {
    usePage.mockReturnValue({ props: { auth: { user }, urls: URLS } });

    return render(<Home />);
}

describe('Home', () => {
    beforeEach(() => {
        usePage.mockReset();
    });

    test('a guest is invited to create an account or log in', () => {
        renderHome(null);

        expect(screen.getByRole('link', { name: 'Criar conta grátis' })).toHaveAttribute('href', URLS.register);
        expect(screen.getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute('href', URLS.login);
        expect(screen.queryByRole('link', { name: 'Ver o céu agora' })).not.toBeInTheDocument();
    });

    test('a logged in user goes straight to the sky and their locations', () => {
        renderHome({ name: 'Ana' });

        expect(screen.getByRole('link', { name: 'Ver o céu agora' })).toHaveAttribute('href', URLS.sky);
        expect(screen.getByRole('link', { name: 'Meus locais' })).toHaveAttribute('href', URLS.locations);
        expect(screen.queryByRole('link', { name: 'Criar conta grátis' })).not.toBeInTheDocument();
    });

    test('it explains the three score bands', () => {
        renderHome(null);

        expect(screen.getByText('Céu bom')).toBeInTheDocument();
        expect(screen.getByText('Razoável')).toBeInTheDocument();
        expect(screen.getByText('Céu ruim')).toBeInTheDocument();
    });
});
