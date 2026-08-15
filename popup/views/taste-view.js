import { escapeHtml } from './ui-helpers.js';
export class TasteView {
  constructor(container, tasteService) {
    this.container = container;
    this.tasteService = tasteService;
  }
  async render() {
    this.container.innerHTML = `
      <div class="view-loading">
        <div class="spinner"></div>
        <p>Analyzing your taste model...</p>
      </div>
    `;
    try {
      const summary = await this.tasteService.getProfileSummary();
      this.renderTasteDashboard(summary);
    } catch (err) {
      this.container.innerHTML = `
        <div class="empty-state error-state">
          <span class="empty-icon">⚠️</span>
          <h3>Error loading taste profile</h3>
          <p>${escapeHtml(String(err))}</p>
        </div>
      `;
    }
  }
  renderTasteDashboard(summary) {
    const b = summary.behaviorSummary;
    const hasData = b.totalEvents > 0 || summary.totalActiveFeatures > 0;
    const confidenceClass = summary.profileConfidence === 'HIGH' ? 'badge-conf-high' : summary.profileConfidence === 'MEDIUM' ? 'badge-conf-med' : summary.profileConfidence === 'LOW' ? 'badge-conf-low' : 'badge-conf-none';

    // 2x2 Compact Summary Cards
    const metricsHtml = `
      <div class="metrics-grid-2x2">
        <div class="metric-box">
          <span class="metric-val ${confidenceClass}">${summary.profileConfidence}</span>
          <span class="metric-lbl">Profile Confidence</span>
        </div>
        <div class="metric-box">
          <span class="metric-val text-purple">${b.totalCompleted}</span>
          <span class="metric-lbl">Completed</span>
        </div>
        <div class="metric-box">
          <span class="metric-val text-blue">${b.totalEvents}</span>
          <span class="metric-lbl">Interactions</span>
        </div>
        <div class="metric-box">
          <span class="metric-val text-emerald">${b.averageRating ? b.averageRating.toFixed(1) : '—'}</span>
          <span class="metric-lbl">Avg Rating</span>
        </div>
      </div>
    `;
    if (!hasData) {
      this.container.innerHTML = `
        <div class="taste-header">
          <h2 class="section-title">Your Taste</h2>
        </div>
        ${metricsHtml}
        <div class="empty-state">
          <span class="empty-icon">🧠</span>
          <h3>AnimeSense is still learning your taste</h3>
          <p>Rate, complete, or interact with a few anime to build your personalized taste graph.</p>
        </div>
      `;
      return;
    }
    const renderPreferenceBars = (prefs, isNegative = false) => {
      if (prefs.length === 0) {
        return `<p class="no-prefs-text">${isNegative ? 'No negative aversions detected' : 'No strong preferences yet'}</p>`;
      }
      return prefs.map(p => {
        const absWeight = Math.abs(p.weight);
        const percent = Math.min(100, Math.round(absWeight * 100));
        const valFormatted = (p.weight > 0 ? '+' : '') + p.weight.toFixed(2);
        return `
            <div class="pref-bar-row">
              <div class="pref-bar-header">
                <span class="pref-name">${escapeHtml(p.name)}</span>
                <span class="pref-weight ${isNegative ? 'pref-neg' : 'pref-pos'}">${valFormatted}</span>
              </div>
              <div class="pref-bar-track">
                <div class="pref-bar-fill ${isNegative ? 'fill-neg' : 'fill-pos'}" style="width: ${percent}%;"></div>
              </div>
            </div>
          `;
      }).join('');
    };
    const positiveFeatures = [...summary.topGenres, ...summary.topThemes].slice(0, 7);
    const negativeFeatures = [...summary.dislikedGenres, ...summary.dislikedThemes].slice(0, 5);
    this.container.innerHTML = `
      <div class="taste-header">
        <h2 class="section-title">Your Taste</h2>
        <span class="rec-count">${summary.totalActiveFeatures} Active Dimensions</span>
      </div>

      ${metricsHtml}

      <div class="taste-section">
        <h3 class="subsection-title">🔥 Top Positive Preferences</h3>
        <div class="pref-group">
          ${renderPreferenceBars(positiveFeatures, false)}
        </div>
      </div>

      ${negativeFeatures.length > 0 ? `
        <div class="taste-section">
          <h3 class="subsection-title">💔 Lower Preferences & Aversions</h3>
          <div class="pref-group">
            ${renderPreferenceBars(negativeFeatures, true)}
          </div>
        </div>
      ` : ''}
    `;
  }
}