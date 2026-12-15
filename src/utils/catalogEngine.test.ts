import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  buildDeterministicComparisonSummary,
  computeComparisonWinners,
  extractHeuristicRequirements,
  filterAndSortProducts,
  formatInr,
  rankProductsForRequirements,
} from './catalogEngine';

test('formatInr formats Indian rupee amounts cleanly', () => {
  assert.equal(formatInr(57990), '₹57,990');
  assert.equal(formatInr(24999), '₹24,999');
});

test('filterAndSortProducts filters by category, maxPrice, and sorts ascending', () => {
  const results = filterAndSortProducts(PRODUCTS, {
    query: '',
    category: 'Laptops',
    brands: [],
    maxPrice: 60000,
    minRating: 4.0,
    sortBy: 'price-asc',
  });
  assert.equal(results.length, 2);
  assert.equal(results[0].id, 'lp-thinkcraft-e14');
  assert.equal(results[1].id, 'lp-zenbook-14');
});

test('extractHeuristicRequirements parses category, INR cap, and use case', () => {
  const req = extractHeuristicRequirements('A laptop under ₹60,000 for programming');
  assert.equal(req.category, 'Laptops');
  assert.equal(req.maxPriceInr, 60000);
  assert.ok(req.priorities.includes('productivity & memory'));
});

test('rankProductsForRequirements ranks matching budget laptop first', () => {
  const req = extractHeuristicRequirements('A laptop under ₹60,000 for programming');
  const ranked = rankProductsForRequirements(PRODUCTS, req, 3);
  assert.equal(ranked.length, 3);
  assert.equal(ranked[0].product.category, 'Laptops');
  assert.ok(ranked[0].product.priceInr <= 60000);
  assert.ok(ranked[0].matchScore >= 80);
});

test('computeComparisonWinners identifies price, rating, and performance leaders', () => {
  const pair = PRODUCTS.filter((p) => p.category === 'Laptops');
  const winners = computeComparisonWinners(pair);
  assert.ok(winners);
  assert.equal(winners.lowestPriceId, 'lp-thinkcraft-e14');
  assert.equal(winners.highestRatingId, 'lp-creatorbook-m3');
  assert.equal(winners.bestPerformanceId, 'lp-creatorbook-m3');
  const summary = buildDeterministicComparisonSummary(pair);
  assert.ok(summary.includes('CreatorBook Pro 14 M3'));
});
