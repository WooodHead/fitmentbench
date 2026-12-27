/**
 * FitmentBench 首页交互：预设切换、实时 Year/Make/Model/Trim 适配查询与连续年份压缩预览。
 */
import { FITMENT_PRESETS } from './presets.js';
import { evaluateFitmentLookup, escapeHtml } from './calculations.js';

function initLanding() {
  const root = document.querySelector('#hero-sim');
  if (!root) return;
  const isZh = document.documentElement.lang.startsWith('zh');
  let active = FITMENT_PRESETS[0];

  const qYear = root.querySelector('#h-year');
  const qMake = root.querySelector('#h-make');
  const qModel = root.querySelector('#h-model');
  const qTrim = root.querySelector('#h-trim');
  const badge = root.querySelector('#h-badge');
  const outRows = root.querySelector('#h-rows');
  const kpiRaw = root.querySelector('#h-raw');
  const kpiComp = root.querySelector('#h-comp');
  const kpiSave = root.querySelector('#h-save');
  const kpiSku = root.querySelector('#h-sku');

  function render() {
    const res = evaluateFitmentLookup(active.rows, {
      year: qYear.value,
      make: qMake.value,
      model: qModel.value,
      trim: qTrim.value,
    });
    if (res.fits) {
      badge.textContent = isZh ? `匹配 (${res.matchedSkus.length} 个编号)` : `FITS (${res.matchedSkus.length} SKU)`;
      badge.className = 'fb-pill fb-pill-ok';
    } else {
      badge.textContent = isZh ? '不匹配' : 'NO FIT';
      badge.className = 'fb-pill fb-pill-no';
    }
    kpiRaw.textContent = `${res.rawCount}`;
    kpiComp.textContent = `${res.compactedCount}`;
    kpiSave.textContent = `-${res.reductionPct}%`;
    kpiSku.textContent = res.matchedSkus[0] || '—';

    outRows.innerHTML = res.compacted.slice(0, 4).map((r) => {
      const span = r.yearFrom === r.yearTo ? `${r.yearFrom}` : `${r.yearFrom}–${r.yearTo}`;
      const hit = res.matchedEntries.some((m) =>
        m.sku === r.sku && m.make === r.make && m.model === r.model &&
        Number(qYear.value) >= r.yearFrom && Number(qYear.value) <= r.yearTo,
      );
      return `<tr class="${hit ? 'fb-hit-row' : ''}"><td><strong>${escapeHtml(r.sku)}</strong></td><td>${escapeHtml(r.make)} ${escapeHtml(r.model)}</td><td>${escapeHtml(r.trim)}</td><td class="fb-num">${span}</td></tr>`;
    }).join('');
  }

  function selectPreset(preset) {
    active = preset;
    qYear.value = String(preset.defaultQuery.year);
    qMake.value = preset.defaultQuery.make;
    qModel.value = preset.defaultQuery.model;
    qTrim.value = preset.defaultQuery.trim;
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === preset.id);
    });
    render();
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = FITMENT_PRESETS.find((x) => x.id === btn.dataset.preset);
      if (p) selectPreset(p);
    });
  });

  [qYear, qMake, qModel, qTrim].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  selectPreset(active);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initLanding);
else initLanding();
