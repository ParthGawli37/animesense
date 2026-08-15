import { LearningEngine } from './learning-engine.js';
import { generateUniqueId } from '../utils/id-generator.js';
export class TasteProfileService {
  constructor(storage, metadataProvider) {
    this.storage = storage;
    this.metadataProvider = metadataProvider;
  }

  /**
   * Retrieves current taste profile or creates a fresh empty profile if none exists.
   */
  async getTasteProfile() {
    const existing = await this.storage.getTasteProfile();
    if (existing) return existing;
    const fresh = LearningEngine.createEmptyProfile();
    await this.storage.saveTasteProfile(fresh);
    return fresh;
  }

  /**
   * Initializes the Taste Profile directly from Onboarding preferences and known-anime ratings.
   */
  async initializeFromOnboarding(data) {
    const allAnime = await this.metadataProvider.getAllAnime();
    const animeMap = new Map(allAnime.map(a => [a.id, a]));
    const profile = LearningEngine.initializeProfileFromOnboarding(data, animeMap);
    await this.storage.saveTasteProfile(profile);

    // If known anime were rated during onboarding, record state and events
    if (data.knownAnimeRatings && data.knownAnimeRatings.length > 0) {
      for (const item of data.knownAnimeRatings) {
        const now = Date.now();
        const event = {
          id: generateUniqueId('onboard_ev'),
          animeId: item.animeId,
          type: 'EXPLICIT_RATING',
          metadata: {
            ratingValue: item.rating
          },
          timestamp: now
        };
        await this.storage.appendInteractionEvent(event);
        await this.syncUserAnimeState(event);
        if (item.rating >= 4) {
          // If rated 4 or 5 during onboarding, mark as watched/completed in library
          const completeEvent = {
            id: generateUniqueId('onboard_comp'),
            animeId: item.animeId,
            type: 'MARK_COMPLETED',
            timestamp: now
          };
          await this.syncUserAnimeState(completeEvent);
        }
      }
    }
    return profile;
  }

  /**
   * Records a user interaction, updates user state, updates the Taste Profile incrementally,
   * and persists both to storage atomically.
   */
  async recordInteraction(input) {
    const anime = await this.metadataProvider.getAnimeById(input.animeId);
    if (!anime) {
      throw new Error(`Anime with ID "${input.animeId}" not found in metadata provider.`);
    }
    const event = {
      id: generateUniqueId('ev'),
      animeId: input.animeId,
      type: input.type,
      weightDelta: input.weightDelta ?? 0,
      metadata: input.metadata,
      timestamp: input.timestamp || Date.now()
    };

    // 1. Fetch current profile
    const currentProfile = await this.getTasteProfile();

    // 2. Process interaction through learning engine
    const updatedProfile = LearningEngine.processInteraction(event, anime, currentProfile);

    // 3. Persist updated profile and event log
    await this.storage.saveTasteProfile(updatedProfile);
    await this.storage.appendInteractionEvent(event);

    // 4. Update UserAnimeState if applicable
    await this.syncUserAnimeState(event);
    return updatedProfile;
  }

  /**
   * Synchronizes UserAnimeState according to the interaction event.
   */
  async syncUserAnimeState(event) {
    const animeId = event.animeId;
    let state = await this.storage.getUserAnimeState(animeId);
    if (!state) {
      state = {
        animeId,
        status: 'NONE',
        createdAt: event.timestamp,
        updatedAt: event.timestamp
      };
    }
    switch (event.type) {
      case 'MARK_COMPLETED':
        state.status = 'COMPLETED';
        state.completedAt = event.timestamp;
        break;
      case 'REMOVE_COMPLETED':
        state.status = 'NONE';
        state.completedAt = null;
        break;
      case 'EXPLICIT_LIKE':
        state.liked = true;
        break;
      case 'EXPLICIT_DISLIKE':
        state.liked = false;
        break;
      case 'EXPLICIT_RATING':
        {
          const rating = event.metadata?.ratingValue;
          if (typeof rating === 'number') {
            state.userRating = rating;
          }
          break;
        }
      case 'EPISODE_START':
      case 'WATCH_PROGRESS':
        if (state.status !== 'COMPLETED') {
          state.status = 'WATCHING';
          state.lastWatchedAt = event.timestamp;
        }
        break;
      case 'EARLY_ABANDON':
        if (state.status !== 'COMPLETED') {
          state.status = 'DROPPED';
        }
        break;
      default:
        break;
    }
    state.updatedAt = event.timestamp;
    await this.storage.saveUserAnimeState(state);
  }

  /**
   * Retrieves a high-level human-readable summary of the user's taste profile.
   */
  async getProfileSummary() {
    const profile = await this.getTasteProfile();
    return LearningEngine.getProfileSummary(profile);
  }

  /**
   * Completely rebuilds the taste profile from chronological interaction history.
   */
  async recalculateProfileFromScratch() {
    const events = await this.storage.getInteractionEvents(1000);
    const allAnime = await this.metadataProvider.getAllAnime();
    const animeMap = new Map(allAnime.map(a => [a.id, a]));
    const rebuilt = LearningEngine.rebuildProfileFromHistory(events, animeMap);
    await this.storage.saveTasteProfile(rebuilt);
    return rebuilt;
  }

  /**
   * Resets taste profile and clears all interaction history.
   */
  async resetTasteProfile() {
    const fresh = LearningEngine.createEmptyProfile();
    await this.storage.saveTasteProfile(fresh);
    return fresh;
  }
}