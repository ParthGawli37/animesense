import { SimilarityCalculator } from './similarity.js';
import { RECOMMENDATION_CONFIG } from '../config/constants.js';
export class DiversityReranker {
  /**
   * Algorithm #8 — Maximal Marginal Relevance (MMR) Diversity Re-Ranking.
   * Algorithm #9 — Deterministic Sorting & Tie-breaking.
   *
   * @param candidates List of scored candidate anime
   * @param topK Number of final recommendations to select
   * @param lambda Trade-off factor: 1.0 = purely relevance, 0.0 = purely diversity
   */
  static rerankMMR(candidates, topK = RECOMMENDATION_CONFIG.LIMITS.MAX_RECOMMENDATIONS_RETURNED, lambda = RECOMMENDATION_CONFIG.MMR.DEFAULT_LAMBDA) {
    if (candidates.length <= 1) {
      return [...candidates];
    }

    // Initial deterministic sort of candidate pool
    const pool = [...candidates].sort((a, b) => this.deterministicCompare(a, b));
    const selected = [];
    const remaining = [...pool];

    // Pick top-scoring candidate first
    const first = remaining.shift();
    selected.push(first);

    // Iteratively select candidates maximizing MMR score
    while (selected.length < topK && remaining.length > 0) {
      let bestIndex = -1;
      let bestMMRScore = -Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const candidate = remaining[i];
        const relevance = candidate.breakdown.totalScore;

        // Find max similarity between candidate and already selected set
        let maxSimilarity = 0;
        for (const sel of selected) {
          const sim = SimilarityCalculator.calculateInterAnimeSimilarity(candidate.anime, sel.anime);
          if (sim > maxSimilarity) {
            maxSimilarity = sim;
          }
        }
        const mmrScore = lambda * relevance - (1 - lambda) * maxSimilarity;
        if (mmrScore > bestMMRScore) {
          bestMMRScore = mmrScore;
          bestIndex = i;
        } else if (mmrScore === bestMMRScore && bestIndex >= 0) {
          // Deterministic tie-breaker
          if (this.deterministicCompare(candidate, remaining[bestIndex]) < 0) {
            bestIndex = i;
          }
        }
      }
      if (bestIndex >= 0) {
        selected.push(remaining.splice(bestIndex, 1)[0]);
      } else {
        break;
      }
    }
    return selected;
  }

  /**
   * Algorithm #9 — Deterministic Comparison & Tie-breaking:
   * 1. Total Score (descending)
   * 2. Personal Score (descending)
   * 3. Quality Score (descending)
   * 4. Canonical ID (alphabetical ascending)
   */
  static deterministicCompare(a, b) {
    if (b.breakdown.totalScore !== a.breakdown.totalScore) {
      return b.breakdown.totalScore - a.breakdown.totalScore;
    }
    if (b.breakdown.personalScore !== a.breakdown.personalScore) {
      return b.breakdown.personalScore - a.breakdown.personalScore;
    }
    if (b.breakdown.qualityScore !== a.breakdown.qualityScore) {
      return b.breakdown.qualityScore - a.breakdown.qualityScore;
    }
    return a.anime.id.localeCompare(b.anime.id);
  }
}