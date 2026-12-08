export default function ScoreCard({ score }) {
    const formattedScore = score.toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });

    return (
        <div className="rounded border border-slate-800 p-6 text-center">
            <p className="text-sm text-slate-400">Pontuação de observabilidade</p>
            <p className="mt-2 text-6xl font-bold">{formattedScore}</p>
            <p className="mt-1 text-sm text-slate-400">de 0 a 10</p>
        </div>
    );
}
