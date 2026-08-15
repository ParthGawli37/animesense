import { FeatureExtractor } from '../profile/feature-extractor.js';
import { SimilarityCalculator } from './similarity.js';
import { QualityScorer } from './quality-scorer.js';
import { NoveltyScorer } from './novelty-scorer.js';
import { RECOMMENDATION_CONFIG } from '../config/constants.js';
import { clamp } from '../utils/vector-math.js';
export class FeatureScorer {
  /**
   * Algorithm #5 — Weighted Feature Scoring & Negative Preference Penalty.
   * Computes a transparent, itemized ScoreBreakdown for a candidate anime.
   */
  static scoreCandidate(userProfile, anime) {
    const features = FeatureExtractor.extractFeatures(anime);
    const positiveContributors = [];
    const negativeContributors = [];

    // 1. Genre Score & Penalties
    const genreRes = this.scoreDimension(userProfile.genres, features.genres, 'genre', positiveContributors, negativeContributors);

    // 2. Theme Score & Penalties
    const themeRes = this.scoreDimension(userProfile.themes, features.themes, 'theme', positiveContributors, negativeContributors);

    // 3. Story Feature Score & Penalties
    const storyRes = this.scoreDimension(userProfile.storyFeatures, features.storyFeatures, 'story', positiveContributors, negativeContributors);

    // 4. Tag Score & Penalties
    const tagRes = this.scoreDimension(userProfile.tags || {}, features.tags, 'tag', positiveContributors, negativeContributors);

    // 5. Vector Compatibility (Cosine + Signed Negative)
    const vectorCompat = SimilarityCalculator.calculateSignedCompatibility(userProfile, features);

    // 6. Quality Score
    const qualityScore = QualityScorer.calculateQualityScore(anime);

    // 7. Novelty Score
    const noveltyScore = NoveltyScorer.calculateNoveltyScore(userProfile, anime);

    // 8. Total Negative Preference Penalty
    const rawNegativePenalty = genreRes.negativePenalty + themeRes.negativePenalty + storyRes.negativePenalty + tagRes.negativePenalty;
    const penaltyWeight = RECOMMENDATION_CONFIG.WEIGHTS.NEGATIVE_PENALTY_WEIGHT;
    const weightedNegativePenalty = Number((rawNegativePenalty * penaltyWeight).toFixed(4));

    // 9. Weighted Composite Score
    const cfg = RECOMMENDATION_CONFIG.WEIGHTS;
    const rawPersonalScore = genreRes.positiveScore * cfg.GENRE_WEIGHT + themeRes.positiveScore * cfg.THEME_WEIGHT + storyRes.positiveScore * cfg.STORY_WEIGHT + tagRes.positiveScore * cfg.TAG_WEIGHT + vectorCompat.positiveCosineSimilarity * cfg.SIMILARITY_WEIGHT;

    // Personal score after negative preference penalty
    const personalScore = clamp(rawPersonalScore - weightedNegativePenalty, 0.0, 1.0);
    const totalScore = clamp(personalScore + qualityScore * cfg.QUALITY_WEIGHT + noveltyScore * cfg.NOVELTY_WEIGHT, 0.0, 1.0);

    // Sort contributors by impact
    positiveContributors.sort((a, b) => b.contribution - a.contribution);
    negativeContributors.sort((a, b) => b.contribution - a.contribution);
    return {
      genreScore: Number(genreRes.positiveScore.toFixed(4)),
      themeScore: Number(themeRes.positiveScore.toFixed(4)),
      storyScore: Number(storyRes.positiveScore.toFixed(4)),
      tagScore: Number(tagRes.positiveScore.toFixed(4)),
      similarityScore: Number(vectorCompat.netSimilarityScore.toFixed(4)),
      qualityScore: Number(qualityScore.toFixed(4)),
      noveltyScore: Number(noveltyScore.toFixed(4)),
      negativePenalty: weightedNegativePenalty,
      personalScore: Number(personalScore.toFixed(4)),
      totalScore: Number(totalScore.toFixed(4)),
      contributingFeatures: {
        positive: positiveContributors,
        negative: negativeContributors
      }
    };
  }
  static scoreDimension(userDim, itemFeatures, dimension, posList, negList) {
    let positiveSum = 0;
    let positiveMaxPossible = 0;
    let negativeSum = 0;
    let negativeMaxPossible = 0;
    for (const [featName, itemVal] of Object.entries(itemFeatures)) {
      const userWeightObj = userDim[featName];
      const userWeight = userWeightObj?.normalizedWeight ?? 0;
      if (userWeight > 0) {
        const contribution = userWeight * itemVal;
        positiveSum += contribution;
        positiveMaxPossible += itemVal;
        posList.push({
          feature: featName,
          dimension,
          userWeight,
          itemWeight: itemVal,
          contribution: Number(contribution.toFixed(4))
        });
      } else if (userWeight < 0) {
        const penalty = Math.abs(userWeight) * itemVal;
        negativeSum += penalty;
        negativeMaxPossible += itemVal;
        negList.push({
          feature: featName,
          dimension,
          userWeight,
          itemWeight: itemVal,
          contribution: Number(penalty.toFixed(4))
        });
      }
    }
    const positiveScore = positiveMaxPossible > 0 ? positiveSum / positiveMaxPossible : 0.0;
    const negativePenalty = negativeMaxPossible > 0 ? negativeSum / negativeMaxPossible : 0.0;
    return {
      positiveScore: clamp(positiveScore, 0.0, 1.0),
      negativePenalty: clamp(negativePenalty, 0.0, 1.0)
    };
  }
}