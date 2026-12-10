export function skyBand(score) {
    if (score === undefined || score === null) {
        return 'good';
    }

    if (score >= 7) {
        return 'good';
    }

    if (score >= 4) {
        return 'fair';
    }

    return 'poor';
}
