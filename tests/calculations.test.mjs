import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeMake,
  compactFitmentRows,
  evaluateFitmentLookup,
  auditFitmentCsv,
  exportSafeCsv,
  renderFitmentCardHtml,
  buildCostMatrix,
  runFitmentChecks,
} from '../src/calculations.js';
import { FITMENT_PRESETS, CLEAN_SAMPLE_CSV, ISSUE_SAMPLE_CSV } from '../src/presets.js';

test('normalizeMake resolves common shorthand aliases', () => {
  assert.deepEqual(normalizeMake('chevy'), { canonical: 'Chevrolet', drifted: true });
  assert.deepEqual(normalizeMake('vw'), { canonical: 'Volkswagen', drifted: true });
  assert.deepEqual(normalizeMake('Chevrolet'), { canonical: 'Chevrolet', drifted: false });
  assert.deepEqual(normalizeMake('Carrier'), { canonical: 'Carrier', drifted: false });
});

test('compactFitmentRows merges contiguous years and tracks overlaps', () => {
  const res = compactFitmentRows([
    { sku: 'A1', make: 'Ford', model: 'F-150', trim: 'XLT', yearFrom: 2018, yearTo: 2020 },
    { sku: 'A1', make: 'Ford', model: 'F-150', trim: 'XLT', yearFrom: 2021, yearTo: 2023 },
    { sku: 'A1', make: 'Ford', model: 'F-150', trim: 'XLT', yearFrom: 2022, yearTo: 2024 },
  ]);
  assert.equal(res.compactedCount, 1);
  assert.equal(res.compacted[0].yearFrom, 2018);
  assert.equal(res.compacted[0].yearTo, 2024);
  assert.equal(res.overlaps, 1);
  assert.equal(res.reductionPct, 67);
});

test('evaluateFitmentLookup matches exact vehicle and reports FITS / NO FIT', () => {
  const preset = FITMENT_PRESETS[0];
  const hit = evaluateFitmentLookup(preset.rows, { year: 2021, make: 'Ford', model: 'F-150', trim: 'XLT' });
  assert.equal(hit.fits, true);
  assert.deepEqual(hit.matchedSkus, ['BP-CER-F150']);

  const miss = evaluateFitmentLookup(preset.rows, { year: 2012, make: 'Ford', model: 'F-150', trim: 'XLT' });
  assert.equal(miss.fits, false);
  assert.equal(miss.matchedEntries.length, 0);
});

test('auditFitmentCsv catches inverted, alias drift, overlap, duplicate, range, missing, and formula risks', () => {
  const res = auditFitmentCsv(ISSUE_SAMPLE_CSV, 5000);
  const allFlags = new Set(res.rows.flatMap((r) => r.flags));
  assert.ok(allFlags.has('YEAR_INVERTED'));
  assert.ok(allFlags.has('MAKE_ALIAS_DRIFT'));
  assert.ok(allFlags.has('OVERLAPPING_RANGE'));
  assert.ok(allFlags.has('DUPLICATE_FITMENT'));
  assert.ok(allFlags.has('OUT_OF_RANGE_YEAR'));
  assert.ok(allFlags.has('MISSING_FIELD'));
  assert.ok(allFlags.has('FORMULA_RISK'));
  assert.equal(res.formulaCount, 1);
});

test('exportSafeCsv neutralizes formula triggers and emits UTF-8 BOM', () => {
  const audit = auditFitmentCsv(ISSUE_SAMPLE_CSV, 5000);
  const safe = exportSafeCsv(audit, 'audited');
  assert.ok(safe.startsWith('\uFEFFsku,make_canonical'));
  assert.ok(safe.includes("'=CMD('bad')"));
  const compact = exportSafeCsv(audit, 'compacted');
  assert.ok(compact.startsWith('\uFEFFsku,make,model,trim,year_from,year_to'));
});

test('renderFitmentCardHtml stays strictly under 2048 bytes with zero script tags', () => {
  const html = renderFitmentCardHtml(FITMENT_PRESETS[0].rows, 'Front Ceramic Brake Pad Set', true);
  const bytes = new TextEncoder().encode(html).length;
  assert.ok(bytes < 2048, `Expected < 2048 bytes, got ${bytes}`);
  assert.equal(/<script/i.test(html), false);
  assert.ok(html.includes('Reference only'));
});

test('runFitmentChecks passes 10/10 on clean preset and cost matrix matches plan', () => {
  const cleanAudit = auditFitmentCsv(CLEAN_SAMPLE_CSV, 5000);
  assert.equal(cleanAudit.issueCount, 0);
  const checks = runFitmentChecks(FITMENT_PRESETS[0].rows, cleanAudit, true);
  assert.equal(checks.length, 10);
  assert.equal(checks.every((c) => c.pass), true);

  const matrix = buildCostMatrix();
  assert.equal(matrix.length, 4);
  assert.deepEqual(matrix[3].totals, [19, 19, 19, 19]);
  assert.deepEqual(matrix[0].totals, [684, 2052, 3420, 6840]);
});
