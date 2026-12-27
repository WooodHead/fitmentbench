/**
 * FitmentBench 页面渲染模板：不对称双栏技师规格单首页、四页签工作台、定价页、双语指南页与 90 天脱敏简报页。
 * 配色：工坊深岩蓝（#1E293B）+ 卡钳竞速朱红（#B93815）+ 工程草图暖白底（#F7F6F2）。
 */
import { SITE } from '../src/identity.js';
import { FITMENT_PRESETS } from '../src/presets.js';
import { escapeHtml, buildCostMatrix } from '../src/calculations.js';

const CSS = `
:root{
  --bg:#F7F6F2;
  --surface:#FFFFFF;
  --tint:#EFECE4;
  --tint-slate:#ECEFF3;
  --ink:#1E293B;
  --ink-2:#475569;
  --ink-3:#64748B;
  --accent:#B93815;
  --accent-dark:#962B0F;
  --accent-soft:#FBECE8;
  --line:#DFDCD3;
  --ok:#166534;
  --ok-soft:#E4F3EA;
  --warn:#92400E;
  --warn-soft:#FEF3DC;
  --sans:system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
*{box-sizing:border-box}
html{overflow-x:clip}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
.fb-wrap{max-width:1160px;margin:0 auto;padding:0 20px}
.fb-nav{background:var(--surface);border-bottom:1px solid var(--line)}
.fb-nav-in{max-width:1160px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.fb-brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:800;font-size:17px;letter-spacing:-.02em}
.fb-brand:hover{text-decoration:none}
.fb-brand img{width:30px;height:30px;border-radius:6px;display:block}
.fb-links{display:flex;align-items:center;gap:18px;font-size:14px;font-weight:600}
.fb-links a{color:var(--ink-2)}
.fb-links a:hover{color:var(--ink);text-decoration:none}
.fb-nav-actions{display:flex;align-items:center;gap:8px}
.fb-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 15px;border-radius:6px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;border:1px solid var(--line);background:var(--surface);color:var(--ink);text-decoration:none;white-space:nowrap}
.fb-btn:hover{background:var(--tint);text-decoration:none}
.fb-btn-primary{background:var(--accent);color:#fff;border-color:var(--accent)}
.fb-btn-primary:hover{background:var(--accent-dark);border-color:var(--accent-dark)}
.fb-btn-slate{background:var(--ink);color:#fff;border-color:var(--ink)}
.fb-btn-slate:hover{background:#0F172A;border-color:#0F172A}
.fb-btn-sm{min-height:32px;padding:0 11px;font-size:13px}
.fb-pill{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.01em;background:var(--tint);color:var(--ink-2)}
.fb-pill-ok{background:var(--ok-soft);color:var(--ok)}
.fb-pill-no{background:var(--accent-soft);color:var(--accent)}
.fb-pill-warn{background:var(--warn-soft);color:var(--warn)}
.fb-hero{padding:44px 0 36px;display:grid;grid-template-columns:minmax(0,0.84fr) minmax(0,1.16fr);gap:30px;align-items:start}
.fb-eyebrow{display:inline-block;padding:4px 10px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:12px;font-weight:700;margin-bottom:14px}
.fb-hero h1{margin:0 0 14px;font-size:clamp(30px,4vw,42px);line-height:1.12;letter-spacing:-.03em;font-weight:800;color:var(--ink)}
.fb-lead{margin:0 0 20px;color:var(--ink-2);font-size:16px;line-height:1.58}
.fb-cta-row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}
.fb-presets{display:flex;flex-wrap:wrap;gap:8px}
.fb-chip{min-height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2);font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.fb-chip.is-active{background:var(--ink);border-color:var(--ink);color:#fff}
.fb-sheet{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px;min-width:0;max-width:100%}
.fb-sheet-flush{border:none;box-shadow:0 1px 3px rgba(30,41,59,.06)}
.fb-sheet-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.fb-sheet-title{font-weight:800;font-size:15px;color:var(--ink)}
.fb-form-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.fb-field label{display:block;font-size:12px;font-weight:700;color:var(--ink-2);margin-bottom:4px}
.fb-field input,.fb-field select,.fb-textarea{width:100%;min-height:38px;padding:7px 10px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--ink);font:inherit;font-size:14px}
.fb-textarea{min-height:132px;font-family:var(--mono);font-size:12.5px;line-height:1.5}
.fb-kpi-band{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.fb-kpi{background:var(--tint-slate);border-radius:8px;padding:10px 12px}
.fb-kpi-lbl{font-size:11.5px;font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:.03em}
.fb-kpi-val{font-family:var(--mono);font-size:19px;font-weight:800;color:var(--ink);margin-top:2px;overflow-wrap:anywhere}
.fb-kpi-val-sm{font-size:14px;padding-top:4px}
.fb-table-wrap{overflow-x:auto}
table.fb-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
table.fb-tbl th,table.fb-tbl td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.fb-tbl th{font-size:11.5px;text-transform:uppercase;letter-spacing:.03em;color:var(--ink-3);background:var(--tint-slate);font-weight:700}
.fb-num{font-family:var(--mono);text-align:right;white-space:nowrap}
.fb-hit-row{background:var(--ok-soft)}
.fb-cost-best{background:var(--accent-soft)}
.fb-sec{padding:36px 0}
.fb-sec h2{margin:0 0 8px;font-size:24px;letter-spacing:-.02em;font-weight:800}
.fb-sec-sub{margin:0 0 20px;color:var(--ink-2)}
.fb-cards-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.fb-card{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:20px}
.fb-card h3{margin:0 0 8px;font-size:16px;font-weight:800}
.fb-card p{margin:0;color:var(--ink-2);font-size:14px}
.fb-savings-strip{background:var(--ink);color:#fff;border-radius:10px;padding:22px 24px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
.fb-savings-strip strong{font-size:20px}
.fb-savings-strip p{margin:4px 0 0;color:#CBD5E1;font-size:14px}
.fb-guides-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.fb-guide-item{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:16px}
.fb-guide-item h3{margin:0 0 6px;font-size:15.5px}
.fb-guide-item p{margin:0;color:var(--ink-2);font-size:13.5px}
.fb-studio-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:26px 0 14px}
.fb-studio-head h1{margin:0;font-size:26px;letter-spacing:-.02em}
.fb-tabs{display:flex;gap:8px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:20px}
.fb-tab{min-height:38px;padding:0 15px;border-radius:6px;border:none;background:var(--tint);color:var(--ink-2);font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.fb-tab.is-active{background:var(--ink);color:#fff}
.fb-panel-grid{display:grid;grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr);gap:18px}
.fb-qa-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:7px;background:var(--tint-slate);margin-bottom:8px}
.fb-qa-id{font-family:var(--mono);font-weight:800;font-size:12.5px;color:var(--accent);min-width:44px}
.fb-qa-txt{flex:1;font-size:14px}
.fb-flag{display:inline-block;padding:2px 7px;border-radius:4px;background:var(--accent-soft);color:var(--accent);font-family:var(--mono);font-size:11px;font-weight:700;margin:1px 2px 1px 0}
.fb-preview-tint{background:var(--tint-slate);border-radius:8px;padding:16px;margin:14px 0;overflow-x:auto}
.fb-pay-strip{background:var(--accent-soft);border-radius:8px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;font-size:13.5px;color:var(--ink)}
.fb-price-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:860px;margin:24px auto}
.fb-price-num{font-size:38px;font-weight:800;font-family:var(--mono);margin:8px 0}
.fb-article{max-width:780px;margin:0 auto;padding:34px 20px 44px}
.fb-article h1{font-size:30px;line-height:1.22;margin:0 0 12px;letter-spacing:-.02em}
.fb-article h2{font-size:21px;margin:28px 0 10px}
.fb-article p,.fb-article li{color:var(--ink-2);line-height:1.72}
.fb-article table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13.5px;display:block;overflow-x:auto}
.fb-article th,.fb-article td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.fb-article th{background:var(--tint-slate);font-weight:700;color:var(--ink)}
.fb-article details{background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:12px 14px;margin-bottom:10px}
.fb-article summary{cursor:pointer;font-weight:700;color:var(--ink)}
.fb-article details p{margin:8px 0 0}
.fb-foot{margin-top:40px;padding:22px 0;border-top:1px solid var(--line);font-size:13px;color:var(--ink-3)}
.fb-foot-in{max-width:1160px;margin:0 auto;padding:0 20px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
@media(max-width:880px){
  .fb-hero,.fb-panel-grid,.fb-cards-3,.fb-guides-list,.fb-price-grid{grid-template-columns:minmax(0,1fr)}
  .fb-form-grid,.fb-kpi-band{grid-template-columns:repeat(2,minmax(0,1fr))}
  .fb-links{display:none}
}
@media(max-width:420px){
  .fb-nav-in{padding:10px 12px}
  .fb-wrap{padding:0 14px}
  .fb-sheet{padding:14px}
  .fb-btn{padding:0 11px;font-size:13px}
  .fb-brand{font-size:15.5px}
}
`;

