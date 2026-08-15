import { EXTENSION_VERSION } from '../../config/constants.js';
import { showToast, showConfirmModal } from './ui-helpers.js';
export class SettingsView {
  constructor(container, storage, tasteService, evalService, onStateChange, onRecalibrateRequest, onFactoryReset) {
    this.container = container;
    this.storage = storage;
    this.tasteService = tasteService;
    this.evalService = evalService;
    this.onStateChange = onStateChange;
    this.onRecalibrateRequest = onRecalibrateRequest;
    this.onFactoryReset = onFactoryReset;
  }
  async render() {
    const settings = await this.storage.getSettings();
    const evalMetrics = this.evalService ? await this.evalService.getEvaluationMetricsSummary() : null;
    this.container.innerHTML = `
      <div class="settings-header">
        <h2 class="section-title">Settings</h2>
      </div>

      <!-- Beta Evaluation Dashboard -->
      ${evalMetrics ? `
        <div class="settings-group beta-analytics-group">
          <h3 class="settings-group-title">📊 Personal Beta Evaluation Analytics</h3>
          <div class="beta-metrics-grid">
            <div class="beta-metric-item">
              <span class="beta-metric-num">${evalMetrics.totalRecommendationsServed}</span>
              <span class="beta-metric-lbl">Served</span>
            </div>
            <div class="beta-metric-item">
              <span class="beta-metric-num">${evalMetrics.totalTitlesCopied}</span>
              <span class="beta-metric-lbl">Copied</span>
            </div>
            <div class="beta-metric-item">
              <span class="beta-metric-num">${evalMetrics.totalMarkedComplete}</span>
              <span class="beta-metric-lbl">Completed</span>
            </div>
            <div class="beta-metric-item">
              <span class="beta-metric-num text-success">${evalMetrics.feedbackCounts.useful}</span>
              <span class="beta-metric-lbl">👍 Useful</span>
            </div>
          </div>

          <div class="beta-rates-row">
            <div class="beta-rate-badge">Top 1 Success: <strong>${(evalMetrics.successRates.top1 * 100).toFixed(0)}%</strong></div>
            <div class="beta-rate-badge">Top 3 Success: <strong>${(evalMetrics.successRates.top3 * 100).toFixed(0)}%</strong></div>
            <div class="beta-rate-badge">Top 5 Success: <strong>${(evalMetrics.successRates.top5 * 100).toFixed(0)}%</strong></div>
          </div>

          <div style="margin-top: 8px;">
            <button id="btn-export-eval" class="btn btn-secondary btn-block btn-xs">
              📊 Export Evaluation Log (JSON)
            </button>
          </div>
        </div>
      ` : ''}

      <div class="settings-group">
        <h3 class="settings-group-title">🎯 Taste Setup & Recalibration</h3>
        <p class="settings-description" style="margin-bottom: 8px;">
          Redo your initial onboarding preferences to adjust your taste priors while preserving your completed library and watch history.
        </p>
        <button id="btn-recalibrate-taste" class="btn btn-secondary btn-block">
          🎯 Recalibrate Taste Preferences
        </button>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">🎯 Discovery & Exploration</h3>
        <div class="settings-row">
          <div class="settings-label-group">
            <span class="settings-label">Exploration Rate</span>
            <span class="settings-description">Percentage of recommendations dedicated to adjacent/novel genres</span>
          </div>
          <select id="setting-exploration" class="select-control select-sm">
            <option value="0.05" ${settings.explorationRatio === 0.05 ? 'selected' : ''}>5% (Strict)</option>
            <option value="0.10" ${settings.explorationRatio === 0.10 ? 'selected' : ''}>10% (Balanced)</option>
            <option value="0.20" ${settings.explorationRatio === 0.20 ? 'selected' : ''}>20% (Adventurous)</option>
          </select>
        </div>

        <div class="settings-row">
          <div class="settings-label-group">
            <span class="settings-label">Copy Title Format</span>
            <span class="settings-description">Preferred title format copied to clipboard</span>
          </div>
          <select id="setting-title-format" class="select-control select-sm">
            <option value="CANONICAL" ${settings.copyTitleFormat === 'CANONICAL' ? 'selected' : ''}>Canonical Title</option>
            <option value="ENGLISH" ${settings.copyTitleFormat === 'ENGLISH' ? 'selected' : ''}>English Title</option>
            <option value="ROMAJI" ${settings.copyTitleFormat === 'ROMAJI' ? 'selected' : ''}>Romaji Title</option>
          </select>
        </div>
      </div>

      <div class="settings-group">
        <h3 class="settings-group-title">💾 Backup & Sync</h3>
        <div class="btn-group-stacked">
          <button id="btn-export-data" class="btn btn-secondary btn-block">
            📥 Export My Data (JSON)
          </button>
          <button id="btn-import-data" class="btn btn-secondary btn-block">
            📤 Import Data (JSON)
          </button>
        </div>
      </div>

      <div class="settings-group danger-zone">
        <h3 class="settings-group-title text-danger">⚠️ Data & Profile Reset</h3>
        <div class="btn-group-stacked">
          <button id="btn-reset-profile" class="btn btn-outline-danger btn-block">
            Reset Taste Profile
          </button>
          <button id="btn-delete-history" class="btn btn-outline-danger btn-block">
            Clear Interaction History
          </button>
          <button id="btn-delete-all" class="btn btn-danger btn-block">
            Delete All Data (Factory Reset)
          </button>
        </div>
      </div>

      <div class="settings-about">
        <p><strong>AnimeSense</strong> v${EXTENSION_VERSION} — Personal Beta</p>
        <p class="text-muted">Offline-first personal anime discovery & intelligence engine.</p>
        <p class="text-muted">Opera / Chromium browser extension (Manifest V3).</p>
      </div>
    `;
    this.attachEventListeners(settings);
  }
  attachEventListeners(currentSettings) {
    // Recalibrate Taste Preferences
    this.container.querySelector('#btn-recalibrate-taste')?.addEventListener('click', () => {
      this.onRecalibrateRequest?.();
    });

    // Exploration Ratio Change
    const expSelect = this.container.querySelector('#setting-exploration');
    expSelect?.addEventListener('change', async () => {
      const ratio = parseFloat(expSelect.value);
      await this.storage.saveSettings({
        explorationRatio: ratio
      });
      showToast('Saved exploration setting!');
      this.onStateChange?.();
    });

    // Copy Title Format Change
    const formatSelect = this.container.querySelector('#setting-title-format');
    formatSelect?.addEventListener('change', async () => {
      const format = formatSelect.value;
      await this.storage.saveSettings({
        copyTitleFormat: format
      });
      showToast('Saved title format preference!');
    });

    // Export Evaluation Data
    this.container.querySelector('#btn-export-eval')?.addEventListener('click', async () => {
      if (!this.evalService) return;
      try {
        const jsonDump = await this.evalService.exportEvaluationData();
        const blob = new Blob([jsonDump], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `animesense_eval_log_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Evaluation log exported!');
      } catch (err) {
        showToast(`Export error: ${String(err)}`, 3000, true);
      }
    });

    // Export Data
    this.container.querySelector('#btn-export-data')?.addEventListener('click', async () => {
      try {
        const jsonDump = await this.storage.exportUserData();
        const blob = new Blob([jsonDump], {
          type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `animesense_backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Data exported successfully!');
      } catch (err) {
        showToast(`Export error: ${String(err)}`, 3000, true);
      }
    });

    // Import Data
    this.container.querySelector('#btn-import-data')?.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async e => {
        const file = e.target?.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async re => {
          const content = re.target?.result;
          const success = await this.storage.importUserData(content);
          if (success) {
            showToast('Data imported successfully!');
            this.onStateChange?.();
            await this.render();
          } else {
            showToast('Invalid backup JSON format.', 3000, true);
          }
        };
        reader.readAsText(file);
      };
      input.click();
    });

