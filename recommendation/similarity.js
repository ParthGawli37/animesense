import { RECOMMENDATION_CONFIG, LEARNING_CONFIG } from '../config/constants.js';
import { clamp } from '../utils/vector-math.js';
export class SimilarityCalculator {
  /**
   * Algorithm #3 — Jaccard Similarity on categorical sets.
   * J(A, B) = |A ∩ B| / |A ∪ B|
   */
  static jaccardSimilarity(setA, setB) {
    const sA = Array.isArray(setA) ? new Set(setA.map(x => x.trim().toLowerCase())) : new Set(Array.from(setA).map(x => x.trim().toLowerCase()));
    const sB = Array.isArray(setB) ? new Set(setB.map(x => x.trim().toLowerCase())) : new Set(Array.from(setB).map(x => x.trim().toLowerCase()));
    if (sA.size === 0 && sB.size === 0) return 0.0;
    let intersectionCount = 0;
    for (const item of sA) {
      if (sB.has(item)) {
        intersectionCount++;
      }
    }
    const unionSize = sA.size + sB.size - intersectionCount;
    if (unionSize === 0) return 0.0;
    return Number((intersectionCount / unionSize).toFixed(4));
  }

  /**
   * Algorithm #4 — Signed Vector Compatibility & Cosine Similarity.
   * Uses dimension-weighted cosine similarity for positive preferences and calculates
   * penalties for disfavored features without converting negative values to positive.
   */
  static calculateSignedCompatibility(userProfile, animeFeatures) {
    const dimensions = [{
      name: 'genres',
      multiplier: LEARNING_CONFIG.DIMENSION_CONTRIBUTION.GENRES
    }, {
      name: 'themes',
      multiplier: LEARNING_CONFIG.DIMENSION_CONTRIBUTION.THEMES
    }, {
      name: 'storyFeatures',
      multiplier: LEARNING_CONFIG.DIMENSION_CONTRIBUTION.STORY_FEATURES
    }, {
      name: 'tags',
      multiplier: LEARNING_CONFIG.DIMENSION_CONTRIBUTION.TAGS
    }];
    let totalPositiveSimilarity = 0;
    let totalPositiveWeight = 0;
    let totalNegativePenalty = 0;
    let totalNegativeWeight = 0;
    for (const dim of dimensions) {
      const userDim = userProfile[dim.name] || {};
      const itemDim = animeFeatures[dim.name] || {};
      let dotPos = 0;
      let magUserPos = 0;
      let magItem = 0;
      let negDot = 0;
      let sumNegWeights = 0;

      // Extract positive and negative user weights
      for (const [key, fw] of Object.entries(userDim)) {
        const itemVal = itemDim[key] ?? 0;
        if (fw.normalizedWeight > 0) {
          const uVal = fw.normalizedWeight;
          magUserPos += uVal * uVal;
          if (itemVal > 0) {
            dotPos += uVal * itemVal;
          }
        } else if (fw.normalizedWeight < 0) {
          const uNeg = Math.abs(fw.normalizedWeight);
          sumNegWeights += uNeg;
          if (itemVal > 0) {
            negDot += uNeg * itemVal;
          }
        }
      }
      for (const [_, itemVal] of Object.entries(itemDim)) {
        magItem += itemVal * itemVal;
      }

      // Positive Cosine for this dimension
      if (magUserPos > 0 && magItem > 0) {
        const dimCosine = dotPos / (Math.sqrt(magUserPos) * Math.sqrt(magItem));
        totalPositiveSimilarity += dimCosine * dim.multiplier;
        totalPositiveWeight += dim.multiplier;
      }

      // Negative Penalty for this dimension
      if (sumNegWeights > 0) {
        const dimPenalty = negDot / sumNegWeights;
        totalNegativePenalty += dimPenalty * dim.multiplier;
        totalNegativeWeight += dim.multiplier;
      }
    }
    const posCosine = totalPositiveWeight > 0 ? clamp(totalPositiveSimilarity / totalPositiveWeight, 0.0, 1.0) : 0.0;
    const negPenaltyRatio = totalNegativeWeight > 0 ? clamp(totalNegativePenalty / totalNegativeWeight, 0.0, 1.0) : 0.0;
    const penaltyWeight = RECOMMENDATION_CONFIG.WEIGHTS.NEGATIVE_PENALTY_WEIGHT;
    const netSimilarity = clamp(posCosine - negPenaltyRatio * penaltyWeight, 0.0, 1.0);
    return {
      positiveCosineSimilarity: Number(posCosine.toFixed(4)),
      negativeAversionPenalty: Number(negPenaltyRatio.toFixed(4)),
      netSimilarityScore: Number(netSimilarity.toFixed(4))
    };
  }

  /**
   * Inter-Anime Similarity between two anime (used by MMR Diversity Re-ranking).
   */
  static calculateInterAnimeSimilarity(animeA, animeB) {
    if (animeA.id === animeB.id) return 1.0;
    const genreSim = this.jaccardSimilarity(animeA.genres, animeB.genres);
    const themeSim = this.jaccardSimilarity(animeA.themes, animeB.themes);

    // Story features Jaccard
    const aStoryTags = this.extractStoryFeatureTags(animeA);
    const bStoryTags = this.extractStoryFeatureTags(animeB);
    const storySim = this.jaccardSimilarity(aStoryTags, bStoryTags);
    const cfg = RECOMMENDATION_CONFIG.MMR;
    const compositeSim = genreSim * cfg.INTER_ANIME_GENRE_WEIGHT + themeSim * cfg.INTER_ANIME_THEME_WEIGHT + storySim * cfg.INTER_ANIME_STORY_WEIGHT;
    return clamp(compositeSim, 0.0, 1.0);
  }
  static extractStoryFeatureTags(anime) {
    const tags = [];
    const sf = anime.storyFeatures;
    if (!sf) return tags;
    if (sf.pacing) tags.push(`pacing:${sf.pacing}`);
    if (sf.tone) tags.push(`tone:${sf.tone}`);
    if (sf.complexity) tags.push(`complexity:${sf.complexity}`);
    if (sf.powerProgression) tags.push('powerProgression');
    if (sf.strategicProtagonist) tags.push('strategicProtagonist');
    if (sf.strongProtagonist) tags.push('strongProtagonist');
    if (sf.romanceIntensity) tags.push(`romance:${sf.romanceIntensity}`);
    if (sf.comedyIntensity) tags.push(`comedy:${sf.comedyIntensity}`);
    return tags;
  }
}