function layout({ lang, title, desc, path, body, script = '', jsonLd = '' }) {
  const isZh = lang === 'zh';
  const altLang = isZh ? 'en' : 'zh';
  const altPath = isZh ? (path.replace(/^\/zh/, '') || '/') : (path === '/' ? '/zh' : `/zh${path}`);
  const base = isZh ? '/zh' : '';
  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${SITE.origin}${path}">
<link rel="alternate" hreflang="${lang}" href="${SITE.origin}${path}">
<link rel="alternate" hreflang="${altLang}" href="${SITE.origin}${altPath}">
<link rel="icon" type="image/png" href="/assets/favicon-64.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<style>${CSS}</style>
${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
<header class="fb-nav">
  <div class="fb-nav-in">
    <a class="fb-brand" href="${base || '/'}"><img src="/assets/favicon-64.png" alt="FitmentBench"><span>FitmentBench</span></a>
    <nav class="fb-links">
      <a href="${base}/app">${isZh ? '工作台' : 'Workbench'}</a>
      <a href="${base}/guides">${isZh ? '指南' : 'Guides'}</a>
      <a href="${base}/pricing">${isZh ? '定价 ($19)' : 'Pricing ($19)'}</a>
    </nav>
    <div class="fb-nav-actions">
      <a class="fb-btn fb-btn-sm" href="${altPath}">${isZh ? 'EN' : '中文'}</a>
      <button class="fb-btn fb-btn-sm" id="top-login" type="button" data-auth-login>${isZh ? '登录' : 'Sign in'}</button>
      <a class="fb-btn fb-btn-sm fb-btn-slate" href="${base}/app">${isZh ? '打开工具' : 'Open App'}</a>
    </div>
  </div>
</header>
<main>${body}</main>
<footer class="fb-foot">
  <div class="fb-foot-in">
    <span>${isZh ? '仅作目录数据整理与格式核查参考，安装前请务必核对原厂件号与实车公差。' : 'Catalog reference & data formatting only — always verify physical OEM part numbers and fitment tolerances before installation.'}</span>
    <span><a href="${base}/privacy">${isZh ? '隐私政策' : 'Privacy'}</a> · <a href="${base}/terms">${isZh ? '服务条款' : 'Terms'}</a> · <a href="mailto:${SITE.email}">${SITE.email}</a></span>
  </div>
</footer>
<script type="module" src="/src/login.js"></script>
${script}
</body>
</html>`;
}

export function renderLanding(lang, guides) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const presetBtns = FITMENT_PRESETS.map((p, i) =>
    `<button type="button" class="fb-chip${i === 0 ? ' is-active' : ''}" data-preset="${p.id}">${isZh ? p.labelZh : p.labelEn}</button>`,
  ).join('');
  const guideCards = guides.map((g) => `
    <a class="fb-guide-item" href="${base}/guides/${g.slug}">
      <h3>${escapeHtml(isZh ? g.titleZh : g.titleEn)}</h3>
      <p>${escapeHtml(isZh ? g.descZh : g.descEn)}</p>
    </a>`).join('');

  const body = `
<div class="fb-wrap">
  <section class="fb-hero">
    <div>
      <span class="fb-eyebrow">${isZh ? '纯浏览器本地处理 · 无按月续费 · $19 一次买断' : 'Browser RAM only · Zero monthly fees · $19 once'}</span>
      <h1>${isZh ? '上线前先查清年份品牌车型适配表' : 'Audit Year-Make-Model fitment tables before launch'}</h1>
      <p class="fb-lead">${isZh
        ? '专为汽配、越野车、农机与暖通配件独立站设计。即时模拟适配结果、合并连续年份区间、批量审查 5,000 行 CSV 表格，并导出低于 2 KB 的零脚本兼容表。'
        : 'Built for aftermarket auto, powersports, and HVAC parts catalogs. Simulate exact vehicle matches, compact year spans, audit 5,000-row CSVs, and export <2 KB zero-JS compatibility tables.'}</p>
      <div class="fb-cta-row">
        <a class="fb-btn fb-btn-primary" href="${base}/app">${isZh ? '打开免费工作台 →' : 'Open Free Workbench →'}</a>
        <a class="fb-btn" href="${base}/pricing">${isZh ? '定价 ($19 买断)' : 'Pricing ($19 once)'}</a>
      </div>
      <div class="fb-presets">${presetBtns}</div>
    </div>
    <div class="fb-sheet" id="hero-sim">
      <div class="fb-sheet-head">
        <span class="fb-sheet-title">${isZh ? '实时适配查询与年份压缩预览' : 'Live YMM Lookup & Year-Range Compactor'}</span>
        <span class="fb-pill fb-pill-ok" id="h-badge">FITS</span>
      </div>
      <div class="fb-form-grid">
        <div class="fb-field"><label for="h-year">${isZh ? '年份' : 'Year'}</label><input id="h-year" type="number" value="2021"></div>
        <div class="fb-field"><label for="h-make">${isZh ? '品牌' : 'Make'}</label><input id="h-make" type="text" value="Ford"></div>
        <div class="fb-field"><label for="h-model">${isZh ? '型号' : 'Model'}</label><input id="h-model" type="text" value="F-150"></div>
        <div class="fb-field"><label for="h-trim">${isZh ? '版本' : 'Trim'}</label><input id="h-trim" type="text" value="XLT"></div>
      </div>
      <div class="fb-kpi-band">
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '原始行数' : 'Raw Rows'}</div><div class="fb-kpi-val" id="h-raw">6</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '合并行数' : 'Compacted'}</div><div class="fb-kpi-val" id="h-comp">4</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '行数精简' : 'Saved'}</div><div class="fb-kpi-val" id="h-save">-33%</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '匹配编号' : 'Match SKU'}</div><div class="fb-kpi-val fb-kpi-val-sm" id="h-sku">BP-CER-F150</div></div>
      </div>
      <div class="fb-table-wrap">
        <table class="fb-tbl">
          <thead><tr><th>SKU</th><th>${isZh ? '品牌与型号' : 'Make / Model'}</th><th>${isZh ? '版本' : 'Trim'}</th><th class="fb-num">${isZh ? '年份区间' : 'Years'}</th></tr></thead>
          <tbody id="h-rows"></tbody>
        </table>
      </div>
    </div>
  </section>

  <section class="fb-sec">
    <h2>${isZh ? '把零散车型行整理成干净、不出错的配件数据' : 'Turn messy fitment exports into clean, fast storefront tables'}</h2>
    <p class="fb-sec-sub">${isZh ? '所有审核与压缩均在您的浏览器内存中运行，配件清单不会上传到第三方服务器。' : 'Every check runs strictly inside your browser memory—no supplier CSV uploads and zero storefront script bloat.'}</p>
    <div class="fb-cards-3">
      <div class="fb-card">
        <h3>${isZh ? 'FM01–FM10 十项规则检查' : 'FM01–FM10 Fitment Checks'}</h3>
        <p>${isZh ? '核查年份范围、起止倒挂、品牌简称混用、重复记录、重叠区间、零脚本体积与原厂件号复核提示。' : 'Catch invalid years, inverted spans, Make alias drift, duplicates, overlapping ranges, card byte limits, and missing disclaimers.'}</p>
      </div>
      <div class="fb-card">
        <h3>${isZh ? '5,000 行 CSV 批量防错' : '5,000-Row CSV Auditor'}</h3>
        <p>${isZh ? '本地拖入配件表格，一键导出带 UTF-8 BOM 的防公式安全文件或合并后的精简年份区间表。' : 'Audit up to 5,000 fitment rows locally and export formula-safe UTF-8 BOM CSVs or compacted range sheets.'}</p>
      </div>
      <div class="fb-card">
        <h3>${isZh ? '不足 2 KB 零脚本适配表' : '<2 KB Zero-JS Table HTML'}</h3>
        <p>${isZh ? '生成极简纯静态 HTML 兼容表，直接嵌入商品页、批发目录与邮件，不影响首屏加载速度。' : 'Embed crisp static HTML vehicle compatibility tables on product pages and wholesale quotes with zero external JS.'}</p>
      </div>
    </div>
  </section>

  <section class="fb-sec">
    <div class="fb-savings-strip">
      <div>
        <strong>${isZh ? '10 家门店三年最高省 $107,981' : 'Save up to $107,981 over 3 years across 10 stores'}</strong>
        <p>${isZh ? '同类年/月订阅插件每年需 $228–$3,600/店；FitmentBench 专业版仅 $19 一次买断（使用 WELCOME25 实付 $14.25）。' : 'Recurring YMM apps cost $19–$300/mo per store. FitmentBench Pro is $19 once ($14.25 w/ WELCOME25).'}</p>
      </div>
      <a class="fb-btn fb-btn-primary" href="${base}/pricing">${isZh ? '查看价格对比' : 'Compare 3-Year Cost'}</a>
    </div>
  </section>

  <section class="fb-sec">
    <h2>${isZh ? '配件目录与适配管理实操指南' : 'Fitment & YMM Catalog Guides'}</h2>
    <p class="fb-sec-sub">${isZh ? '覆盖字段格式规范、品牌别名清洗、批量压缩与三年费用测算。' : 'Practical engineering references covering CSV schemas, Make normalization, static HTML tables, and SaaS cost math.'}</p>
    <div class="fb-guides-list">${guideCards}</div>
  </section>
