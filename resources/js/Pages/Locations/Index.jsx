import { Link, router } from '@inertiajs/react';
import { confirmDelete } from '../../lib/confirmDelete';

export default function Index({ locations, createUrl }) {
    async function destroy(location) {
        const confirmed = await confirmDelete(location.name);
        if (!confirmed) {
            return;
        }

        router.delete(location.destroyUrl);
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-extrabold">Seus locais</h1>
                <Link href={createUrl} className="button-primary text-center text-sm">
                    Novo local
                </Link>
            </div>

            {locations.length === 0 && (
                <p className="glass mt-6 rounded-card p-5 text-mist">Você ainda não cadastrou nenhum lugar de onde observa o céu.</p>
            )}

            {locations.length > 0 && (
                <ul className="glass mt-6 divide-y divide-white/15 rounded-card px-5">
                    {locations.map((location) => (
                        <li key={location.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold">{location.name}</p>
                                <p className="text-sm break-words text-haze">
                                    {location.latitude}, {location.longitude} · {location.timezone}
                                </p>
                            </div>

                            <div className="flex items-center gap-6 text-sm font-semibold sm:gap-4">
                                <Link href={location.editUrl} className="py-3 hover:underline">Editar</Link>
                                <button type="button" onClick={() => destroy(location)} className="py-3 text-red-200 hover:underline">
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
