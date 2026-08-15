export const CANONICAL_GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Music', 'Mystery', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Suspense', 'Thriller'];
export const CANONICAL_THEMES = ['Isekai', 'School', 'Military', 'Magic', 'Martial Arts', 'Mecha', 'Time travel', 'Survival', 'Cyberpunk', 'Historical', 'Coming of age', 'Super Power', 'Adult Cast', 'Iyashikei', 'Mahou Shoujo', 'Team Sports', 'Otaku Culture', 'Reincarnation', 'Dungeon', 'Mythology', 'Police', 'Samurai', 'Strategy', 'Philosophical', 'Vampire', 'Video Game', 'Space', 'Battle Royale', 'Combat Sports', 'Detective', 'Espionage', 'Family', 'Gag Humor', 'Gore', 'Gourmet', 'High Fantasy', 'Mafia', 'Monsters', 'Ninja', 'Overpowered protagonist', 'Parenting', 'Parody', 'Pirates', 'Political', 'Power progression', 'Psychic', 'Psychological Trauma', 'Quantum Mechanics', 'Redemption', 'Revenge', 'Secret identity', 'Showbiz', 'Strategic protagonist', 'Swordplay', 'Traditional Culture', 'Tragedy', 'Underdog', 'Urban Fantasy', 'War', 'World Exploration', 'Zodiac'];
export const CANONICAL_DEMOGRAPHICS = ['Shounen', 'Shoujo', 'Seinen', 'Josei'];
export const CANONICAL_TAXONOMY = [...CANONICAL_GENRES.map(name => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  category: 'GENRE'
})), ...CANONICAL_THEMES.map(name => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  category: 'THEME'
})), ...CANONICAL_DEMOGRAPHICS.map(name => ({
  id: name.toLowerCase().replace(/\s+/g, '-'),
  name,
  category: 'DEMOGRAPHIC'
}))];