</div>`;

  return layout({
    lang,
    title: isZh ? 'FitmentBench — 汽配与备件年份品牌车型（YMM）适配表审核与压缩工具' : 'FitmentBench — Year-Make-Model Fitment CSV Auditor & Compatibility Table Generator',
    desc: isZh
      ? '在浏览器本地查询车型适配、合并连续年份区间、审查 5,000 行 CSV 并导出低于 2 KB 的零脚本兼容表，$19 一次买断。'
      : 'Audit 5,000-row YMM fitment CSVs, normalize Make aliases, compact year spans, and export <2 KB zero-JS compatibility tables locally. $19 once.',
    path: base || '/',
    body,
    script: '<script type="module" src="/src/landing.js"></script>',
  });
}

export function renderApp(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const presetBtns = FITMENT_PRESETS.map((p, i) =>
    `<button type="button" class="fb-chip${i === 0 ? ' is-active' : ''}" data-st-preset="${p.id}">${isZh ? p.labelZh : p.labelEn}</button>`,
  ).join('');

  const body = `
<div class="fb-wrap" id="fb-studio">
  <div class="fb-studio-head">
    <h1>${isZh ? '车型适配与年份压缩工作台' : 'YMM Fitment & Range Compactor Workbench'}</h1>
    <div class="fb-nav-actions">
      <span class="fb-pill fb-pill-warn" id="st-tier-chip">${isZh ? '免费预览 · 20 行上限' : 'Free · 20-row cap'}</span>
      <button class="fb-btn fb-btn-sm" type="button" data-auth-login>${isZh ? '登录' : 'Sign in'}</button>
    </div>
  </div>
  <div class="fb-tabs">
    <button type="button" class="fb-tab is-active" data-tab="lookup">${isZh ? '1. 查询与压缩' : '1. Lookup & Compactor'}</button>
    <button type="button" class="fb-tab" data-tab="qa">${isZh ? '2. FM01–FM10 与成本' : '2. FM01–FM10 & Cost'}</button>
    <button type="button" class="fb-tab" data-tab="csv">${isZh ? '3. CSV 批量审核' : '3. CSV Audit'}</button>
    <button type="button" class="fb-tab" data-tab="card">${isZh ? '4. 适配表与分享' : '4. Table HTML & Share'}</button>
  </div>

  <div data-panel="lookup">
    <div class="fb-presets" style="margin-bottom:14px">${presetBtns}</div>
    <div class="fb-panel-grid">
      <div class="fb-sheet">
        <div class="fb-sheet-head"><span class="fb-sheet-title">${isZh ? '测试查询条件' : 'Test Vehicle Query'}</span></div>
        <div class="fb-form-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="fb-field"><label for="in-q-year">${isZh ? '年份' : 'Year'}</label><input id="in-q-year" type="number" value="2021"></div>
          <div class="fb-field"><label for="in-q-make">${isZh ? '品牌' : 'Make'}</label><input id="in-q-make" type="text" value="Ford"></div>
          <div class="fb-field"><label for="in-q-model">${isZh ? '型号' : 'Model'}</label><input id="in-q-model" type="text" value="F-150"></div>
          <div class="fb-field"><label for="in-q-trim">${isZh ? '版本' : 'Trim'}</label><input id="in-q-trim" type="text" value="XLT"></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;margin:10px 0 18px;cursor:pointer">
          <input id="in-disclaimer" type="checkbox" checked>
          <span>${isZh ? '在导出适配卡中附加原厂件号复核提示' : 'Attach OEM part-number verification notice'}</span>
        </label>
        <div class="fb-sheet-head"><span class="fb-sheet-title">${isZh ? '新增适配行' : 'Append Fitment Row'}</span></div>
        <div class="fb-form-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="fb-field"><label for="add-sku">SKU</label><input id="add-sku" type="text" value="BP-CER-F150"></div>
          <div class="fb-field"><label for="add-make">${isZh ? '品牌' : 'Make'}</label><input id="add-make" type="text" value="Ford"></div>
          <div class="fb-field"><label for="add-model">${isZh ? '型号' : 'Model'}</label><input id="add-model" type="text" value="F-150"></div>
          <div class="fb-field"><label for="add-trim">${isZh ? '版本' : 'Trim'}</label><input id="add-trim" type="text" value="XLT"></div>
          <div class="fb-field"><label for="add-yf">${isZh ? '起始年' : 'From'}</label><input id="add-yf" type="number" value="2024"></div>
          <div class="fb-field"><label for="add-yt">${isZh ? '终止年' : 'To'}</label><input id="add-yt" type="number" value="2025"></div>
        </div>
        <button class="fb-btn fb-btn-slate" id="btn-add-row" type="button">${isZh ? '加入并重新合并' : 'Add & Re-Compact'}</button>
      </div>
      <div class="fb-sheet">
        <div class="fb-sheet-head">
          <span class="fb-sheet-title">${isZh ? '压缩后区间表与匹配结论' : 'Compacted Spans & Verdict'}</span>
          <span class="fb-pill fb-pill-ok" id="st-verdict">FITS</span>
        </div>
        <div class="fb-kpi-band">
          <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '原始行数' : 'Raw'}</div><div class="fb-kpi-val" id="st-raw">6</div></div>
          <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '合并后' : 'Compact'}</div><div class="fb-kpi-val" id="st-comp">4</div></div>
          <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '精简比例' : 'Saved'}</div><div class="fb-kpi-val" id="st-saved">-33%</div></div>
          <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '命中编号' : 'Matched'}</div><div class="fb-kpi-val fb-kpi-val-sm" id="st-match-sku">BP-CER-F150</div></div>
        </div>
        <div class="fb-table-wrap">
          <table class="fb-tbl">
            <thead><tr><th>SKU</th><th>${isZh ? '品牌' : 'Make'}</th><th>${isZh ? '型号' : 'Model'}</th><th>${isZh ? '版本' : 'Trim'}</th><th class="fb-num">${isZh ? '年份' : 'Years'}</th></tr></thead>
            <tbody id="st-comp-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div data-panel="qa" hidden>
    <div class="fb-sheet" style="margin-bottom:18px">
      <div class="fb-sheet-head">
        <span class="fb-sheet-title">${isZh ? 'FM01–FM10 适配数据十项检查' : 'FM01–FM10 Fitment Data Checks'}</span>
        <span class="fb-pill fb-pill-ok" id="st-qa-score">0/10</span>
      </div>
      <div id="st-qa-list"></div>
    </div>
    <div class="fb-sheet">
      <div class="fb-sheet-head"><span class="fb-sheet-title">${isZh ? '4×4 多门店三年插件费用对比矩阵' : '4×4 Three-Year YMM App Cost Matrix'}</span></div>
      <div class="fb-table-wrap">
        <table class="fb-tbl">
          <thead><tr><th>${isZh ? '方案' : 'Product'}</th><th>${isZh ? '标价' : 'Rate'}</th><th class="fb-num">1 Store</th><th class="fb-num">3 Stores</th><th class="fb-num">5 Stores</th><th class="fb-num">10 Stores</th></tr></thead>
          <tbody id="st-cost-tbody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="csv" hidden>
    <div class="fb-sheet">
      <div class="fb-sheet-head">
        <span class="fb-sheet-title">${isZh ? 'SKU 车型适配 CSV 审核（最高 5,000 行）' : 'SKU Fitment CSV Audit (up to 5,000 rows)'}</span>
        <div class="fb-nav-actions">
          <button class="fb-btn fb-btn-sm fb-btn-slate" id="btn-export-safe" type="button">${isZh ? '导出安全表' : 'Export Safe CSV'}</button>
          <button class="fb-btn fb-btn-sm fb-btn-primary" id="btn-export-compact" type="button">${isZh ? '导出压缩表' : 'Export Compacted CSV'}</button>
        </div>
      </div>
      <div class="fb-nav-actions" style="margin-bottom:10px;flex-wrap:wrap">
        <label class="fb-btn fb-btn-sm" style="cursor:pointer">${isZh ? '上传本地 CSV' : 'Upload Local CSV'}<input id="csv-file" type="file" accept=".csv,text/csv" hidden></label>
        <button class="fb-btn fb-btn-sm" id="btn-load-clean" type="button">${isZh ? '加载干净示例' : 'Load Clean Sample'}</button>
        <button class="fb-btn fb-btn-sm" id="btn-load-issue" type="button">${isZh ? '加载问题示例' : 'Load Issue Demo'}</button>
      </div>
      <textarea class="fb-textarea" id="csv-input" aria-label="Fitment CSV input"></textarea>
      <div class="fb-kpi-band" style="margin-top:14px">
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '已审行数' : 'Rows'}</div><div class="fb-kpi-val" id="csv-total">0</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '异常行数' : 'Issues'}</div><div class="fb-kpi-val" id="csv-issues">0</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '公式风险' : 'Formula'}</div><div class="fb-kpi-val" id="csv-formula">0</div></div>
        <div class="fb-kpi"><div class="fb-kpi-lbl">${isZh ? '干净占比' : 'Clean %'}</div><div class="fb-kpi-val" id="csv-clean">100%</div></div>
      </div>
      <div class="fb-table-wrap">
        <table class="fb-tbl">
          <thead><tr><th class="fb-num">#</th><th>SKU</th><th>${isZh ? '原始品牌' : 'Make Raw'}</th><th>${isZh ? '型号' : 'Model'}</th><th class="fb-num">${isZh ? '年份' : 'Years'}</th><th>${isZh ? '问题标签' : 'Flags'}</th></tr></thead>
          <tbody id="csv-tbody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="card" hidden>
    <div class="fb-sheet fb-sheet-flush">
      <div class="fb-sheet-head">
        <span class="fb-sheet-title">${isZh ? '零脚本 HTML 车型兼容表' : 'Zero-JS Vehicle Compatibility Table HTML'}</span>
        <span class="fb-pill fb-pill-warn" id="card-bytes">0 B</span>
      </div>
      <div class="fb-pay-strip">
        <span>${isZh ? '预览已开放。$19 一次买断（使用 WELCOME25 实付 $14.25）解锁复制 HTML、5,000 行导出与 90 天简报。' : 'Preview unlocked. Pay $19 once ($14.25 w/ WELCOME25) for HTML copy, 5,000-row exports & 90-day shares.'}</span>
        <button class="fb-btn fb-btn-sm fb-btn-primary" type="button" data-checkout-pro>${isZh ? '购买专业版 ($19)' : 'Buy Pro ($19)'}</button>
      </div>
      <div class="fb-field" style="max-width:420px"><label for="in-card-title">${isZh ? '兼容表标题' : 'Table Heading'}</label><input id="in-card-title" type="text" value="Front Ceramic Brake Pad Set"></div>
      <div class="fb-preview-tint" id="card-preview"></div>
      <textarea class="fb-textarea" id="card-code" readonly aria-label="Zero-JS HTML snippet"></textarea>
      <div class="fb-nav-actions" style="margin-top:12px;flex-wrap:wrap">
        <button class="fb-btn fb-btn-slate" id="btn-copy-card" type="button">${isZh ? '复制适配表 HTML' : 'Copy Table HTML'}</button>
        <button class="fb-btn" id="btn-dl-json" type="button">${isZh ? '下载 JSON 规格' : 'Download JSON'}</button>
        <button class="fb-btn" id="btn-create-share" type="button">${isZh ? '生成 90 天简报链接' : 'Create 90-Day Share'}</button>
      </div>
      <p id="share-result" hidden style="margin:12px 0 0;font-family:var(--mono);font-size:13px;word-break:break-all"></p>
    </div>
  </div>
