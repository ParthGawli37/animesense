import { CANONICAL_GENRES } from '../../config/taxonomy.js';
import { showToast, escapeHtml, renderEmojiRatingHtml, EMOJI_RATING_OPTIONS } from './ui-helpers.js';
export { CANONICAL_GENRES as CATALOG_GENRES };
export class SearchView {
  currentQuery = '';
  selectedGenres = new Set();
  expandedAnimeIds = new Set();
  constructor(container, metadataProvider, libraryService, storage, onStateChange) {
    this.container = container;
    this.metadataProvider = metadataProvider;
    this.libraryService = libraryService;
    this.storage = storage;
    this.onStateChange = onStateChange;
  }
  async render() {
    let results;

    // 1. Fetch base results from catalog search or full catalog
    if (this.currentQuery.trim()) {
      results = await this.metadataProvider.searchAnime(this.currentQuery);
    } else {
      results = await this.metadataProvider.getAllAnime();
    }

    // 2. Filter by selected genres with OR semantics for broad discovery
    if (this.selectedGenres.size > 0) {
      const selectedList = Array.from(this.selectedGenres);
      results = results.filter(anime => {
        return selectedList.some(g => anime.genres.includes(g));
      });
    }
    const userStates = await this.storage.getUserAnimeStates();
    this.renderSearchResults(results, userStates);
  }
  renderSearchResults(results, userStates) {
    const genrePillsHtml = CANONICAL_GENRES.map(g => {
      const isSelected = this.selectedGenres.has(g);
      return `<button type="button" class="genre-pill-btn ${isSelected ? 'active' : ''}" data-genre="${escapeHtml(g)}">${escapeHtml(g)}</button>`;
    }).join('');
    const searchHeaderHtml = `
      <div class="search-header">
        <h2 class="section-title">Search Catalog</h2>
        <div class="search-input-group">
          <input
            type="text"
            id="catalog-search-input"
            class="input-control"
            placeholder="Search by title, Romaji, English, character..."
            value="${escapeHtml(this.currentQuery)}"
            aria-label="Search catalog"
          />
        </div>

        <div class="genre-filter-header">
          <span>Filter by Genre (${this.selectedGenres.size} selected):</span>
          ${this.selectedGenres.size > 0 ? `<button type="button" id="clear-genres-btn" class="clear-genres-btn">Clear Filters</button>` : ''}
        </div>
        <div class="genre-pill-bar">
          ${genrePillsHtml}
        </div>
      </div>
    `;
    if (results.length === 0) {
      this.container.innerHTML = `
        ${searchHeaderHtml}
        <div class="empty-state">
          <span class="empty-icon">🔍</span>
          <h3>No Anime Found</h3>
          <p>No titles matched your query and genre filters. Try selecting different genres or searching a broader term.</p>
        </div>
      `;
      this.attachSearchAndFilterListeners();
      return;
    }
    const cardsHtml = results.map(anime => {
      const state = userStates[anime.id];
      const userStatus = state?.status || 'NONE';
      const isCompleted = userStatus === 'COMPLETED';
      const ratingVal = state?.userRating || 0;
      const isExpanded = this.expandedAnimeIds.has(anime.id);
      const hasMultipleSeasons = anime.seasons && anime.seasons.length > 1;

      // Release Status Badge
      const releaseStatus = anime.releaseStatus || 'COMPLETED';
      let releaseBadgeClass = 'badge-release-completed';
      let releaseBadgeText = '🔵 Completed';
      if (releaseStatus === 'ONGOING') {
        releaseBadgeClass = 'badge-release-ongoing';
        releaseBadgeText = '🟢 Ongoing';
      } else if (releaseStatus === 'UPCOMING') {
        releaseBadgeClass = 'badge-release-upcoming';
        releaseBadgeText = '🟡 Upcoming';
      }

      // User Watching Status Badge
      let userBadgeHtml = '';
      if (isCompleted) {
        userBadgeHtml = `<span class="badge badge-completed">✓ Completed</span>`;
      } else if (userStatus === 'WATCHING') {
        userBadgeHtml = `<span class="badge badge-watching">▶ Watching</span>`;
      } else if (userStatus === 'PLANNED') {
        userBadgeHtml = `<span class="badge badge-planned">📋 Planned</span>`;
      } else if (userStatus === 'CAUGHT_UP') {
        userBadgeHtml = `<span class="badge badge-caught-up">✓ Caught Up</span>`;
      }
      const genresHtml = anime.genres.slice(0, 3).map(g => `<span class="tag tag-genre">${escapeHtml(g)}</span>`).join('');
      const altTitle = anime.titles.english || anime.titles.romaji || '';

      // Dynamic Multi-season breakdown sub-panel
      let seasonsListHtml = '';
      if (hasMultipleSeasons && isExpanded) {
        const seasonItems = anime.seasons.map(s => {
          const seasonProg = state?.seasonProgress?.[s.seasonNumber];
          const sStatus = seasonProg?.status || (isCompleted ? 'COMPLETED' : 'NONE');
          const sReleaseText = s.releaseStatus === 'ONGOING' ? '🟢 Ongoing' : s.releaseStatus === 'UPCOMING' ? '🟡 Upcoming' : '🔵 Completed';
          let actionBtnHtml = '';
          if (s.releaseStatus === 'UPCOMING') {
            const isPlanned = sStatus === 'PLANNED';
            actionBtnHtml = `
                <button type="button" class="btn ${isPlanned ? 'btn-secondary' : 'btn-primary'} btn-xs season-plan-btn" data-anime-id="${escapeHtml(anime.id)}" data-season="${s.seasonNumber}">
                  ${isPlanned ? '📋 Planned' : '＋ Plan'}
                </button>
              `;
          } else if (s.releaseStatus === 'ONGOING') {
            const isCaughtUp = sStatus === 'CAUGHT_UP' || sStatus === 'COMPLETED';
            actionBtnHtml = `
                <button type="button" class="btn ${isCaughtUp ? 'btn-secondary' : 'btn-primary'} btn-xs season-caught-up-btn" data-anime-id="${escapeHtml(anime.id)}" data-season="${s.seasonNumber}">
                  ${isCaughtUp ? '✓ Caught Up' : '✓ Caught Up'}
                </button>
              `;
          } else {
            const isSeasonComp = sStatus === 'COMPLETED';
            actionBtnHtml = `
                <button type="button" class="btn ${isSeasonComp ? 'btn-secondary' : 'btn-primary'} btn-xs season-complete-btn" data-anime-id="${escapeHtml(anime.id)}" data-season="${s.seasonNumber}">
                  ${isSeasonComp ? '✓ Completed' : '✓ Complete'}
                </button>
              `;
          }
          return `
              <div class="season-row">
                <div class="season-info">
                  <span class="season-name">Season ${s.seasonNumber}: ${escapeHtml(s.title || `Season ${s.seasonNumber}`)}</span>
                  <span class="season-ep-count">${s.episodes} Ep • ${sReleaseText}</span>
                </div>
                <div class="season-actions">
                  ${actionBtnHtml}
                </div>
              </div>
            `;
        }).join('');
        seasonsListHtml = `
            <div class="seasons-panel">
              <div class="seasons-panel-header">Seasons & Arcs (${anime.seasons.length} Total):</div>
              ${seasonItems}
            </div>
          `;
      }
      return `
          <div class="search-result-card" data-anime-id="${escapeHtml(anime.id)}">
            <div class="search-card-main">
              <div class="search-title-row">
                <div class="title-with-status">
                  <h3 class="anime-title">${escapeHtml(anime.title)}</h3>
                  <div class="status-badges-group">
                    <span class="badge ${releaseBadgeClass}">${releaseBadgeText}</span>
                    ${userBadgeHtml}
                  </div>
                </div>
              </div>
              ${altTitle && altTitle !== anime.title ? `<div class="anime-subtitle">${escapeHtml(altTitle)}</div>` : ''}
              <div class="anime-meta">
                <span>${escapeHtml(anime.format)}</span>
                <span>•</span>
                <span>${anime.episodes} Ep</span>
                <span>•</span>
                <span>★ ${anime.scores?.globalScore?.toFixed(1) || '8.0'}</span>
                ${hasMultipleSeasons ? `<span>•</span><button type="button" class="btn-link toggle-seasons-btn" data-anime-id="${escapeHtml(anime.id)}">${anime.seasons.length} Seasons ${isExpanded ? '▲' : '▼'}</button>` : ''}
              </div>
              <div class="rec-tags">
                ${genresHtml}
              </div>
              ${seasonsListHtml}
            </div>

            <div class="search-card-footer">
              <div class="rating-wrapper">
                <span class="rating-label">Rate:</span>
                ${renderEmojiRatingHtml(ratingVal, anime.id)}
              </div>
              <div class="action-btn-group">
                <button class="btn btn-secondary btn-xs copy-search-btn" data-anime-id="${escapeHtml(anime.id)}" title="Copy Title">
                  📋 Copy
                </button>
                <button class="btn ${isCompleted ? 'btn-secondary' : 'btn-primary'} btn-xs complete-search-btn" data-anime-id="${escapeHtml(anime.id)}">
                  ${isCompleted ? '✓ Completed' : '✓ Mark Complete'}
                </button>
              </div>
            </div>
          </div>
        `;
    }).join('');
    this.container.innerHTML = `
      ${searchHeaderHtml}
      <div class="search-results-meta">
        <span>Found <strong>${results.length}</strong> catalog anime</span>
      </div>
      <div class="search-results-list">
        ${cardsHtml}
      </div>
    `;
    this.attachSearchAndFilterListeners();
    this.attachCardListeners();
  }
  attachSearchAndFilterListeners() {
    const input = this.container.querySelector('#catalog-search-input');
    if (input) {
      let debounceTimer;
      input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          this.currentQuery = input.value;
          this.render();
        }, 180);
      });
    }

    // Genre pill buttons
    this.container.querySelectorAll('.genre-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const genre = btn.getAttribute('data-genre');
        if (!genre) return;
        if (this.selectedGenres.has(genre)) {
          this.selectedGenres.delete(genre);
        } else {
          this.selectedGenres.add(genre);
        }
        this.render();
      });
    });

    // Clear genres button
    const clearBtn = this.container.querySelector('#clear-genres-btn');
    clearBtn?.addEventListener('click', () => {
      this.selectedGenres.clear();
      this.render();
    });
  }
  attachCardListeners() {
    // Toggle seasons expansion
    this.container.querySelectorAll('.toggle-seasons-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        if (this.expandedAnimeIds.has(id)) {
          this.expandedAnimeIds.delete(id);
        } else {
          this.expandedAnimeIds.add(id);
        }
        this.render();
      });
    });

    // Season complete button
    this.container.querySelectorAll('.season-complete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        const seasonNum = parseInt(btn.getAttribute('data-season') || '1', 10);
        if (!id) return;
        try {
          await this.libraryService.markComplete(id, undefined, seasonNum);
          showToast(`Marked Season ${seasonNum} Completed!`);
          this.onStateChange?.();
          await this.render();
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
        }
      });
    });

    // Season plan button
    this.container.querySelectorAll('.season-plan-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        const seasonNum = parseInt(btn.getAttribute('data-season') || '1', 10);
        if (!id) return;
        try {
          await this.libraryService.updateWatchStatus(id, 'PLANNED', seasonNum);
          showToast(`Added Season ${seasonNum} to Planned!`);
          this.onStateChange?.();
          await this.render();
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
        }
      });
    });

    // Season caught up button
    this.container.querySelectorAll('.season-caught-up-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        const seasonNum = parseInt(btn.getAttribute('data-season') || '1', 10);
        if (!id) return;
        try {
          await this.libraryService.updateWatchStatus(id, 'CAUGHT_UP', seasonNum);
          showToast(`Marked Season ${seasonNum} as Caught Up!`);
          this.onStateChange?.();
          await this.render();
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
        }
      });
    });

    // Copy
    this.container.querySelectorAll('.copy-search-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        try {
          const copied = await this.libraryService.copyTitle(id);
          showToast(`Copied "${copied}"!`);
        } catch {
          showToast('Unable to copy title', 2500, true);
        }
      });
    });

    // Complete whole anime
    this.container.querySelectorAll('.complete-search-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        btn.setAttribute('disabled', 'true');
        btn.textContent = 'Saving...';
        try {
          await this.libraryService.markComplete(id);
          showToast('Marked as Completed! Added to library.');
          this.onStateChange?.();
          await this.render();
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
          btn.removeAttribute('disabled');
        }
      });
    });

    // Emoji Rating
    this.container.querySelectorAll('.emoji-btn').forEach(emojiBtn => {
      emojiBtn.addEventListener('click', async () => {
        const val = parseInt(emojiBtn.getAttribute('data-val') || '0', 10);
        const parent = emojiBtn.closest('.emoji-rating');
        const animeId = parent?.getAttribute('data-anime-id');
        if (!animeId || val <= 0) return;
        const opt = EMOJI_RATING_OPTIONS.find(o => o.val === val);
        const label = opt ? `${opt.char} ${opt.shortName}` : `${val}/5`;
        try {
          await this.libraryService.rateAnime(animeId, val);
          showToast(`Rated: ${label}!`);
          parent.querySelectorAll('.emoji-btn').forEach(b => {
            b.classList.toggle('selected', b === emojiBtn);
          });
          this.onStateChange?.();
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
        }
      });
    });
  }
}