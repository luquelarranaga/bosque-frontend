/** Ignores capitals and accents, so "madrono" finds "Madroño". */
const simplify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export const matchesSearch = (species: string, search: string) =>
  simplify(species).includes(simplify(search));

/** The different species that match, with those starting with the search first. */
export function suggestSpecies(allSpecies: string[], search: string): string[] {
  const text = simplify(search);
  if (!text) return [];

  // The same species may be saved with different capitals or accents.
  const unique = new Map<string, string>();
  for (const species of allSpecies) {
    const key = simplify(species);
    if (key.includes(text) && !unique.has(key)) unique.set(key, species.trim());
  }
  return [...unique]
    .sort(
      ([a], [b]) =>
        Number(b.startsWith(text)) - Number(a.startsWith(text)) ||
        a.localeCompare(b),
    )
    .map(([, species]) => species);
}
