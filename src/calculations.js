/**
 * FitmentBench 纯浏览器核心计算引擎：品牌名规范化、连续年份合并、YMM 适配查询、
 * FM01–FM10 十项检查、三年 SaaS 成本对比、5,000 行 CSV 审核与不足 2 KB 零脚本适配表生成。
 */
const MAKE_ALIASES = {
  chevy: 'Chevrolet',
  chevrolet: 'Chevrolet',
  vw: 'Volkswagen',
  volkswagen: 'Volkswagen',
  merc: 'Mercedes-Benz',
  mercedes: 'Mercedes-Benz',
  'mercedes-benz': 'Mercedes-Benz',
  ford: 'Ford',
  ram: 'Ram',
  dodge: 'Dodge',
  toyota: 'Toyota',
  honda: 'Honda',
  nissan: 'Nissan',
  gmc: 'GMC',
  bmw: 'BMW',
  audi: 'Audi',
  jeep: 'Jeep',
  subaru: 'Subaru',
  hyundai: 'Hyundai',
  kia: 'Kia',
  mazda: 'Mazda',
  polaris: 'Polaris',
  yamaha: 'Yamaha',
  kawasaki: 'Kawasaki',
  carrier: 'Carrier',
  trane: 'Trane',
  lennox: 'Lennox',
  rheem: 'Rheem',
  goodman: 'Goodman',
  bosch: 'Bosch',
  whirlpool: 'Whirlpool',
};

const MIN_YEAR = 1950;
const MAX_YEAR = 2030;
const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function hasFormulaRisk(value) {
  return FORMULA_PREFIX_RE.test(String(value ?? ''));
}

export function neutralizeFormulaCell(value) {
  const s = String(value ?? '');
  return hasFormulaRisk(s) ? `'${s}` : s;
}

export function normalizeMake(raw) {
  const trimmed = String(raw ?? '').trim().replace(/\s+/g, ' ');
  if (!trimmed) return { canonical: '', drifted: false };
  const key = trimmed.toLowerCase();
  const known = MAKE_ALIASES[key];
  if (known) return { canonical: known, drifted: trimmed !== known };
  return { canonical: trimmed, drifted: false };
}

export function compactFitmentRows(rows = []) {
  const buckets = new Map();
  let overlaps = 0;

  for (const r of rows) {
    const sku = String(r.sku ?? '').trim();
    const makeInfo = normalizeMake(r.make);
    const model = String(r.model ?? '').trim();
    const trim = String(r.trim ?? '').trim() || 'All';
    const yf = Number(r.yearFrom ?? r.year_from);
    const yt = Number(r.yearTo ?? r.year_to);
    if (!sku || !makeInfo.canonical || !model || !Number.isInteger(yf) || !Number.isInteger(yt) || yf > yt) continue;
    const key = `${sku}||${makeInfo.canonical}||${model}||${trim}`;
    if (!buckets.has(key)) buckets.set(key, { sku, make: makeInfo.canonical, model, trim, spans: [] });
    buckets.get(key).spans.push([yf, yt]);
  }

  const compacted = [];
  for (const b of buckets.values()) {
    const sorted = b.spans.sort((a, c) => a[0] - c[0] || a[1] - c[1]);
    const merged = [];
    for (const [start, end] of sorted) {
      if (!merged.length) {
        merged.push([start, end]);
        continue;
      }
      const prev = merged[merged.length - 1];
      if (start <= prev[1]) {
        overlaps += 1;
        prev[1] = Math.max(prev[1], end);
      } else if (start === prev[1] + 1) {
        prev[1] = Math.max(prev[1], end);
      } else {
        merged.push([start, end]);
      }
    }
    for (const [yf, yt] of merged) {
      compacted.push({ sku: b.sku, make: b.make, model: b.model, trim: b.trim, yearFrom: yf, yearTo: yt });
    }
  }

  compacted.sort((a, c) => a.make.localeCompare(c.make) || a.model.localeCompare(c.model) || a.yearFrom - c.yearFrom || a.sku.localeCompare(c.sku));
  const rawCount = rows.length;
  const compactedCount = compacted.length;
  const savedRows = Math.max(0, rawCount - compactedCount);
  const reductionPct = rawCount > 0 ? Math.round((savedRows / rawCount) * 100) : 0;
  return { compacted, rawCount, compactedCount, savedRows, reductionPct, overlaps };
}

