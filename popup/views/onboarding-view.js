import { CANONICAL_TAXONOMY } from '../../config/taxonomy.js';
import { showToast, escapeHtml, renderEmojiRatingHtml } from './ui-helpers.js';
export class OnboardingView {
  // Multi-step state
  currentStep = 1;
  selectedTaxonomyIds = new Set();
  searchQuery = '';
  activeCategoryFilter = 'ALL';
  storyPrefs = {
    protagonist: 'neutral',
    pacing: 'neutral',
    tone: 'neutral',
    emphasis: 'neutral'
  };
  selectedKnownAnime = new Map();
  animeSearchQuery = '';
  animeSearchResults = [];
  constructor(container, metadataProvider, libraryService, onComplete, isRecalibration = false) {
    this.container = container;
    this.metadataProvider = metadataProvider;
    this.libraryService = libraryService;
    this.onComplete = onComplete;
    this.isRecalibration = isRecalibration;
  }
  async render() {
    if (this.currentStep === 1) {
      this.renderStep1Genres();
    } else if (this.currentStep === 2) {
      this.renderStep2StoryPrefs();
    } else {
      await this.renderStep3KnownAnime();
    }
  }

  // -------------------------------------------------------------
  // Step 1: Searchable Multi-Select Genre & Theme Taxonomy
  // -------------------------------------------------------------
  renderStep1Genres() {
    let filteredTaxonomy = CANONICAL_TAXONOMY;
    if (this.activeCategoryFilter !== 'ALL') {
      filteredTaxonomy = filteredTaxonomy.filter(t => t.category === this.activeCategoryFilter);
    }
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.trim().toLowerCase();
      filteredTaxonomy = filteredTaxonomy.filter(t => t.name.toLowerCase().includes(q));
    }
    const pillsHtml = filteredTaxonomy.map(item => {
      const isSelected = this.selectedTaxonomyIds.has(item.id);
      return `
        <button type="button" class="onboard-pill ${isSelected ? 'selected' : ''}" data-id="${item.id}" data-name="${escapeHtml(item.name)}" data-category="${item.category}">
          ${isSelected ? '✓ ' : '+ '}${escapeHtml(item.name)}
        </button>
      `;
    }).join('');
    this.container.innerHTML = `
      <div class="onboard-wrapper">
        <div class="onboard-header">
          <div class="onboard-step-badge">Step 1 / 3</div>
          <h2 class="onboard-title">Let's learn your taste</h2>
          <p class="onboard-subtitle">Pick the kinds of anime you usually enjoy (3–5 recommended).</p>
        </div>

        <div class="onboard-search-group">
          <input
            type="text"
            id="onboard-genre-search"
            class="input-control input-sm"
            placeholder="Search genres, themes, tags (e.g. Isekai, Cyberpunk)..."
            value="${escapeHtml(this.searchQuery)}"
          />
        </div>

        <div class="onboard-cat-filters">
          <button type="button" class="cat-filter-btn ${this.activeCategoryFilter === 'ALL' ? 'active' : ''}" data-cat="ALL">All</button>
          <button type="button" class="cat-filter-btn ${this.activeCategoryFilter === 'GENRE' ? 'active' : ''}" data-cat="GENRE">Genres</button>
          <button type="button" class="cat-filter-btn ${this.activeCategoryFilter === 'THEME' ? 'active' : ''}" data-cat="THEME">Themes</button>
          <button type="button" class="cat-filter-btn ${this.activeCategoryFilter === 'DEMOGRAPHIC' ? 'active' : ''}" data-cat="DEMOGRAPHIC">Demographics</button>
        </div>

        <div class="onboard-pills-container">
          ${pillsHtml.length > 0 ? pillsHtml : '<p class="empty-hint">No matching taxonomy items found.</p>'}
        </div>

        <div class="onboard-footer">
          <button type="button" id="onboard-skip-btn" class="btn btn-secondary btn-sm">
            Skip Setup
          </button>
          <div class="onboard-count-hint">
            ${this.selectedTaxonomyIds.size} selected
          </div>
          <button type="button" id="onboard-next-btn" class="btn btn-primary btn-sm">
            Next →
          </button>
        </div>
      </div>
    `;
    this.attachStep1Listeners();
  }
  attachStep1Listeners() {
    const searchInput = this.container.querySelector('#onboard-genre-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        this.searchQuery = searchInput.value;
        this.renderStep1Genres();
      });
    }
    this.container.querySelectorAll('.cat-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeCategoryFilter = btn.getAttribute('data-cat');
        this.renderStep1Genres();
      });
    });
    this.container.querySelectorAll('.onboard-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const id = pill.getAttribute('data-id');
        if (!id) return;
        if (this.selectedTaxonomyIds.has(id)) {
          this.selectedTaxonomyIds.delete(id);
        } else {
          this.selectedTaxonomyIds.add(id);
        }
        this.renderStep1Genres();
      });
    });
    this.container.querySelector('#onboard-skip-btn')?.addEventListener('click', async () => {
      await this.handleSkip();
    });
    this.container.querySelector('#onboard-next-btn')?.addEventListener('click', () => {
      this.currentStep = 2;
      this.render();
    });
  }

  // -------------------------------------------------------------
  // Step 2: Story & Tone Preferences (High-Value Priors)
  // -------------------------------------------------------------
  renderStep2StoryPrefs() {
    const renderOptionGroup = (key, title, options) => {
      const buttons = options.map(opt => {
        const isSelected = this.storyPrefs[key] === opt.val;
        return `
          <button type="button" class="story-choice-btn ${isSelected ? 'active' : ''}" data-key="${key}" data-val="${opt.val}">
            ${escapeHtml(opt.label)}
          </button>
        `;
      }).join('');
      return `
        <div class="story-pref-group">
          <span class="story-pref-label">${title}</span>
          <div class="story-choice-grid">
            ${buttons}
          </div>
        </div>
      `;
    };
    this.container.innerHTML = `
      <div class="onboard-wrapper">
        <div class="onboard-header">
          <div class="onboard-step-badge">Step 2 / 3</div>
          <h2 class="onboard-title">Your Story Preferences</h2>
          <p class="onboard-subtitle">Fine-tune narrative traits to help AnimeSense narrow your focus.</p>
        </div>

        <div class="story-prefs-container">
          ${renderOptionGroup('protagonist', 'Protagonist Archetype', [{
      val: 'strong',
      label: '⚡ Strong / Overpowered'
    }, {
      val: 'strategic',
      label: '🧠 Clever / Strategic'
    }, {
      val: 'growth',
      label: '🌱 Character Growth'
    }, {
      val: 'neutral',
      label: 'Doesn\'t matter'
    }])}

          ${renderOptionGroup('pacing', 'Story Pacing', [{
      val: 'FAST',
      label: '⏩ Fast & Action-Packed'
    }, {
      val: 'MODERATE',
      label: '⚖️ Balanced'
    }, {
      val: 'SLOW_BURN',
      label: '🍵 Slow / Atmospheric'
    }, {
      val: 'neutral',
      label: 'Doesn\'t matter'
    }])}

          ${renderOptionGroup('tone', 'Narrative Tone', [{
      val: 'DARK',
      label: '🌑 Dark & Gritty'
    }, {
      val: 'LIGHT_HEARTED',
      label: '☀️ Light & Heartwarming'
    }, {
      val: 'BALANCED',
      label: '🎭 Mixed / Balanced'
    }, {
      val: 'neutral',
      label: 'Doesn\'t matter'
    }])}

          ${renderOptionGroup('emphasis', 'Story Focus Priority', [{
      val: 'worldBuilding',
      label: '🗺️ Deep World-Building'
    }, {
      val: 'characterDriven',
      label: '👥 Deep Characters'
    }, {
      val: 'Action',
      label: '💥 High Action'
    }, {
      val: 'Mystery',
      label: '🔎 Mystery & Suspense'
    }, {
      val: 'neutral',
      label: 'Doesn\'t matter'
    }])}
        </div>

        <div class="onboard-footer">
          <button type="button" id="onboard-back-btn" class="btn btn-secondary btn-sm">
            ← Back
          </button>
          <button type="button" id="onboard-skip-btn" class="btn btn-secondary btn-sm">
            Skip Setup
          </button>
          <button type="button" id="onboard-next-btn" class="btn btn-primary btn-sm">
            Next →
          </button>
        </div>
      </div>
    `;
    this.attachStep2Listeners();
  }
  attachStep2Listeners() {
    this.container.querySelectorAll('.story-choice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        const val = btn.getAttribute('data-val');
        if (key && val) {
          this.storyPrefs[key] = val;
          this.renderStep2StoryPrefs();
        }
      });
    });
    this.container.querySelector('#onboard-back-btn')?.addEventListener('click', () => {
      this.currentStep = 1;
      this.render();
    });
    this.container.querySelector('#onboard-skip-btn')?.addEventListener('click', async () => {
      await this.handleSkip();
    });
    this.container.querySelector('#onboard-next-btn')?.addEventListener('click', () => {
      this.currentStep = 3;
      this.render();
    });
  }

  // -------------------------------------------------------------
  // Step 3: Known Anime & Face Rating (Optional Calibration)
  // -------------------------------------------------------------
  async renderStep3KnownAnime() {
    if (this.animeSearchQuery.trim() && this.animeSearchResults.length === 0) {
      this.animeSearchResults = await this.metadataProvider.searchAnime(this.animeSearchQuery, {
        limit: 5
      });
    }
    const selectedCardsHtml = Array.from(this.selectedKnownAnime.values()).map(({
      anime,
      rating
    }) => {
      return `
        <div class="onboard-selected-anime-row" data-anime-id="${escapeHtml(anime.id)}">
          <div class="anime-info-compact">
            <span class="anime-title-sm">${escapeHtml(anime.title)}</span>
            <span class="anime-meta-sm">${anime.genres.slice(0, 2).join(', ')}</span>
          </div>
          <div class="rating-picker-compact">
            ${renderEmojiRatingHtml(rating, anime.id)}
            <button type="button" class="btn-remove-anime" data-anime-id="${escapeHtml(anime.id)}" title="Remove">✕</button>
          </div>
        </div>
      `;
    }).join('');
    const searchDropdownHtml = this.animeSearchResults.filter(a => !this.selectedKnownAnime.has(a.id)).map(a => {
      return `
          <div class="search-drop-item" data-anime-id="${escapeHtml(a.id)}">
            <span class="drop-title">${escapeHtml(a.title)}</span>
            <span class="drop-meta">${a.genres.slice(0, 2).join(', ')} • ★ ${a.scores.globalScore}</span>
          </div>
        `;
    }).join('');
    this.container.innerHTML = `
      <div class="onboard-wrapper">
        <div class="onboard-header">
          <div class="onboard-step-badge">Step 3 / 3</div>
          <h2 class="onboard-title">Already watched some anime?</h2>
          <p class="onboard-subtitle">Pick a few you've seen and rate them to seed your calibration.</p>
        </div>

        <div class="onboard-anime-search">
          <input
            type="text"
            id="onboard-anime-search-input"
            class="input-control input-sm"
            placeholder="Search anime you've watched (e.g. Solo Leveling, Re:ZERO)..."
            value="${escapeHtml(this.animeSearchQuery)}"
          />
          ${searchDropdownHtml.length > 0 ? `<div class="search-dropdown-menu">${searchDropdownHtml}</div>` : ''}
        </div>

        <div class="onboard-known-list">
          ${selectedCardsHtml.length > 0 ? selectedCardsHtml : '<div class="empty-known-hint">Search and add titles above (optional), or click finish below.</div>'}
        </div>

        <div class="onboard-footer">
          <button type="button" id="onboard-back-btn" class="btn btn-secondary btn-sm">
            ← Back
          </button>
          <button type="button" id="onboard-finish-btn" class="btn btn-primary btn-sm">
            ✨ Build My Recommendations
          </button>
        </div>
      </div>
    `;
    this.attachStep3Listeners();
  }
  attachStep3Listeners() {
    const input = this.container.querySelector('#onboard-anime-search-input');
    if (input) {
      let debounceTimer;
      input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(async () => {
          this.animeSearchQuery = input.value;
          if (this.animeSearchQuery.trim()) {
            this.animeSearchResults = await this.metadataProvider.searchAnime(this.animeSearchQuery, {
              limit: 5
            });
          } else {
            this.animeSearchResults = [];
          }
          this.renderStep3KnownAnime();
        }, 180);
      });
    }
    this.container.querySelectorAll('.search-drop-item').forEach(item => {
      item.addEventListener('click', async () => {
        const id = item.getAttribute('data-anime-id');
        if (!id) return;
        const anime = await this.metadataProvider.getAnimeById(id);
        if (anime) {
          this.selectedKnownAnime.set(id, {
            anime,
            rating: 5
          }); // Default 5/5
          this.animeSearchQuery = '';
          this.animeSearchResults = [];
          this.renderStep3KnownAnime();
        }
      });
    });
    this.container.querySelectorAll('.btn-remove-anime').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-anime-id');
        if (id) {
          this.selectedKnownAnime.delete(id);
          this.renderStep3KnownAnime();
        }
      });
    });
    this.container.querySelectorAll('.emoji-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.getAttribute('data-val') || '5', 10);
        const parent = btn.closest('.onboard-selected-anime-row');
        const animeId = parent?.getAttribute('data-anime-id');
        if (animeId && this.selectedKnownAnime.has(animeId)) {
          const entry = this.selectedKnownAnime.get(animeId);
          entry.rating = val;
          this.renderStep3KnownAnime();
        }
      });
    });
    this.container.querySelector('#onboard-back-btn')?.addEventListener('click', () => {
      this.currentStep = 2;
      this.render();
    });
    this.container.querySelector('#onboard-finish-btn')?.addEventListener('click', async () => {
      await this.handleFinish();
    });
  }

  // -------------------------------------------------------------
  // Finalization Handlers
  // -------------------------------------------------------------
  async handleFinish() {
    const finishBtn = this.container.querySelector('#onboard-finish-btn');
    if (finishBtn) {
      finishBtn.setAttribute('disabled', 'true');
      finishBtn.textContent = 'Building Profile...';
    }

    // 1. Map taxonomy selections to Genres and Themes
    const selectedGenres = [];
    const selectedThemes = [];
    const selectedDemographics = [];
    for (const id of this.selectedTaxonomyIds) {
      const entry = CANONICAL_TAXONOMY.find(t => t.id === id);
      if (entry) {
        if (entry.category === 'GENRE') selectedGenres.push(entry.name);else if (entry.category === 'THEME') selectedThemes.push(entry.name);else if (entry.category === 'DEMOGRAPHIC') selectedDemographics.push(entry.name);
      }
    }

    // 2. Map known anime ratings
    const knownAnimeRatings = [];
    for (const [animeId, {
      rating
    }] of this.selectedKnownAnime) {
      knownAnimeRatings.push({
        animeId,
        rating
      });
    }
    const payload = {
      selectedGenres,
      selectedThemes,
      selectedDemographics,
      storyPreferences: this.storyPrefs,
      knownAnimeRatings
    };
    try {
      if (this.isRecalibration) {
        await this.libraryService.recalibrateTaste(payload);
        showToast('Taste profile recalibrated successfully!');
      } else {
        await this.libraryService.completeOnboarding(payload);
        showToast('Taste profile initialized! Curating your feed...');
      }
      this.onComplete();
    } catch (err) {
      showToast(`Error: ${String(err)}`, 3000, true);
      finishBtn?.removeAttribute('disabled');
      if (finishBtn) finishBtn.textContent = '✨ Build My Recommendations';
    }
  }
  async handleSkip() {
    try {
      await this.libraryService.skipOnboarding();
      showToast('Setup skipped. AnimeSense will learn as you interact.');
      this.onComplete();
    } catch (err) {
      showToast(`Error: ${String(err)}`, 2500, true);
    }
  }
}