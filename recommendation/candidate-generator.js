export class CandidateGenerator {
  /**
   * Generates candidate anime using Set-based hard exclusion (Algorithm #1).
   * Excludes:
   * - Completed titles
   * - Explicitly disliked titles
   * - Session-level skipped titles
   * - Unreleased UPCOMING titles (unless allowUpcoming is explicitly true)
   * - Additional blacklist IDs
   */
  static async generateCandidates(metadataProvider, exclusions) {
    const allAnime = await metadataProvider.getAllAnime();
    const completedSet = this.ensureSet(exclusions.completedIds);
    const dislikedSet = this.ensureSet(exclusions.dislikedIds);
    const skippedSet = this.ensureSet(exclusions.sessionSkippedIds);
    const extraSet = this.ensureSet(exclusions.additionalExcludedIds);
    const filteredCandidates = [];
    for (const anime of allAnime) {
      // 1. Exclude completed & disliked
      if (completedSet.has(anime.id)) continue;
      if (dislikedSet.has(anime.id)) continue;

      // 2. Exclude session-level skipped
      if (skippedSet.has(anime.id)) continue;
      if (extraSet.has(anime.id)) continue;

      // 3. Exclude unreleased upcoming content from active watchable recommendations
      if (!exclusions.allowUpcoming && anime.releaseStatus === 'UPCOMING') continue;
      filteredCandidates.push(anime);
    }
    return filteredCandidates;
  }

  /**
   * Helper to construct exclusion sets directly from user anime states.
   */
  static extractExclusionsFromStates(states, sessionSkippedIds) {
    const completedIds = new Set();
    const dislikedIds = new Set();
    for (const [animeId, state] of Object.entries(states)) {
      if (state.status === 'COMPLETED') {
        completedIds.add(animeId);
      }
      if (state.liked === false) {
        dislikedIds.add(animeId);
      }
    }
    return {
      completedIds,
      dislikedIds,
      sessionSkippedIds
    };
  }
  static ensureSet(items) {
    if (!items) return new Set();
    if (items instanceof Set) return items;
    return new Set(items);
  }
}