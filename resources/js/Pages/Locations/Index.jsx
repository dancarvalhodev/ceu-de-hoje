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
            <div className="flex flex-wrap items-center justify-between gap-4">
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
                        <li key={location.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold">{location.name}</p>
                                <p className="text-sm break-words text-slate-400">
                                    {location.latitude}, {location.longitude} · {location.timezone}
                                </p>
                            </div>

                            <div className="flex items-center gap-6 text-sm sm:gap-4">
                                <Link href={location.editUrl} className="py-2 hover:underline">Editar</Link>
                                <button type="button" onClick={() => destroy(location)} className="py-2 text-red-400 hover:underline">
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