    // Reset Taste Profile (Safe: Leaves Completed Library Intact!)
    this.container.querySelector('#btn-reset-profile')?.addEventListener('click', () => {
      showConfirmModal('Reset Taste Profile?', 'This will reset your learned taste dimensions to default. Your Completed Library and saved ratings will remain intact.', async () => {
        await this.tasteService.resetTasteProfile();
        showToast('Taste profile reset. Completed library preserved.');
        this.onStateChange?.();
      }, 'Reset Profile', true);
    });

    // Clear Interaction History
    this.container.querySelector('#btn-delete-history')?.addEventListener('click', () => {
      showConfirmModal('Clear Interaction History?', 'This will remove historical event logs (clicks, views, copies). Your Completed Library will remain untouched.', async () => {
        await this.storage.saveTasteProfile(await this.tasteService.getTasteProfile());
        await this.storage.engine.set('animesense_interaction_events', []);
        showToast('Interaction history cleared.');
        this.onStateChange?.();
      }, 'Clear History', true);
    });

    // Delete All Data (Factory Reset)
    this.container.querySelector('#btn-delete-all')?.addEventListener('click', () => {
      showConfirmModal('DELETE ALL DATA (Factory Reset)?', 'This will permanently delete your Completed Library, ratings, learned Taste Profile, and all interaction history. This action cannot be undone.', async () => {
        await this.storage.clearAllUserData();
        await this.storage.saveSettings({
          onboardingCompleted: false
        });
        if (this.evalService) await this.evalService.clearEvaluationData();
        showToast('All AnimeSense local data deleted.');
        this.onStateChange?.();
        if (this.onFactoryReset) {
          this.onFactoryReset();
        } else {
          await this.render();
        }
      }, 'Delete Everything', true);
    });
  }
}