export default function MoonPhase({ name, illumination }) {
    const formattedIllumination = illumination.toLocaleString('pt-BR', {
        style: 'percent',
        maximumFractionDigits: 0,
    });

    return (
        <div className="rounded border border-slate-800 p-4">
            <dt className="text-sm text-slate-400">Lua</dt>
            <dd className="mt-1 text-2xl font-semibold">{name}</dd>
            <dd className="text-sm text-slate-400">{formattedIllumination} iluminada</dd>
        </div>
    );
}
