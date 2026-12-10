const VISIBILITY_LABELS = {
    'naked-eye': 'a olho nu',
    telescope: 'com telescópio',
    none: 'não visível de nenhuma forma',
};

export default function PlanetList({ planets }) {
    return (
        <section className="rounded border border-slate-800 p-4">
            <h2 className="text-sm text-slate-400">Planetas no céu agora</h2>

            <ul className="mt-2 divide-y divide-slate-800">
                {planets.map((planet) => {
                    let color = 'text-slate-100';
                    if (planet.visibility === 'none') {
                        color = 'text-slate-500';
                    }

                    return (
                        <li key={planet.body} className={`flex items-center justify-between gap-4 py-2 ${color}`}>
                            <span className="font-semibold">{planet.name}</span>
                            <span className="text-right text-sm">{VISIBILITY_LABELS[planet.visibility]}</span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
