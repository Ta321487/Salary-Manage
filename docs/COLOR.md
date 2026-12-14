# 配色方案与用色规矩

> 角色：Web 视觉规范（第一期 PWA）  
> 气质名：**账本墨青（Ledger Ink）**  
> 状态：已定稿可实现  
> 更新：2026-12-14  
> 实现：CSS 变量名以下表为准；`docs/mockups` 与后续 `app/` 共用

---

## 1. 设计立场（先定规矩再定色）

这不是营销站，是**看自己工资涨跌的对账工具**。

| 要 | 不要 |
|----|------|
| 纸感浅底、字清楚、涨跌一眼可辨 | 紫粉渐变、霓虹发光、玻璃拟态堆叠 |
| 主色冷静、偏墨青/深蓝灰 | 默认「AI 紫」、靛紫按钮皮肤 |
| 涨跌只用在结论/差额上 | 整页大红大绿当背景 |
| 中性灰做结构，主色做行动 | 每个区块一种彩色 |
| 对比够读（正文 vs 底） | 浅灰字趴浅灰底 |

**一句话：** 背景像纸，字像墨，按钮像印章（沉），涨跌像批注（亮但不闹）。

---

## 2. 色板总表（唯一真相）

### 2.1 表面与文字（中性）

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-bg` | `#F4F5F2` | 页面大底（略暖的纸色，比纯灰更耐看） |
| `--color-surface` | `#FFFFFF` | 底栏、预览卡、输入条、浮层 |
| `--color-surface-muted` | `#EEF0EB` | 弱分区、信息条底、未选中底 |
| `--color-border` | `#DCDFD8` | 分割线、卡片描边 |
| `--color-border-strong` | `#C5CAC0` | 需要更清楚的边（如主按钮描边幽灵态） |
| `--color-text` | `#14161A` | 主文案、实发数字 |
| `--color-text-secondary` | `#5A616C` | 月份、标签、辅助 |
| `--color-text-tertiary` | `#8B929E` | 更弱提示、禁用说明 |
| `--color-text-on-primary` | `#FFFFFF` | 主按钮上的字 |
| `--color-text-on-emphasis` | `#FFFFFF` | 深色块上的字（少用） |

### 2.2 品牌与行动（墨青）

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-primary` | `#1B3348` | 主按钮、底栏选中、关键链 |
| `--color-primary-hover` | `#152A3C` | 桌面 hover / 按压前一档 |
| `--color-primary-pressed` | `#0F1F2C` | `:active` |
| `--color-primary-muted` | `#E8EEF3` | 主色浅底（选中选项、轻强调） |
| `--color-focus` | `#3D7EA6` | 焦点环（键盘/无障碍）；**不要**当大面积品牌色 |

PWA `theme-color` / `manifest.background_color` 建议：`#F4F5F2` 或 `#1B3348`（二选一；推荐背景纸色，安装后更干净）。

### 2.3 语义：涨 / 跌 / 平

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-up` | `#18794A` | 「多了」文案、正差额 |
| `--color-up-muted` | `#E6F5EE` | 极少用：正差额浅底标签（默认不用底，只用字色） |
| `--color-down` | `#C62828` | 「少了」文案、负差额 |
| `--color-down-muted` | `#FDECEC` | 极少用：负差额浅底 |
| `--color-flat` | `#5A616C` | 「基本持平」（与 secondary 同阶，语义独立命名） |

**规矩：**  
- 首页结论句、Δ、主因里的正负金额 → 只用 `--color-up` / `--color-down` / `--color-flat` 的**文字色**。  
- 默认**不要**给结论区铺绿/红底；避免情绪恐吓或庆祝感过强。  
- 图标箭头跟随同一语义色。

### 2.4 提示与状态

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-warn-bg` | `#FBF3D9` | 「结构有变化」条背景 |
| `--color-warn-text` | `#7A6410` | 该条文字与图标 |
| `--color-warn-border` | `#E6D59A` | 可选描边 |
| `--color-info-bg` | `#EAF0F5` | 「缺少上月」等中性信息条 |
| `--color-info-text` | `#3F4A57` | 信息条文字 |
| `--color-danger` | `#C62828` | 解析失败、跳过、破坏性（与 down 同色相，用途是状态不是涨跌） |
| `--color-danger-bg` | `#FDECEC` | 失败卡片底 |
| `--color-success` | `#18794A` | 导入成功 Toast 等短暂反馈（可与 up 同色） |

### 2.5 导航专用

| Token | Hex | 用途 |
|-------|-----|------|
| `--color-nav-bg` | `#FFFFFF` | 底栏背景 |
| `--color-nav-inactive` | `#8B929E` | 未选中图标与字 |
| `--color-nav-active` | `#1B3348` | 选中（= primary） |
| `--color-nav-border` | `#DCDFD8` | 顶部分割线 |

---

## 3. 用色规矩（设计师硬性约束）

### 3.1 层级：一页里颜色的「配额」

