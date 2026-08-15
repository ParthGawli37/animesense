animesense-v1.0.3/
├── manifest.json            # Manifest V3 extension configuration
├── README.md                # Project documentation
├── TESTER_GUIDE.md          # Manual testing scenarios & verification matrix
├── assets/                  # Extension icons (16px, 48px, 128px)
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
├── background/              # Extension background service worker
│   └── service-worker.js
├── config/                  # Configuration & taxonomy registries
│   ├── constants.js         # Signal weights, bounds, and thresholds
│   └── taxonomy.js          # 81-entry canonical taxonomy registry
├── data/                    # Local static metadata
│   ├── catalog.json         # Bundled offline 104-anime dataset
│   ├── catalog-data.js      # Catalog data module
│   └── index.js
├── evaluation/              # Beta evaluation & session funnel analytics
│   ├── evaluation-service.js
│   ├── failure-classifier.js
│   └── index.js
├── library/                 # Personal library & snapshot management
│   ├── library-service.js
│   └── index.js
├── metadata/                # Offline search & metadata lookup
│   ├── provider.interface.js
│   ├── static-provider.js
│   └── index.js
├── models/                  # Domain data schemas
│   ├── anime.js
│   ├── evaluation.js
│   ├── index.js
│   ├── interaction.js
│   ├── onboarding.js
│   ├── recommendation.js
│   ├── settings.js
│   ├── taste-profile.js
│   └── user-state.js
├── popup/                   # Popup user interface & views
│   ├── popup.html           # Main popup DOM structure
│   ├── popup.css            # Dark theme stylesheet
│   ├── popup.js             # Main router & controller
│   └── views/
│       ├── home-view.js     # Persistent recommendation snapshot view
│       ├── my-anime-view.js # Completed library view
│       ├── onboarding-view.js # 3-step Taste Setup flow
│       ├── search-view.js   # Catalog search & multi-season view
│       ├── settings-view.js # Settings, recalibration & backup view
│       ├── taste-view.js    # Taste profile visualization view
│       ├── ui-helpers.js    # DOM helpers, toasts, rating widgets
│       └── index.js
├── profile/                 # Machine learning & taste profile engine
│   ├── feature-extractor.js # Multi-dimensional feature extraction
│   ├── learning-engine.js   # Score updating, normalization & rebuilding
│   ├── signal-processor.js  # Behavioral signal calculations
│   ├── taste-profile-service.js # Profile persistence and lifecycle
│   └── index.js
├── recommendation/          # Recommendation scoring & MMR diversity
│   ├── baseline-recommender.js # Cold-start popularity baseline
│   ├── candidate-generator.js # Hard exclusion filtering
│   ├── diversity-reranker.js  # MMR diversity re-ranking algorithm
│   ├── explanation-generator.js # Transparent reasoning generator
│   ├── feature-scorer.js    # Cosine and Jaccard compatibility scoring
│   ├── novelty-scorer.js    # Inverse frequency novelty scoring
│   ├── quality-scorer.js    # Global score weighting
│   ├── recommendation-engine.js # Recommendation orchestration
│   ├── similarity.js        # Vector similarity math
│   └── index.js
├── storage/                 # Storage abstraction & Chrome storage engine
│   ├── chrome-local-storage.js # chrome.storage.local implementation
│   ├── memory-storage.js    # In-memory storage fallback
│   ├── storage-service.js   # Typed storage service layer
│   ├── storage.interface.js
│   └── index.js
└── utils/                   # Shared utilities
    ├── id-generator.js      # Unique ID generator
    ├── vector-math.js       # Vector math & clamping functions
    └── index.js                                                                                                                                                                          
    
# AnimeSense 🎌 — Beta Tester Guide

**Target Version:** `v1.0.3`  
**Target Environment:** Opera Desktop, Google Chrome, Brave Browser, Microsoft Edge  
**Build Architecture:** Manifest V3 (Offline-First Local Extension)  

---

## 📌 Introduction for Testers

Thank you for testing **AnimeSense**! AnimeSense is a privacy-focused, client-side anime recommendation extension. It runs 100% locally in your browser with no cloud accounts, no API keys, and zero telemetry.

This guide provides structured test scenarios to verify core features, edge cases, and UI interactions.

---

## 🛠️ Step 1: Installation & Setup

1. **Extract Archive:** Unzip `animesense-v1.0.3.zip` to a folder on your computer (e.g. `C:\animesense-v1.0.3`).
2. **Open Extensions Page:**
   - In **Opera:** Navigate to `opera://extensions`
   - In **Chrome / Brave / Edge:** Navigate to `chrome://extensions`
