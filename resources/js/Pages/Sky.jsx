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
                <h1 className="text-2xl font-extrabold">Céu agora</h1>

                <p className="glass mt-6 rounded-card p-5">
                    Você ainda não cadastrou nenhum lugar de onde observa o céu.{' '}
                    <Link href={createLocationUrl} className="font-semibold underline">Cadastrar um local</Link>
                </p>
            </>
        );
    }

    return (
        <>
            <h1 className="text-2xl font-extrabold">Céu agora</h1>

            <div className="mt-6 space-y-4">
                <LocationPicker key={location.id} locations={locations} selectedId={location.id} skyUrl={skyUrl} />

                {score === null && (
                    <p className="glass rounded-card p-5">
                        Previsão indisponível agora, tente de novo em alguns minutos.
                    </p>
                )}

                {score !== null && <ScoreCard score={score} />}

                <dl className="grid grid-cols-2 gap-4">
                    {cloudCover !== null && <CloudCover cloudCover={cloudCover} />}
                    <MoonPhase name={moon.name} illumination={moon.illumination} />
                </dl>

                <PlanetList planets={planets} />
            </div>

            <p className="mt-6 text-center text-sm text-white">
                O fundo muda de cor com a pontuação. Alerta por e-mail às 20h quando passa de 7.
            </p>
        </>
    );
}
