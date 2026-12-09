import { useMemo } from 'react';
import { visiblePlanets } from '../lib/visiblePlanets';

export default function useVisiblePlanets(latitude, longitude) {
    return useMemo(() => visiblePlanets(latitude, longitude, new Date()), [latitude, longitude]);
}