3. **Enable Developer Mode:** Turn ON the **Developer Mode** toggle (top-right corner).
4. **Load Extension:** Click **Load unpacked** and select the project folder containing `manifest.json`.
5. **Pin Icon:** Pin **AnimeSense** to your browser toolbar for quick access.

---

## 🧪 Test Scenarios & Verification Matrix

### Test Scenario 1: First-Launch Taste Setup (Onboarding)
- [ ] **Step 1 / 3 (Genres & Themes):**
  - Verify title: *"Let's learn your taste"*.
  - Use the search bar to type `"Isekai"` or `"Cyberpunk"` — verify pills filter instantly.
  - Click category pills (`[ All ] [ Genres ] [ Themes ] [ Demographics ]`) — verify list filters correctly.
  - Select 3–5 genres/themes (e.g., `Action`, `Fantasy`, `Adventure`). Selected items should glow purple with a checkmark (`✓ Action`).
  - Click **Next →**.
- [ ] **Step 2 / 3 (Story & Narrative Tone):**
  - Verify 4 narrative questions: *Protagonist Archetype*, *Story Pacing*, *Narrative Tone*, and *Story Focus Priority*.
  - Click your preferences (e.g. `⚡ Strong / Overpowered`, `⏩ Fast`, `🌑 Dark & Gritty`, `🗺️ World-Building`). Selected buttons should highlight purple.
  - Click **Next →**.
- [ ] **Step 3 / 3 (Known Anime Calibration):**
  - Type an anime you have watched (e.g., `"Solo Leveling"` or `"Re:ZERO"`) into the search bar.
  - Click the dropdown item to add it to your calibration list.
  - Click a face emoji (`😞` to `🤩`) to rate it.
  - Click **✨ Build My Recommendations**.
- [ ] **Expected Result:** Extension displays toast confirmation, transitions to the **Home** tab, and renders your first personalized recommendation feed.

---

### Test Scenario 2: Home Recommendation Snapshot & Action Semantics
- [ ] **Recommendation Cards:**
  - Verify card hierarchy: Title, Match % Badge (`XX% Match` or `Popular & Quality Discovery`), Release Status badge (`🔵 Completed` / `🟢 Ongoing` / `🟡 Upcoming`), Episode count, Score, Genres/Themes tags, and Explanation bullet points.
- [ ] **Copy Action:**
  - Click `[ 📋 Copy ]` on a card. Verify toast: `"Copied '<Title>'!"`.
  - Paste into address bar or notepad — verify the title matches.
  - Verify the recommendation cards do **NOT** reorder or regenerate.
- [ ] **5-Face Emoji Rating:**
  - Click `🤩` (5/5) or `🙂` (4/5) on a recommendation card.
  - Verify toast: `"Rated: 🤩 Excellent! Updated taste profile."`.
  - Verify the active recommendation feed remains stable and does **NOT** shift or reload.
- [ ] **Skip Action (`[ ⏭️ Skip ]`):**
  - Click `[ ⏭️ Skip ]` on the first recommendation card.
  - Verify toast: `"Skipped"`.
  - Verify **ONLY** that card disappears, the next card slides up to position #1, and the remaining list length decreases by 1 (no random cards injected).
- [ ] **Mark Complete (`[ ✓ Complete ]`):**
  - Click `[ ✓ Complete ]` on a recommendation.
  - Verify toast: `"Marked as Completed! Added to library."`.
  - Verify the item is removed from Home and added to **My Anime**.
- [ ] **Beta Feedback:**
  - Click `👍 Useful`, `👎 Not for me`, or `⏳ Maybe later` on a card.
  - Verify feedback highlights purple and toast confirms feedback saved.

---

### Test Scenario 3: Explicit Header Refresh (`✨ AnimeSense ↻`)
- [ ] **Header Refresh Interaction:**
  - After rating or completing anime in Test Scenario 2, click the **`✨ AnimeSense ↻`** header logo.
  - Verify toast: `"Recommendations refreshed"`.
  - Verify the feed regenerates 10 fresh recommendations reflecting your updated taste profile.
  - Verify completed anime are strictly excluded.

---

### Test Scenario 4: Search & Multi-Season Franchise Exploration
- [ ] **16-Genre Filter Bar:**
  - Switch to the **Search** tab.
  - Click `Fantasy` — verify catalog filters to fantasy titles.
  - Click `Action` as well — verify OR discovery semantics (shows anime with Fantasy OR Action).
  - Click `[ Clear Filters ]` — verify full 104-anime catalog is restored.