export function evaluateFitmentLookup(entries = [], query = {}) {
  const qYear = query.year !== '' && query.year != null ? Number(query.year) : null;
  const qMake = normalizeMake(query.make || '').canonical.toLowerCase();
  const qModel = String(query.model || '').trim().toLowerCase();
  const qTrim = String(query.trim || '').trim().toLowerCase();

  const matched = entries.filter((e) => {
    const makeNorm = normalizeMake(e.make).canonical.toLowerCase();
    const modelNorm = String(e.model || '').trim().toLowerCase();
    const trimNorm = String(e.trim || '').trim().toLowerCase() || 'all';
    const yf = Number(e.yearFrom ?? e.year_from);
    const yt = Number(e.yearTo ?? e.year_to);
    if (qMake && makeNorm !== qMake) return false;
    if (qModel && modelNorm !== qModel) return false;
    if (qTrim && qTrim !== 'all' && trimNorm !== 'all' && trimNorm !== qTrim) return false;
    if (qYear != null && (!Number.isInteger(qYear) || qYear < yf || qYear > yt)) return false;
    return true;
  });

  const compAll = compactFitmentRows(entries);
  const matchedSkus = [...new Set(matched.map((m) => m.sku))];
  return {
    fits: matched.length > 0,
    matchedEntries: matched,
    matchedSkus,
    compacted: compAll.compacted,
    rawCount: compAll.rawCount,
    compactedCount: compAll.compactedCount,
    savedRows: compAll.savedRows,
    reductionPct: compAll.reductionPct,
    overlaps: compAll.overlaps,
  };
}

export function parseCsv(csvText) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const text = String(csvText ?? '').replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== '')) rows.push(row);
  return rows;
}

function findCol(headers, candidates) {
  const norm = headers.map((h) => String(h).toLowerCase().trim().replace(/[^a-z0-9]+/g, '_'));
  for (const c of candidates) {
    const idx = norm.indexOf(c);
    if (idx >= 0) return idx;
  }
  return -1;
}

export function auditFitmentCsv(csvText, maxRows = 5000) {
  const matrix = parseCsv(csvText);
  if (matrix.length < 2) {
    return { rows: [], compacted: [], totalRows: 0, truncated: false, issueCount: 0, formulaCount: 0, cleanPct: 100 };
  }
  const headers = matrix[0];
  const iSku = findCol(headers, ['sku', 'part_number', 'part_no', 'item']);
  const iMake = findCol(headers, ['make', 'brand', 'manufacturer']);
  const iModel = findCol(headers, ['model', 'series']);
  const iTrim = findCol(headers, ['trim', 'submodel', 'engine', 'variant']);
  const iFrom = findCol(headers, ['year_from', 'start_year', 'from_year', 'year']);
  const iTo = findCol(headers, ['year_to', 'end_year', 'to_year', 'year']);

  const allData = matrix.slice(1);
  const truncated = allData.length > maxRows;
  const slice = allData.slice(0, maxRows);

  const seenExact = new Set();
  const spanMap = new Map();
  let formulaCount = 0;
  const audited = [];

  for (let i = 0; i < slice.length; i += 1) {
    const cols = slice[i];
    const sku = iSku >= 0 ? cols[iSku] ?? '' : '';
    const makeRaw = iMake >= 0 ? cols[iMake] ?? '' : '';
    const model = iModel >= 0 ? cols[iModel] ?? '' : '';
    const trim = iTrim >= 0 ? cols[iTrim] ?? '' : 'All';
    const yfRaw = iFrom >= 0 ? cols[iFrom] ?? '' : '';
    const ytRaw = iTo >= 0 ? cols[iTo] ?? yfRaw : yfRaw;
    const yf = Number(yfRaw);
    const yt = Number(ytRaw);
    const flags = [];

    if ([sku, makeRaw, model, trim, yfRaw, ytRaw].some((c) => hasFormulaRisk(c))) {
      flags.push('FORMULA_RISK');
      formulaCount += 1;
    }
    if (!sku || !makeRaw || !model || yfRaw === '' || ytRaw === '') {
      flags.push('MISSING_FIELD');
    }
    const makeInfo = normalizeMake(makeRaw);
    if (makeInfo.drifted) flags.push('MAKE_ALIAS_DRIFT');

    const validNums = Number.isInteger(yf) && Number.isInteger(yt) && yfRaw !== '' && ytRaw !== '';
    if (!validNums || yf < MIN_YEAR || yf > MAX_YEAR || yt < MIN_YEAR || yt > MAX_YEAR) {
      if (yfRaw !== '' || ytRaw !== '') flags.push('OUT_OF_RANGE_YEAR');
    }
    if (validNums && yf > yt) flags.push('YEAR_INVERTED');

    const exactKey = `${sku}||${makeInfo.canonical}||${model}||${trim}||${yfRaw}||${ytRaw}`.toLowerCase();
    if (sku && makeInfo.canonical && model) {
      if (seenExact.has(exactKey)) flags.push('DUPLICATE_FITMENT');
      else seenExact.add(exactKey);
    }

    if (sku && makeInfo.canonical && model && validNums && yf <= yt) {
      const grp = `${sku}||${makeInfo.canonical}||${model}||${trim || 'All'}`.toLowerCase();
      const prevSpans = spanMap.get(grp) || [];
      const overlaps = prevSpans.some(([s, e]) => yf <= e && yt >= s && !(yf === s && yt === e));
      if (overlaps) flags.push('OVERLAPPING_RANGE');
      prevSpans.push([yf, yt]);
      spanMap.set(grp, prevSpans);
    }

    audited.push({
      rowNum: i + 1,
      sku,
      makeRaw,
      make: makeInfo.canonical,
      model,
      trim: trim || 'All',
      yearFrom: yf,
      yearTo: yt,
      yearFromRaw: yfRaw,
      yearToRaw: ytRaw,
      flags,
    });
  }

  const issueCount = audited.filter((r) => r.flags.length > 0).length;
  const cleanPct = audited.length ? Math.round(((audited.length - issueCount) / audited.length) * 100) : 100;
  const comp = compactFitmentRows(audited.filter((r) => !r.flags.includes('MISSING_FIELD') && !r.flags.includes('YEAR_INVERTED') && !r.flags.includes('OUT_OF_RANGE_YEAR')));

  return {
    rows: audited,
    compacted: comp.compacted,
    totalRows: allData.length,
    processedRows: audited.length,
    truncated,
    issueCount,
    formulaCount,
    cleanPct,
    reductionPct: comp.reductionPct,
    savedRows: comp.savedRows,
  };
}

