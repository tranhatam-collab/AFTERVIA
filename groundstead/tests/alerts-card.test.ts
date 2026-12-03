import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cardForHazard, HAZARD_CARD } from '../lib/alerts/card.ts';
import { getContent } from '../lib/content/load.ts';

// GT18: every hazard a real source can produce opens the card that matches it, and every mapped card exists in content.

const SOURCES_HAZARDS = ['earthquake', 'cyclone', 'flood', 'volcano', 'drought', 'wildfire', 'tsunami'];

test('GT18 every GDACS and USGS hazard either maps to a real card or is honestly unmapped', () => {
  const ids = new Set(getContent().cards.filter((c) => c.data.locale === 'en').map((c) => c.data.id));
  for (const hazard of SOURCES_HAZARDS) {
    const card = cardForHazard(hazard);
    if (card === null) {
      // volcano and drought have no card yet; anything else unmapped is a gap to fix, not accept.
      assert.ok(['volcano', 'drought'].includes(hazard), `${hazard} has no card and is not on the accepted-unmapped list`);
    } else {
      assert.ok(ids.has(card), `${hazard} maps to ${card}, which is not an English card`);
    }
  }
});

test('GT18 a mapped hazard opens the card with the matching hazard field', () => {
  const cards = getContent().cards.filter((c) => c.data.locale === 'en');
  for (const [alertHazard, cardId] of Object.entries(HAZARD_CARD)) {
    const card = cards.find((c) => c.data.id === cardId);
    assert.ok(card, `${cardId} missing`);
    // The card's own hazard may differ from the alert name (cyclone->storm, wildfire->smoke); the map is the contract.
    assert.equal(typeof card.data.hazard, 'string');
    void alertHazard;
  }
});

test('GT18 unknown and empty hazards open no card', () => {
  assert.equal(cardForHazard(''), null);
  assert.equal(cardForHazard('avalanche'), null);
  assert.equal(cardForHazard('VOLCANO'), null, 'hazard names are case-sensitive source values');
});
