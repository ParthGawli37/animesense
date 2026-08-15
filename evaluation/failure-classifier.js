export class FailureClassifier {
  /**
   * Diagnoses and classifies why a recommendation may have failed for a user.
   */
  static diagnose(anime, breakdown, profile, rank, userFeedback = 'NOT_FOR_ME') {
    const totalEvents = profile.behaviorSummary?.totalEvents ?? 0;
    const completedCount = profile.behaviorSummary?.totalCompleted ?? 0;

    // 1. Cold Start Uncertainty
    if (totalEvents < 5 && completedCount < 2) {
      return {
        animeId: anime.id,
        rank,
        category: 'COLD_START_UNCERTAINTY',
        description: 'Insufficient behavioral interactions to construct a reliable taste model.',
        rootCause: `User has only ${totalEvents} total interactions and ${completedCount} completions.`,
        suggestedAction: 'Collect more ratings and completions before tuning weights.',
        scoreBreakdown: breakdown
      };
    }

    // 2. Metadata Defect
    if (!anime.genres || anime.genres.length === 0 || !anime.themes) {
      return {
        animeId: anime.id,
        rank,
        category: 'METADATA_DEFECT',
        description: 'Candidate anime has incomplete or missing metadata in the local catalog.',
        rootCause: 'Genres or themes array is empty in catalog entry.',
        suggestedAction: 'Audit and enrich metadata for this anime in catalog.json.',
        scoreBreakdown: breakdown
      };
    }

    // 3. Negative Preference Leaked (Weight Calibration Defect)
    if (breakdown.negativePenalty > 0 && breakdown.totalScore > 0.6) {
      const topNeg = breakdown.contributingFeatures.negative[0];
      return {
        animeId: anime.id,
        rank,
        category: 'WEIGHT_CALIBRATION_DEFECT',
        description: 'Anime contains disfavored features that were not penalized sufficiently.',
        rootCause: `Contains disliked feature "${topNeg?.feature}" but personal score remained high.`,
        suggestedAction: 'Evaluate increasing NEGATIVE_PENALTY_WEIGHT above 0.35.',
        scoreBreakdown: breakdown
      };
    }

    // 4. Quality Prior Overpowering Personal Preference
    if (breakdown.qualityScore > 0.8 && breakdown.personalScore < 0.3) {
      return {
        animeId: anime.id,
        rank,
        category: 'WEIGHT_CALIBRATION_DEFECT',
        description: 'High global community rating pushed an incompatible title into top recommendations.',
        rootCause: `Quality score (${breakdown.qualityScore}) overpowered personal score (${breakdown.personalScore}).`,
        suggestedAction: 'Ensure QUALITY_WEIGHT is kept low (<= 0.06).',
        scoreBreakdown: breakdown
      };
    }

    // 5. Taste Profile Mismatch
    const hasMatchingPositive = breakdown.contributingFeatures.positive.some(c => c.contribution > 0.15);
    if (!hasMatchingPositive) {
      return {
        animeId: anime.id,
        rank,
        category: 'TASTE_PROFILE_MISMATCH',
        description: 'User profile taste weights did not match candidate features.',
        rootCause: 'Low genre and theme affinity overlap.',
        suggestedAction: 'Review profile decay rate and signal dampening.',
        scoreBreakdown: breakdown
      };
    }

    // 6. Subjective Dislike (Features matched, but user did not like it)
    return {
      animeId: anime.id,
      rank,
      category: 'SUBJECTIVE_DISLIKE',
      description: 'Candidate matches mathematically, but user subjectively disliked the title.',
      rootCause: 'High algorithmic compatibility on genres and themes; user taste variance beyond tags.',
      suggestedAction: 'No immediate algorithm change required; single-item variance is normal.',
      scoreBreakdown: breakdown
    };
  }
}