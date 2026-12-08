import { Link, router } from '@inertiajs/react';

export default function Index({ locations, createUrl }) {
    function destroy(location) {
        if (!window.confirm('Excluir este local?')) {
            return;
        }

        router.delete(location.destroyUrl);
    }

    return (
        <>
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Seus locais</h1>
                <Link href={createUrl} className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500">
                    Novo local
                </Link>
            </div>

            {locations.length === 0 && (
                <p className="mt-6 text-slate-300">Você ainda não cadastrou nenhum lugar de onde observa o céu.</p>
            )}

            {locations.length > 0 && (
                <ul className="mt-6 divide-y divide-slate-800">
                    {locations.map((location) => (
                        <li key={location.id} className="flex items-center justify-between py-3">
                            <div>
                                <p className="font-semibold">{location.name}</p>
                                <p className="text-sm text-slate-400">
                                    {location.latitude}, {location.longitude} · {location.timezone}
                                </p>
                            </div>

                            <div className="flex items-center gap-4 text-sm">
                                <Link href={location.editUrl} className="hover:underline">Editar</Link>
                                <button type="button" onClick={() => destroy(location)} className="text-red-400 hover:underline">
                                    Excluir
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
