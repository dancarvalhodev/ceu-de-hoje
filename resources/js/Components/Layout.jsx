import { Link, usePage } from '@inertiajs/react';
import { skyBand } from '../lib/skyBand';
import MenuLink from './MenuLink';

// Full class names, never built from strings: Tailwind only finds classes written out in the code
const BACKGROUNDS = [
    { band: 'good', className: 'sky-good' },
    { band: 'fair', className: 'sky-fair' },
    { band: 'poor', className: 'sky-poor' },
];

export default function Layout({ children }) {
    const page = usePage();
    const { auth, flash, urls, score } = page.props;
    const currentUrl = page.url;
    const band = skyBand(score);

    return (
        <>
            <div aria-hidden="true" className="fixed inset-0 -z-10">
                {BACKGROUNDS.map((background) => {
                    let visibility = 'opacity-0';
                    if (background.band === band) {
                        visibility = 'opacity-100';
                    }

                    return (
                        <div
                            key={background.band}
                            className={`absolute inset-0 transition-opacity duration-600 motion-reduce:transition-none ${background.className} ${visibility}`}
                        />
                    );
                })}
            </div>

            <header>
                <nav className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:py-5">
                    <Link href={urls.home} className="py-2 text-lg font-extrabold">Céu de Hoje</Link>

                    <div className="flex flex-wrap items-center gap-x-1 text-sm font-semibold">
                        {auth.user === null && (
                            <>
                                <MenuLink href={urls.login} currentUrl={currentUrl}>Entrar</MenuLink>
                                <MenuLink href={urls.register} currentUrl={currentUrl}>Criar conta</MenuLink>
                            </>
                        )}

                        {auth.user !== null && (
                            <>
                                <MenuLink href={urls.sky} currentUrl={currentUrl}>Céu agora</MenuLink>
                                <MenuLink href={urls.locations} currentUrl={currentUrl}>Meus locais</MenuLink>
                                <Link href={urls.logout} method="post" as="button" className="rounded-full px-3 py-2 hover:underline">
                                    Sair
                                </Link>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
                {flash.status && (
                    <p className="mb-6 rounded border border-emerald-700 bg-emerald-950 px-4 py-2 text-sm text-emerald-300">
                        {flash.status}
                    </p>
                )}

                {children}
            </main>
        </>
    );
}
