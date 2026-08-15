import { STATIC_ANIME_DATA } from './catalog-data.js';
export const STATIC_ANIME_CATALOG = STATIC_ANIME_DATA;
export const ANIME_BY_ID_MAP = new Map(STATIC_ANIME_CATALOG.map(anime => [anime.id, anime]));
export function getAnimeById(id) {
  return ANIME_BY_ID_MAP.get(id);
}
export * from './catalog-data.js';