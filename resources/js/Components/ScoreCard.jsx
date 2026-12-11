import { skyBand } from '../lib/skyBand';

const BAND_LABELS = {
    good: 'Céu bom para observar',
    fair: 'Céu razoável',
    poor: 'Céu ruim para observar',
};

export default function ScoreCard({ score }) {
    const formattedScore = score.toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });
    const bandLabel = BAND_LABELS[skyBand(score)];

    return (
        <div className="glass rounded-card px-6 py-8 text-center">
            <p className="text-sm font-semibold text-mist">Pontuação de observabilidade</p>
            <p className="mt-2 text-[104px] leading-none font-extrabold tracking-[-0.04em]">{formattedScore}</p>
            <p className="mt-4 text-sm text-haze">de 10</p>
            <p className="mt-6 inline-block rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold">{bandLabel}</p>
        </div>
    );
}
