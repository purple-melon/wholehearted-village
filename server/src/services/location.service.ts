import citiesData from "all-the-cities";

/**
 * Backs the location autocomplete (onboarding + edit profile) with real
 * city and country data instead of free text, so members' locations are
 * consistent and searchable. `all-the-cities` (GeoNames-derived) ships
 * ~135k places; filtering to a minimum population keeps the in-memory
 * search set small and the results relevant.
 */
const MIN_POPULATION = 5000;
const MAX_RESULTS = 8;
const MAX_COUNTRY_RESULTS = 3;

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryNameForCode(code: string): string {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

// Sorted by population descending, so prefix search below returns the most
// recognizable city first (e.g. "Portland, OR" before smaller ones).
const cities = citiesData
  .filter((city) => city.population >= MIN_POPULATION)
  .sort((a, b) => b.population - a.population);

const countryNames = Array.from(new Set(cities.map((city) => city.country)))
  .map(countryNameForCode)
  .sort((a, b) => a.localeCompare(b));

/** US cities read as "City, ST" (matching the seed data's convention); everywhere else "City, Country". */
function formatCity(city: (typeof cities)[number]): string {
  return city.country === "US" ? `${city.name}, ${city.adminCode}` : `${city.name}, ${countryNameForCode(city.country)}`;
}

/**
 * Real city/country suggestions for a location autocomplete: countries
 * whose name starts with the query, then the most populous matching
 * cities. Returns [] for very short queries so the dropdown doesn't open
 * on a single keystroke.
 */
export function searchLocations(query: string, limit = MAX_RESULTS): string[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const countryMatches = countryNames.filter((name) => name.toLowerCase().startsWith(q)).slice(0, MAX_COUNTRY_RESULTS);

  const seen = new Set(countryMatches);
  const cityMatches: string[] = [];

  for (const city of cities) {
    if (cityMatches.length >= limit - countryMatches.length) break;
    if (!city.name.toLowerCase().startsWith(q)) continue;
    const label = formatCity(city);
    if (seen.has(label)) continue;
    seen.add(label);
    cityMatches.push(label);
  }

  return [...countryMatches, ...cityMatches];
}
