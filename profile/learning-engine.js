import { SCHEMA_VERSION, LEARNING_CONFIG } from '../config/constants.js';
import { FeatureExtractor } from './feature-extractor.js';
import { SignalProcessor } from './signal-processor.js';
import { clamp } from '../utils/vector-math.js';
export class LearningEngine {
  /**
   * Initializes a brand-new empty UserTasteProfile.
   */
  static createEmptyProfile(userId = 'local-user') {
    const now = Date.now();
    return {
      version: SCHEMA_VERSION,
      userId,
      genres: {},
      themes: {},
      storyFeatures: {},
      tags: {},
      behaviorSummary: {
        totalCompleted: 0,
        totalLiked: 0,
        totalDisliked: 0,
        totalRated: 0,
        averageRating: 0,
        totalEvents: 0
      },
      noveltyPreference: 0.10,
      createdAt: now,
      lastCalculatedAt: now
    };
  }

  /**
   * Initializes an initial UserTasteProfile from onboarding declared preferences and known-anime ratings.
   */
  static initializeProfileFromOnboarding(data, animeMap, userId = 'local-user') {
    const profile = this.createEmptyProfile(userId);
    const now = Date.now();

    // 1. Ingest selected genres
    for (const genre of data.selectedGenres || []) {
      profile.genres[genre] = {
        rawScore: 3.0,
        normalizedWeight: 1.0,
        positiveScore: 3.0,
        negativeScore: 0,
        interactionCount: 1,
        lastUpdated: now
      };
    }

    // 2. Ingest selected themes
    for (const theme of data.selectedThemes || []) {
      profile.themes[theme] = {
        rawScore: 2.5,
        normalizedWeight: 0.833,
        positiveScore: 2.5,
        negativeScore: 0,
        interactionCount: 1,
        lastUpdated: now
      };
    }

    // 3. Ingest story & tone preferences
    const story = data.storyPreferences;
    if (story) {
      if (story.protagonist === 'strong') {
        this.addPriorWeight(profile.storyFeatures, 'strongProtagonist', 2.0, now);
      } else if (story.protagonist === 'strategic') {
        this.addPriorWeight(profile.storyFeatures, 'strategicProtagonist', 2.0, now);
      } else if (story.protagonist === 'growth') {
        this.addPriorWeight(profile.storyFeatures, 'characterDriven', 2.0, now);
      }
      if (story.pacing === 'FAST') {
        this.addPriorWeight(profile.storyFeatures, 'pacing_FAST', 2.0, now);
      } else if (story.pacing === 'SLOW_BURN') {
        this.addPriorWeight(profile.storyFeatures, 'pacing_SLOW_BURN', 2.0, now);
      }
      if (story.tone === 'DARK') {
        this.addPriorWeight(profile.storyFeatures, 'tone_DARK', 2.0, now);
      } else if (story.tone === 'LIGHT_HEARTED') {
        this.addPriorWeight(profile.storyFeatures, 'tone_LIGHT_HEARTED', 2.0, now);
      }
      if (story.emphasis && story.emphasis !== 'neutral') {
        if (profile.genres[story.emphasis]) {
          profile.genres[story.emphasis].rawScore += 1.5;
        } else {
          this.addPriorWeight(profile.storyFeatures, story.emphasis, 2.0, now);
        }
      }
    }

    // 4. Ingest known anime ratings if provided
    if (data.knownAnimeRatings && data.knownAnimeRatings.length > 0 && animeMap) {
      for (const item of data.knownAnimeRatings) {
        const anime = animeMap.get(item.animeId);
        if (anime) {
          const event = {
            id: `onboarding_${item.animeId}_${now}`,
            animeId: item.animeId,
            type: 'EXPLICIT_RATING',
            metadata: {
              ratingValue: item.rating
            },
            timestamp: now
          };
          const features = FeatureExtractor.extractFeatures(anime);
          const signalWeight = SignalProcessor.calculateSignalWeight(event);
          this.updateDimensionWeights(profile.genres, features.genres, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.GENRES, now, event.type);
          this.updateDimensionWeights(profile.themes, features.themes, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.THEMES, now, event.type);
          this.updateDimensionWeights(profile.storyFeatures, features.storyFeatures, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.STORY_FEATURES, now, event.type);
          this.updateBehaviorSummary(profile, event);
        }
      }
    }

    // 5. Normalize dimensions
    this.normalizeDimension(profile.genres);
    this.normalizeDimension(profile.themes);
    this.normalizeDimension(profile.storyFeatures);
    profile.lastCalculatedAt = now;
    return profile;
  }
  static addPriorWeight(dimensionMap, name, score, timestamp) {
    if (!dimensionMap[name]) {
      dimensionMap[name] = {
        rawScore: 0,
        normalizedWeight: 0,
        positiveScore: 0,
        negativeScore: 0,
        interactionCount: 0,
        lastUpdated: timestamp
      };
    }
    dimensionMap[name].rawScore += score;
    dimensionMap[name].positiveScore = (dimensionMap[name].positiveScore || 0) + score;
    dimensionMap[name].interactionCount += 1;
    dimensionMap[name].lastUpdated = timestamp;
  }

