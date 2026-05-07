/**
 * Display-only fallback mapping. The backend is authoritative on score, grade,
 * label, and verdict — this table exists for two narrow uses:
 *   1. Tests that assert "5.0 → FN 5.0 → FINE" without spinning up the backend.
 *   2. Defensive display fallback if a future BE response omits `verdict` or `label`.
 * It is never the runtime source of truth.
 */

export interface GradeDisplay {
  grade: string;
  label: string;
  verdict: string;
}

interface Band {
  min: number;
  max: number;
  grade: string;
  verdict: string;
}

const BANDS: Band[] = [
  { min: 9.8, max: 10.0, grade: 'MT', verdict: 'MINT!' },
  { min: 9.0, max: 9.6, grade: 'NM', verdict: 'NEAR MINT!' },
  { min: 8.0, max: 8.5, grade: 'VF/NM', verdict: 'VERY FINE!' },
  { min: 7.0, max: 7.5, grade: 'VF', verdict: 'VERY FINE!' },
  { min: 6.0, max: 6.5, grade: 'FN/VF', verdict: 'FINE!' },
  { min: 5.0, max: 5.5, grade: 'FN', verdict: 'FINE!' },
  { min: 4.0, max: 4.5, grade: 'VG/FN', verdict: 'VERY GOOD!' },
  { min: 3.0, max: 3.5, grade: 'GD/VG', verdict: 'GOOD!' },
  { min: 2.0, max: 2.5, grade: 'GD', verdict: 'GOOD!' },
  { min: 1.0, max: 1.8, grade: 'FR/PR', verdict: 'FAIR!' },
];

export function mapScoreToDisplay(score: number): GradeDisplay {
  const clamped = Math.max(0, Math.min(10, score));
  // Bands are ordered MT → FR/PR. The first band whose min is ≤ score wins;
  // that gives "round-down" behaviour for in-between scores (e.g. 8.7 → VF/NM).
  for (const band of BANDS) {
    if (clamped >= band.min) {
      return {
        grade: band.grade,
        label: `${band.grade} ${clamped.toFixed(1)}`,
        verdict: band.verdict,
      };
    }
  }
  return { grade: 'FR/PR', label: `FR/PR ${clamped.toFixed(1)}`, verdict: 'FAIR!' };
}

const ACTION_WORDS = ['POW!', 'BAM!', 'WHAM!', 'ZAP!', 'BOOM!', 'KAPOW!', 'CRACK!', 'WHOOSH!'];

/**
 * Pick an action word deterministically from a string seed. Stable across re-renders
 * so the same filename always shows the same word in a session.
 */
export function actionWordForSeed(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const idx = Math.abs(hash) % ACTION_WORDS.length;
  return ACTION_WORDS[idx];
}
