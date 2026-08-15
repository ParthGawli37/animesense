import { clamp } from '../utils/vector-math.js';
export class ExplanationGenerator {
  /**
   * Algorithm #13 — Deterministic & Traceable Explanation Generator.
   * Derives human-readable explanation bullet points directly from the ScoreBreakdown.
   */
  static generateExplanation(anime, breakdown, confidenceLevel) {
    const points = [];

    // 1. Cold Start Handling (Algorithm #14)
    if (confidenceLevel === 'COLD_START') {
      points.push({
        category: 'HIGH_COMMUNITY_QUALITY',
        text: `Acclaimed community favorite (Global Score: ${anime.scores?.globalScore?.toFixed(1) || '8.0+'} / 10)`,
        weight: breakdown.qualityScore
      });
      const topGenres = anime.genres.slice(0, 2).join(' & ');
      if (topGenres) {
        points.push({
          category: 'GENRE_MATCH',
          text: `Showcases popular ${topGenres} storytelling`,
          weight: 0.5
        });
      }
      return {
        relativeMatchPercentage: null,
        headline: 'Popular & Quality Discovery',
        points,
        confidenceLevel: 'COLD_START'
      };
    }

    // 2. Personalized Explanations
    const posContributors = breakdown.contributingFeatures.positive;
    const negContributors = breakdown.contributingFeatures.negative;

    // Top Genre matches
    const topGenres = posContributors.filter(c => c.dimension === 'genre').slice(0, 2);
    for (const g of topGenres) {
      points.push({
        category: 'GENRE_MATCH',
        text: `Strong match with your ${g.feature} preference`,
        weight: g.contribution
      });
    }

    // Top Theme matches
    const topThemes = posContributors.filter(c => c.dimension === 'theme').slice(0, 2);
    for (const t of topThemes) {
      points.push({
        category: 'THEME_MATCH',
        text: `Matches your interest in ${t.feature}`,
        weight: t.contribution
      });
    }

    // Story trait matches
    const topStory = posContributors.filter(c => c.dimension === 'story').slice(0, 1);
    for (const s of topStory) {
      points.push({
        category: 'STORY_TRAIT_MATCH',
        text: `Fits your preference for ${s.feature.toLowerCase()}`,
        weight: s.contribution
      });
    }

    // Quality factor if score is high
    if (breakdown.qualityScore > 0.65) {
      points.push({
        category: 'HIGH_COMMUNITY_QUALITY',
        text: `High community rating (${anime.scores?.globalScore?.toFixed(1) || '8.0+'} / 10)`,
        weight: breakdown.qualityScore * 0.5
      });
    }

    // Negative penalties (transparently explained)
    if (breakdown.negativePenalty > 0.05 && negContributors.length > 0) {
      const topNeg = negContributors[0];
      points.push({
        category: 'NEGATIVE_PREFERENCE_PENALTY',
        text: `Score adjusted because it contains ${topNeg.feature}, which you generally rated lower`,
        weight: topNeg.contribution,
        isNegative: true
      });
    }

    // Calculate display match percentage (scaled 40% - 99%)
    const rawMatch = breakdown.personalScore;
    const scaledPercentage = Math.round(clamp(rawMatch * 100, 35, 99));
    const headline = confidenceLevel === 'EARLY_ACTIVITY' ? `Based on your early activity (${scaledPercentage}% Match)` : `${scaledPercentage}% Personalized Match`;
    return {
      relativeMatchPercentage: scaledPercentage,
      headline,
      points,
      confidenceLevel
    };
  }
}