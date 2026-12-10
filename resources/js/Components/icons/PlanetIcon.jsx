export default function PlanetIcon({ className = 'h-6 w-6' }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
            <circle cx="12" cy="12" r="5.5" />
            <ellipse cx="12" cy="12" rx="10" ry="3.5" transform="rotate(-20 12 12)" />
        </svg>
    );
}
