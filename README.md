# FitmentBench

FitmentBench 是面向汽配、全地形车、农机与暖通空调配件独立站的纯浏览器年份品牌车型（YMM）适配查询、连续年份区间合并、FM01–FM10 核查与低于 2 KB 零脚本 HTML 兼容表生成工具。

所有查询模拟、品牌规范化、5,000 行 CSV 表格审核与静态 HTML 兼容卡生成均在浏览器本地内存中完成，不上传供应商表格，也不拖慢店铺商品详情页加载速度。

## 核心功能

- **实时 YMM 查询与连续年份合并**：内置乘用车刹车片、全地形车机油滤芯与暖通鼓风机电机三套预设，即时输出匹配结论并把连续年份段无损合并为紧凑区间。
- **FM01–FM10 十项适配数据核验**：检查年份范围合法性、起止年份无倒挂、字段完整、品牌无简称混用、无重复与重叠区间、HTML 体积小于 2 KB 及无公式符号风险。
- **最多 5,000 行 CSV 批量防错**：识别 `YEAR_INVERTED`、`MAKE_ALIAS_DRIFT`、`OVERLAPPING_RANGE`、`DUPLICATE_FITMENT`、`OUT_OF_RANGE_YEAR`、`MISSING_FIELD` 与 `FORMULA_RISK`，支持单引号转义的 UTF-8 BOM 安全导出与连续年份压缩表导出。
- **低于 2 KB 零脚本 HTML 兼容表**：使用 `.ftc` 精简局部样式安全嵌入商品页与报价邮件，支持 JSON 规格下载与 90 天可撤回脱敏简报链接。

## 定价与使用边界

- 免费预览：三套预设实时模拟、十项核查、前 20 行本地 CSV 审核与兼容表预览。
- 专业版（FitmentBench Pro）：**$19 一次买断**（叠加 `WELCOME25` 实付 **$14.25**），通过 Dodo Payments 结算，支持 14 天退款。
- 边界声明：仅作目录数据整理与格式核查参考，安装前请务必复核原厂件号与实车公差。

## 本地测试与构建

```bash
node --test tests/calculations.test.mjs
node scripts/build.mjs
```
