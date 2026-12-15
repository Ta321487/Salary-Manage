# 数据模型（第一期定稿）

> 对齐：`ARCHIVE.md`、`TECH.md`、解析白名单  
> 更新：2026-12-15（SegmentSummary / 结构段摘要）  


> 金额一律 **分（整数）**；界面再格式化为元。

---

## 1. 核心类型

### PayslipMonth（库内一条月度记录）

| 字段 | 类型 | 说明 |
|------|------|------|
| `yearMonth` | `string` | `YYYY-MM`，主键 |
| `fields` | `Record<string, number>` | 中软**非身份**列：数值类（金额为分；天数/系数按解析规则） |
| `remark` | `string \| null` | 备注原文（已无身份列；备注里若含敏感手写内容仍只作展示脚注） |
| `nightShiftFen` | `number \| null` | 从备注解析的夜班金额（分）；供主因，**不替代** `fields['其它奖金补助']` |
| `projectId` | `string \| null` | 项目标签（**停车场**）；一期/二期恒可 `null`；结构断点不依赖此字段 |
| `sourceFileName` | `string \| null` | 可选，仅文件名，不含路径 |
| `updatedAt` | `string` | ISO 时间 |

**构成 UI**：遍历 `fields` 中值 ≠ 0 的项，**key 原样为表头**。

**环比主结论**：只用 `fields['实发工资']`。

**结构变化（二期）**：由 Domain 根据相邻月 `fields` / `nightShiftFen` **计算**，不单独落库；不依赖 `projectId`。

**结构段（二期补强）**：同一套相邻月规则，把升序月份切成连续段；段 = 计件下**可比钱**的窗口。段摘要用各月 `实发工资` 的**中位数**（分）。出勤等数量字段仅可作对照展示，**不**参与编造效率。不落库。

### HomeVerdict（首页展示用，Domain 产出）

| 字段 | 说明 |
|------|------|
| `yearMonth` | 当前月 |
| `netFen` | 实发（分） |
| `compare` | `'up' \| 'down' \| 'flat' \| 'missing_previous'` |
| `deltaFen` | 有环比时的差额（本月 − 上月）；缺上月为 `null` |
| `causes` | 最多 2 条 `{ label, deltaFen }`；label 优先原表头或「夜班补助」 |
| `structureChanged` | 二期：与上月相比是否跨结构断点（缺上月为 `false`） |
| `segment` | 二期补强：`SegmentSummary \| null`（数据不足可为 `null`） |

### SegmentSummary（Domain 产出，不落库）

| 字段 | 说明 |
|------|------|
| `startMonth` / `endMonth` | 当前段起止 `YYYY-MM` |
| `monthCount` | 段内**有数据**的月数 |
| `medianNetFen` | 当前段实发中位数（分） |
| `prevMedianNetFen` | 上一段中位数；无上一段为 `null` |
| `vsPrev` | `'up' \| 'down' \| 'flat' \| null`（无上一段为 `null`；持平阈值可与环比共用或略宽） |
| `vsPrevDeltaFen` | 当前段中位 − 上一段中位；无上一段为 `null` |
| `outlier` | 弱：`'high' \| 'low' \| null`（本月相对本段中位） |
| `attendanceDaysScaled` | 弱：本月 `实际出勤天数` 的 ×100 整数；无则 `null`（仅对照，不算效率） |

### ArchiveFile（version = 1）

见 `ARCHIVE.md`；`months[]` 元素与 `PayslipMonth` 可序列化字段对齐（可不含 `updatedAt` / `sourceFileName`）。

```ts
// 实现时 TypeScript 草图
type YearMonth = string // YYYY-MM

interface PayslipMonth {
  yearMonth: YearMonth
  fields: Record<string, number>
  remark: string | null
  nightShiftFen: number | null
  projectId: string | null
  sourceFileName?: string | null
  updatedAt: string
}

interface SalaryArchiveV1 {
  format: 'salary-insight-archive'
  version: 1
  exportedAt: string
  months: Array<{
    yearMonth: YearMonth
    fields: Record<string, number>
    remark: string | null
    nightShiftFen: number | null
    projectId: string | null
  }>
}
```

---

## 2. 身份黑名单（禁止入库 / 预览 / 归档）

解析时表头命中下列（含全角变体）则 **整列丢弃**：

| 表头 |
|------|
| 员工身份证号 |
| 姓名 |
| E-HR编号 |
| E－HR编号 |
| 内部工号 |
| 工号 |

实现时做规范化比较（去空白；`E-HR` / `E－HR` 都拦）。

---

## 3. 字段策略

