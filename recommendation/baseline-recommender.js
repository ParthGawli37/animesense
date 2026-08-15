import { CandidateGenerator } from './candidate-generator.js';
import { QualityScorer } from './quality-scorer.js';
import { ExplanationGenerator } from './explanation-generator.js';
import { RECOMMENDATION_CONFIG } from '../config/constants.js';
export class BaselineRecommender {
  /**
   * Algorithm #10 — Baseline Recommender.
   * Ranks candidates strictly using Community Quality & Popularity scores.
   * Serves as the control baseline to measure the impact of user personalization.
   */
  static async recommend(metadataProvider, exclusions, limit = RECOMMENDATION_CONFIG.LIMITS.MAX_RECOMMENDATIONS_RETURNED) {
    const candidates = await CandidateGenerator.generateCandidates(metadataProvider, exclusions);

    // Score strictly by quality
    const scored = candidates.map(anime => {
      const qScore = QualityScorer.calculateQualityScore(anime);
      return {
        anime,
        qScore
      };
    });

    // Deterministic sort: quality score descending, then canonical ID ascending
    scored.sort((a, b) => {
      if (b.qScore !== a.qScore) {
        return b.qScore - a.qScore;
      }
      return a.anime.id.localeCompare(b.anime.id);
    });
    const top = scored.slice(0, limit);
    const now = Date.now();
    return top.map(({
      anime,
      qScore
    }) => {
      const breakdown = {
        genreScore: 0,
        themeScore: 0,
        storyScore: 0,
        tagScore: 0,
        similarityScore: 0,
        qualityScore: qScore,
        noveltyScore: 0,
        negativePenalty: 0,
        personalScore: 0,
        totalScore: qScore,
        contributingFeatures: {
          positive: [],
          negative: []
        }
      };
      const explanation = ExplanationGenerator.generateExplanation(anime, breakdown, 'COLD_START');
      return {
        anime,
        matchScore: qScore,
        matchPercentage: null,
        bucket: 'POPULAR_DISCOVERY',
        explanation,
        breakdown,
        recommendedAt: now
      };
    });
  }
}