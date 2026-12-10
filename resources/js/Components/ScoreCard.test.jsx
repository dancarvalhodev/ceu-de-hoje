import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import ScoreCard from './ScoreCard';

describe('ScoreCard', () => {
    test.each([
        [5, '5,0'],
        [7.3, '7,3'],
        [0, '0,0'],
        [10, '10,0'],
    ])('shows %s as %s', (score, expected) => {
        render(<ScoreCard score={score} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
    });

    test('says the scale goes up to 10', () => {
        render(<ScoreCard score={7.3} />);

        expect(screen.getByText('de 10')).toBeInTheDocument();
    });

    test.each([
        [8.4, 'Céu bom para observar'],
        [7, 'Céu bom para observar'],
        [6.9, 'Céu razoável'],
        [4, 'Céu razoável'],
        [3.9, 'Céu ruim para observar'],
    ])('a score of %s shows the badge "%s"', (score, expected) => {
        render(<ScoreCard score={score} />);

        expect(screen.getByText(expected)).toBeInTheDocument();
    });
});
