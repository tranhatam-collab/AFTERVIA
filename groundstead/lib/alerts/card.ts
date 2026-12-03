// Hazard to 72-hour card (GS-052, GT18): an alert opens the safety card that matches its hazard. The map is explicit -
// a hazard with no matching card opens nothing rather than the wrong card. Card ids are the content ids shared by the
// EN and VI versions; the page resolves the locale.

// Alert hazards come from the source feeds (GDACS type codes become 'earthquake', 'cyclone', 'flood', 'volcano',
// 'drought', 'wildfire', 'tsunami'; USGS gives 'earthquake'). Card hazards are the schema enum. Two card hazards share
// ids with alert names already; 'cyclone' maps to the cyclone card (hazard 'storm'), 'wildfire' to the wildfire card
// (hazard 'smoke').
export const HAZARD_CARD: Readonly<Record<string, string>> = {
  earthquake: 'earthquake-safety',
  cyclone: 'cyclone-safety',
  flood: 'flood-safety',
  'flash-flood': 'flash-flood-safety',
  tsunami: 'tsunami-safety',
  wildfire: 'wildfire-safety',
  landslide: 'landslide-safety',
  storm: 'tornado-safety',
  heat: 'heat-safety',
  cold: 'winter-storm-safety',
  'power-outage': 'power-outage-safety',
  smoke: 'wildfire-safety',
};

// The card id for an alert hazard, or null when no card covers it (volcano, drought, and anything a future source adds
// that this map has not been extended for).
export function cardForHazard(hazard: string): string | null {
  return HAZARD_CARD[hazard] ?? null;
}
