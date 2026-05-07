import { describe, expect, it } from 'vitest';
import { actionWordForSeed, mapScoreToDisplay } from './grade-mapping';

describe('mapScoreToDisplay (display-only fallback)', () => {
  it.each([
    [10.0, 'MT', 'MINT!'],
    [9.8, 'MT', 'MINT!'],
    [9.4, 'NM', 'NEAR MINT!'],
    [9.0, 'NM', 'NEAR MINT!'],
    [8.0, 'VF/NM', 'VERY FINE!'],
    [7.5, 'VF', 'VERY FINE!'],
    [6.0, 'FN/VF', 'FINE!'],
    [5.0, 'FN', 'FINE!'],
    [5.5, 'FN', 'FINE!'],
    [4.0, 'VG/FN', 'VERY GOOD!'],
    [3.5, 'GD/VG', 'GOOD!'],
    [2.0, 'GD', 'GOOD!'],
    [1.0, 'FR/PR', 'FAIR!'],
  ])('score %s → grade %s, verdict %s', (score, grade, verdict) => {
    const out = mapScoreToDisplay(score as number);
    expect(out.grade).toBe(grade);
    expect(out.verdict).toBe(verdict);
    expect(out.label).toBe(`${grade} ${(score as number).toFixed(1)}`);
  });

  it('falls back to nearest band for in-between scores', () => {
    expect(mapScoreToDisplay(8.7).grade).toBe('VF/NM');
    expect(mapScoreToDisplay(9.7).grade).toBe('NM');
  });

  it('clamps to FR/PR for sub-band scores', () => {
    expect(mapScoreToDisplay(0.5).grade).toBe('FR/PR');
  });
});

describe('actionWordForSeed (deterministic)', () => {
  it('returns the same word for the same seed', () => {
    expect(actionWordForSeed('amazing-spider-man-1.jpg')).toBe(
      actionWordForSeed('amazing-spider-man-1.jpg'),
    );
  });

  it('returns different words for different seeds (probabilistically)', () => {
    const seeds = ['a', 'b', 'c', 'd', 'e', 'f'];
    const set = new Set(seeds.map(actionWordForSeed));
    expect(set.size).toBeGreaterThan(1);
  });
});