1. **黑名单** → 丢弃。  
2. **其余表头**：
   - 能解析为数字 → 写入 `fields`（金额×100 为分；纯天数/系数按「原数字×100 存成整数」或单独约定：见下）。  
3. **备注** → `remark` 字符串，不进 `fields`。  
4. **日期类**（转正日期、调节日期）→ 第一期可忽略不入库（非构成金额）；若单元格为空本就跳过。  
5. **未知新列**（非黑名单）：仍入库 `fields`，保证「忠于原表」；构成照常展示非 0。

### 3.1 数值入分规则

| 类型 | 规则 |
|------|------|
| 金额列（工资/奖金/扣款/税/公积金等） | 元 × 100 → 分，四舍五入到整数 |
| 天数、系数、占比 | 原值 × 100 存整数（如 1.0 → 100；18 天 → 1800）；表头以「天数 / 系数 / 占比」结尾时展示 ÷100 且**不带 ¥**（天数加「天」） |
| 空 / 非数 | 不写该 key |

为简单起见：**第一期对白名单中「明显金额列」用元→分；对「天数/系数/占比」列存「展示用整数缩放 ×100」。** Domain 环比只碰金额列（至少：实发工资、应发工资、及归因用到的奖金/扣款列）。

**核心金额列（环比/主因优先）：**

应发工资、实发工资、基本工资、岗位工资、月工资标准、月标准绩效工资、月绩效实得工资、出勤工资、出勤项目奖金、加班工资、其它奖金补助、满勤奖、补助工资、招聘奖、伯乐奖、项目奖金、技能管理津贴、特殊补贴、试用期工资、补发1、税前补发补扣、税后补发补扣、个人社保、个人公积金、本月预扣个税、代扣个税费用、商保代扣费、财务扣款、取暖费、福利欠费、生育津贴押金、事假扣款、病假扣款、带薪假工资、病假工资、医疗期工资、育儿假工资、奋斗者奖A/B/C/D/E、免税收入，以及累计专项附加等金额列。

---

## 4. 样例表头全集（非黑名单 = 可解析候选）

来自仓库内全部中软 HTML 的表头并集，去掉身份黑名单后：

```
个人公积金
个人社保
事假天数
事假扣款
代扣个税费用
伯乐奖
免税收入
其它奖金补助
出勤工资
出勤项目奖金
加班工资
医疗期天数
医疗期工资
取暖费
商保代扣费
在项时长占比
基本工资
备注
奋斗者奖A
奋斗者奖A天数
奋斗者奖B
奋斗者奖B天数
奋斗者奖C
奋斗者奖C天数
奋斗者奖D
奋斗者奖D天数
奋斗者奖E
实发工资
实际出勤天数
岗位工资
带薪假天数
带薪假工资
应出勤天数
应发工资
技能管理津贴
招聘奖
月工资标准
月标准绩效工资
月绩效实得工资
月绩效系数
本月预扣个税
满勤奖
特殊补贴
生育津贴押金
病假天数
病假工资
病假扣款
福利欠费
税前补发补扣
税后补发补扣
累计个人养老金
累计住房租金
累计住房贷款利息
累计婴幼儿照护费用
累计子女教育
累计继续教育
累计赡养老人
育儿假天数
育儿假工资
补助工资
补发1
试用期工资
调前工资
调后工资
调节日期
财务扣款
转正日期
项目奖金
```

`备注` → 映射到 `remark`，不进 `fields`。  
`转正日期` / `调节日期` → 一期可跳过。

---

## 5. yearMonth 解析

从标题/SPAN 中匹配：优先 `(\d{4})年(\d{1,2})月份`，否则 `(\d{4})年(\d{1,2})月` → `YYYY-MM`。  
（部分邮件标题是「关于…年…月…说明」，无「份」字，仍按月入库。）  
匹配失败 → 该文件解析失败（短原因：「无法识别月份」）。

---

## 6. IndexedDB

| Store | Key | Value |
|-------|-----|-------|
| `months` | `yearMonth` | `PayslipMonth` |
| `meta` | `'prefs'` | `{ compareMode: 'all' \| 'project' }` 等；compareMode 写死 / 仅 `all`（`project` 为停车场） |

同月写入 = **覆盖**整条记录。

---

## 7. 决策

| 编号 | 决定 |
|------|------|
| M1 | 金额存分；构成用原表头 key |
| M2 | 身份黑名单硬丢；其余非日期列可进 fields |
| M3 | 归档 version=1 与 PayslipMonth 字段对齐 |
| M4 | 夜班解析值单独字段，不改名其它奖金补助 |

