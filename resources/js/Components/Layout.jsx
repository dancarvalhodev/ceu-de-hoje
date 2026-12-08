import { Link, usePage } from '@inertiajs/react';

export default function Layout({ children }) {
    const { auth, flash, urls } = usePage().props;

    return (
        <>
            <header className="border-b border-slate-800">
                <nav className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
                    <Link href={urls.home} className="text-lg font-semibold">Céu de Hoje</Link>

                    <div className="flex items-center gap-4 text-sm">
                        {auth.user === null && (
                            <>
                                <Link href={urls.login} className="hover:underline">Entrar</Link>
                                <Link href={urls.register} className="hover:underline">Criar conta</Link>
                            </>
                        )}

                        {auth.user !== null && (
                            <>
                                <Link href={urls.sky} className="hover:underline">Céu agora</Link>
                                <Link href={urls.locations} className="hover:underline">Meus locais</Link>
                                <Link href={urls.logout} method="post" as="button" className="hover:underline">
                                    Sair
                                </Link>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-10">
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
