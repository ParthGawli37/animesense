import { showToast, escapeHtml, renderEmojiRatingHtml, EMOJI_RATING_OPTIONS } from './ui-helpers.js';
export class HomeView {
  currentRecommendations = [];
  constructor(container, libraryService, evalService, onStateChange) {
    this.container = container;
    this.libraryService = libraryService;
    this.evalService = evalService;
    this.onStateChange = onStateChange;
  }
  async render(forceRefresh = false) {
    this.container.innerHTML = `
      <div class="view-loading">
        <div class="spinner"></div>
        <p>${forceRefresh ? 'Generating new recommendations...' : 'Restoring recommendations...'}</p>
      </div>
    `;
    try {
      const snapshot = await this.libraryService.getHomeRecommendations(forceRefresh, 10);
      this.currentRecommendations = snapshot.recommendations;

      // Start a new evaluation session if eval service is present and forceRefresh or first time
      if (this.evalService && snapshot.recommendations.length > 0 && forceRefresh) {
        const conf = snapshot.recommendations[0].explanation.confidenceLevel;
        await this.evalService.createSession(snapshot.recommendations, conf, 10);
      }
      this.renderRecommendations(this.currentRecommendations);
    } catch (err) {
      this.container.innerHTML = `
        <div class="empty-state error-state">
          <span class="empty-icon">⚠️</span>
          <h3>Unable to load recommendations</h3>
          <p>${escapeHtml(String(err))}</p>
          <button id="home-retry-btn" class="btn btn-primary btn-sm">Try Again</button>
        </div>
      `;
      document.getElementById('home-retry-btn')?.addEventListener('click', () => this.render(true));
    }
  }
  async refresh() {
    await this.render(true);
    showToast('Recommendations refreshed');
  }
  renderRecommendations(recs) {
    this.currentRecommendations = recs;
    if (recs.length === 0) {
      this.container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">✨</span>
          <h3>You're all caught up!</h3>
          <p>You have reviewed or completed all titles in your active snapshot.</p>
          <button id="home-empty-refresh-btn" class="btn btn-primary btn-sm" style="margin-top: 10px;">
            ↻ Refresh Recommendations
          </button>
        </div>
      `;
      document.getElementById('home-empty-refresh-btn')?.addEventListener('click', () => this.refresh());
      return;
    }
    const cardsHtml = recs.map(rec => {
      const anime = rec.anime;
      const explanation = rec.explanation;
      const isColdStart = explanation.confidenceLevel === 'COLD_START';
      const badgeHtml = isColdStart ? `<span class="badge badge-discovery">Popular & Quality Discovery</span>` : `<span class="badge badge-match">${rec.matchPercentage}% Match</span>`;
      const hasMultipleSeasons = anime.seasons && anime.seasons.length > 1;
      const releaseText = anime.releaseStatus === 'ONGOING' ? '🟢 Ongoing' : anime.releaseStatus === 'UPCOMING' ? '🟡 Upcoming' : '🔵 Completed';
      const genresHtml = anime.genres.slice(0, 3).map(g => `<span class="tag tag-genre">${escapeHtml(g)}</span>`).join('');
      const themesHtml = anime.themes.slice(0, 2).map(t => `<span class="tag tag-theme">${escapeHtml(t)}</span>`).join('');
      const pointsHtml = explanation.points.map(p => `<li class="${p.isNegative ? 'negative-point' : ''}">
                ${p.isNegative ? '⚠️ ' : '• '}${escapeHtml(p.text)}
              </li>`).join('');
      return `
          <article class="rec-card" data-anime-id="${escapeHtml(anime.id)}">
            <div class="rec-card-header">
              <div class="rec-title-group">
                <div class="title-with-status">
                  <h3 class="anime-title">${escapeHtml(anime.title)}</h3>
                  <div class="status-badges-group">
                    <span class="badge badge-release">${releaseText}</span>
                    ${hasMultipleSeasons ? `<span class="badge badge-discovery">${anime.seasons.length} Seasons</span>` : ''}
                  </div>
                </div>
                <div class="anime-meta">
                  <span>${escapeHtml(anime.format)}</span>
                  <span>•</span>
                  <span>${anime.episodes} Ep</span>
                  <span>•</span>
                  <span>★ ${anime.scores?.globalScore?.toFixed(1) || '8.0'}</span>
                </div>
              </div>
              <div class="rec-badge-group">
                ${badgeHtml}
              </div>
            </div>

            <div class="rec-tags">
              ${genresHtml}
              ${themesHtml}
            </div>

            <div class="rec-explanation">
              <span class="explanation-title">${escapeHtml(explanation.headline)}</span>
              <ul class="explanation-points">
                ${pointsHtml}
              </ul>
            </div>

            <!-- Beta Evaluation Feedback Bar -->
            <div class="beta-feedback-bar">
              <span class="beta-feedback-label">Beta Feedback:</span>
              <div class="beta-btn-group">
                <button type="button" class="btn btn-secondary btn-xs eval-btn" data-anime-id="${escapeHtml(anime.id)}" data-feedback="USEFUL" title="Useful recommendation">
                  👍 Useful
                </button>
                <button type="button" class="btn btn-secondary btn-xs eval-btn" data-anime-id="${escapeHtml(anime.id)}" data-feedback="NOT_FOR_ME" title="Not for me">
                  👎 Not for me
                </button>
                <button type="button" class="btn btn-secondary btn-xs eval-btn" data-anime-id="${escapeHtml(anime.id)}" data-feedback="MAYBE_LATER" title="Maybe later">
                  ⏳ Maybe later
                </button>
              </div>
            </div>

            <div class="rec-card-actions">
              <div class="rating-wrapper">
                <span class="rating-label">Rate:</span>
                ${renderEmojiRatingHtml(0, anime.id)}
              </div>
              <div class="action-btn-group">
                <button class="btn btn-secondary btn-xs skip-btn" data-anime-id="${escapeHtml(anime.id)}" title="Skip / Not interested in this anime right now">
                  ⏭️ Skip
                </button>
                <button class="btn btn-secondary btn-xs copy-btn" data-anime-id="${escapeHtml(anime.id)}" title="Copy title to clipboard">
                  📋 Copy
                </button>
                <button class="btn btn-primary btn-xs complete-btn" data-anime-id="${escapeHtml(anime.id)}" title="Mark complete">
                  ✓ Complete
                </button>
              </div>
            </div>
          </article>
        `;
    }).join('');
    this.container.innerHTML = `
      <div class="rec-feed-header">
        <h2 class="section-title">For You</h2>
        <span class="rec-count">${recs.length} recommended</span>
      </div>
      <div class="rec-feed">
        ${cardsHtml}
      </div>
    `;
    this.attachEventListeners();
  }
  attachEventListeners() {
    // Beta Feedback Buttons (Does NOT remove card)
    this.container.querySelectorAll('.eval-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const animeId = btn.getAttribute('data-anime-id');
        const feedback = btn.getAttribute('data-feedback');
        if (!animeId || !feedback || !this.evalService) return;
        try {
          await this.evalService.recordFeedback(animeId, feedback);
          btn.parentElement?.querySelectorAll('.eval-btn').forEach(b => b.classList.remove('active-feedback'));
          btn.classList.add('active-feedback');
          showToast(`Feedback saved (${feedback.toLowerCase()})!`);
        } catch (err) {
          showToast(`Feedback error: ${String(err)}`, 2500, true);
        }
      });
    });

    // Copy Title Buttons (Does NOT remove card)
    this.container.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        try {
          const copied = await this.libraryService.copyTitle(id);
          this.evalService?.trackSessionAction(id, 'COPY_TITLE');
          showToast(`Copied "${copied}"!`);
        } catch {
          showToast('Unable to copy title', 2500, true);
        }
      });
    });

    // Skip Buttons (Removes ONLY this item from the current snapshot)
    this.container.querySelectorAll('.skip-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        btn.setAttribute('disabled', 'true');
        btn.textContent = 'Skipping...';
        try {
          const updatedSnapshot = await this.libraryService.skipAnime(id);
          showToast('Skipped');
          this.onStateChange?.();
          this.renderRecommendations(updatedSnapshot.recommendations);
        } catch (err) {
          showToast(`Error: ${String(err)}`, 2500, true);
          btn.removeAttribute('disabled');
          btn.textContent = '⏭️ Skip';
        }
      });
    });

    // Mark Complete Buttons (Removes ONLY this item from the current snapshot)
    this.container.querySelectorAll('.complete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-anime-id');
        if (!id) return;
        btn.setAttribute('disabled', 'true');
        btn.textContent = 'Saving...';
        try {
          this.evalService?.trackSessionAction(id, 'MARK_COMPLETE');
          const {
            snapshot: updatedSnapshot
          } = await this.libraryService.markComplete(id);
          showToast('Marked as Completed! Added to library.');
          this.onStateChange?.();
          this.renderRecommendations(updatedSnapshot.recommendations);
        } catch (err) {
          showToast(`Error: ${String(err)}`, 3000, true);
          btn.removeAttribute('disabled');
          btn.textContent = '✓ Complete';
        }
      });
    });

    // 5 Faces Emoji Rating Buttons (Does NOT remove or reorder card)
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
          showToast(`Rated: ${label}! Updated taste profile.`);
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