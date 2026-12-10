import MoonIcon from './icons/MoonIcon';

export default function MoonPhase({ name, illumination }) {
    const formattedIllumination = illumination.toLocaleString('pt-BR', {
        style: 'percent',
        maximumFractionDigits: 0,
    });

    return (
        <div className="glass rounded-card p-5">
            <MoonIcon />
            <dt className="mt-3 text-sm text-haze">Lua</dt>
            <dd className="mt-1 text-xl font-semibold">{name}</dd>
            <dd className="text-sm text-mist">{formattedIllumination} iluminada</dd>
        </div>
    );
}