1. **大面积**只能是 `--color-bg` / `--color-surface`。  
2. **主色**只给：主按钮、底栏选中、文字链、焦点。一屏最多 **一个** 实心主按钮。  
3. **涨跌色**只给结论与金额差，不给标题栏、不给底栏、不给装饰圆。  
4. **警告琥珀**只给结构变化条；缺月用信息蓝灰，不要用红。  
5. 禁止同一屏出现「主色块 + 大面积红绿底」双强调。

### 3.2 对比与可读

- 正文 `--color-text` on `--color-bg` / `--color-surface`：按设计应满足 **WCAG AA**（约 4.5:1 以上）。  
- 次要字不要再叠浅底导致发虚；宁可用字重区分，也不要再减对比。  
- 禁用态：降低透明度到 ≈ 0.4，或改用 `--color-text-tertiary`，不要另发明浅彩色。

### 3.3 渐变与特效

- **产品 UI 内禁止品牌渐变按钮**（主按钮纯色即可）。  
- mockup 外页展览用的灰蓝环境渐变 **不属于产品皮肤**，实现 App 时不要搬进 PWA。  
- 阴影：至多一层极轻阴影（如 `0 1px 2px rgb(20 22 26 / 6%)`）；底栏用边框优先于重阴影。  
- 不要磨砂玻璃大面积叠层。

### 3.4 深色模式

- **第一期不做。**  
- 若以后做：另开 token 表，不得简单反相；涨跌色需单独校验对比度。

---

## 4. 组件 ← → 色（对照表）

| 组件 | 背景 | 文字 / 图标 | 边框 |
|------|------|-------------|------|
| 页面 | `bg` | `text` | — |
| 实发数字 | — | `text` | — |
| 结论「少了」 | — | `down` | — |
| 结论「多了」 | — | `up` | — |
| 结论「持平」 | — | `flat` | — |
| 结构提示条 | `warn-bg` | `warn-text` | `warn-border` 可选 |
| 缺月条 | `info-bg` | `info-text` | — |
| 主因金额负 | — | `down` | — |
| 主因金额正 | — | `up` | — |
| 构成列表 | — | `text` / 扣款可用 `down` 仅负号金额 | 行间 `border` |
| 主按钮 | `primary` | `text-on-primary` | — |
| 次按钮 / 幽灵 | `surface` | `primary` | `border` |
| 预览失败卡 | `danger-bg` | `danger` 标题 | 浅危险边 |
| 底栏 | `nav-bg` | inactive / active | 顶 `nav-border` |

---

## 5. CSS 变量草稿（可直接贴进 `app`）

```css
:root {
  /* Neutrals */
  --color-bg: #F4F5F2;
  --color-surface: #FFFFFF;
  --color-surface-muted: #EEF0EB;
  --color-border: #DCDFD8;
  --color-border-strong: #C5CAC0;
  --color-text: #14161A;
  --color-text-secondary: #5A616C;
  --color-text-tertiary: #8B929E;
  --color-text-on-primary: #FFFFFF;

  /* Brand */
  --color-primary: #1B3348;
  --color-primary-hover: #152A3C;
  --color-primary-pressed: #0F1F2C;
  --color-primary-muted: #E8EEF3;
  --color-focus: #3D7EA6;

  /* Semantic delta */
  --color-up: #18794A;
  --color-up-muted: #E6F5EE;
  --color-down: #C62828;
  --color-down-muted: #FDECEC;
  --color-flat: #5A616C;

  /* Feedback */
  --color-warn-bg: #FBF3D9;
  --color-warn-text: #7A6410;
  --color-warn-border: #E6D59A;
  --color-info-bg: #EAF0F5;
  --color-info-text: #3F4A57;
  --color-danger: #C62828;
  --color-danger-bg: #FDECEC;
  --color-success: #18794A;

  /* Nav */
  --color-nav-bg: #FFFFFF;
  --color-nav-inactive: #8B929E;
  --color-nav-active: var(--color-primary);
  --color-nav-border: var(--color-border);
}
```

别名兼容（若旧 mockup 仍用短名，迁移期可双写）：

```css
:root {
  --bg: var(--color-bg);
  --ink: var(--color-text);
  --muted: var(--color-text-secondary);
  --primary: var(--color-primary);
  --up: var(--color-up);
  --down: var(--color-down);
  --flat: var(--color-flat);
  --line: var(--color-border);
}
```

---

## 6. 评审口诀（改 UI 时自问）

1. 这一屏有没有超过 **一种** 实心强调色在抢结论？  
2. 红/绿是不是只出现在「钱变了」相关文字上？  
3. 拿掉所有颜色后，信息层级还清不清？（应仍清楚）  
4. 是否又滑向紫色渐变 / 奶油陶土网红皮肤？（禁止）  

---

## 7. 决策记录

| 编号 | 决定 |
|------|------|
| E1 | 气质定为 **账本墨青**：纸色底 + 墨青主色 + 红绿仅语义 |
| E2 | 第一期仅浅色；深色不做 |
| E3 | 产品内无品牌渐变；展览用环境渐变不进 App |
| E4 | 本文件为配色唯一真相；`UI_SPEC` 引用本文，不各自维护第二套色值 |
```

