import { Link } from '@inertiajs/react';
import ScoreCard from '../Components/ScoreCard';

export default function Sky({ locations, location, score, cloudCover, moon, skyUrl, createLocationUrl }) {
    if (locations.length === 0) {
        return (
            <>
                <h1 className="text-2xl font-bold">Céu agora</h1>

                <p className="mt-6 text-slate-300">
                    Você ainda não cadastrou nenhum lugar de onde observa o céu.{' '}
                    <Link href={createLocationUrl} className="text-indigo-400 hover:underline">Cadastrar um local</Link>
                </p>
            </>
        );
    }

    return (
        <>
            <h1 className="text-2xl font-bold">Céu agora</h1>

            <form method="GET" action={skyUrl} className="mt-6 flex items-end gap-2">
                <div className="flex-1">
                    <label htmlFor="location" className="block text-sm">Local</label>
                    <select
                        id="location"
                        name="location"
                        defaultValue={location.id}
                        className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
                    >
                        {locations.map((option) => (
                            <option key={option.id} value={option.id}>{option.name}</option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-sm font-semibold hover:bg-indigo-500">
                    Ver
                </button>
            </form>

            {score === null && (
                <p className="mt-8 rounded border border-amber-700 bg-amber-950 px-4 py-3 text-amber-300">
                    Previsão indisponível agora, tente de novo em alguns minutos.
                </p>
            )}

            {score !== null && (
                <div className="mt-8">
                    <ScoreCard score={score} />
                </div>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-4">
                {cloudCover !== null && (
                    <div className="rounded border border-slate-800 p-4">
                        <dt className="text-sm text-slate-400">Nuvens agora</dt>
                        <dd className="mt-1 text-2xl font-semibold">{cloudCover}%</dd>
                    </div>
                )}
                <div className="rounded border border-slate-800 p-4">
                    <dt className="text-sm text-slate-400">Lua</dt>
                    <dd className="mt-1 text-2xl font-semibold">{moon.name}</dd>
                    <dd className="text-sm text-slate-400">{Math.round(moon.illumination * 100)}% iluminada</dd>
                </div>
            </dl>
        </>
    );
}