function csvEscape(value) {
  const safe = neutralizeFormulaCell(value);
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function exportSafeCsv(auditResult, mode = 'audited') {
  if (mode === 'compacted') {
    const header = 'sku,make,model,trim,year_from,year_to';
    const lines = (auditResult.compacted || []).map((r) =>
      [r.sku, r.make, r.model, r.trim, r.yearFrom, r.yearTo].map(csvEscape).join(','),
    );
    return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`;
  }
  const header = 'sku,make_canonical,model,trim,year_from,year_to,audit_flags';
  const lines = (auditResult.rows || []).map((r) =>
    [r.sku, r.make, r.model, r.trim, r.yearFromRaw, r.yearToRaw, (r.flags || []).join('|')].map(csvEscape).join(','),
  );
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`;
}

export function renderFitmentCardHtml(entries = [], title = 'Vehicle Compatibility', attachDisclaimer = true) {
  const comp = compactFitmentRows(entries).compacted.slice(0, 6);
  const rowsHtml = comp.map((r) =>
    `<tr><td>${escapeHtml(r.make)} ${escapeHtml(r.model)}</td><td>${escapeHtml(r.trim)}</td><td class="y">${r.yearFrom === r.yearTo ? r.yearFrom : `${r.yearFrom}-${r.yearTo}`}</td><td class="s">${escapeHtml(r.sku)}</td></tr>`,
  ).join('');
  const note = attachDisclaimer ? '<p>Reference only. Verify physical OEM part number before install.</p>' : '';
  return `<section class="ftc"><style>.ftc{font:12px/1.4 sans-serif;color:#1e293b;border:1px solid #d5d2c8;border-radius:6px;padding:10px;max-width:480px}.ftc b{display:block;color:#1e293b;margin-bottom:6px}.ftc table{width:100%;border-collapse:collapse}.ftc td{padding:4px 5px;border-bottom:1px solid #eceae2}.ftc .y,.ftc .s{text-align:right;font-family:monospace;font-weight:700}.ftc p{margin:6px 0 0;font-size:11px;color:#475569}</style><b>${escapeHtml(title)}</b><table>${rowsHtml}</table>${note}</section>`;
}

export function buildCostMatrix() {
  return [
    { name: 'EasySearch YMM', priceLabel: '$19/mo', totals: [684, 2052, 3420, 6840] },
    { name: 'Year Make Model Search', priceLabel: '$29.99/mo', totals: [1080, 3239, 5398, 10796] },
    { name: 'SearchAuto Fitment Lookup', priceLabel: '$300/mo', totals: [10800, 32400, 54000, 108000] },
    { name: 'FitmentBench Pro', priceLabel: '$19 once', totals: [19, 19, 19, 19] },
  ];
}

export function runFitmentChecks(entries = [], csvAudit = null, attachDisclaimer = true) {
  const validYears = entries.every((e) => Number.isInteger(Number(e.yearFrom)) && Number.isInteger(Number(e.yearTo)) && Number(e.yearFrom) >= MIN_YEAR && Number(e.yearTo) <= MAX_YEAR);
  const noInverted = entries.every((e) => Number(e.yearFrom) <= Number(e.yearTo));
  const nonEmptyFields = entries.length > 0 && entries.every((e) => String(e.sku || '').trim() && String(e.make || '').trim() && String(e.model || '').trim());
  const noAliasDrift = entries.every((e) => !normalizeMake(e.make).drifted) && (!csvAudit || !csvAudit.rows.some((r) => r.flags.includes('MAKE_ALIAS_DRIFT')));
  const exactSet = new Set();
  let hasDup = false;
  for (const e of entries) {
    const k = `${e.sku}||${normalizeMake(e.make).canonical}||${e.model}||${e.trim || 'All'}||${e.yearFrom}||${e.yearTo}`.toLowerCase();
    if (exactSet.has(k)) hasDup = true;
    exactSet.add(k);
  }
  const comp = compactFitmentRows(entries);
  const noDup = !hasDup && (!csvAudit || !csvAudit.rows.some((r) => r.flags.includes('DUPLICATE_FITMENT')));
  const noOverlap = comp.overlaps === 0 && (!csvAudit || !csvAudit.rows.some((r) => r.flags.includes('OVERLAPPING_RANGE')));
  const card = renderFitmentCardHtml(entries, 'Compatibility', attachDisclaimer);
  const cardBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(card).length : card.length;
  const zeroFormula = (!csvAudit || csvAudit.formulaCount === 0) && entries.every((e) => ![e.sku, e.make, e.model, e.trim].some((v) => hasFormulaRisk(v)));

  return [
    { id: 'FM01', pass: validYears, en: 'All model years are valid 4-digit years (1950–2030)', zh: '所有年份均为合法四位数（1950–2030）' },
    { id: 'FM02', pass: noInverted, en: 'Zero inverted year spans (start ≤ end)', zh: '无起止年份倒挂（起始年不大于终止年）' },
    { id: 'FM03', pass: nonEmptyFields, en: 'Every row contains SKU, Make, and Model', zh: '每行均包含完整的编号、品牌与型号' },
    { id: 'FM04', pass: noAliasDrift, en: 'Canonical Make naming with zero alias drift', zh: '品牌名已统一规范，无简称混用' },
    { id: 'FM05', pass: noDup, en: 'Zero duplicate fitment records', zh: '无完全重复的适配记录' },
    { id: 'FM06', pass: noOverlap, en: 'Zero overlapping year spans per SKU/vehicle', zh: '同一编号与车型无重叠年份区间' },
    { id: 'FM07', pass: comp.compactedCount <= comp.rawCount && comp.compactedCount > 0, en: 'Contiguous year spans compacted cleanly', zh: '连续年份区间已完成精简合并' },
    { id: 'FM08', pass: cardBytes < 2048 && !/<script/i.test(card), en: `Zero-JS HTML table stays under 2 KB (${cardBytes} B)`, zh: `零脚本 HTML 适配表低于 2 KB（当前 ${cardBytes} B）` },
    { id: 'FM09', pass: zeroFormula, en: 'Zero spreadsheet formula triggers in catalog fields', zh: '表格字段无电子表格公式符号风险' },
    { id: 'FM10', pass: Boolean(attachDisclaimer), en: 'OEM reference disclaimer attached to table card', zh: '导出适配卡已附加原厂件号复核提示' },
  ];
}
