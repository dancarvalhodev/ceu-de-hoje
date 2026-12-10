import { Link } from '@inertiajs/react';
import CloudCover from '../Components/CloudCover';
import LocationPicker from '../Components/LocationPicker';
import MoonPhase from '../Components/MoonPhase';
import PlanetList from '../Components/PlanetList';
import ScoreCard from '../Components/ScoreCard';
import useVisiblePlanets from '../hooks/useVisiblePlanets';

export default function Sky({ locations, location, score, cloudCover, moon, skyUrl, createLocationUrl }) {
    // A hook cannot come after an early return; without a location it returns an empty list
    const planets = useVisiblePlanets(location?.latitude, location?.longitude);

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

            <div className="mt-6">
                <LocationPicker key={location.id} locations={locations} selectedId={location.id} skyUrl={skyUrl} />
            </div>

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

            <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {cloudCover !== null && <CloudCover cloudCover={cloudCover} />}
                <MoonPhase name={moon.name} illumination={moon.illumination} />
            </dl>

            <div className="mt-6">
                <PlanetList planets={planets} />
            </div>
        </>
    );
}