</div>`;

  return layout({
    lang,
    title: isZh ? 'FitmentBench 工作台 — 车型适配查询、年份压缩与 5,000 行 CSV 审核' : 'FitmentBench Workbench — YMM Lookup, Compactor & 5,000-Row CSV Audit',
    desc: isZh ? '纯浏览器四页签车型适配工作台，支持年份压缩、FM01–FM10 检查、5,000 行审核与零脚本兼容表导出。' : 'Browser-local four-tab fitment workbench with FM01–FM10 checks, CSV auditing, and <2 KB HTML exports.',
    path: `${base}/app`,
    body,
    script: '<script type="module" src="/src/studio.js"></script>',
  });
}

export function renderPricing(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const rows = buildCostMatrix().map((row, idx) =>
    `<tr class="${idx === 3 ? 'fb-cost-best' : ''}"><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.priceLabel)}</td>${row.totals.map((v) => `<td class="fb-num">$${v.toLocaleString('en-US')}</td>`).join('')}</tr>`,
  ).join('');
  const body = `
<div class="fb-wrap">
  <div style="text-align:center;padding:34px 0 10px">
    <span class="fb-eyebrow">${isZh ? '拒绝按月重复收费 · 14 天无理由退款' : 'Zero monthly renewals · 14-day refund'}</span>
    <h1 style="margin:0 0 10px;font-size:34px;letter-spacing:-.02em">${isZh ? '一次买断 $19，永久清洗配件适配表' : 'One-time $19 license for unlimited catalogs'}</h1>
    <p class="fb-lead" style="max-width:640px;margin:0 auto">${isZh ? '结账使用优惠码 WELCOME25 立减 25%，实付 $14.25。' : 'Apply promo code WELCOME25 at checkout to pay $14.25 once.'}</p>
  </div>
  <div class="fb-price-grid">
    <div class="fb-card">
      <h3>${isZh ? '免费预览版' : 'Free Preview'}</h3>
      <div class="fb-price-num">$0</div>
      <ul>
        <li>${isZh ? '三套汽配、越野车与暖通预设实时模拟' : 'All 3 auto, ATV & HVAC lookup presets'}</li>
        <li>${isZh ? 'FM01–FM10 十项适配规范核查' : 'FM01–FM10 live catalog checks'}</li>
        <li>${isZh ? '前 20 行本地 CSV 审核与规则预览' : '20-row local CSV audit & card preview'}</li>
      </ul>
      <a class="fb-btn" href="${base}/app">${isZh ? '立即免费体验' : 'Launch Free Workbench'}</a>
    </div>
    <div class="fb-card" style="border-color:var(--accent)">
      <h3>FitmentBench Pro</h3>
      <div class="fb-price-num">$19 <span style="font-size:15px;font-weight:600;color:var(--ink-3)">${isZh ? '一次买断' : 'once'}</span></div>
      <ul>
        <li>${isZh ? '最多 5,000 行 SKU CSV 批量防错审核' : 'Up to 5,000-row SKU CSV bulk auditing'}</li>
        <li>${isZh ? '一键导出安全表与连续年份压缩表' : 'Formula-safe & compacted CSV exports'}</li>
        <li>${isZh ? '复制零脚本 HTML 适配表、JSON 与 90 天简报' : 'Copy <2 KB HTML table, JSON & 90-day shares'}</li>
      </ul>
      <div class="fb-nav-actions" style="flex-wrap:wrap">
        <button class="fb-btn fb-btn-primary" id="btn-upgrade-pro" type="button" data-checkout-pro>${isZh ? '立即买断 ($19)' : 'Buy Pro ($19 once)'}</button>
        <button class="fb-btn" type="button" data-auth-login>${isZh ? 'Google 登录' : 'Google sign-in'}</button>
      </div>
    </div>
  </div>
  <div class="fb-sheet" style="max-width:860px;margin:10px auto 30px">
    <div class="fb-sheet-head"><span class="fb-sheet-title">${isZh ? '与主流订阅插件三年费用对比' : '3-Year Cost vs Recurring YMM Apps'}</span></div>
    <div class="fb-table-wrap">
      <table class="fb-tbl">
        <thead><tr><th>${isZh ? '产品' : 'Product'}</th><th>${isZh ? '计费' : 'Rate'}</th><th class="fb-num">1 Store</th><th class="fb-num">3 Stores</th><th class="fb-num">5 Stores</th><th class="fb-num">10 Stores</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>