- [ ] **Text Search:**
  - Search by canonical title (`"Attack on Titan"`), English title (`"Jobless Reincarnation"`), Romaji (`"Sousou no Frieren"`), or acronym (`"FMAB"`).
  - Verify matching results appear immediately.
- [ ] **Multi-Season Accordion Expansion:**
  - Find a multi-season show (e.g. *Attack on Titan*, *Re:ZERO*, *Demon Slayer*).
  - Click `"4 Seasons ▼"`.
  - Verify accordion expands to list Season 1, Season 2, Season 3, and Season 4 with individual episode counts, release statuses (`🔵 Completed` / `🟢 Ongoing` / `🟡 Upcoming`), and contextual action buttons (`[ ✓ Complete ]`, `[ ✓ Caught Up ]`, `[ ＋ Plan ]`).
  - Click `"4 Seasons ▲"` to collapse.

---

### Test Scenario 5: My Anime Library Management
- [ ] **Status Filtering Tabs:**
  - Switch to the **My Anime** tab.
  - Click through filter tabs: `Completed`, `Watching`, `Planned`, `Caught Up`, `All`.
  - Verify only anime matching the selected status appear.
- [ ] **Search & Genre Filter in Library:**
  - Filter by genre or type in search box — verify personal library filters dynamically.
- [ ] **Rating Editor:**
  - Click face emojis on a completed card — verify rating updates instantly.
- [ ] **Safe Removal:**
  - Click `[ ✕ Remove ]` on an item.
  - Confirm the modal popup.
  - Verify item is removed from completed library and returned to candidate recommendation pool.

---

### Test Scenario 6: Taste Profile Visualization Dashboard
- [ ] **2x2 Metrics Grid:**
  - Switch to the **Taste** tab.
  - Verify 4 compact metric boxes: *Profile Confidence* (HIGH/MED/LOW), *Completed* count, *Interactions* count, and *Avg Rating*.
- [ ] **Horizontal Preference Bars:**
  - Verify **🔥 Top Positive Preferences** displays gradient purple bars with normalized values (e.g. `+1.00`, `+0.80`).
  - If you rated titles low (1/5 or 2/5), verify **💔 Lower Preferences & Aversions** displays rose gradient bars with negative values (e.g. `-0.42`).

---

### Test Scenario 7: Settings & Data Recalibration
- [ ] **Recalibrate Taste:**
  - Switch to **Settings**.
  - Click `[ 🎯 Recalibrate Taste Preferences ]`.
  - Verify Taste Setup opens in recalibration mode. Change preferences and click finish.
  - Verify updated priors are applied while your Completed Library remains preserved.
- [ ] **Data Export & Import:**
  - Click `[ 📥 Export My Data (JSON) ]` — verify `animesense_backup_YYYY-MM-DD.json` downloads.
  - Open JSON file in a text editor — verify valid JSON containing taste profile and library states.
- [ ] **Exploration Ratio & Title Format:**
  - Change exploration rate to 20% (Adventurous) and title format to Romaji.
  - Copy a title from Home — verify Romaji title is copied.
- [ ] **Factory Reset:**
  - Click `[ Delete All Data (Factory Reset) ]` and confirm.
  - Verify all data is wiped and the extension restarts at **Taste Setup Step 1 / 3**.

---

### Test Scenario 8: Stability & Persistence Edge Cases
- [ ] **Popup Close & Reopen:**
  - Open Home, copy a title, and click outside the extension to close the popup.
  - Reopen AnimeSense — verify the **exact same recommendation snapshot** is restored (no regeneration).
- [ ] **Browser Restart:**
  - Close Opera / Chrome completely and reopen.
  - Open AnimeSense — verify your snapshot, completed library, and taste profile are intact.

---

## 📝 Bug Reporting Template

If you encounter any unexpected behavior, please submit a report with the following details:
Bug Report Format:
-------------------------------------------------------
1. Browser & Version: [e.g. Opera 112 / Chrome 127]
2. Extension Version: v1.0.3
3. Step to Reproduce: [e.g. Clicked Skip on Home recommendation #2]
4. Observed Behavior: [e.g. Recommendation list reloaded full set]
5. Expected Behavior: [e.g. Only item #2 should be removed, list shrinks to 9]
6. Console Errors (if any): Right-click popup -> Inspect -> Console tab
-------------------------------------------------------