  /**
   * Processes a single interaction event and returns an updated, normalized UserTasteProfile.
   */
  static processInteraction(event, anime, currentProfile) {
    const profile = currentProfile ? JSON.parse(JSON.stringify(currentProfile)) : this.createEmptyProfile();
    const signalWeight = SignalProcessor.calculateSignalWeight(event);
    const features = FeatureExtractor.extractFeatures(anime);
    const timestamp = event.timestamp || Date.now();

    // 1. Update Genres
    this.updateDimensionWeights(profile.genres, features.genres, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.GENRES, timestamp, event.type);

    // 2. Update Themes
    this.updateDimensionWeights(profile.themes, features.themes, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.THEMES, timestamp, event.type);

    // 3. Update Story Features
    this.updateDimensionWeights(profile.storyFeatures, features.storyFeatures, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.STORY_FEATURES, timestamp, event.type);

    // 4. Update Tags
    if (!profile.tags) profile.tags = {};
    this.updateDimensionWeights(profile.tags, features.tags, signalWeight, LEARNING_CONFIG.DIMENSION_CONTRIBUTION.TAGS, timestamp, event.type);

    // 5. Update Behavior Summary
    this.updateBehaviorSummary(profile, event);

    // 6. Normalize all dimensions
    this.normalizeDimension(profile.genres);
    this.normalizeDimension(profile.themes);
    this.normalizeDimension(profile.storyFeatures);
    this.normalizeDimension(profile.tags);
    profile.lastCalculatedAt = timestamp;
    return profile;
  }

