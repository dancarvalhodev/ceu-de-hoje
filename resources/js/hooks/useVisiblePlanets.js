import { useMemo } from 'react';
import { visiblePlanets } from '../lib/visiblePlanets';

export default function useVisiblePlanets(latitude, longitude) {
    return useMemo(() => {
        if (latitude === undefined || longitude === undefined) {
            return [];
        }

        return visiblePlanets(latitude, longitude, new Date());
    }, [latitude, longitude]);
}
