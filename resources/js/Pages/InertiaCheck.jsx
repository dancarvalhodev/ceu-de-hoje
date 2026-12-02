import { useState } from 'react';

export default function InertiaCheck({ message }) {
    const [clicks, setClicks] = useState(0);

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-semibold">{message}</h1>
            <button
                type="button"
                onClick={() => setClicks(clicks + 1)}
                className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
            >
                Cliquei {clicks} vezes
            </button>
        </div>
    );
}
