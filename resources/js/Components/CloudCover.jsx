import CloudIcon from './icons/CloudIcon';

function cloudLabel(cloudCover) {
    if (cloudCover <= 10) {
        return 'Céu limpo';
    }

    if (cloudCover <= 30) {
        return 'Poucas';
    }

    if (cloudCover <= 70) {
        return 'Parcial';
    }

    return 'Nublado';
}

export default function CloudCover({ cloudCover }) {
    return (
        <div className="glass rounded-card p-5">
            <CloudIcon />
            <dt className="mt-3 text-sm text-haze">Nuvens agora</dt>
            <dd className="mt-1 text-xl font-semibold">{cloudLabel(cloudCover)}</dd>
            <dd className="text-sm text-mist">{cloudCover}% do céu</dd>
        </div>
    );
}
