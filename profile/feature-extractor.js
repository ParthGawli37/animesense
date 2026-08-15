export class FeatureExtractor {
  /**
   * Extracts normalized feature representations from an Anime entity.
   */
  static extractFeatures(anime) {
    const genres = {};
    for (const g of anime.genres || []) {
      if (g && g.trim()) {
        genres[g.trim()] = 1.0;
      }
    }
    const themes = {};
    for (const t of anime.themes || []) {
      if (t && t.trim()) {
        themes[t.trim()] = 1.0;
      }
    }
    const tags = {};
    for (const tag of anime.tags || []) {
      if (tag && tag.trim()) {
        tags[tag.trim()] = 1.0;
      }
    }
    const storyFeatures = {};
    const sf = anime.storyFeatures;
    if (sf) {
      if (typeof sf.worldBuilding === 'number') {
        storyFeatures['World-Building'] = Number(sf.worldBuilding.toFixed(2));
      }
      if (typeof sf.characterDriven === 'number') {
        storyFeatures['Character-Driven'] = Number(sf.characterDriven.toFixed(2));
      }
      if (sf.pacing) {
        storyFeatures[`Pacing: ${sf.pacing}`] = 1.0;
      }
      if (sf.tone) {
        storyFeatures[`Tone: ${sf.tone}`] = 1.0;
      }
      if (sf.complexity) {
        storyFeatures[`Complexity: ${sf.complexity}`] = 1.0;
      }
      if (sf.powerProgression) {
        storyFeatures['Power Progression'] = 1.0;
      }
      if (sf.strategicProtagonist) {
        storyFeatures['Strategic Protagonist'] = 1.0;
      }
      if (sf.strongProtagonist) {
        storyFeatures['Strong Protagonist'] = 1.0;
      }
      if (sf.romanceIntensity && sf.romanceIntensity !== 'NONE') {
        storyFeatures[`Romance: ${sf.romanceIntensity}`] = 1.0;
      }
      if (sf.comedyIntensity && sf.comedyIntensity !== 'NONE') {
        storyFeatures[`Comedy: ${sf.comedyIntensity}`] = 1.0;
      }
    }
    return {
      genres,
      themes,
      storyFeatures,
      tags
    };
  }
}