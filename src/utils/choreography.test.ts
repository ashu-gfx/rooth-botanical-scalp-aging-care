import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addBagItem,
  clamp01,
  computeChoreography,
  getActiveChapter,
  getBagSummary,
  updateBagQuantity,
} from './choreography';

test('clamp01 bounds out-of-range and NaN inputs', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(0.42), 0.42);
});

test('getActiveChapter resolves all five ROOTH chapters cleanly', () => {
  assert.equal(getActiveChapter(0.0), 'top');
  assert.equal(getActiveChapter(0.24), 'about');
  assert.equal(getActiveChapter(0.58), 'product');
  assert.equal(getActiveChapter(0.81), 'spice');
  assert.equal(getActiveChapter(1.0), 'shop');
});

test('ABOUT chapter shows single upright then tilted Straight bottle with Airy hidden', () => {
  const about1 = computeChoreography(0.18);
  assert.equal(about1.bottleStraight.opacity, 1);
  assert.equal(about1.bottleAiry.opacity, 0);
  assert.ok(Math.abs(about1.bottleStraight.rot.z) < 0.08);

  const about2 = computeChoreography(0.36);
  assert.equal(about2.bottleStraight.opacity, 1);
  assert.ok(about2.bottleStraight.rot.z > 0.25, 'Straight bottle tilts diagonally in ABOUT part 2');
});

test('PRODUCT chapter reveals both opposing tilted bottles and foreground star anise', () => {
  const prod = computeChoreography(0.58);
  assert.equal(prod.activeChapter, 'product');
  assert.equal(prod.bottleStraight.opacity, 1);
  assert.equal(prod.bottleAiry.opacity, 1);
  assert.ok(prod.bottleStraight.rot.z > 0 && prod.bottleAiry.rot.z < 0);
  assert.ok(prod.bottleAiry.pos.y > prod.bottleStraight.pos.y, 'Airy bottle sits slightly higher');
  assert.equal(prod.foregroundAnise.opacity, 1);
});

test('SPICE chapter clears both bottles off-screen and magnifies hero star anise', () => {
  const spice = computeChoreography(0.81);
  assert.equal(spice.activeChapter, 'spice');
  assert.equal(spice.bottleStraight.opacity, 0);
  assert.equal(spice.bottleAiry.opacity, 0);
  assert.ok(spice.bottleStraight.pos.y > 4);
  assert.ok(spice.heroAnise.scale > 0.72);
  assert.ok(spice.leftAnise.scale > 0.48);
});

test('shopping bag helpers increment, decrement, remove, and sum accurately', () => {
  const sample = {
    productId: 'straight-shampoo',
    nameJa: 'Botanical Scalp Serum Shampoo',
    lineLabel: 'STRAIGHT',
    priceYen: 1760,
    volume: '490mL',
    liquidHex: '#e2cb91',
  };
  let bag = addBagItem([], sample);
  bag = addBagItem(bag, sample);
  assert.deepEqual(getBagSummary(bag), { totalCount: 2, subtotalYen: 3520 });

  bag = updateBagQuantity(bag, 'straight-shampoo', -1);
  assert.deepEqual(getBagSummary(bag), { totalCount: 1, subtotalYen: 1760 });

  bag = updateBagQuantity(bag, 'straight-shampoo', -1);
  assert.deepEqual(getBagSummary(bag), { totalCount: 0, subtotalYen: 0 });
});
