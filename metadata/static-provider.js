import { STATIC_ANIME_CATALOG } from '../data/index.js';
export class StaticMetadataProvider {
  providerName = 'StaticMetadataProvider';
  animeMap = new Map();
  genreIndex = new Map();
  themeIndex = new Map();
  constructor(customCatalog) {
    const catalog = customCatalog || STATIC_ANIME_CATALOG;
    this.initCatalog(catalog);
  }
  initCatalog(catalog) {
    this.animeMap.clear();
    this.genreIndex.clear();
    this.themeIndex.clear();
    for (const anime of catalog) {
      this.animeMap.set(anime.id, anime);

      // Index genres (case-insensitive)
      for (const g of anime.genres) {
        const key = g.toLowerCase();
        if (!this.genreIndex.has(key)) {
          this.genreIndex.set(key, new Set());
        }
        this.genreIndex.get(key).add(anime.id);
      }

      // Index themes (case-insensitive)
      for (const t of anime.themes) {
        const key = t.toLowerCase();
        if (!this.themeIndex.has(key)) {
          this.themeIndex.set(key, new Set());
        }
        this.themeIndex.get(key).add(anime.id);
      }
    }
  }
  async getAnimeById(id) {
    return this.animeMap.get(id) || null;
  }
  async getAnimeByIds(ids) {
    const results = [];
    for (const id of ids) {
      const item = this.animeMap.get(id);
      if (item) results.push(item);
    }
    return results;
  }
  async getAllAnime() {
    return Array.from(this.animeMap.values());
  }
  async searchAnime(query, options = {}) {
    const cleanQuery = query.trim().toLowerCase();
    const limit = options.limit ?? 100;
    const offset = options.offset ?? 0;
    let candidates = Array.from(this.animeMap.values());
    if (cleanQuery.length > 0) {
      candidates = candidates.filter(anime => {
        // Match canonical, english, romaji, synonyms, and synopsis
        if (anime.title.toLowerCase().includes(cleanQuery)) return true;
        if (anime.titles.english && anime.titles.english.toLowerCase().includes(cleanQuery)) return true;
        if (anime.titles.romaji && anime.titles.romaji.toLowerCase().includes(cleanQuery)) return true;
        if (anime.titles.synonyms.some(s => s.toLowerCase().includes(cleanQuery))) return true;
        if (anime.genres.some(g => g.toLowerCase().includes(cleanQuery))) return true;
        if (anime.themes.some(t => t.toLowerCase().includes(cleanQuery))) return true;
        return false;
      });
    }
    if (options.genres && options.genres.length > 0) {
      const reqGenres = options.genres.map(g => g.toLowerCase());
      candidates = candidates.filter(anime => {
        const animeGenres = anime.genres.map(g => g.toLowerCase());
        if (options.matchAllGenres === false) {
          // Explicit OR semantics
          return reqGenres.some(rg => animeGenres.includes(rg));
        }
        // Default AND semantics (matches all specified genres)
        return reqGenres.every(rg => animeGenres.includes(rg));
      });
    }
    if (options.themes && options.themes.length > 0) {
      const reqThemes = options.themes.map(t => t.toLowerCase());
      candidates = candidates.filter(anime => {
        const animeThemes = anime.themes.map(t => t.toLowerCase());
        return reqThemes.every(rt => animeThemes.includes(rt));
      });
    }
    if (options.minScore !== undefined) {
      candidates = candidates.filter(anime => anime.scores.globalScore >= options.minScore);
    }
    return candidates.slice(offset, offset + limit);
  }
  async getAnimeByGenres(genres) {
    if (genres.length === 0) return [];
    const idSets = genres.map(g => this.genreIndex.get(g.toLowerCase())).filter(set => set !== undefined);
    if (idSets.length === 0) return [];

    // Union of matches
    const combinedIds = new Set();
    for (const set of idSets) {
      for (const id of set) {
        combinedIds.add(id);
      }
    }
    return this.getAnimeByIds(Array.from(combinedIds));
  }
  async getAnimeByThemes(themes) {
    if (themes.length === 0) return [];
    const idSets = themes.map(t => this.themeIndex.get(t.toLowerCase())).filter(set => set !== undefined);
    if (idSets.length === 0) return [];
    const combinedIds = new Set();
    for (const set of idSets) {
      for (const id of set) {
        combinedIds.add(id);
      }
    }
    return this.getAnimeByIds(Array.from(combinedIds));
  }
  async findSimilarCandidates(animeId, limit = 5) {
    const target = this.animeMap.get(animeId);
    if (!target) return [];

    // Priority to explicitly related anime IDs
    const relatedIds = target.relatedAnimeIds || [];
    const relatedList = await this.getAnimeByIds(relatedIds);
    if (relatedList.length >= limit) {
      return relatedList.slice(0, limit);
    }

    // Otherwise score candidates based on shared genres and themes
    const targetGenres = new Set(target.genres.map(g => g.toLowerCase()));
    const targetThemes = new Set(target.themes.map(t => t.toLowerCase()));
    const scored = [];
    for (const [id, anime] of this.animeMap) {
      if (id === animeId || relatedIds.includes(id)) continue;
      let score = 0;
      for (const g of anime.genres) {
        if (targetGenres.has(g.toLowerCase())) score += 2;
      }
      for (const t of anime.themes) {
        if (targetThemes.has(t.toLowerCase())) score += 3;
      }
      if (score > 0) {
        scored.push({
          anime,
          score
        });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    const additional = scored.slice(0, limit - relatedList.length).map(s => s.anime);
    return [...relatedList, ...additional];
  }
}