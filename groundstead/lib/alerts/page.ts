import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Locale } from '../i18n/locales.ts';
import { cardForHazard } from './card.ts';
import { publicAlerts } from './filter.ts';
import type { Alert } from './model.ts';
import { alertFacts, coverageNote, lastUpdatedLine, type Fact } from './render.ts';
import { statusesAt, parseSnapshot, type Snapshot, type SourceStatus } from './snapshot.ts';
import type { SourceState } from './text.ts';

// The alerts page (GS-053c): it reads the snapshot the refresh job last wrote and shows what is in force. It never
// invents data: with no snapshot file the page says there is no update yet, and a source that failed says so (GT14).
// The snapshot is a build input, so the page is as fresh as the last build - the schedule that refreshes it is owner
// decision D-36 (GS-053b).

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// content/alerts/snapshot.json is the build input a scheduled job writes; .loop/alerts-snapshot.json is the refresh
// CLI's default for local runs, read as a fallback so a local refresh shows up in a local build.
const SNAPSHOT_PATHS = ['content/alerts/snapshot.json', '.loop/alerts-snapshot.json'];

// Reads the newest snapshot that exists. A missing file is "no data yet" (null); a file of the wrong shape throws -
// a corrupt snapshot must fail the build, never read as "no alerts" (parseSnapshot's contract).
export function loadAlertSnapshot(): Snapshot | null {
  for (const rel of SNAPSHOT_PATHS) {
    const path = resolve(root, rel);
    if (!existsSync(path)) continue;
    return parseSnapshot(JSON.parse(readFileSync(path, 'utf8')));
  }
  return null;
}

export type AlertPageSource = { source: string; state: SourceState; note: string; lastUpdated: string };
export type AlertPageRow = { key: string; sender: string; headline: string; facts: Fact[]; url: string | null; cardId: string | null };
export type AlertPageView = {
  hasSnapshot: boolean;
  generatedAt: string | null;
  sources: AlertPageSource[];
  alerts: AlertPageRow[];
};

// View model for the page. publishedCards limits card links to cards this channel actually serves (G-07): a draft
// card never gets a link on the production channel. Public alerts are filtered again here even though the snapshot
// already holds only public ones - the page must not show a Test/Exercise/Draft or Cancel alert even if a bad file
// got through (GT13).
export function alertPageView(
  snapshot: Snapshot | null,
  locale: Locale,
  publishedCards: ReadonlySet<string>,
  now: Date = new Date(),
): AlertPageView {
  if (snapshot === null) return { hasSnapshot: false, generatedAt: null, sources: [], alerts: [] };
  const sources: AlertPageSource[] = statusesAt(snapshot, now).map((s: SourceStatus) => ({
    source: s.source,
    state: s.state,
    note: coverageNote(s.state, s.lastUpdated, locale),
    lastUpdated: lastUpdatedLine(s.lastUpdated, locale),
  }));
  const alerts: AlertPageRow[] = publicAlerts(snapshot.alerts).map((alert: Alert) => {
    const mapped = cardForHazard(alert.hazard);
    return {
      key: `${alert.source}:${alert.id}`,
      sender: alert.sender,
      headline: alert.headline,
      facts: alertFacts(alert, locale),
      url: alert.url ?? null,
      cardId: mapped !== null && publishedCards.has(mapped) ? mapped : null,
    };
  });
  return { hasSnapshot: true, generatedAt: snapshot.generatedAt, sources, alerts };
}
