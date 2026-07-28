/**
 * `all-the-cities` ships no types — this mirrors just the fields
 * location.service.ts actually reads from each record.
 */
declare module "all-the-cities" {
  interface CityRecord {
    cityId: number;
    name: string;
    /** ISO 3166-1 alpha-2 country code, e.g. "US". */
    country: string;
    /** US: the state's postal abbreviation (e.g. "OR"). Other countries: a GeoNames admin1 code. */
    adminCode: string;
    population: number;
  }

  const cities: CityRecord[];
  export default cities;
}
