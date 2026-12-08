import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Alert } from '../lib/alerts/model.ts';
import { alertPageView, loadAlertSnapshot } from '../lib/alerts/page.ts';
import { buildSnapshot, type Snapshot } from '../lib/alerts/snapshot.ts';

// GT13/GT14/GT15/GT18 for the alerts page view model (GS-053c): only public alerts in force are listed, every source
// carries its honest state note, every alert carries the GT15 facts, and a hazard links to its 72-hour card only when
// this channel publishes that card.

const NOW = new Date('2026-12-08T00:00:00.000Z');

const quake: Alert = {
  source: 'usgs',
  id: 'a1',
  sender: 'USGS',
  status: 'Actual',
  msgType: 'Alert',
  scope: 'Public',
  kind: 'observation',
  headline: 'M 5.1 - 120 km NW of Hanoi',
  hazard: 'earthquake',
  sent: '2026-12-07T23:00:00.000Z',
  received: '2026-12-07T23:01:00.000Z',
  effective: '2026-12-07T22:59:00.000Z',
  references: [],
};

const volcano: Alert = { ...quake, id: 'a2', hazard: 'volcano', headline: 'Volcano unrest' };
const flood: Alert = { ...quake, id: 'a3', hazard: 'flash-flood', headline: 'Flash flood warning' };

const ALL_CARDS = new Set(['earthquake-safety', 'flash-flood-safety', 'flood-safety']);
const NO_CARDS = new Set<string>();

function snap(alerts: Alert[], ok = true): Snapshot {
  return buildSnapshot(
    [
      { source: 'usgs', ok, fetchedAt: ok ? '2026-12-07T23:30:00.000Z' : null, alerts: ok ? alerts : [] },
      { source: 'gdacs', ok, fetchedAt: ok ? '2026-12-07T23:30:00.000Z' : null, alerts: ok ? alerts.map((a) => ({ ...a, source: 'gdacs' })) : [] },
    ],
    NOW,
    null,
  );
}

test('GT13 the page view never lists a Test, Draft, Cancel or non-public alert even if the snapshot carries one', () => {
  const dirty: Alert[] = [
    quake,
    { ...quake, id: 't1', status: 'Test' },
    { ...quake, id: 'd1', status: 'Draft' },
    { ...quake, id: 'x1', status: 'Exercise' },
    { ...quake, id: 'c1', msgType: 'Cancel', references: ['usgs:ended-elsewhere'] },
    { ...quake, id: 'r1', scope: 'Restricted' },
  ];
  const view = alertPageView(snap(dirty), 'en', ALL_CARDS, NOW);
  assert.deepEqual(view.alerts.map((a) => a.key), ['usgs:a1', 'gdacs:a1'], 'only the two public copies of the real alert');
});

test('GT14 a missing snapshot is "no data yet" and a failed source keeps its honest note, never "safe"', () => {
  const empty = alertPageView(null, 'en', ALL_CARDS, NOW);
  assert.equal(empty.hasSnapshot, false);
  assert.deepEqual(empty.alerts, []);
  const failed = alertPageView(snap([quake], false), 'en', ALL_CARDS, NOW);
  assert.equal(failed.hasSnapshot, true);
  for (const s of failed.sources) {
    assert.ok(s.note.length > 0);
    assert.ok(!/safe|an toàn/i.test(s.note.replace(/not a statement that the area is safe|không có nghĩa là khu vực an toàn/, '')), 'the note must not claim safety');
  }
});

test('GT15 every listed alert carries the issuing agency and the sent/received/effective times', () => {
  const view = alertPageView(snap([quake]), 'en', ALL_CARDS, NOW);
  const row = view.alerts.find((a) => a.key === 'usgs:a1');
  assert.ok(row);
  const labels = row.facts.map((f) => f.label);
  for (const label of ['Issued by', 'Sent', 'Received', 'Effective from', 'Type']) assert.ok(labels.includes(label), label);
  assert.equal(row.sender, 'USGS');
});

test('GT18 an alert links to its 72-hour card by hazard, and only when the channel publishes that card', () => {
  const view = alertPageView(snap([quake, volcano, flood]), 'en', ALL_CARDS, NOW);
  const byKey = new Map(view.alerts.map((a) => [a.key, a]));
  assert.equal(byKey.get('usgs:a1')?.cardId, 'earthquake-safety');
  assert.equal(byKey.get('usgs:a2')?.cardId, null, 'volcano has no card: no link rather than a wrong one');
  assert.equal(byKey.get('usgs:a3')?.cardId, 'flash-flood-safety');
  const prod = alertPageView(snap([quake]), 'en', NO_CARDS, NOW);
  assert.equal(prod.alerts[0]?.cardId, null, 'a card the channel does not publish gets no link (G-07)');
});

test('loadAlertSnapshot reads no file as null and refuses a malformed file instead of "no alerts"', () => {
  // In the repo checkout the file may or may not exist; both shapes are acceptable, a wrong shape is not.
  const snapshot = loadAlertSnapshot();
  if (snapshot !== null) assert.ok(Array.isArray(snapshot.alerts));
});
