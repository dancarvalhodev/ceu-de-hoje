import { router } from '@inertiajs/react';

export default function LocationPicker({ locations, selectedId, skyUrl }) {
    function changeLocation(event) {
        router.get(skyUrl, { location: event.target.value }, { preserveScroll: true });
    }

    return (
        <div>
            <label htmlFor="location" className="block text-sm">Local</label>
            <select
                id="location"
                defaultValue={selectedId}
                onChange={changeLocation}
                className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-3 py-2"
            >
                {locations.map((option) => (
                    <option key={option.id} value={option.id}>{option.name}</option>
                ))}
            </select>
        </div>
    );
}
