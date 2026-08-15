import { INTERACTION_WEIGHTS, LEARNING_CONFIG, RATING_CONFIG } from '../config/constants.js';
import { clamp } from '../utils/vector-math.js';
export class SignalProcessor {
  /**
   * Computes the effective behavioral signal weight for an interaction event.
   */
  static calculateSignalWeight(event) {
    // If the event has a manually overridden weight delta, prioritize it
    if (typeof event.weightDelta === 'number' && event.weightDelta !== 0 && event.type !== 'EXPLICIT_RATING') {
      return event.weightDelta;
    }
    const type = event.type;
    const baseWeight = INTERACTION_WEIGHTS[type] ?? 0;
    switch (type) {
      case 'EXPLICIT_RATING':
        {
          const rating = event.metadata?.ratingValue;
          if (typeof rating === 'number' && !isNaN(rating)) {
            // If rating is legacy 1..10 (> 5), migrate to 1..5 scale
            const val5 = rating > 5 ? RATING_CONFIG.migrate10To5Scale(rating) : rating;
            // Scale around 3.0 (neutral baseline): 1 -> -2.0, 2 -> -1.0, 3 -> 0.0, 4 -> +1.0, 5 -> +2.0
            const diff = (val5 - RATING_CONFIG.NEUTRAL_BASELINE) * 1.0;
            return clamp(diff, LEARNING_CONFIG.RATING_MAX_NEGATIVE_DELTA, LEARNING_CONFIG.RATING_MAX_POSITIVE_DELTA);
          }
          return baseWeight;
        }
      case 'WATCH_PROGRESS':
        {
          const ratio = event.metadata?.progressRatio;
          if (typeof ratio === 'number' && ratio >= 0) {
            if (ratio >= 0.8) return 0.8;
            if (ratio >= 0.5) return 0.5;
            return 0.2;
          }
          return baseWeight;
        }
      case 'EXPLICIT_LIKE':
      case 'EXPLICIT_DISLIKE':
      case 'MARK_COMPLETED':
      case 'REMOVE_COMPLETED':
      case 'REWATCH':
      case 'PAGE_VIEW':
      case 'EPISODE_START':
      case 'EPISODE_COMPLETE':
      case 'EARLY_ABANDON':
      case 'COPY_TITLE':
      case 'SEARCH_SELECT':
      case 'DISMISS_RECOMMENDATION':
      default:
        return baseWeight;
    }
  }

  /**
   * Determines if a given signal is an explicit user declaration vs passive observation.
   */
  static isExplicitSignal(type) {
    return type === 'EXPLICIT_LIKE' || type === 'EXPLICIT_DISLIKE' || type === 'EXPLICIT_RATING' || type === 'MARK_COMPLETED' || type === 'REMOVE_COMPLETED' || type === 'REWATCH';
  }
}