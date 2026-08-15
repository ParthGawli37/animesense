AnimeSense 🎌
AnimeSense v1.0.3 is a lightweight, privacy-focused anime recommendation and discovery browser extension for Opera and Chromium-based browsers.
It learns from your anime preferences and interactions, builds a local taste profile, and generates personalized recommendations without requiring a cloud account or external anime API.
> **Status:** Beta / Personal Project  
> **Version:** `1.0.3`  
> **Architecture:** Manifest V3, offline-first, client-side
✨ Features
🎯 Personalized anime recommendations
🧠 Local taste-profile learning
🎬 Cold-start onboarding for new users
⭐ Five-face rating system: `😞 😕 😐 🙂 🤩`
⏭️ Skip recommendations without treating them as a strong dislike
✅ Mark anime as completed
📚 Persistent My Anime library
🔎 Local anime search
🏷️ Genre and discovery filters
📺 Multi-season anime support
🟢 Ongoing / 🔵 Completed / 🟡 Upcoming release states
🧩 Story, theme, trope, and narrative preference modeling
📊 Visual Taste Profile dashboard
💡 Recommendation explanations
📋 Copy anime titles for searching on your preferred website
💾 Local data persistence
📥 Data export/import
🎯 Taste recalibration
🔄 Recommendation refresh
🛡️ No login, cloud account, or API key required
🧠 How AnimeSense Works
```text
                User
                 │
                 ▼
        ┌─────────────────┐
        │ User Interaction│
        │ Rate / Complete │
        │ Search / Skip   │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Signal Processor│
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Feature         │
        │ Extraction      │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Taste Profile   │
        │ Learning Engine │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Candidate       │
        │ Generation      │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Recommendation  │
        │ Scoring         │
        └────────┬────────┘
                 │
                 ▼
        ┌─────────────────┐
        │ Diversity / MMR │
        │ Re-ranking      │
        └────────┬────────┘
                 │
                 ▼
          Recommendations
```
AnimeSense is designed around a local recommendation pipeline rather than a remote recommendation service.
🎯 Taste Learning
AnimeSense can learn from multiple types of user interaction, including:
Explicit ratings
Marking anime complete
Search/discovery actions
Recommendation feedback
Skipping recommendations
Initial onboarding preferences
Story and narrative preferences
The profile can model preferences across:
Genres
Themes
Story characteristics
Pacing
Tone
Story focus
Protagonist archetypes
Tropes
Tags
New users start with an onboarding flow that establishes an initial preference profile. The profile then evolves as the user interacts with AnimeSense.
🤖 Recommendation Algorithms
The recommendation system is composed of several stages.
Candidate generation
Candidates are filtered before scoring so completed or explicitly excluded anime do not dominate the recommendation pool.
Feature compatibility
The current recommendation modules include:
Cosine similarity for vector-based preference compatibility
Jaccard similarity for set-based feature overlap
Quality and novelty
Recommendations can incorporate:
Global quality signals
Novelty / inverse-frequency scoring
User taste compatibility
Diversity
AnimeSense uses Maximal Marginal Relevance (MMR)-style diversity re-ranking to avoid returning a list containing many nearly identical anime.
Explanations
Recommendations include human-readable explanations describing why an anime matches the user's current profile.
🆕 First-Time Setup
When AnimeSense is used for the first time, onboarding establishes an initial taste profile.
Step 1 — Genres & Themes
Choose multiple preferences from the supported taxonomy, such as:
Action
Fantasy
Adventure
Isekai
Cyberpunk
and other supported entries
Step 2 — Story Preferences
Configure narrative preferences such as:
Protagonist archetype
Story pacing
Narrative tone
Story-focus priority
Step 3 — Known Anime Calibration
Search for anime you already know and rate them using:
```text
😞  1 — Very Poor
😕  2 — Poor
😐  3 — Okay
🙂  4 — Good
🤩  5 — Excellent
```
AnimeSense uses this information to establish the initial recommendation profile.
🏠 Home Recommendations
The Home view presents a recommendation snapshot.
Cards can contain:
Anime title
Match percentage
Discovery badge
Release status
Episode information
Score
Genres/themes
Explanation
Rating controls
Skip
Copy title
Mark complete
Feedback controls
Skip
`Skip` removes the selected anime from the active recommendation list without treating it as a strong negative taste signal.
The remaining recommendations stay in their existing order.
Mark Complete
`Mark Complete` removes the anime from Home and adds it to My Anime.
Completed anime can still contribute to taste learning while being excluded from future recommendations.
Refresh
The header refresh action explicitly generates a new recommendation set. Closing and reopening the popup does not intentionally act as a refresh.
🔎 Search
The Search view searches the bundled local anime catalog.
It supports available alternate title information and discovery filters such as genre.
The catalog also supports multi-season franchise exploration.
📺 Multi-Season Anime
AnimeSense represents seasons separately so a franchise can contain different release states.
Supported release states include:
🔵 Completed
🟢 Ongoing
🟡 Upcoming
Season-level user actions can distinguish between completed, watching/caught-up, and planned states.
This allows an earlier season to be completed while a later season is ongoing or unreleased.
📚 My Anime
The My Anime section provides a persistent personal library.
It supports library status management and filtering where implemented, along with rating management for supported entries.
Removing an item from the library can return it to the recommendation candidate pool according to the current recommendation rules.
📊 Taste Profile
The Taste view provides a visual representation of the learned profile.
It includes summary information such as:
Profile confidence
Completed anime count
Interaction count
Average rating
Preference visualization shows positive and negative learned feature weights.
The profile is intended to become more useful as the user provides more feedback.
⚙️ Settings
Settings provides controls for:
Taste recalibration
Data export/import
Exploration preferences
Title-format preferences
Factory reset
Factory Reset
Factory Reset removes stored AnimeSense user data and returns the extension to its initial setup state.
🔐 Privacy
AnimeSense is designed as an offline-first local extension.
The current implementation uses browser-local storage and a bundled local anime catalog.
The current architecture does not require:
User accounts
Login
API keys
A cloud recommendation backend
User profile and library information are intended to remain inside the browser's extension storage.
📦 Project Structure
```text
animesense-v1.0.3/
├── manifest.json
├── README.md
├── TESTER_GUIDE.md
├── assets/
├── background/
├── config/
├── data/
├── evaluation/
├── library/
├── metadata/
├── models/
├── popup/
│   └── views/
├── profile/
├── recommendation/
├── storage/
└── utils/
```
Directory	Purpose
`background/`	Manifest V3 service worker
`config/`	Constants, signal weights, taxonomy
`data/`	Bundled local anime catalog
`evaluation/`	Beta evaluation and feedback infrastructure
`library/`	Personal library and recommendation snapshots
`metadata/`	Local metadata/search provider
`models/`	Application domain models
`popup/`	Extension UI and views
`profile/`	Taste learning and profile generation
`recommendation/`	Candidate generation, scoring, similarity and diversity
`storage/`	Browser-local persistence
`utils/`	Shared utilities and vector math
🚀 Installation
AnimeSense v1.0.3 is distributed as an unpacked Manifest V3 extension for testing.
Opera
Extract the AnimeSense archive.
Open `opera://extensions`.
Enable Developer Mode.
Click Load unpacked.
Select the folder containing `manifest.json`.
Pin AnimeSense to the browser toolbar.
Chrome / Chromium browsers
Open `chrome://extensions`, enable Developer mode, click Load unpacked, and select the AnimeSense folder containing `manifest.json`.
Compatible Chromium-family browsers may include Chrome, Brave, Edge, and Opera Desktop.
🧪 Beta Testing
A detailed manual testing guide is included in:
```text
TESTER_GUIDE.md
```
It covers onboarding, recommendations, ratings, Skip, Copy, Mark Complete, refresh, search, genre filtering, multi-season behavior, My Anime, Taste Profile, Settings, data export/import, factory reset, persistence, and bug reporting.
Quick test
```text
1. Complete Taste Setup.
2. Open Home.
3. Review recommendations.
4. Rate a few anime.
5. Skip one recommendation.
6. Mark one anime complete.
7. Open My Anime.
8. Search for an anime.
9. Explore a multi-season title.
10. Open Taste Profile.
11. Close and reopen the popup.
12. Explicitly refresh recommendations.
```
🌐 Browser Support
AnimeSense uses standard Manifest V3 browser-extension APIs.
Target environments:
Opera Desktop
Google Chrome
Brave
Microsoft Edge
The beta has specifically been tested in Opera Desktop and Chromium-based environments.
⚠️ Current Limitations
AnimeSense v1.0.3 is a beta project.
Anime metadata comes from the bundled offline catalog.
The catalog is finite and does not represent every anime.
Recommendation quality improves as the user provides more feedback.
External anime metadata providers are not required by the current offline architecture.
AnimeSense is not a streaming service.
It does not download anime.
It does not bypass DRM.
It does not extract protected video streams.
🗺️ Roadmap
Potential future work includes:
Larger and richer anime metadata
Additional metadata providers
More advanced preference learning
Improved recommendation calibration
Better season/watch-status modeling
Optional browser-page metadata detection
Notifications for relevant anime updates
Additional recommendation evaluation
Broader browser compatibility testing
Future features should preserve the project's local-first and privacy-oriented design where practical.
🤝 Beta Feedback
When reporting a problem, include:
```text
Browser & Version:
Extension Version:
Steps to Reproduce:
Expected Behavior:
Observed Behavior:
Console Errors:
```
📄 License
License status should be explicitly defined before the project is distributed as an open-source project.
👤 Project Status
AnimeSense is currently a personal beta / experimental project.
The goal is to build a lightweight anime recommendation assistant that becomes more useful over time by learning the user's individual taste rather than relying only on generic popularity rankings.
Current release: `v1.0.3`
