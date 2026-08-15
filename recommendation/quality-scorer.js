import { clamp } from '../utils/vector-math.js';
export class QualityScorer {
  /**
   * Algorithm #6 — Quality Score.
   * Computes a normalized quality signal [0.0, 1.0] from community rating and popularity.
   * Personal relevance must dominate popularity; this serves as a secondary calibration prior.
   */
  static calculateQualityScore(anime) {
    const rawGlobal = anime.scores?.globalScore ?? 7.0; // scale 0 - 10
    const rawPopularity = anime.scores?.popularityScore ?? 0.5; // scale 0 - 1.0

    // Rating score mapped [5.0, 10.0] -> [0.0, 1.0] with soft sigmoid-like clamping
    const normalizedRating = clamp((rawGlobal - 5.0) / 5.0, 0.0, 1.0);
    const normalizedPopularity = clamp(rawPopularity, 0.0, 1.0);

    // 70% community rating quality + 30% popularity breadth
    const compositeQuality = normalizedRating * 0.70 + normalizedPopularity * 0.30;
    return Number(compositeQuality.toFixed(4));
  }
}