</div>`;
  return layout({
    lang,
    title: isZh ? 'FitmentBench 定价 — $19 一次买断（WELCOME25 实付 $14.25）' : 'FitmentBench Pricing — $19 One-Time ($14.25 w/ WELCOME25)',
    desc: isZh ? '拒绝按店按月续费，$19 一次买断解锁 5,000 行 CSV 审核、压缩导出与零脚本兼容表复制。' : 'One-time $19 unlock for 5,000-row YMM CSV auditing, safe exports, and <2 KB HTML tables.',
    path: `${base}/pricing`,
    body,
  });
}

export function renderGuidesIndex(lang, guides) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const items = guides.map((g) => `
    <a class="fb-guide-item" href="${base}/guides/${g.slug}">
      <h3>${escapeHtml(isZh ? g.titleZh : g.titleEn)}</h3>
      <p>${escapeHtml(isZh ? g.descZh : g.descEn)}</p>
    </a>`).join('');
  return layout({
    lang,
    title: isZh ? 'FitmentBench 指南 — 车型适配数据整理与插件成本对比' : 'FitmentBench Guides — YMM Data Hygiene & Compatibility Tables',
    desc: isZh ? '5 篇双语深度指南，涵盖适配表格字段、品牌名称规范、零脚本 HTML 表与三年费用比较。' : 'Five in-depth bilingual guides covering fitment CSV schemas, Make normalization, static HTML tables, and cost comparisons.',
    path: `${base}/guides`,
    body: `<div class="fb-wrap"><section class="fb-sec"><h1 style="margin:0 0 8px">${isZh ? '配件适配目录实操指南' : 'Fitment Catalog Engineering Guides'}</h1><p class="fb-sec-sub">${isZh ? '每篇均包含实测对比表格、操作核对步骤与常见问答。' : 'Every guide ships with structured comparison tables, real citations, and bilingual FAQ answers.'}</p><div class="fb-guides-list">${items}</div></section></div>`,
  });
}

export function renderGuide(lang, guide) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const title = isZh ? guide.titleZh : guide.titleEn;
  const desc = isZh ? guide.descZh : guide.descEn;
  const htmlBody = isZh ? guide.htmlZh : guide.htmlEn;
  const faqs = isZh ? guide.faqsZh : guide.faqsEn;
  const faqHtml = faqs.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('');
  const jsonLd = JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description: desc,
      author: { '@type': 'Organization', name: 'FitmentBench' },
      publisher: { '@type': 'Organization', name: 'FitmentBench' },
      mainEntityOfPage: `${SITE.origin}${base}/guides/${guide.slug}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ]);

  return layout({
    lang,
    title: `${title} — FitmentBench`,
    desc,
    path: `${base}/guides/${guide.slug}`,
    jsonLd,
    body: `<article class="fb-article"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(desc)}</p>${htmlBody}<h2>${isZh ? '常见问题' : 'Frequently Asked Questions'}</h2>${faqHtml}<p style="margin-top:26px"><a class="fb-btn fb-btn-primary" href="${base}/app">${isZh ? '在 FitmentBench 中实测 →' : 'Try this in FitmentBench →'}</a></p></article>`,
  });
}

