import contract from '@contracts/score-cases.json';
import { describe, expect, it } from 'vitest';
import { calculateScore, scoreBand, scoreItems, scoreWeights } from '@/shared/lib/score';

describe('completeness score', () => {
  it.each(contract.cases)('$name', ({ input, expected }) => {
    const score = calculateScore(input);
    expect(score.points).toBe(expected.score);
    expect(score.band).toBe(expected.band);
    expect(score.missing).toEqual(expected.missing);
    expect([...score.earned, ...score.missing].sort()).toEqual([...scoreItems].sort());
  });

  it('adds up to 100', () => {
    expect(Object.values(scoreWeights).reduce((sum, points) => sum + points)).toBe(100);
  });

  it.each([
    [0, 'Incomplete'],
    [49, 'Incomplete'],
    [50, 'NeedsMoreDetails'],
    [69, 'NeedsMoreDetails'],
    [70, 'Useful'],
    [89, 'Useful'],
    [90, 'Comprehensive'],
    [100, 'Comprehensive'],
  ])('puts %i in %s', (points, band) => {
    expect(scoreBand(points)).toBe(band);
  });
});
