import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { usePage } from '@inertiajs/react';
import Layout from './Layout';

vi.mock('@inertiajs/react', () => ({
    usePage: vi.fn(),
    Link: ({ href, className, children, 'aria-current': ariaCurrent }) => (
        <a href={href} className={className} aria-current={ariaCurrent}>{children}</a>
    ),
}));

const URLS = {
    home: 'http://localhost',
    sky: 'http://localhost/sky',
    locations: 'http://localhost/locations',
    login: 'http://localhost/login',
    register: 'http://localhost/register',
    logout: 'http://localhost/logout',
};

function renderLayout({ url = '/sky', score } = {}) {
    usePage.mockReturnValue({
        url,
        props: { auth: { user: { name: 'Ana' } }, flash: { status: null }, urls: URLS, score },
    });

    return render(<Layout><p>Conteúdo</p></Layout>);
}

describe('Layout', () => {
    beforeEach(() => {
        usePage.mockReset();
    });

    test.each([
        [8.4, 'sky-good'],
        [5, 'sky-fair'],
        [2, 'sky-poor'],
        [undefined, 'sky-good'],
    ])('with a score of %s only the %s background is visible', (score, visibleClass) => {
        const { container } = renderLayout({ score });

        for (const className of ['sky-good', 'sky-fair', 'sky-poor']) {
            const layer = container.querySelector(`.${className}`);
            if (className === visibleClass) {
                expect(layer).toHaveClass('opacity-100');
            } else {
                expect(layer).toHaveClass('opacity-0');
            }
        }
    });

    test('the menu marks the current page', () => {
        renderLayout({ url: '/sky?location=3' });

        expect(screen.getByRole('link', { name: 'Céu agora' })).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: 'Meus locais' })).not.toHaveAttribute('aria-current');
    });

    test('a page under the locations section marks "Meus locais"', () => {
        renderLayout({ url: '/locations/3/edit' });

        expect(screen.getByRole('link', { name: 'Meus locais' })).toHaveAttribute('aria-current', 'page');
    });
});
