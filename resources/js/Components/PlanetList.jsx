export default function PlanetList({ planets }) {
    return (
        <section className="rounded border border-slate-800 p-4">
            <h2 className="text-sm text-slate-400">Planetas no céu agora</h2>

            {planets.length === 0 && (
                <p className="mt-2 text-slate-300">Nenhum planeta acima do horizonte agora.</p>
            )}

            {planets.length > 0 && (
                <ul className="mt-2 divide-y divide-slate-800">
                    {planets.map((planet) => (
                        <li key={planet.body} className="flex items-center justify-between gap-4 py-2">
                            <span className="font-semibold">{planet.name}</span>
                            <span className="text-sm text-slate-400">
                                {planet.nakedEye ? 'a olho nu' : 'com telescópio'}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
