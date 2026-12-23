import { characters as allCharacters } from './characters';

/** Active characters, sorted by display order. */
export const characters = allCharacters.filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
