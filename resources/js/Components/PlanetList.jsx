const VISIBILITY_LABELS = {
    'naked-eye': 'a olho nu',
    telescope: 'com telescópio',
    none: 'não visível de nenhuma forma',
};

export default function PlanetList({ planets }) {
    return (
        <section className="rounded border border-slate-800 p-4">
            <h2 className="text-sm text-slate-400">Planetas no céu agora</h2>

            <p className="mt-2 rounded border border-sky-800 bg-sky-950 px-3 py-2 text-sm text-sky-200">
                Esta lista é uma estimativa. Um planeta conta como visível quando está a pelo menos 10°
                acima do horizonte, mais ou menos um punho fechado com o braço esticado. O app sabe se o
                sol já se pôs, mas não considera o crepúsculo: logo depois do pôr do sol o céu ainda está
                claro, e os planetas demoram alguns minutos para aparecer. Nuvens, prédios, árvores e a
                luz da cidade também podem atrapalhar.
            </p>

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