export function renderLegal(lang, kind) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const isPriv = kind === 'privacy';
  const title = isPriv ? (isZh ? '隐私政策' : 'Privacy Policy') : (isZh ? '服务条款' : 'Terms of Service');
  const body = isPriv
    ? `<div class="fb-article"><h1>${title}</h1><p>${isZh
      ? '所有车型适配查询、品牌规范化、年份合并与 5,000 行 CSV 审核均直接在您的浏览器内存中完成，表格数据不会上传到我们的服务器。仅在您主动登录后创建 90 天只读简报链接时，我们才会存储账号哈希值与经过脱敏的简报摘要，并支持随时撤回。'
      : 'All YMM lookups, Make alias checks, range compactions, and 5,000-row CSV audits execute strictly inside your browser memory. We only store an account hash and redacted brief summary when you explicitly create a 90-day revocable share link.'}</p></div>`
    : `<div class="fb-article"><h1>${title}</h1><p>${isZh
      ? 'FitmentBench 仅作配件目录数据整理、格式核查与静态展示表生成参考，不构成工程认证、车辆安全签核或法律意见。安装任何汽配、越野车或暖通零件前，请务必复核原厂件号与实车公差。专业版为 $19 一次买断，支持 14 天内申请退款。'
      : 'FitmentBench provides catalog formatting, CSV hygiene checking, and static HTML table generation for reference only. Always verify physical OEM part numbers and fitment tolerances prior to installation. Pro is $19 one-time with a 14-day refund window.'}</p></div>`;
  return layout({ lang, title: `${title} — FitmentBench`, desc: title, path: `${base}/${kind}`, body });
}

