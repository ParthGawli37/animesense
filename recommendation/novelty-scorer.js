import { FeatureExtractor } from '../profile/feature-extractor.js';
import { clamp } from '../utils/vector-math.js';
export class NoveltyScorer {
  /**
   * Algorithm #7 — Novelty / Controlled Exploration.
   * Computes a novelty score [0.0, 1.0] by identifying unencountered or under-explored features
   * present on the candidate anime relative to the user's interaction history.
   */
  static calculateNoveltyScore(userProfile, anime) {
    const features = FeatureExtractor.extractFeatures(anime);
    const candidateGenres = Object.keys(features.genres);
    const candidateThemes = Object.keys(features.themes);
    if (candidateGenres.length === 0 && candidateThemes.length === 0) {
      return 0.0;
    }
    let novelFeatureCount = 0;
    let totalFeaturesChecked = 0;

    // Check genres
    for (const g of candidateGenres) {
      totalFeaturesChecked++;
      const userGenre = userProfile.genres[g];
      if (!userGenre || userGenre.interactionCount === 0) {
        novelFeatureCount += 1.0;
      } else if (userGenre.interactionCount <= 2) {
        novelFeatureCount += 0.5;
      }
    }

    // Check themes
    for (const t of candidateThemes) {
      totalFeaturesChecked++;
      const userTheme = userProfile.themes[t];
      if (!userTheme || userTheme.interactionCount === 0) {
        novelFeatureCount += 1.0;
      } else if (userTheme.interactionCount <= 2) {
        novelFeatureCount += 0.5;
      }
    }
    if (totalFeaturesChecked === 0) return 0.0;
    const rawNoveltyRatio = novelFeatureCount / totalFeaturesChecked;

    // Modulate with user's novelty preference parameter (default 0.10)
    const userNoveltyPref = userProfile.noveltyPreference ?? 0.10;
    const modulatedNovelty = rawNoveltyRatio * (0.5 + userNoveltyPref);
    return Number(clamp(modulatedNovelty, 0.0, 1.0).toFixed(4));
  }
}