import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCurrencyAmount, formatCurrencyAmount, createValueTracker } from '../src/gift-tracker.js';
import { createTikTokTracker, tiktokUserKey } from '../src/tiktok-tracker.js';

test('parses and formats currency forms', () => {
  const cases = [
    ['$4.99', 4.99, '$4.99'],
    ['Rp10.000', 10000, 'Rp10.000'],
    ['4,99 €', 4.99, '4,99 €'],
    ['$1,234.56', 1234.56, '$1,234.56'],
    ['¥500', 500, '¥500'],
    ['KWD 1.250', 1.25, 'KWD 1.250'],
    ["CHF 1'234.50", 1234.5, "CHF 1'234.50"],
    ['د.إ ٤٫٩٩', 4.99, 'د.إ 4.99']
  ];
  for (const [raw, value, formatted] of cases) {
    const parsed = parseCurrencyAmount(raw);
    assert.ok(parsed, `expected ${raw} to parse`);
    assert.equal(parsed.value, value, raw);
    assert.equal(formatCurrencyAmount(parsed.value, parsed.template), formatted, raw);
  }
  assert.equal(parseCurrencyAmount('no amount'), null);
  assert.equal(parseCurrencyAmount(''), null);
});

test('three-decimal currencies and thousand separators format totals', () => {
  const kwd = parseCurrencyAmount('KWD 1.250');
  assert.equal(formatCurrencyAmount(2.5, kwd.template), 'KWD 2.500');
  const chf = parseCurrencyAmount("CHF 1'234.50");
  assert.equal(formatCurrencyAmount(2469.123, chf.template), "CHF 2'469.12");
  const dollars = parseCurrencyAmount('$4');
  const plus = parseCurrencyAmount('$4.99');
  const merged = createValueTracker();
  const alice = { username: 'alice', nickname: 'Alice', avatar: '' };
  merged.add('alice', alice, dollars.value, dollars.template);
  const rows = merged.add('alice', alice, plus.value, plus.template);
  assert.equal(rows[0].display, '$8.99');
});

test('currency leaderboards stay separate and do not rank across currencies', () => {
  const tracker = createValueTracker();
  const alice = { username: 'alice', nickname: 'Alice', avatar: '' };
  const dewi = { username: 'dewi', nickname: 'Dewi', avatar: '' };
  const bob = { username: 'bob', nickname: 'Bob', avatar: '' };
  const usdTen = parseCurrencyAmount('$10');
  const usdTwenty = parseCurrencyAmount('$20');
  const idr = parseCurrencyAmount('Rp20.000');
  tracker.add('alice', alice, usdTen.value, usdTen.template);
  tracker.add('dewi', dewi, idr.value, idr.template);
  let rows = tracker.add('bob', bob, usdTwenty.value, usdTwenty.template);
  // Latest group (USD) first; within each group sorted by value. Rp20.000 is
  // not compared numerically against the dollar amounts.
  assert.deepEqual(rows.map(row => row.display), ['$20', '$10', 'Rp20.000']);
  assert.notEqual(rows[0].groupKey, rows[2].groupKey);
  // Same user in two currencies remains accurate in each bucket.
  const mixed = createValueTracker();
  mixed.add('alice', alice, usdTen.value, usdTen.template);
  rows = mixed.add('alice', alice, idr.value, idr.template);
  assert.deepEqual(rows.map(row => row.display).sort(), ['$10', 'Rp20.000']);
});

test('tracker caps entries and ignores the host', () => {
  const tracker = createValueTracker({ maxEntries: 2, host: 'host' });
  const user = name => ({ username: name, nickname: name, avatar: '' });
  assert.equal(tracker.add('host', user('Host'), 100), null);
  tracker.add('a', user('A'), 5);
  tracker.add('b', user('B'), 10);
  const rows = tracker.add('c', user('C'), 7);
  assert.deepEqual(rows.map(row => row.nickname), ['B', 'C']);
  assert.equal(tracker.add('', user('Anon'), 50), null);
  assert.equal(tracker.add('bad', user('Bad'), 0), null);
});

test('twitch-style bits use raw value without currency display', () => {
  const tracker = createValueTracker({ host: 'pixelfox' });
  const pixel = { username: 'pixel', nickname: 'PixelFox', avatar: '' };
  tracker.add('pixel', pixel, 100);
  const rows = tracker.add('pixel', pixel, 250);
  assert.equal(rows[0].value, 350);
  assert.equal(rows[0].display, undefined);
});

test('tiktok per-join like state re-arms on rejoin and coins accumulate', () => {
  const tracker = createTikTokTracker('anch1yuu');
  const alice = { idStr: '100', uniqueId: 'alice', nickname: 'Alice' };
  const bob = { idStr: '200', uniqueId: 'bob', nickname: 'Bob' };
  const normalize = user => ({ username: user.uniqueId, nickname: user.nickname, avatar: '' });
  assert.equal(tiktokUserKey(null), '');
  assert.equal(tiktokUserKey(alice), '100');
  assert.equal(tracker.shouldAnnounceLike(alice), true);
  assert.equal(tracker.shouldAnnounceLike(alice), false);
  assert.equal(tracker.shouldAnnounceLike(bob), true);
  tracker.onJoin(alice);
  assert.equal(tracker.shouldAnnounceLike(alice), true);
  assert.equal(tracker.shouldAnnounceLike(bob), false);
  assert.equal(tracker.addGift({ uniqueId: 'anch1yuu' }, normalize({ uniqueId: 'anch1yuu', nickname: 'Host' }), 50), null);
  tracker.addGift(alice, normalize(alice), 10);
  const rows = tracker.addGift(alice, normalize(alice), 7);
  assert.deepEqual(rows, [{ username: 'alice', nickname: 'Alice', avatar: '', value: 17 }]);
});