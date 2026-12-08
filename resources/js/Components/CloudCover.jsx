export default function CloudCover({ cloudCover }) {
    return (
        <div className="rounded border border-slate-800 p-4">
            <dt className="text-sm text-slate-400">Nuvens agora</dt>
            <dd className="mt-1 text-2xl font-semibold">{cloudCover}%</dd>
        </div>
    );
}
