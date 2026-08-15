import { showToast, showConfirmModal, formatDate, escapeHtml, renderEmojiRatingHtml, EMOJI_RATING_OPTIONS } from './ui-helpers.js';
export class MyAnimeView {
  currentSearchQuery = '';
  currentGenreFilter = '';
  currentStatusTab = 'COMPLETED';
  constructor(container, libraryService, onStateChange) {
    this.container = container;
    this.libraryService = libraryService;
    this.onStateChange = onStateChange;
  }
  async render() {
    const items = await this.libraryService.getCompletedLibrary(this.currentSearchQuery, this.currentGenreFilter, this.currentStatusTab);
    this.renderLibrary(items);
  }
  renderLibrary(items) {
    const headerHtml = `
      <div class="library-header">
        <h2 class="section-title">My Anime Library</h2>
        <span class="library-count">${items.length} ${this.currentStatusTab.toLowerCase()}</span>
      </div>

      <div class="library-status-tabs">
        <button type="button" class="status-tab-btn ${this.currentStatusTab === 'COMPLETED' ? 'active' : ''}" data-status="COMPLETED">Completed</button>
        <button type="button" class="status-tab-btn ${this.currentStatusTab === 'WATCHING' ? 'active' : ''}" data-status="WATCHING">Watching</button>
        <button type="button" class="status-tab-btn ${this.currentStatusTab === 'PLANNED' ? 'active' : ''}" data-status="PLANNED">Planned</button>
        <button type="button" class="status-tab-btn ${this.currentStatusTab === 'CAUGHT_UP' ? 'active' : ''}" data-status="CAUGHT_UP">Caught Up</button>
        <button type="button" class="status-tab-btn ${this.currentStatusTab === 'ALL' ? 'active' : ''}" data-status="ALL">All</button>
      </div>

      <div class="library-controls">
        <input
          type="text"
          id="library-search-input"
          class="input-control input-sm"
          placeholder="Filter personal library..."
          value="${escapeHtml(this.currentSearchQuery)}"
          aria-label="Filter completed library"
        />
        <select id="library-genre-filter" class="select-control select-sm" aria-label="Filter by genre">
          <option value="">All Genres</option>
          <option value="Action" ${this.currentGenreFilter === 'Action' ? 'selected' : ''}>Action</option>
          <option value="Adventure" ${this.currentGenreFilter === 'Adventure' ? 'selected' : ''}>Adventure</option>
          <option value="Comedy" ${this.currentGenreFilter === 'Comedy' ? 'selected' : ''}>Comedy</option>
          <option value="Drama" ${this.currentGenreFilter === 'Drama' ? 'selected' : ''}>Drama</option>
          <option value="Fantasy" ${this.currentGenreFilter === 'Fantasy' ? 'selected' : ''}>Fantasy</option>
          <option value="Mystery" ${this.currentGenreFilter === 'Mystery' ? 'selected' : ''}>Mystery</option>
          <option value="Psychological" ${this.currentGenreFilter === 'Psychological' ? 'selected' : ''}>Psychological</option>
          <option value="Romance" ${this.currentGenreFilter === 'Romance' ? 'selected' : ''}>Romance</option>
          <option value="Sci-Fi" ${this.currentGenreFilter === 'Sci-Fi' ? 'selected' : ''}>Sci-Fi</option>
          <option value="Slice of Life" ${this.currentGenreFilter === 'Slice of Life' ? 'selected' : ''}>Slice of Life</option>
          <option value="Sports" ${this.currentGenreFilter === 'Sports' ? 'selected' : ''}>Sports</option>
          <option value="Supernatural" ${this.currentGenreFilter === 'Supernatural' ? 'selected' : ''}>Supernatural</option>
        </select>
      </div>
    `;
    if (items.length === 0) {
      this.container.innerHTML = `
        ${headerHtml}
        <div class="empty-state">
          <span class="empty-icon">📖</span>
          <h3>No Anime in ${this.currentStatusTab}</h3>
          <p>Search the catalog to find shows you've watched, or browse recommendations and mark them complete or watching.</p>
        </div>
      `;
      this.attachFilterListeners();
      return;
    }
    const cardsHtml = items.map(item => {
      const anime = item.anime;
      const state = item.state;
      const genresHtml = anime.genres.slice(0, 3).map(g => `<span class="tag tag-genre">${escapeHtml(g)}</span>`).join('');

      // Release & User Status Badges
      const releaseBadgeText = anime.releaseStatus === 'ONGOING' ? '🟢 Ongoing' : anime.releaseStatus === 'UPCOMING' ? '🟡 Upcoming' : '🔵 Completed';
      const userBadgeText = state.status === 'COMPLETED' ? '✓ Completed' : state.status === 'WATCHING' ? '▶ Watching' : state.status === 'PLANNED' ? '📋 Planned' : state.status === 'CAUGHT_UP' ? '✓ Caught Up' : state.status;
      return `
          <div class="library-item-card" data-anime-id="${escapeHtml(anime.id)}">
            <div class="library-card-main">
              <div class="library-title-row">
                <div class="title-with-status">
                  <h3 class="anime-title">${escapeHtml(anime.title)}</h3>
                  <div class="status-badges-group">
                    <span class="badge badge-release">${releaseBadgeText}</span>
                    <span class="badge badge-user-status">${userBadgeText}</span>
                  </div>
                </div>
                <span class="completion-date">${state.completedAt ? `Completed ${formatDate(state.completedAt)}` : `Updated ${formatDate(state.updatedAt)}`}</span>
              </div>
              <div class="anime-meta">
                <span>${escapeHtml(anime.format)}</span>
                <span>•</span>
                <span>${anime.episodes} Ep</span>
                <span>•</span>
                <span>★ ${anime.scores?.globalScore?.toFixed(1) || '8.0'}</span>
              </div>
              <div class="rec-tags">
                ${genresHtml}
              </div>
            </div>

            <div class="library-card-footer">
              <div class="rating-wrapper">
                <span class="rating-label">My Rating:</span>
                ${renderEmojiRatingHtml(state.userRating, anime.id)}
              </div>
              <div class="action-btn-group">
                <button class="btn btn-secondary btn-xs copy-lib-btn" data-anime-id="${escapeHtml(anime.id)}" title="Copy Title">
                  📋 Copy
                </button>
                <button class="btn btn-outline-danger btn-xs remove-lib-btn" data-anime-id="${escapeHtml(anime.id)}" title="Remove from Library">
                  ✕ Remove
                </button>
              </div>
            </div>
          </div>
        `;
    }).join('');
    this.container.innerHTML = `
      ${headerHtml}
      <div class="library-list">
        ${cardsHtml}
      </div>
    `;
    this.attachFilterListeners();
    this.attachItemListeners();
  }
  attachFilterListeners() {
    const searchInput = this.container.querySelector('#library-search-input');
    const genreSelect = this.container.querySelector('#library-genre-filter');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          this.currentSearchQuery = searchInput.value;
          this.render();
        }, 180);
      });
    }
    if (genreSelect) {
      genreSelect.addEventListener('change', () => {
        this.currentGenreFilter = genreSelect.value;
        this.render();
      });
    }

    // Status tabs
    this.container.querySelectorAll('.status-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = btn.getAttribute('data-status');
        if (st) {
          this.currentStatusTab = st;
          this.render();
        }
      });
    });
  }
  attachItemListeners() {
    // Copy Title
    this.container.querySelectorAll('.copy-lib-btn').forEach(btn => {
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

    // Remove from Library
    this.container.querySelectorAll('.remove-lib-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        showConfirmModal('Remove from Library?', 'This will remove this anime from your library and return it to your candidate pool. (This does not mean you disliked it).', async () => {
          try {
            await this.libraryService.removeFromCompleted(id);
            showToast('Removed from Library. Candidate restored.');
            this.onStateChange?.();
            await this.render();
          } catch (err) {
            showToast(`Error: ${String(err)}`, 2500, true);
          }
        }, 'Remove Anime', true);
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
          showToast(`Updated rating to: ${label}!`);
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