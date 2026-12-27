# AnimeSense 🎌
### Personal Anime Intelligence — Discover Anime Based on *Your* Taste

> **A newer version is available:** `v1.0.4` is in [Anime-Sense](https://github.com/ParthGawli37/Anime-Sense). It adds online search, bookmarks and a type filter. This repository keeps `v1.0.3`.

> **Version here:** `v1.0.3`  
> **Status:** Beta / Personal Project  
> **Platform:** Opera Desktop + Chromium-based browsers  
> **Architecture:** Manifest V3 • Offline-first • Client-side

---

## 📖 What is AnimeSense?

AnimeSense is a browser extension designed to solve a simple problem:

> **"I know what kind of anime I like, but I don't always know what to watch next."**

Most recommendation systems are built around popularity, generic ratings, or broad collaborative recommendations. AnimeSense takes a different approach.

It tries to understand **your personal taste**.

You tell AnimeSense what genres, themes, story styles, and anime you like. As you use the extension, your interactions become additional signals. AnimeSense builds a local **Taste Profile** and uses that profile to rank anime from its bundled catalog.

The goal is not to tell everyone:

> "This anime is popular, so you should watch it."

The goal is:

> **"Based on what I know about your taste, this anime looks like a good match for you."**

---

# 🎯 Project Vision

AnimeSense is intended to become a **personal anime intelligence assistant** rather than simply another anime search page.

The long-term idea is:

```text
                    YOU
                     │
                     ▼
             ┌───────────────┐
             │   AnimeSense   │
             │                │
             │ Understands    │
             │ your taste     │
             └───────┬────────┘
                     │
          ┌──────────┼──────────┐
          ▼          ▼          ▼
       Search     Library     Feedback
          │          │          │
          └──────────┼──────────┘
                     ▼
              Taste Profile
                     │
                     ▼
             Recommendation
                Algorithm
                     │
                     ▼
            "Why this anime?"
                     │
                     ▼
              Your next watch
```

The extension is deliberately designed so that **the user remains in control**.

AnimeSense recommends anime.

It does **not** attempt to become a streaming service.

It does not host anime, download anime, bypass DRM, or extract protected video streams.

---

# 🧩 What Problem Does It Solve?

Imagine you have watched dozens or hundreds of anime.

You may know things like:

- "I really like fantasy."
- "I like strong or overpowered protagonists."
- "I enjoy world-building."
- "I prefer faster pacing."
- "I don't mind dark stories."
- "I like progression systems."
- "I don't want romance to dominate the story."

But those preferences are difficult to express as a simple search query.

AnimeSense attempts to turn those preferences into a structured profile.

For example:

```text
User Taste Profile

Fantasy             ██████████  +0.92
Action              █████████   +0.84
Adventure           ████████    +0.78
Power Progression   ███████     +0.73
World Building      ███████     +0.70

Romance             ██          -0.20
Slow Burn           ███         -0.34
```

The recommendation engine can then use those learned preferences when ranking candidates.

---

# 🏗️ What Is Actually Inside AnimeSense?

AnimeSense is not one giant algorithm.

It is a collection of smaller components that work together.

```text
┌─────────────────────────────────────────────────────────┐
│                    AnimeSense Extension                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Popup UI                                               │
│      │                                                  │
│      ▼                                                  │
│  Search / Home / My Anime / Taste / Settings             │
│      │                                                  │
│      ▼                                                  │
│  User Interaction                                       │
│      │                                                  │
│      ▼                                                  │
│  Signal Processor                                       │
│      │                                                  │
│      ▼                                                  │
│  Feature Extractor                                      │
│      │                                                  │
│      ▼                                                  │
│  Taste Learning Engine                                  │
│      │                                                  │
│      ▼                                                  │
│  Candidate Generator                                    │
│      │                                                  │
│      ▼                                                  │
│  Feature / Quality / Novelty Scoring                    │
│      │                                                  │
│      ▼                                                  │
│  Similarity + MMR Diversity Re-ranking                 │
│      │                                                  │
│      ▼                                                  │
│  Recommendation + Explanation                           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

# 🧠 How the Recommendation System Works

AnimeSense uses a multi-stage recommendation pipeline.

## 1. Start with Anime Data

The current version contains a **bundled offline catalog**.

The catalog contains structured information about anime, including information used by the recommendation and search systems.

The catalog is local to the extension.

There is no requirement to call an anime API to generate recommendations.

---

## 2. Understand the User

AnimeSense builds a **Taste Profile**.

The profile can contain preferences related to:

### Genres

Examples:

- Action
- Adventure
- Fantasy
- Romance
- Sci-Fi
- Horror
- Mystery

### Themes

Examples can include:

- Isekai
- Dungeon
- System
- Mind Games
- Progression

### Story Characteristics

Examples include:

- Pacing
- Tone
- World-building
- Character-driven storytelling
- Story complexity
- Protagonist archetype
- Story focus
- Tropes

This means AnimeSense does not only think:

```text
"User likes Action."
```

It can attempt to represent a richer statement such as:

```text
"User likes Action + Fantasy +
strong protagonist + progression +
world-building + faster pacing."
```

---

# 📈 How AnimeSense Learns

The extension assigns different strengths to different user interactions.

Not every click means the same thing.

For example:

```text
Explicit rating
      ↓
Strong signal

Mark Complete
      ↓
Strong positive signal

Search / Select
      ↓
Moderate intent signal

Page exploration
      ↓
Weak signal

Skip
      ↓
Temporary rejection,
not automatically a strong dislike
```

This distinction is important.

If a user accidentally opens an anime page, that should not completely change their taste profile.

If a user gives an anime **🤩 5/5**, that is much stronger evidence.

---

# ⭐ Five-Face Rating System

AnimeSense uses a simple five-level face rating system:

| Rating | Meaning |
|---|---|
| 😞 | Very Poor |
| 😕 | Poor |
| 😐 | Okay / Neutral |
| 🙂 | Good |
| 🤩 | Excellent |

The middle rating is intentionally neutral.

This gives the recommendation system a clearer signal than forcing every interaction into "like" or "dislike".

---

# 🎬 First-Time Setup

A new user should not have to wait for the algorithm to learn everything from scratch.

AnimeSense therefore includes an onboarding flow.

## Step 1 — Genres & Themes

Select multiple genres/themes that already match your taste.

For example:

```text
☑ Action
☑ Fantasy
☑ Adventure
☑ Isekai
☐ Romance
☐ Horror
```

---

## Step 2 — Story Preferences

The setup asks about narrative preferences such as:

- Protagonist archetype
- Story pacing
- Narrative tone
- Story focus

For example:

```text
Protagonist:
⚡ Strong / Overpowered

Pacing:
⏩ Fast

Tone:
🌑 Dark & Gritty

Story Focus:
🗺️ World-Building
```

---

## Step 3 — Known Anime Calibration

You can search for anime you have already watched.

Then rate them:

```text
Solo Leveling
😞 😕 😐 🙂 🤩
             ↑
            🤩
```

This gives AnimeSense an initial set of known preferences.

After completing setup, the extension generates the initial Home recommendation feed.

---

# 🏠 Home — Your Recommendation Feed

The Home page is the main discovery screen.

A recommendation card can contain:

- Anime title
- Match percentage
- Release status
- Episode information
- Genres/themes
- Score
- Explanation
- Rating
- Skip
- Copy
- Complete
- Feedback

Example:

```text
┌───────────────────────────────┐
│ Solo Leveling                 │
│ 94% Match                     │
│ 🔵 Completed                  │
│                               │
│ Action • Fantasy • Adventure  │
│                               │
│ Why this matches you:         │
│ • Strong protagonist          │
│ • Power progression           │
│ • Fantasy setting             │
│                               │
│ 😞 😕 😐 🙂 🤩                │
│                               │
│ ⏭ Skip   📋 Copy   ✓ Complete│
└───────────────────────────────┘
```

---

# ⏭️ Skip vs Dislike

This distinction is important.

### Skip

Skip means:

> "I'm not interested in this recommendation right now."

It should remove the anime from the current recommendation list without automatically treating it as a strong negative preference.

### Rating

A low rating gives the system stronger negative evidence.

Therefore:

```text
Skip ≠ Dislike
```

This prevents a user from accidentally teaching the system:

> "I hate this entire genre"

when they really meant:

> "Not interested in this particular recommendation."

---

# 📋 Copy Title

AnimeSense does not need to know where you want to watch an anime.

Instead, it provides a **Copy Title** action.

For example:

```text
📋 Copy
```

copies:

```text
Solo Leveling
```

to the clipboard.

You can then search for that title on your preferred anime website.

This keeps AnimeSense independent of any particular streaming site.

---

# ✅ Completed Anime

The extension contains a personal **My Anime** library.

When you explicitly mark an anime as completed:

```text
Recommendation
      │
      ▼
✓ Mark Complete
      │
      ├───────────────┐
      ▼               ▼
My Anime        Taste Evidence
Library
      │
      ▼
Excluded from
future recommendations
```

The completed anime can still be useful for understanding your taste.

But the recommendation engine should not keep recommending something you already completed.

---

# 📺 Multiple Seasons

Anime franchises can contain multiple seasons with different states.

For example:

```text
Anime
│
├── Season 1
│   └── 🔵 Completed
│
├── Season 2
│   └── 🔵 Completed
│
├── Season 3
│   └── 🟢 Ongoing
│
└── Season 4
    └── 🟡 Upcoming
```

AnimeSense therefore treats season information separately where available.

This helps answer questions such as:

- Is this season finished?
- Is it still airing?
- Has the next season been released?
- Which season has been completed?
- Which season can be planned for later?

---

# 🔎 Search

The Search page is not restricted to anime already completed by the user.

It searches the bundled anime catalog.

Search can be combined with a filter for one or more of 16 genres.

The search system also supports alternate title information where available.

Examples include:

```text
Attack on Titan
Shingeki no Kyojin
FMAB
```

---

# 📚 My Anime Library

The library is intended for the user's personal anime status management.

Depending on the current catalog and UI state, entries can represent statuses such as:

- Completed
- Watching
- Planned
- Caught Up

The library is separate from the recommendation feed.

The important rule is:

> **An anime in your completed library should not continue appearing as a recommendation.**

---

# 📊 Taste Profile

The Taste page shows what AnimeSense currently believes about your preferences.

It can show:

- Profile confidence
- Completed count
- Interaction count
- Average rating
- Positive preferences
- Negative preferences

Example:

```text
🔥 Top Preferences

Fantasy        +0.92
Action         +0.84
Adventure      +0.78
Isekai         +0.73


💔 Lower Preferences

Romance        -0.21
Slow Burn      -0.34
```

The profile is expected to change as the user provides more evidence.

---

# 🔬 Algorithms Used

AnimeSense uses traditional recommendation and similarity techniques rather than requiring a large AI model.

## Feature Extraction

Anime metadata is transformed into structured feature representations.

Features can include:

```text
Genres
Themes
Tags
Story traits
Pacing
Tone
Archetypes
Tropes
```

---

## Cosine Similarity

Cosine similarity is used for comparing vector-like representations.

Conceptually:

```text
User Taste Vector
        │
        │ cosine similarity
        ▼
Anime Feature Vector
        │
        ▼
Compatibility Score
```

A higher similarity indicates stronger alignment between the current user profile and the candidate's feature representation.

---

## Jaccard Similarity

Jaccard similarity is useful for comparing sets.

For example:

```text
User preferences:
{Action, Fantasy, Adventure}

Anime:
{Action, Fantasy, Adventure, Isekai}
```

The overlap can contribute to compatibility.

---

## Quality Scoring

The recommendation system can incorporate quality-related signals so that personalization does not become the only consideration.

---

## Novelty Scoring

Novelty helps prevent the system from repeatedly recommending only the most obvious titles.

The goal is to balance:

```text
"I know you like this type"
```

with:

```text
"Here is something slightly different
that you may also enjoy."
```

---

## MMR Diversity Re-ranking

After candidates are scored, AnimeSense uses a diversity re-ranking stage based on **Maximal Marginal Relevance (MMR)** principles.

Without diversity:

```text
Recommendation 1 → Isekai
Recommendation 2 → Isekai
Recommendation 3 → Isekai
Recommendation 4 → Isekai
Recommendation 5 → Isekai
```

With diversity:

```text
1 → Isekai Fantasy
2 → Action Adventure
3 → Psychological
4 → Dark Fantasy
5 → Sci-Fi
```

while still respecting the user's taste.

The objective is not random diversity.

It is **relevant diversity**.

---

# 💡 Recommendation Explanations

AnimeSense is designed to explain recommendations instead of producing unexplained scores.

For example:

```text
94% Match

Why?

✓ Strong Fantasy compatibility
✓ Action preference match
✓ Power progression
✓ Similar story structure
```

This makes the recommendation system easier to understand and debug.

---

# 🔄 Recommendation Refresh

The Home feed is treated as a recommendation snapshot.

Closing and reopening the extension should not itself mean:

> "Generate another random list."

The user can explicitly refresh recommendations when they want a new set.

This makes the feed predictable while browsing.

---

# 💾 Data & Privacy

AnimeSense is designed as an **offline-first local extension**.

The current recommendation system uses:

- Local anime data
- Local browser storage
- Local recommendation calculations
- Local taste-profile calculations

The current design does not require:

- A user account
- Login
- Cloud storage
- An external recommendation API
- An API key

The extension is intended to keep personal taste/profile information inside browser extension storage.

---

# 🛡️ What AnimeSense Is NOT

AnimeSense is **not**:

- A streaming service
- An anime downloader
- A torrent client
- A DRM bypass tool
- A protected-stream extractor
- A replacement for anime streaming platforms

AnimeSense's job is:

```text
Understand taste
       ↓
Find candidates
       ↓
Rank candidates
       ↓
Explain recommendations
       ↓
Help the user decide what to watch
```

The user chooses where and how to watch.

---

# 🗂️ Project Structure

```text
animesense-v1.0.3/
│
├── manifest.json
├── README.md
│
├── assets/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
│
├── background/
│   └── service-worker.js
│
├── config/
│   ├── constants.js
│   └── taxonomy.js
│
├── data/
│   ├── catalog.json
│   ├── catalog-data.js
│   └── index.js
│
├── evaluation/
│
├── library/
│
├── metadata/
│
├── models/
│
├── popup/
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── views/
│
├── profile/
│
├── recommendation/
│
├── storage/
│
└── utils/
```

### Main modules

| Folder | Responsibility |
|---|---|
| `background/` | Manifest V3 background service worker |
| `config/` | Constants, signal weights and taxonomy |
| `data/` | Bundled offline anime catalog |
| `evaluation/` | Evaluation and beta feedback infrastructure |
| `library/` | Personal library and recommendation snapshots |
| `metadata/` | Local metadata provider and search |
| `models/` | Application data models |
| `popup/` | User interface and popup views |
| `profile/` | Taste learning and profile generation |
| `recommendation/` | Candidate generation, scoring, similarity and diversity |
| `storage/` | Browser-local storage abstraction |
| `utils/` | Shared utility functions and vector math |

---

# 🚀 Beginner Installation Guide

You do **not** need to know programming to test AnimeSense.

## Step 1 — Download AnimeSense

On this GitHub page, choose **Code > Download ZIP**.

Extract the ZIP to a normal folder.

For example:

```text
C:\animesense-v1.0.3
```

You should be able to see:

```text
manifest.json
popup/
background/
data/
...
```

### Important

The folder you select later must contain:

```text
manifest.json
```

Do **not** select a parent folder that contains another AnimeSense folder.

---

## Step 2 — Open the Browser Extension Page

### Opera

Enter this in the address bar:

```text
opera://extensions
```

### Chrome

Enter:

```text
chrome://extensions
```

### Brave

Enter:

```text
brave://extensions
```

### Microsoft Edge

Enter:

```text
edge://extensions
```

---

## Step 3 — Enable Developer Mode

Look for:

```text
Developer mode
```

Turn it **ON**.

This enables the browser's local extension-development tools.

---

## Step 4 — Load AnimeSense

Click:

```text
Load unpacked
```

A folder selector will appear.

Select:

```text
C:\animesense-v1.0.3
```

The selected folder must directly contain:

```text
manifest.json
```

---

## Step 5 — Check the Extension

AnimeSense should now appear in your installed extensions.

You should see something similar to:

```text
AnimeSense
Personal Anime Intelligence
v1.0.3
```

If the browser reports an error, do not ignore it.

Open the extension's error/details section and check the reported file and line.

---

## Step 6 — Pin AnimeSense

Click the browser's extension/puzzle icon.

Find:

```text
AnimeSense
```

Pin it to the toolbar.

Now you can open AnimeSense directly from the browser toolbar.

---

# 🧑‍💻 Using AnimeSense for the First Time

## 1. Open AnimeSense

Click the AnimeSense extension icon.

If this is a new installation, the Taste Setup should appear.

---

## 2. Choose Your Genres

Select several genres/themes that describe what you actually enjoy.

Do not select everything.

For example:

```text
Action
Fantasy
Adventure
Isekai
```

Choose what you genuinely like.

---

## 3. Answer the Story Questions

Choose the options that best represent your preferences.

There are no objectively correct answers.

The goal is to give AnimeSense useful starting information.

---

## 4. Rate Anime You Already Know

Search for anime you have watched before.

Examples:

```text
Solo Leveling
Re:ZERO
Attack on Titan
```

Rate them honestly.

If you loved something:

```text
🤩
```

If it was average:

```text
😐
```

If you disliked it:

```text
😞
```

This calibration is important because it gives the recommendation system examples of your actual taste.

---

## 5. Build Your Recommendations

Finish onboarding.

AnimeSense creates your initial recommendation profile and opens the Home feed.

At this point, the recommendations are a **starting point**, not a perfect representation of your taste.

---

# 📈 How to Improve Recommendations

The algorithm needs feedback.

Use AnimeSense normally.

### If you like an anime

Rate it positively.

```text
🙂 or 🤩
```

### If you dislike an anime

Give it a low rating.

```text
😕 or 😞
```

### If you simply don't want to see it

Use:

```text
⏭️ Skip
```

Do not use a low rating just because you don't want to watch something right now.

### If you finished it

Use:

```text
✓ Complete
```

This both manages your library and provides useful evidence about your viewing behavior.

---

# 🔄 When Should You Refresh?

The recommendation list is intended to remain stable while you interact with it.

For example:

```text
Home

1. Anime A
2. Anime B
3. Anime C
4. Anime D
```

If you skip Anime A:

```text
1. Anime B
2. Anime C
3. Anime D
```

The remaining items should not be randomly regenerated.

If you want a completely new recommendation set, explicitly refresh the Home recommendations.

---

# 🔎 How to Find an Anime

Open:

```text
Search
```

Then type the anime name.

You can also use supported alternate titles/acronyms.

For example:

```text
FMAB
```

can find:

```text
Fullmetal Alchemist: Brotherhood
```

Use the genre filter to narrow discovery.

---

# 📋 How to Search for an Anime on Your Preferred Website

AnimeSense intentionally does not depend on a particular streaming website.

When you find an anime you want to watch:

```text
📋 Copy
```

Then:

1. Click **Copy**.
2. Open your preferred anime website.
3. Paste the title into its search box.
4. Search normally.

This keeps AnimeSense independent from individual websites.

---

# 📺 How to Handle Multiple Seasons

In Search, find the franchise.

If multiple seasons are available, expand the season section.

You may see:

```text
Season 1 — 🔵 Completed
Season 2 — 🔵 Completed
Season 3 — 🟢 Ongoing
Season 4 — 🟡 Upcoming
```

Use the appropriate season action rather than treating the entire franchise as one completed item.

---

# 📚 How to Use My Anime

Open:

```text
My Anime
```

Use this area to review your personal anime statuses and completed titles.

Completed titles should not continue appearing as normal recommendations.

---

# 📊 How to Read Your Taste Profile

Open:

```text
Taste
```

The dashboard summarizes what AnimeSense has learned.

At the beginning, the profile may be incomplete.

That is normal.

As you:

```text
Search
   +
Rate
   +
Complete
   +
Interact
   ↓
More evidence
   ↓
Better taste profile
   ↓
Better recommendations
```

The system is intended to improve gradually rather than pretend it knows everything from day one.

---

# ⚙️ Settings

The Settings page provides controls for managing your AnimeSense experience.

Depending on the current build, this includes:

- Recalibrate taste
- Export data
- Import data
- Exploration preferences
- Title-format preferences
- Factory reset

## Recalibrate Taste

Use this if your interests have changed significantly.

For example:

```text
Old taste:
Action + Isekai

New taste:
Psychological + Mystery + Sci-Fi
```

Recalibration lets you adjust the starting preferences.

---

# 💾 Backup Your Data

If the extension provides the export option:

```text
Export My Data
```

save the generated JSON backup somewhere safe.

This can preserve your profile/library information for later restoration where supported.

---

# 🧹 Factory Reset

Use Factory Reset only if you intentionally want to start over.

It removes your stored AnimeSense data and returns the extension to its initial setup state.

Think of it as:

```text
Current AnimeSense
        │
        ▼
Factory Reset
        │
        ▼
New User
        │
        ▼
Taste Setup
```

---

# 🧪 Testing / Beta Feedback

AnimeSense is currently a beta project.

There is no separate tester guide in this repository. The README of
[Anime-Sense](https://github.com/ParthGawli37/Anime-Sense) has one for `v1.0.4`. Things worth testing here:

- First-launch setup
- Home recommendations
- Ratings
- Skip
- Copy
- Complete
- Recommendation refresh
- Search
- Genre filters
- Multi-season anime
- My Anime
- Taste Profile
- Settings
- Export/import
- Factory reset
- Popup close/reopen
- Browser restart
- Bug reporting

---

# 🐛 Reporting a Bug

When reporting a problem, provide:

```text
Browser:
Browser Version:
AnimeSense Version:
Steps to Reproduce:
Expected Result:
Actual Result:
Console Error:
```

Example:

```text
Browser: Opera
Version: 112

AnimeSense: v1.0.3

Steps:
1. Open Home
2. Click Skip on recommendation #2

Expected:
Only recommendation #2 disappears.

Actual:
The entire recommendation list changes.

Console:
[paste error here]
```

This makes the bug much easier to reproduce and fix.

---

# 🔐 Privacy & Security Philosophy

AnimeSense follows a local-first design.

The current project is intentionally lightweight.

Its recommendation logic can run locally using:

```text
Bundled Anime Data
        +
Local User Data
        +
Local Algorithms
        =
Recommendations
```

The current design does not require a cloud AI service or external recommendation API.

That means the extension can remain useful even without an internet connection for its core local recommendation functionality.

---

# 🌐 External Anime Websites

AnimeSense is designed to be **site-independent**.

It does not need to know which website you use to watch anime.

The extension's responsibility ends at:

```text
Find anime
   ↓
Recommend anime
   ↓
Give you the title
   ↓
You decide where to watch
```

This separation is intentional.

---

# 🛣️ Future Direction

AnimeSense is still a beta project.

Possible future improvements include:

- Larger anime metadata catalog
- More detailed season information
- More sophisticated recommendation algorithms
- Improved learning from long-term behavior
- Better recommendation explanations
- Additional metadata providers
- Optional browser-page metadata detection
- Upcoming-season/episode notifications
- More advanced library statuses
- More extensive browser compatibility testing

The long-term goal remains:

> **Build a personal anime intelligence system that becomes increasingly useful as it learns the individual user's taste.**

---

# 📄 License

This project is currently a personal beta/experimental project.

A formal open-source license should be added before publishing the project under an explicit open-source license.

---

# 📌 Current Status

**AnimeSense `v1.0.3`**

The current release is suitable for:

- Personal use
- Beta testing
- Sharing with friends for testing
- Demonstrating the recommendation concept
- Continued development

The project is not yet presented as a finished commercial product.

---

## ❤️ Why AnimeSense Exists

There are thousands of anime.

The problem isn't finding *an* anime.

The problem is finding:

> **the anime you are most likely to actually enjoy next.**

AnimeSense is an experiment in solving that problem by making the recommendation system learn **you**, rather than asking you to adapt to a generic recommendation system.

**Discover less. Enjoy more. 🎌**
