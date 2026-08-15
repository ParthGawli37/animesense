export const EXTENSION_VERSION = '1.0.3';
export const SCHEMA_VERSION = 2;
export const STORAGE_KEYS = {
  SCHEMA_VERSION: 'animesense_schema_version',
  USER_TASTE_PROFILE: 'animesense_taste_profile',
  USER_ANIME_STATES: 'animesense_user_anime_states',
  INTERACTION_EVENTS: 'animesense_interaction_events',
  RECOMMENDATION_CACHE: 'animesense_recommendation_cache',
  RECOMMENDATION_SNAPSHOT: 'animesense_recommendation_snapshot',
  USER_SETTINGS: 'animesense_user_settings'
};
export const INTERACTION_WEIGHTS = {
  PAGE_VIEW: 0.1,
  EPISODE_START: 0.3,
  WATCH_PROGRESS: 0.5,
  EPISODE_COMPLETE: 1.0,
  MARK_COMPLETED: 1.5,
  REWATCH: 1.5,
  EXPLICIT_LIKE: 2.0,
  EXPLICIT_DISLIKE: -2.0,
  EXPLICIT_RATING: 1.0,
  // Scaled around 3.0 (neutral) baseline
  EARLY_ABANDON: -0.5,
  REMOVE_COMPLETED: -1.5,
  COPY_TITLE: 0.4,
  SEARCH_SELECT: 0.3,
  DISMISS_RECOMMENDATION: 0.0 // Evaluation / session-level signal only (zero taste profile bias)
};

export const RATING_CONFIG = {
  MIN_RATING: 1,
  MAX_RATING: 5,
  NEUTRAL_BASELINE: 3,
  // 3 is 😐 Okay / Neutral
  EMOJIS: [{
    val: 1,
    char: '😞',
    label: '1 — Very Poor',
    shortName: 'Very Poor',
    sentiment: 'STRONG_NEGATIVE',
    delta: -2.0
  }, {
    val: 2,
    char: '😕',
    label: '2 — Poor',
    shortName: 'Poor',
    sentiment: 'NEGATIVE',
    delta: -1.0
  }, {
    val: 3,
    char: '😐',
    label: '3 — Okay',
    shortName: 'Okay',
    sentiment: 'NEUTRAL',
    delta: 0.0
  }, {
    val: 4,
    char: '🙂',
    label: '4 — Good',
    shortName: 'Good',
    sentiment: 'POSITIVE',
    delta: +1.0
  }, {
    val: 5,
    char: '🤩',
    label: '5 — Excellent',
    shortName: 'Excellent',
    sentiment: 'STRONG_POSITIVE',
    delta: +2.0
  }],
  /**
   * Migrates legacy 0-10 ratings to 1-5 face ratings:
   * 0-2 -> 1 (Very Poor)
   * 3-4 -> 2 (Poor)
   * 5-6 -> 3 (Neutral)
   * 7-8 -> 4 (Good)
   * 9-10 -> 5 (Excellent)
   */
  migrate10To5Scale(rating) {
    if (rating <= 0) return 0;
    if (rating <= 2) return 1;
    if (rating <= 4) return 2;
    if (rating <= 6) return 3;
    if (rating <= 8) return 4;
    return 5;
  }
};
export const VISUALIZATION_THEME = {
  POSITIVE: {
    BAR_GRADIENT_START: '#818cf8',
    BAR_GRADIENT_END: '#a78bfa',
    BADGE_BG: 'rgba(139, 92, 246, 0.15)',
    BADGE_BORDER: 'rgba(139, 92, 246, 0.4)',
    BADGE_TEXT: '#c4b5fd'
  },
  NEGATIVE: {
    BAR_GRADIENT_START: '#fb7185',
    BAR_GRADIENT_END: '#f43f5e',
    BADGE_BG: 'rgba(244, 63, 94, 0.15)',
    BADGE_BORDER: 'rgba(244, 63, 94, 0.4)',
    BADGE_TEXT: '#fda4af'
  },
  STATUS: {
    COMPLETED: {
      COLOR: '#93c5fd',
      BG: 'rgba(59, 130, 246, 0.15)',
      BORDER: 'rgba(59, 130, 246, 0.3)'
    },
    ONGOING: {
      COLOR: '#6ee7b7',
      BG: 'rgba(16, 185, 129, 0.15)',
      BORDER: 'rgba(16, 185, 129, 0.3)'
    },
    UPCOMING: {
      COLOR: '#fcd34d',
      BG: 'rgba(245, 158, 11, 0.15)',
      BORDER: 'rgba(245, 158, 11, 0.3)'
    },
    WATCHING: {
      COLOR: '#f472b6',
      BG: 'rgba(236, 72, 153, 0.15)',
      BORDER: 'rgba(236, 72, 153, 0.3)'
    },
    PLANNED: {
      COLOR: '#cbd5e1',
      BG: 'rgba(148, 163, 184, 0.15)',
      BORDER: 'rgba(148, 163, 184, 0.3)'
    },
    CAUGHT_UP: {
      COLOR: '#a7f3d0',
      BG: 'rgba(52, 211, 153, 0.15)',
      BORDER: 'rgba(52, 211, 153, 0.3)'
    }
  }
};
export const LEARNING_CONFIG = {
  RATING_NEUTRAL_BASELINE: 3.0,
  RATING_MAX_POSITIVE_DELTA: 2.0,
  RATING_MAX_NEGATIVE_DELTA: -2.0,
  MIN_NORMALIZATION_DENOMINATOR: 3.0,
  CONFIDENCE_THRESHOLDS: {
    LOW: 2,
    MEDIUM: 6,
    HIGH: 15
  },
  DIMENSION_CONTRIBUTION: {
    GENRES: 1.0,
    THEMES: 1.0,
    STORY_FEATURES: 0.8,
    TAGS: 0.6
  }
};
export const RECOMMENDATION_CONFIG = {
  WEIGHTS: {
    GENRE_WEIGHT: 0.30,
    THEME_WEIGHT: 0.25,
    STORY_WEIGHT: 0.20,
    TAG_WEIGHT: 0.05,
    SIMILARITY_WEIGHT: 0.10,
    QUALITY_WEIGHT: 0.06,
    NOVELTY_WEIGHT: 0.04,
    NEGATIVE_PENALTY_WEIGHT: 0.35
  },
  MMR: {
    DEFAULT_LAMBDA: 0.75,
    // Balance: 0.75 relevance vs 0.25 diversity distance
    INTER_ANIME_GENRE_WEIGHT: 0.40,
    INTER_ANIME_THEME_WEIGHT: 0.35,
    INTER_ANIME_STORY_WEIGHT: 0.25
  },
  COLD_START: {
    MIN_EVENTS_FOR_EARLY: 2,
    MIN_EVENTS_FOR_PERSONALIZED: 5,
    MIN_COMPLETED_FOR_PERSONALIZED: 2
  },
  LIMITS: {
    MAX_RECOMMENDATIONS_RETURNED: 10,
    MAX_CANDIDATES_SCORED: 100
  },
  MAX_CACHED_EVENTS: 500
};