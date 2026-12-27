export default {
  slug: 'year-make-model-fitment-csv-schema-and-aces-basics-guide',
  titleEn: 'Year-Make-Model Fitment CSV Schema and ACES Basics Guide (2026)',
  titleZh: '年份品牌车型（YMM）适配 CSV 字段规范与 ACES 基础指南（2026）',
  descEn: 'Structure aftermarket auto, powersports, and HVAC compatibility CSVs with clean columns, canonical names, and compact year spans before import.',
  descZh: '详解汽配、越野车与暖通配件独立站导入前如何规范适配表格字段、统一品牌名称并合并连续年份区间。',
  htmlEn: `
<p>Every aftermarket parts store eventually hits the same wall: a supplier hands over a spreadsheet containing twelve thousand raw vehicle rows, mixed shorthand brand names, blank trim cells, and overlapping year ranges. When you drop that file straight into a Shopify, BigCommerce, or WooCommerce Year-Make-Model (YMM) lookup app, search results break silently. Buyers pick a 2021 Ford F-150 XLT, miss the matching brake pad because the row says <code>f150</code> or <code>Ford Truck</code>, and bounce straight to a marketplace competitor.</p>
<p>Building a clean, durable fitment CSV does not require a multi-thousand-dollar enterprise catalog platform before your store reaches full scale. By adopting six predictable columns inspired by the <a href="https://www.autocare.org/data-standards" target="_blank" rel="noopener">Auto Care Association ACES data standards</a> and validating every cell strictly inside your browser memory using <a href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader" target="_blank" rel="noopener">standard FileReader parsing</a>, a small team can publish zero-defect compatibility data across auto, marine, lawn-equipment, and HVAC categories.</p>

<h2>Core Six-Column Fitment CSV Schema</h2>
<p>While enterprise ACES XML encodes dozens of qualifiers (aspiration, drivetrain, brake type, submodel ID), small and mid-market storefronts convert faster with a flat, normalized six-column CSV compliant with <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 formatting rules</a>. Every row declares exactly one part SKU mapped to one contiguous year range for a single vehicle or equipment unit.</p>
<table>
<thead><tr><th>Column Name</th><th>Required</th><th>Accepted Format</th><th>Example Value</th><th>Common Mistake</th></tr></thead>
<tbody>
<tr><td><code>sku</code></td><td>Yes</td><td>Uppercase alphanumeric & hyphens</td><td><code>BP-CER-F150</code></td><td>Trailing spaces or Excel formula prefixes</td></tr>
<tr><td><code>make</code></td><td>Yes</td><td>Canonical manufacturer name</td><td><code>Chevrolet</code></td><td>Mixing <code>chevy</code>, <code>CHEV</code>, and <code>Chevrolet</code></td></tr>
<tr><td><code>model</code></td><td>Yes</td><td>Official series or chassis name</td><td><code>Silverado 1500</code></td><td>Embedding trim level inside model column</td></tr>
<tr><td><code>trim</code></td><td>Optional</td><td>Submodel, engine, or <code>All</code></td><td><code>LT</code></td><td>Leaving ambiguous blank cells across rows</td></tr>
<tr><td><code>year_from</code></td><td>Yes</td><td>4-digit integer (1950–2030)</td><td><code>2019</code></td><td>Two-digit shorthand such as <code>19</code></td></tr>
<tr><td><code>year_to</code></td><td>Yes</td><td>4-digit integer ≥ <code>year_from</code></td><td><code>2024</code></td><td>Inverted span like <code>2024</code> to <code>2019</code></td></tr>
</tbody>
</table>

<h2>Why Range Expansion Bloats Storefront Apps</h2>
<p>Many wholesale distributors export one row per individual model year. A ceramic brake pad set covering five pickup trucks across ten model years balloons from five clean rows into fifty noisy rows. Multiply that across 4,000 SKUs and you suddenly pay higher monthly database tiers on apps such as <a href="https://apps.shopify.com/easysearch" target="_blank" rel="noopener">EasySearch YMM</a> or <a href="https://www.bigcommerce.com/apps/year-make-model-search" target="_blank" rel="noopener">BigCommerce Year Make Model Search</a>.</p>
<table>
<thead><tr><th>Catalog Strategy</th><th>Rows per 1,000 SKUs</th><th>Typical Import Time</th><th>Overlap Risk</th><th>Product Table Readability</th></tr></thead>
<tbody>
<tr><td>Single-year expanded rows</td><td>12,000–45,000</td><td>Slow (timeouts common)</td><td>High on partial edits</td><td>Cluttered repeated lines</td></tr>
<tr><td>Compacted contiguous spans</td><td>2,500–8,000</td><td>Fast (under 30 seconds)</td><td>Low with automated merge</td><td>Crisp scannable ranges</td></tr>
<tr><td>Manual free-text description</td><td>1,000 blobs</td><td>N/A</td><td>Very high</td><td>Unsearchable by dropdown</td></tr>
<tr><td>Compacted CSV + static HTML card</td><td>2,500–8,000</td><td>Instant local build</td><td>Audited before upload</td><td>Fast <a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">Core Web Vitals</a></td></tr>
</tbody>
</table>

<h2>Mapping Flat CSV Columns to ACES Concepts</h2>
<p>Merchants who later sell through Amazon Automotive, eBay Motors, or Turn 14 Distribution often ask whether a simple six-column CSV traps them. It does not, provided you keep Make, Model, and Trim strictly separated inside dedicated columns rather than concatenating them into free-text titles. Keeping clean atomic values lets you map straight into ACES BaseVehicleID lookups later without rewriting your entire catalog.</p>
<table>
<thead><tr><th>Flat Storefront Column</th><th>Closest ACES Attribute</th><th>Why Separation Matters</th><th>Migration Effort Later</th></tr></thead>
<tbody>
<tr><td><code>make</code></td><td><code>MakeName / MakeID</code></td><td>Matches official brand master list</td><td>Direct dictionary lookup</td></tr>
<tr><td><code>model</code></td><td><code>ModelName / ModelID</code></td><td>Prevents trim pollution inside filters</td><td>Direct lookup by make + model</td></tr>
<tr><td><code>trim</code></td><td><code>SubModelName / EngineBase</code></td><td>Handles engine splits cleanly</td><td>Split qualifier table if needed</td></tr>
<tr><td><code>year_from</code>, <code>year_to</code></td><td><code>YearID</code> (expanded on export)</td><td>Compact to store, trivial to expand</td><td>One-line loop generator</td></tr>
</tbody>
</table>

<h2>Security & Spreadsheet Hygiene Before Import</h2>
<p>Never forget that catalog teams routinely open supplier CSVs in Microsoft Excel or Google Sheets. Two hidden hazards corrupt fitment catalogs weekly: silent leading-zero stripping on numeric SKUs (turning <code>00481</code> into <code>481</code>) and spreadsheet formula injection when untrusted strings begin with <code>=</code>, <code>+</code>, <code>-</code>, or <code>@</code>. Follow the <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV Injection defense guidelines</a> by prefixing risky fields with a single quote before redistributing audited files across purchasing and fulfillment staff.</p>
<p>Also inspect <a href="https://www.bigcommerce.com/apps/searchauto-fitment-lookup" target="_blank" rel="noopener">enterprise fitment vendors</a>: even $300/month managed platforms expect clean canonical source files or charge extra onboarding fees to scrub duplicates. Spending fifteen minutes running a local pre-flight check protects both your conversion rate and your return rate.</p>

<h2>Five-Step Pre-Import Checklist</h2>
<table>
<thead><tr><th>Step</th><th>Check Performed</th><th>Target Result</th><th>Fix Action</th></tr></thead>
<tbody>
<tr><td>1</td><td>Header normalization</td><td>All 6 canonical columns matched</td><td>Rename legacy <code>Brand</code> or <code>StartYear</code> headers</td></tr>
<tr><td>2</td><td>Year validity (1950–2030)</td><td>0 out-of-range or inverted spans</td><td>Correct reversed start/end columns</td></tr>
<tr><td>3</td><td>Make canonicalization</td><td>0 shorthand aliases remaining</td><td>Map <code>chevy</code> → <code>Chevrolet</code>, <code>vw</code> → <code>Volkswagen</code></td></tr>
<tr><td>4</td><td>Duplicate & overlap sweep</td><td>0 redundant rows per SKU/vehicle</td><td>Merge overlapping spans cleanly</td></tr>
<tr><td>5</td><td>Disclaimer & formula check</td><td>0 formula triggers + notice attached</td><td>Export UTF-8 BOM safe CSV before upload</td></tr>
</tbody>
</table>

<p><strong>Troubleshooting tip for multi-warehouse teams:</strong> When a distributor splits one product across separate regional spreadsheets (North America, Europe, and specialty commercial fleets), merge all vendor tabs locally in browser RAM before counting unique vehicle matches. Spot-check five high-volume SKUs against factory service bulletins, verify whether mid-year chassis revisions changed bolt patterns, and confirm that electric or hybrid trims are separated cleanly from combustion variants.</p>
<p><strong>Worked case study — Regional Brake Distributor:</strong> A mid-market pickup brake specialist received three vendor CSVs totaling 3,840 raw single-year rows covering 210 SKU numbers. Running a six-column schema pass exposed 142 shorthand brand typos, 38 swapped start/end year cells, 210 duplicate universal listings, and 19 rows with blank trim values. After normalizing Make aliases, setting blank trims to <code>All</code>, and merging contiguous model years, the cleaned table shrank to 1,190 unique spans (a 69% row reduction) with zero import errors and clean SEO indexing across every product detail page. Customer support tickets about mismatched rotors fell steadily during the first quarter because shoppers could scan compacted year windows immediately before checkout.</p>
<table>
<thead><tr><th>Before Cleanup (Raw Vendor Batch)</th><th>Count</th><th>After Six-Column Normalization</th><th>Result</th></tr></thead>
<tbody>
<tr><td>Total fitment rows</td><td>3,840</td><td>Compacted unique spans</td><td>1,190 (-69%)</td></tr>
<tr><td>Shorthand brand spelling mismatches</td><td>142</td><td>Canonical official manufacturer names</td><td>0</td></tr>
<tr><td>Inverted year range cells</td><td>38</td><td>Ordered <code>year_from ≤ year_to</code></td><td>0</td></tr>
<tr><td>Duplicate universal fitment rows</td><td>210</td><td>Merged to single <code>All</code> row</td><td>0</td></tr>
</tbody>
</table>
<h2>Operational Playbook for Weekly Supplier Syncs</h2>
<p>Independent parts shops rarely update their entire catalog in one annual import. In reality, wholesalers ship weekly price-and-availability spreadsheets containing discontinued part numbers, new mid-year chassis applications, and occasional manual edits typed by warehouse clerks. Build a calm, repeatable Friday routine before touching your live storefront database:</p>
<ul>
<li><strong>Stage incoming files locally:</strong> Save each vendor sheet into a dated folder before opening it in Excel or Numbers so leading zeros inside numeric SKUs and OEM references stay intact.</li>
<li><strong>Inspect headers and blank rows first:</strong> Confirm every column resolves cleanly to <code>sku</code>, <code>make</code>, <code>model</code>, <code>trim</code>, <code>year_from</code>, and <code>year_to</code>, trimming trailing blank footer totals that distributors append below data rows.</li>
<li><strong>Compare row totals before and after compaction:</strong> A healthy ceramic brake pad or air filter batch usually shrinks by 35% to 70% once consecutive single years fold into clean spans. Unexpected jumps upward signal duplicate uploads or unmerged shorthand brand aliases.</li>
<li><strong>Retain both exports for traceability:</strong> Archive the audited safe CSV showing flagged rows beside the compacted CSV ready for storefront upload. When a customer calls about a rare trim fitment six months later, you can inspect the exact supplier record in seconds.</li>
</ul>
<p>Following this lightweight discipline keeps catalog maintenance predictable for one-person shops and multi-brand ecommerce teams alike—without paying steep monthly software bills simply to clean dirty vendor text files.</p>
<p><strong>Data maintenance cadence:</strong> Schedule a recurring quarterly audit for active vehicle lines and an immediate pass whenever a new model year launches in late summer. Keep a dated archive of every audited safe CSV and compacted upload file in shared team storage so catalog edits can be traced and reversed quickly if a factory issues a supersession bulletin or recalls an incorrect cross-reference note. Treating fitment hygiene as a lightweight monthly habit costs far less than absorbing return shipping on even two wrong-part orders per week.</p>
<p><strong>Operational boundary:</strong> FitmentBench prepares catalog tables and verifies formatting consistency purely for reference. Physical mounting clearances, VIN-specific option packages, brake caliper revisions, and regional emissions equipment always require confirmation against official OEM part numbers before installation.</p>
`,
  htmlZh: `
<p>几乎所有经营汽配、全地形车、船舶或暖通空调配件的独立站，都会遇到同一个棘手问题：供应商发来的原始表格里混杂着上万条单年记录、简称品牌名、空白版本字段与彼此重叠的年份区间。如果把这样的文件直接导入店铺搜索工具，买家明明选对了 2021 年福特 F-150 XLT，却因为表格里写成 <code>f150</code> 或起止年份填反，导致页面提示“无匹配配件”，白白流失订单。</p>
<p>整理一份干净、可长期维护的适配表，并不需要动辄数千美元的商用目录系统。参考<a href="https://www.autocare.org/data-standards" target="_blank" rel="noopener">汽车售后协会 ACES 数据标准</a>的核心拆分思路，再借助浏览器本地的<a href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader" target="_blank" rel="noopener">标准文件读取能力</a>，中小团队完全可以在不上传成本表的条件下，快速产出零格式错误的标准兼容数据。</p>

<h2>核心六列适配表结构规范</h2>
<p>大型整车平台常使用包含数十个限定参数的复杂 XML，但对于多数面向终端消费者与维修厂的独立站而言，遵循 <a href="https://datatracker.ietf.org/doc/html/rfc4180" target="_blank" rel="noopener">RFC 4180 标准格式</a>的六列扁平表格更容易维护，也更方便买家在下拉框中逐级筛选。每一行只表达一个配件编号在某一具体车型上的连续适用年份区间。</p>
<table>
<thead><tr><th>列名</th><th>是否必填</th><th>推荐格式</th><th>示例值</th><th>常见错误</th></tr></thead>
<tbody>
<tr><td><code>sku</code></td><td>必填</td><td>大写字母数字与短横线</td><td><code>BP-CER-F150</code></td><td>末尾带空格或公式前缀字符</td></tr>
<tr><td><code>make</code></td><td>必填</td><td>官方规范品牌全称</td><td><code>Chevrolet</code></td><td>混写 <code>chevy</code>、<code>CHEV</code> 与全称</td></tr>
<tr><td><code>model</code></td><td>必填</td><td>官方车系或主机型号</td><td><code>Silverado 1500</code></td><td>把配置版本直接混进型号列</td></tr>
<tr><td><code>trim</code></td><td>选填</td><td>细分版本、排量或 <code>All</code></td><td><code>LT</code></td><td>大量空白单元格导致规则歧义</td></tr>
<tr><td><code>year_from</code></td><td>必填</td><td>四位整数（1950–2030）</td><td><code>2019</code></td><td>写成两位数缩写如 <code>19</code></td></tr>
<tr><td><code>year_to</code></td><td>必填</td><td>不小于起始年的四位整数</td><td><code>2024</code></td><td>起止年份填反（如 2024 至 2019）</td></tr>
</tbody>
</table>

<h2>为什么按单年拆行会拖慢商店速度</h2>
<p>不少批发商习惯把每个年份单独占一行。一副适用于五款皮卡、跨度十年的刹车片，就会从五行膨胀到五十行。当商品数达到四千个时，整张表格可能突破十万行，不仅导入容易超时，还会迫使商家升级到 <a href="https://apps.shopify.com/easysearch" target="_blank" rel="noopener">EasySearch YMM</a> 或 <a href="https://www.bigcommerce.com/apps/year-make-model-search" target="_blank" rel="noopener">BigCommerce Year Make Model Search</a> 的高价月费档位。</p>
<table>
<thead><tr><th>数据组织方式</th><th>每千款商品行数</th><th>常规导入速度</th><th>重叠风险</th><th>页面表格可读性</th></tr></thead>
<tbody>
<tr><td>按单年逐行展开</td><td>12,000–45,000</td><td>较慢（常出现超时）</td><td>局部修改极易重叠</td><td>冗长重复，不易扫读</td></tr>
<tr><td>连续年份区间合并</td><td>2,500–8,000</td><td>快（通常 30 秒内）</td><td>自动合并后明显降低</td><td>紧凑清晰，一目了然</td></tr>
<tr><td>大段纯文本描述</td><td>约 1,000 段</td><td>无法联动筛选</td><td>极高</td><td>不支持精准下拉查找</td></tr>
<tr><td>区间合并表格配零脚本卡</td><td>2,500–8,000</td><td>浏览器即时生成</td><td>上传前已自动核验</td><td>兼顾<a href="https://web.dev/articles/top-cwv" target="_blank" rel="noopener">核心网页性能</a></td></tr>
</tbody>
</table>

<h2>扁平六列如何对应后续 ACES 标准升级</h2>
<p>很多成长型卖家担心：前期使用精简六列表格，未来入驻大型汽配渠道时是否必须推倒重来？答案是只要坚持将品牌、型号与版本严格分列，就不会被旧格式束缚。以后需要对接标准编号体系时，只需通过字典把规范品牌与型号映射到对应编号，再把年份区间循环展开即可完成迁移。</p>
<table>
<thead><tr><th>独立站扁平列名</th><th>对应标准字段概念</th><th>保持独立分列的价值</th><th>后期迁移难度</th></tr></thead>
<tbody>
<tr><td><code>make</code></td><td><code>MakeName / MakeID</code></td><td>直接匹配官方品牌主表</td><td>字典查表即可转换</td></tr>
<tr><td><code>model</code></td><td><code>ModelName / ModelID</code></td><td>防止版本词污染筛选下拉框</td><td>按品牌与型号组合匹配</td></tr>
<tr><td><code>trim</code></td><td><code>SubModelName / EngineBase</code></td><td>清晰区分高低配与排量差异</td><td>按需拆分附加限定列</td></tr>
<tr><td><code>year_from</code> / <code>year_to</code></td><td><code>YearID</code>（导出时展开）</td><td>平时精简好管，导出易展开</td><td>几行脚本即可批量生成</td></tr>
</tbody>
</table>

<h2>表格流转前的安全与防错习惯</h2>
<p>采购和运营人员在日常协作中经常使用电子表格软件打开适配文件。这里最容易出现两类隐患：一是纯数字编号开头的零被软件悄悄删掉；二是某些供应商备注栏以 <code>=</code>、<code>+</code>、<code>-</code> 或 <code>@</code> 开头，引发恶意公式执行风险。建议按照 <a href="https://owasp.org/www-community/attacks/CSV_Injection" target="_blank" rel="noopener">OWASP CSV 注入防护建议</a>，在对外分发前对敏感前缀统一前置单引号，并附带 UTF-8 BOM 编码头以确保中文与特殊符号打开不乱码。</p>
<p>即便采购类似 <a href="https://www.bigcommerce.com/apps/searchauto-fitment-lookup" target="_blank" rel="noopener">SearchAuto Fitment Lookup</a> 这类每月高达 300 美元的企业级方案，对方仍要求商家先提交干净的规范源表，否则往往会额外收取清洗费。花几分钟在浏览器本地完成预审，能同时减少退货率与客服工单压力。</p>

<h2>导入前五步核查清单</h2>
<table>
<thead><tr><th>步骤</th><th>核查内容</th><th>目标状态</th><th>修复动作</th></tr></thead>
<tbody>
<tr><td>1</td><td>表头列名识别</td><td>六大标准字段全部匹配</td><td>将旧表头统一改为规范列名</td></tr>
<tr><td>2</td><td>年份合法性（1950–2030）</td><td>无越界年份或起止倒挂</td><td>核对并调换填反的起始与终止年</td></tr>
<tr><td>3</td><td>品牌名称统一</td><td>无简称混写或大小写混乱</td><td>将 <code>chevy</code> 等统一为官方全称</td></tr>
<tr><td>4</td><td>重复与区间重叠扫描</td><td>同一编号与车型无冗余记录</td><td>自动合并相邻与重叠年份段</td></tr>
<tr><td>5</td><td>安全转义与提示声明</td><td>无公式风险且已附核验提示</td><td>导出带编码头安全表后再上传</td></tr>
</tbody>
</table>

<h2>实战案例：皮卡刹车件经销商的表格瘦身过程</h2>
<p>一家中型皮卡刹车片分销商每周会收到三家工厂发来的原始表格，合计 3,840 行单年记录、覆盖 210 个配件编号。导入前执行一次六列规范核查，当场发现 142 处品牌简称错写、38 处起止年份填反、210 条重复通用记录以及 19 条空白版本行。统一品牌全称、补齐 <code>All</code> 标识并合并连续年份后，最终表压缩至 1,190 条区间记录（行数减少 69%），不仅导入一次成功，而且每个商品页都能清晰展示紧凑的适用年份段，客服关于错拍盘片的咨询量也明显下降。</p>
<table>
<thead><tr><th>清洗前（原始供应商表）</th><th>数量</th><th>六列规范化清洗后</th><th>结果</th></tr></thead>
<tbody>
<tr><td>适配记录总行数</td><td>3,840</td><td>合并后唯一区间数</td><td>1,190（减少 69%）</td></tr>
<tr><td>品牌简称拼写不一致</td><td>142</td><td>统一为官方规范全称</td><td>0</td></tr>
<tr><td>起止年份填反单元格</td><td>38</td><td>调整为起始年不大于终止年</td><td>0</td></tr>
<tr><td>重复通用适配行</td><td>210</td><td>合并为单一 <code>All</code> 记录</td><td>0</td></tr>
</tbody>
</table>
<h2>每周供应商表格同步建议</h2>
<p>多数配件独立站并非一年只导入一次总表，而是每周接收批发仓发来的现货与新款更新。建议在周五更新店铺前按四步操作：先把原文件另存进带日期的文件夹保留备份；确认六大列名完整且末尾没有多余合计行；对比压缩前后行数变化（正常情况可减少 35% 至 70%）；最后同时留存带问题标签的安全表与待上传压缩表，便于后续随时回查。</p>
<p><strong>日常维护节奏建议：</strong>活跃车系建议每季度复查一次，每年秋季新款上市时补充一次增量核验。每次审核完保留两份本地归档文件（带标签安全表与最终上传压缩表），一旦上游工厂发布型号替换通知或修正旧版错误引用，团队就能快速定位并回退到干净版本。相比每周承担两单错配退货运费，花十几分钟做一次本地预审投入极低、回报直接。</p>
<p><strong>使用边界说明：</strong>本工具仅用于配件目录数据格式整理与范围检查参考。实车安装间隙、车架号专属选装包、卡钳改款与排放法规差异，均须在安装前依据原厂官方件号逐一复核确认。</p>
`,
  faqsEn: [
    ['Can a six-column CSV handle ATV, marine, and HVAC parts as well as cars?', 'Yes. Map brand to make, machine series to model, and engine/BTU variant to trim to keep every category cleanly searchable.'],
    ['Why should I merge contiguous years before importing into my store?', 'Merging shrinks bloated spreadsheets by 30% to 75%, speeds up imports, and makes product compatibility tables far easier for buyers to scan.'],
    ['What year range should I allow in automated validation?', 'Setting 1950–2030 catches two-digit typos like 19 or 21 and accidental extra zeros while covering classic and upcoming vehicle releases.'],
    ['Should blank trim cells become All or remain empty?', 'Standardizing blank trims to All eliminates ambiguity across dropdown widgets and prevents exact-match filters from hiding universal SKUs.'],
    ['Does FitmentBench upload my supplier fitment CSV to a cloud server?', 'No. All parsing, auditing, and year-range compaction run strictly inside your browser memory.'],
    ['Does a clean CSV guarantee physical installation fitment?', 'No. Formatting checks verify data hygiene only; always cross-check official OEM part numbers and VIN option codes prior to installation.'],
  ],
  faqsZh: [
    ['六列适配表除了汽车零件，还能管理越野车和暖通配件吗？', '可以。把品牌填入品牌列、机型系列填入型号列、排量或规格代码填入版本列，同样能高效筛选与合并。'],
    ['为什么导入店铺前建议先合并连续年份？', '合并可将冗余行数压缩约 30% 至 75%，不仅加快导入速度，也能让商品页兼容表更简洁易读。'],
    ['自动校验应该把年份范围设在什么区间？', '1950 至 2030 年既能覆盖经典车型与近期新款，又能准确拦截两位年份缩写或误多输一位数字的错误。'],
    ['空白的版本字段建议填成 All 还是留空？', '建议统一填成 All，避免部分筛选组件因空值匹配异常而漏掉通用型配件。'],
    ['使用 FitmentBench 审核会把供应商表格上传到服务器吗？', '不会。解析、查错与连续年份合并均在您的浏览器本地内存中完成。'],
    ['表格全部校验通过是否等于保证实车可以直接安装？', '不是。检查仅保证数据格式干净准确，安装前仍须复核原厂件号、车架号选装配置与实际尺寸公差。'],
  ],
};