export function renderShareView(lang) {
  const isZh = lang === 'zh';
  const base = isZh ? '/zh' : '';
  const script = `<script type="module">
const out = document.getElementById('share-view');
const t = new URLSearchParams(location.search).get('t') || '';
if (!t) { out.textContent = '${isZh ? '缺少简报令牌。' : 'Missing share token.'}'; }
else {
  fetch('/api/shares/view?t=' + encodeURIComponent(t)).then(r => r.json()).then(d => {
    if (!d.ok) { out.textContent = '${isZh ? '简报链接无效或已撤回。' : 'Share link is invalid, expired, or revoked.'}'; return; }
    const rows = (d.payload?.rows || []).map(r => '<tr><td><strong>' + r.sku + '</strong></td><td>' + r.make + ' ' + r.model + '</td><td>' + r.trim + '</td><td class="fb-num">' + r.yearFrom + '-' + r.yearTo + '</td></tr>').join('');
    out.innerHTML = '<h2>' + d.title + '</h2><div class="fb-table-wrap"><table class="fb-tbl"><thead><tr><th>SKU</th><th>Vehicle</th><th>Trim</th><th class="fb-num">Years</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }).catch(() => { out.textContent = '${isZh ? '加载失败。' : 'Failed to load brief.'}'; });
}
</script>`;
  return layout({
    lang,
    title: isZh ? 'FitmentBench 90 天只读适配简报' : 'FitmentBench 90-Day Fitment Brief',
    desc: isZh ? '只读脱敏车型适配简报视图。' : 'Read-only redacted vehicle fitment compatibility brief.',
    path: `${base}/share`,
    body: `<div class="fb-wrap"><section class="fb-sec"><div class="fb-sheet" id="share-view">${isZh ? '正在读取简报…' : 'Loading fitment brief…'}</div></section></div>`,
    script,
  });
}
