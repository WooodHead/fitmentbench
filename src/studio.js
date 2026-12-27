/**
 * FitmentBench 四页签工作台：适配查询与年份压缩、FM01–FM10 核查与三年成本、5,000 行 CSV 审核、零脚本 HTML 适配表与 90 天简报。
 */
import { FITMENT_PRESETS, CLEAN_SAMPLE_CSV, ISSUE_SAMPLE_CSV } from './presets.js';
import {
  evaluateFitmentLookup,
  compactFitmentRows,
  auditFitmentCsv,
  exportSafeCsv,
  renderFitmentCardHtml,
  buildCostMatrix,
  runFitmentChecks,
  escapeHtml,
} from './calculations.js';
import { fetchAccountState, startCheckout } from './login.js';
import { SITE } from './identity.js';

function initStudio() {
  const app = document.querySelector('#fb-studio');
  if (!app) return;
  const isZh = document.documentElement.lang.startsWith('zh');

  const state = {
    entries: structuredClone(FITMENT_PRESETS[0].rows),
    title: FITMENT_PRESETS[0].title,
    query: { ...FITMENT_PRESETS[0].defaultQuery },
    attachDisclaimer: true,
    csvText: ISSUE_SAMPLE_CSV,
    csvAudit: null,
    account: { signedIn: false, pro: false, user: null, token: '' },
  };

  function maxAllowedRows() {
    return state.account.pro ? SITE.proMaxRows : SITE.freeMaxRows;
  }

  function renderLookupAndCompactor() {
    const res = evaluateFitmentLookup(state.entries, state.query);
    const badge = app.querySelector('#st-verdict');
    badge.textContent = res.fits ? (isZh ? `匹配 (${res.matchedSkus.length} 个编号)` : `FITS (${res.matchedSkus.length} SKU)`) : (isZh ? '不匹配' : 'NO FIT');
    badge.className = res.fits ? 'fb-pill fb-pill-ok' : 'fb-pill fb-pill-no';

    app.querySelector('#st-raw').textContent = String(res.rawCount);
    app.querySelector('#st-comp').textContent = String(res.compactedCount);
    app.querySelector('#st-saved').textContent = `-${res.reductionPct}%`;
    app.querySelector('#st-match-sku').textContent = res.matchedSkus.join(', ') || '—';

    app.querySelector('#st-comp-tbody').innerHTML = res.compacted.map((r) => {
      const span = r.yearFrom === r.yearTo ? `${r.yearFrom}` : `${r.yearFrom}–${r.yearTo}`;
      return `<tr><td><strong>${escapeHtml(r.sku)}</strong></td><td>${escapeHtml(r.make)}</td><td>${escapeHtml(r.model)}</td><td>${escapeHtml(r.trim)}</td><td class="fb-num">${span}</td></tr>`;
    }).join('');
  }

  function renderChecksAndCost() {
    if (!state.csvAudit) state.csvAudit = auditFitmentCsv(state.csvText, maxAllowedRows());
    const checks = runFitmentChecks(state.entries, state.csvAudit, state.attachDisclaimer);
    const passed = checks.filter((c) => c.pass).length;
    app.querySelector('#st-qa-score').textContent = `${passed}/10 (${passed * 10}%)`;
    app.querySelector('#st-qa-list').innerHTML = checks.map((c) =>
      `<div class="fb-qa-row"><span class="fb-qa-id">${c.id}</span><span class="fb-qa-txt">${escapeHtml(isZh ? c.zh : c.en)}</span><span class="fb-pill ${c.pass ? 'fb-pill-ok' : 'fb-pill-warn'}">${c.pass ? (isZh ? '通过' : 'PASS') : (isZh ? '待修' : 'CHECK')}</span></div>`,
    ).join('');

    app.querySelector('#st-cost-tbody').innerHTML = buildCostMatrix().map((row, idx) =>
      `<tr class="${idx === 3 ? 'fb-cost-best' : ''}"><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.priceLabel)}</td>${row.totals.map((v) => `<td class="fb-num">$${v.toLocaleString('en-US')}</td>`).join('')}</tr>`,
    ).join('');
  }

  function renderCsvAudit() {
    const res = auditFitmentCsv(state.csvText, maxAllowedRows());
    state.csvAudit = res;
    app.querySelector('#csv-total').textContent = String(res.processedRows);
    app.querySelector('#csv-issues').textContent = String(res.issueCount);
    app.querySelector('#csv-formula').textContent = String(res.formulaCount);
    app.querySelector('#csv-clean').textContent = `${res.cleanPct}%`;

    app.querySelector('#csv-tbody').innerHTML = res.rows.slice(0, 30).map((r) => {
      const chips = r.flags.length
        ? r.flags.map((f) => `<span class="fb-flag">${escapeHtml(f)}</span>`).join(' ')
        : `<span class="fb-pill fb-pill-ok">${isZh ? '正常' : 'OK'}</span>`;
      const yr = `${escapeHtml(r.yearFromRaw)}–${escapeHtml(r.yearToRaw)}`;
      return `<tr><td class="fb-num">${r.rowNum}</td><td><strong>${escapeHtml(r.sku || '—')}</strong></td><td>${escapeHtml(r.makeRaw || '—')}</td><td>${escapeHtml(r.model || '—')}</td><td class="fb-num">${yr}</td><td>${chips}</td></tr>`;
    }).join('');
  }

  function renderCardAndShare() {
    const card = renderFitmentCardHtml(state.entries, state.title, state.attachDisclaimer);
    const bytes = new TextEncoder().encode(card).length;
    app.querySelector('#card-bytes').textContent = `${bytes} B`;
    app.querySelector('#card-preview').innerHTML = card;
    app.querySelector('#card-code').value = card;
  }

  function renderAll() {
    renderLookupAndCompactor();
    renderCsvAudit();
    renderChecksAndCost();
    renderCardAndShare();
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function requirePro(btn, fn) {
    if (state.account.pro) { fn(); return; }
    startCheckout(btn);
  }

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      app.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
      app.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t; });
      renderAll();
    });
  });

  app.querySelectorAll('[data-st-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = FITMENT_PRESETS.find((x) => x.id === btn.dataset.stPreset);
      if (!p) return;
      state.entries = structuredClone(p.rows);
      state.title = p.title;
      state.query = { ...p.defaultQuery };
      app.querySelector('#in-q-year').value = String(p.defaultQuery.year);
      app.querySelector('#in-q-make').value = p.defaultQuery.make;
      app.querySelector('#in-q-model').value = p.defaultQuery.model;
      app.querySelector('#in-q-trim').value = p.defaultQuery.trim;
      app.querySelector('#in-card-title').value = p.title;
      app.querySelectorAll('[data-st-preset]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAll();
    });
  });

  ['#in-q-year', '#in-q-make', '#in-q-model', '#in-q-trim'].forEach((sel) => {
    const el = app.querySelector(sel);
    el.addEventListener('input', () => {
      state.query.year = app.querySelector('#in-q-year').value;
      state.query.make = app.querySelector('#in-q-make').value;
      state.query.model = app.querySelector('#in-q-model').value;
      state.query.trim = app.querySelector('#in-q-trim').value;
      renderLookupAndCompactor();
    });
  });

  app.querySelector('#in-disclaimer').addEventListener('change', (e) => {
    state.attachDisclaimer = e.target.checked;
    renderChecksAndCost();
    renderCardAndShare();
  });

  app.querySelector('#in-card-title').addEventListener('input', (e) => {
    state.title = e.target.value || 'Vehicle Compatibility';
    renderCardAndShare();
  });

  app.querySelector('#btn-add-row').addEventListener('click', () => {
    const sku = app.querySelector('#add-sku').value.trim();
    const make = app.querySelector('#add-make').value.trim();
    const model = app.querySelector('#add-model').value.trim();
    const trim = app.querySelector('#add-trim').value.trim() || 'All';
    const yf = Number(app.querySelector('#add-yf').value);
    const yt = Number(app.querySelector('#add-yt').value);
    if (!sku || !make || !model || !Number.isInteger(yf) || !Number.isInteger(yt)) return;
    state.entries.push({ sku, make, model, trim, yearFrom: yf, yearTo: yt });
    renderAll();
  });

  const csvBox = app.querySelector('#csv-input');
  csvBox.value = state.csvText;
  csvBox.addEventListener('input', () => {
    state.csvText = csvBox.value;
    renderCsvAudit();
    renderChecksAndCost();
  });

  app.querySelector('#btn-load-clean').addEventListener('click', () => {
    state.csvText = CLEAN_SAMPLE_CSV;
    csvBox.value = CLEAN_SAMPLE_CSV;
    renderCsvAudit();
    renderChecksAndCost();
  });
  app.querySelector('#btn-load-issue').addEventListener('click', () => {
    state.csvText = ISSUE_SAMPLE_CSV;
    csvBox.value = ISSUE_SAMPLE_CSV;
    renderCsvAudit();
    renderChecksAndCost();
  });
  app.querySelector('#csv-file').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    state.csvText = text;
    csvBox.value = text.slice(0, 60000);
    renderCsvAudit();
    renderChecksAndCost();
  });

  app.querySelector('#btn-export-safe').addEventListener('click', (e) => {
    requirePro(e.currentTarget, () => downloadFile('fitment-audited-safe.csv', exportSafeCsv(state.csvAudit, 'audited'), 'text/csv;charset=utf-8'));
  });
  app.querySelector('#btn-export-compact').addEventListener('click', (e) => {
    requirePro(e.currentTarget, () => downloadFile('fitment-compacted.csv', exportSafeCsv(state.csvAudit, 'compacted'), 'text/csv;charset=utf-8'));
  });
  app.querySelector('#btn-copy-card').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    requirePro(btn, async () => {
      await navigator.clipboard.writeText(app.querySelector('#card-code').value);
      btn.textContent = isZh ? '已复制' : 'Copied';
      setTimeout(() => { btn.textContent = isZh ? '复制适配表 HTML' : 'Copy Table HTML'; }, 1500);
    });
  });
  app.querySelector('#btn-dl-json').addEventListener('click', (e) => {
    requirePro(e.currentTarget, () => {
      const payload = { title: state.title, compacted: compactFitmentRows(state.entries).compacted, exportedAt: new Date().toISOString() };
      downloadFile('fitment-spec.json', JSON.stringify(payload, null, 2), 'application/json');
    });
  });
  app.querySelector('#btn-create-share').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    requirePro(btn, async () => {
      const payload = { title: state.title, rows: compactFitmentRows(state.entries).compacted.slice(0, 40) };
      const res = await fetch('/api/shares', {
        method: 'POST',
        headers: { Authorization: `Bearer ${state.account.token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: state.title, teamLabel: 'Catalog', payload }),
      });
      const data = await res.json().catch(() => null);
      const out = app.querySelector('#share-result');
      if (res.ok && data?.shareUrl) {
        out.textContent = data.shareUrl;
        out.hidden = false;
      } else {
        out.textContent = isZh ? '生成失败，请稍后重试。' : 'Could not create share link. Please try again.';
        out.hidden = false;
      }
    });
  });

  renderAll();
  fetchAccountState().then((acc) => {
    state.account = acc;
    const chip = app.querySelector('#st-tier-chip');
    if (acc.pro) {
      chip.textContent = isZh ? '专业版 · 5,000 行' : 'Pro · 5,000 rows';
      chip.className = 'fb-pill fb-pill-ok';
    }
    renderAll();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initStudio);
else initStudio();