  /**
   * Rebuilds the entire taste profile from scratch from a sequence of historical events.
   */
  static rebuildProfileFromHistory(events, animeMap, userId = 'local-user') {
    let profile = this.createEmptyProfile(userId);

    // Sort events chronologically ascending
    const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp);
    for (const event of sortedEvents) {
      const anime = animeMap.get(event.animeId);
      if (anime) {
        profile = this.processInteraction(event, anime, profile);
      }
    }
    return profile;
  }

  /**
   * Updates raw scores and interaction counts for a specific dimension map.
   */
  static updateDimensionWeights(dimensionMap, features, signalWeight, dimensionMultiplier, timestamp, eventType) {
    const netDelta = signalWeight * dimensionMultiplier;
    for (const [name, featureStrength] of Object.entries(features)) {
      const delta = netDelta * featureStrength;
      if (!dimensionMap[name]) {
        dimensionMap[name] = {
          rawScore: 0,
          normalizedWeight: 0,
          positiveScore: 0,
          negativeScore: 0,
          interactionCount: 0,
          lastUpdated: timestamp
        };
      }
      const target = dimensionMap[name];
      target.rawScore = Number((target.rawScore + delta).toFixed(4));
      target.interactionCount += 1;
      target.lastUpdated = timestamp;
      if (delta > 0) {
        target.positiveScore = Number(((target.positiveScore || 0) + delta).toFixed(4));
      } else if (delta < 0) {
        if (eventType === 'REMOVE_COMPLETED') {
          // Rollback positive score previously added by completion, rather than treating as dislike
          target.positiveScore = Number(Math.max(0, (target.positiveScore || 0) + delta).toFixed(4));
        } else {
          // Explicit dislike or negative signal
          target.negativeScore = Number(((target.negativeScore || 0) + Math.abs(delta)).toFixed(4));
        }
      }
    }
  }

  /**
   * Updates behavioral tracking counters in the profile.
   */
  static updateBehaviorSummary(profile, event) {
    const summary = profile.behaviorSummary;
    summary.totalEvents += 1;
    switch (event.type) {
      case 'MARK_COMPLETED':
        summary.totalCompleted += 1;
        break;
      case 'REMOVE_COMPLETED':
        summary.totalCompleted = Math.max(0, summary.totalCompleted - 1);
        break;
      case 'EXPLICIT_LIKE':
        summary.totalLiked += 1;
        break;
      case 'EXPLICIT_DISLIKE':
        summary.totalDisliked += 1;
        break;
      case 'EXPLICIT_RATING':
        {
          const rating = event.metadata?.ratingValue;
          if (typeof rating === 'number' && !isNaN(rating)) {
            const prevTotal = summary.totalRated;
            const prevAvg = summary.averageRating || 0;
            summary.totalRated += 1;
            summary.averageRating = Number(((prevAvg * prevTotal + rating) / summary.totalRated).toFixed(2));
          }
          break;
        }
      default:
        break;
    }
  }

  /**
   * Normalizes raw feature scores in a dimension into bounded [-1.0, +1.0] weights.
   */
  static normalizeDimension(dimensionMap) {
    const keys = Object.keys(dimensionMap);
    if (keys.length === 0) return;
    let maxAbsScore = 0;
    for (const key of keys) {
      const absScore = Math.abs(dimensionMap[key].rawScore);
      if (absScore > maxAbsScore) {
        maxAbsScore = absScore;
      }
    }
    const denominator = Math.max(maxAbsScore, LEARNING_CONFIG.MIN_NORMALIZATION_DENOMINATOR);
    for (const key of keys) {
      const raw = dimensionMap[key].rawScore;
      const normalized = clamp(raw / denominator, -1.0, 1.0);
      dimensionMap[key].normalizedWeight = Number(normalized.toFixed(3));
    }
  }

  /**
   * Retrieves top positive preferences for a dimension.
   */
  static getTopPreferences(profile, dimension, topK = 5) {
    const map = profile[dimension] || {};
    return Object.entries(map).filter(([_, fw]) => fw.normalizedWeight > 0).map(([name, fw]) => ({
      name,
      weight: fw.normalizedWeight,
      rawScore: fw.rawScore,
      interactionCount: fw.interactionCount,
      polarity: 'POSITIVE'
    })).sort((a, b) => b.weight - a.weight).slice(0, topK);
  }

  /**
   * Retrieves negative / disfavored preferences for a dimension.
   */
  static getNegativePreferences(profile, dimension, topK = 5) {
    const map = profile[dimension] || {};
    return Object.entries(map).filter(([_, fw]) => fw.normalizedWeight < 0).map(([name, fw]) => ({
      name,
      weight: fw.normalizedWeight,
      rawScore: fw.rawScore,
      interactionCount: fw.interactionCount,
      polarity: 'NEGATIVE'
    })).sort((a, b) => a.weight - b.weight).slice(0, topK);
  }

  /**
   * Calculates overall taste profile summary and confidence score.
   */
  static getProfileSummary(profile) {
    const summary = profile.behaviorSummary;
    let profileConfidence = 'NONE';
    if (summary.totalEvents >= LEARNING_CONFIG.CONFIDENCE_THRESHOLDS.HIGH && summary.totalCompleted >= 3) {
      profileConfidence = 'HIGH';
    } else if (summary.totalEvents >= LEARNING_CONFIG.CONFIDENCE_THRESHOLDS.MEDIUM) {
      profileConfidence = 'MEDIUM';
    } else if (summary.totalEvents >= LEARNING_CONFIG.CONFIDENCE_THRESHOLDS.LOW) {
      profileConfidence = 'LOW';
    }
    const totalActiveFeatures = Object.keys(profile.genres).length + Object.keys(profile.themes).length + Object.keys(profile.storyFeatures).length;
    return {
      topGenres: this.getTopPreferences(profile, 'genres', 5),
      dislikedGenres: this.getNegativePreferences(profile, 'genres', 5),
      topThemes: this.getTopPreferences(profile, 'themes', 5),
      dislikedThemes: this.getNegativePreferences(profile, 'themes', 5),
      topStoryTraits: this.getTopPreferences(profile, 'storyFeatures', 5),
      dislikedStoryTraits: this.getNegativePreferences(profile, 'storyFeatures', 5),
      behaviorSummary: summary,
      profileConfidence,
      totalActiveFeatures
    };
  }
}