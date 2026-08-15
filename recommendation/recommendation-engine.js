import { CandidateGenerator } from './candidate-generator.js';
import { FeatureScorer } from './feature-scorer.js';
import { DiversityReranker } from './diversity-reranker.js';
import { ExplanationGenerator } from './explanation-generator.js';
import { BaselineRecommender } from './baseline-recommender.js';
import { RECOMMENDATION_CONFIG } from '../config/constants.js';
export class RecommendationEngine {
  constructor(metadataProvider) {
    this.metadataProvider = metadataProvider;
  }

  /**
   * Generates ranked, diverse, explainable anime recommendations.
   */
  async generateRecommendations(tasteProfile, userStates = {}, options = {}) {
    const limit = options.limit ?? RECOMMENDATION_CONFIG.LIMITS.MAX_RECOMMENDATIONS_RETURNED;
    const lambda = options.diversityLambda ?? RECOMMENDATION_CONFIG.MMR.DEFAULT_LAMBDA;

    // 1. Extract Set-based hard exclusions (Algorithm #1) including session-level skips
    const exclusions = CandidateGenerator.extractExclusionsFromStates(userStates, options.sessionSkippedIds);

    // 2. Assess Profile Confidence & Cold-Start Status (Algorithm #14)
    const confidenceTier = this.determineConfidenceTier(tasteProfile, options.forcePersonalized);
    if (confidenceTier === 'COLD_START') {
      return BaselineRecommender.recommend(this.metadataProvider, exclusions, limit);
    }

    // 3. Candidate Generation (Algorithm #2 & Algorithm #1)
    const rawCandidates = await CandidateGenerator.generateCandidates(this.metadataProvider, exclusions);
    if (rawCandidates.length === 0) {
      return [];
    }

    // 4. Feature Vector Scoring (Algorithm #4, Algorithm #5, & Negative Penalties)
    const scoredCandidates = [];
    for (const anime of rawCandidates) {
      const breakdown = FeatureScorer.scoreCandidate(tasteProfile, anime);
      scoredCandidates.push({
        anime,
        breakdown
      });
    }

    // 5. Diversity Re-Ranking via MMR (Algorithm #8 & Algorithm #9)
    const reranked = DiversityReranker.rerankMMR(scoredCandidates, limit, lambda);

    // 6. Generate Traceable Explanations (Algorithm #13) and Bucket Categorization
    const now = Date.now();
    const totalCount = reranked.length;
    const strongMatchThreshold = Math.ceil(totalCount * 0.70);
    const adjacentThreshold = strongMatchThreshold + Math.ceil(totalCount * 0.20);
    return reranked.map((scored, index) => {
      let bucket = 'STRONG_MATCH';
      if (index >= adjacentThreshold) {
        bucket = 'EXPLORATION_NOVELTY';
      } else if (index >= strongMatchThreshold) {
        bucket = 'ADJACENT_INTEREST';
      }
      const explanation = ExplanationGenerator.generateExplanation(scored.anime, scored.breakdown, confidenceTier);
      return {
        anime: scored.anime,
        matchScore: scored.breakdown.totalScore,
        matchPercentage: explanation.relativeMatchPercentage,
        bucket,
        explanation,
        breakdown: scored.breakdown,
        recommendedAt: now
      };
    });
  }

  /**
   * Evaluates whether user has enough interaction history for personalized vs cold-start modes.
   */
  determineConfidenceTier(profile, forcePersonalized = false) {
    if (forcePersonalized) return 'PERSONALIZED';
    const events = profile.behaviorSummary?.totalEvents ?? 0;
    const completed = profile.behaviorSummary?.totalCompleted ?? 0;
    const activeGenres = Object.keys(profile.genres || {}).length;
    const cfg = RECOMMENDATION_CONFIG.COLD_START;
    if (events < cfg.MIN_EVENTS_FOR_EARLY && completed === 0 && activeGenres === 0) {
      return 'COLD_START';
    }
    if (events >= cfg.MIN_EVENTS_FOR_PERSONALIZED || completed >= cfg.MIN_COMPLETED_FOR_PERSONALIZED) {
      return 'PERSONALIZED';
    }
    return 'EARLY_ACTIVITY';
  }
}