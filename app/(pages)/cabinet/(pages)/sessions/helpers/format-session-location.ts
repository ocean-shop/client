import { SESSIONS_LOCALE, SESSIONS_LOCATION_SEPARATOR } from "../constants/sessions.constants";
import type { UserSessionLocation } from "../types/sessions.types";

const regionNames = new Intl.DisplayNames([SESSIONS_LOCALE], { type: "region" });

const getCountryName = (countryCode: string): string => {
  try {
    return regionNames.of(countryCode) ?? countryCode;
  } catch {
    return countryCode;
  }
};

/** "Lviv, Україна": the city as the GeoIP database spells it and the country in Ukrainian. */
export const formatSessionLocationHelper = (
  location: UserSessionLocation | null
): string | null => {
  if (!location) return null;

  return [location.city, getCountryName(location.countryCode)]
    .filter(Boolean)
    .join(SESSIONS_LOCATION_SEPARATOR);
};
