import { router } from '@inertiajs/react';

export default function LocationPicker({ locations, selectedId, skyUrl }) {
    function changeLocation(event) {
        router.get(skyUrl, { location: event.target.value }, { preserveScroll: true });
    }

    return (
        <div className="glass rounded-card p-4">
            <label htmlFor="location" className="block text-sm text-haze">Local</label>
            <select
                id="location"
                defaultValue={selectedId}
                onChange={changeLocation}
                className="mt-1 w-full rounded-field border border-white/25 bg-white/10 px-3 py-2.5 text-white"
            >
                {locations.map((option) => (
                    <option key={option.id} value={option.id} className="bg-dusk-night">{option.name}</option>
                ))}
            </select>
        </div>
    );
}
