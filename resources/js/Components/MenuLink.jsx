import { Link } from '@inertiajs/react';

function isCurrentPage(href, currentUrl) {
    const linkPath = new URL(href, window.location.origin).pathname;
    const currentPath = currentUrl.split('?')[0];

    return currentPath === linkPath || currentPath.startsWith(linkPath + '/');
}

export default function MenuLink({ href, currentUrl, children }) {
    const current = isCurrentPage(href, currentUrl);

    let className = 'rounded-full px-3 py-3 hover:underline';
    if (current) {
        className = 'glass rounded-full px-3 py-3';
    }

    return (
        <Link href={href} className={className} aria-current={current ? 'page' : undefined}>
            {children}
        </Link>
    );
}
