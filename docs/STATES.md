# 界面状态规范（空 / 载 / 错 / 成功…）

> 状态：**第一期必须实现**（数据轻也要有；不是「以后打磨」）  
> 对齐：`UI_SPEC.md`、`COLOR.md`、`PROTOTYPE.md`、`TEST.md`  
> 更新：2026-12-15（补强：Home-Segment）

数据量小 ≠ 没有异步。读 IndexedDB、解析多份 HTML、生成归档，都会有「等一下」。所有主路径按本表覆盖。

---

## 1. 通用状态机（每页心里要有）

```
idle（有内容 / 空）
  → loading（读库 / 解析 / 导出）
  → success（短反馈后回 idle）
  → error（可重试或返回）
```

| 状态 | 何时 | UI 原则 |
|------|------|---------|
| **Empty** | 无业务数据 | 短句 + 一个主操作；不写说明书长文 |
| **Loading** | 等 IDB / 解析 / 写库 / 导出 | 不让人以为死机；可点区域防重复提交 |
| **Content** | 正常有数据 | 见原型主路径 |
| **Error** | 失败 | 短原因 + 可做什么；不回显敏感原文 |
| **Partial** | 批量部分失败 | 成功与失败并存，汇总数字 |
| **Success (transient)** | 导入/归档完成 | Toast 或短提示，1.5–2.5s 消失 |
| **Disabled** | 无数据不可导出等 | 主按钮禁用，不必长解释 |

文案继续遵守「少说明书」。

---

## 2. 分屏清单（第一期）

### 2.1 首页

| 状态 ID | 条件 | 表现 |
|---------|------|------|
| Home-Empty | 库中无任何月份 | 「还没有数据」+「导入工资条」 |
| Home-Loading | 启动读 IndexedDB | 内容区骨架或居中轻量 spinner；底栏可先出 |
| Home-Ready | 有最新月 | 实发 + 结论 + 主因 + 近月 |
| Home-Gap | 有本月无上月 | 实发 +「缺少上月」（已有） |
| Home-StructureChanged | 有上月且 Domain 判定跨结构（**二期**） | 结论下琥珀条「结构有变化」；Δ 仍显示；主因可照常 |
| Home-RecentGap | 近月列表存在日历缺口（**二期**） | 缺口月占位或短提示，不填假金额 |
| Home-Segment | 能切出当前段（**二期补强**） | 主因下短块：段起止 + 中位数；有上一段则附对比句 |
| Home-SegmentSparse | 当前段有效月 &lt; 2 | 可只显示「本段自 yyyy-mm · n 个月」或暂藏中位对比 |
| Home-Error | 读库失败（极少） | 「打不开本地数据」+「重试」 |

### 2.2 导入

| 状态 ID | 条件 | 表现 |
|---------|------|------|
| Import-Idle | 未选文件 | 「选择文件」（主路径，全浏览器）；有能力时才出「选择文件夹」 |
| Import-Parsing | 正在解析多选文件 | 按钮进入 loading / 文案换「解析中」；禁止连点 |
| Import-Preview | 解析完成 | 预览列表；底栏「追加」+「导入」（手机不能批量选时靠追加） |
| Import-DiscardConfirm | 预览未入库却要离开 | 确认「未导入，确定离开？」；取消则留在预览 |
| Import-FolderUnsupported | 点文件夹但当前壳不支持 | 短错误「请用选择文件」；不白屏、不无响应 |
| Import-PreviewEmpty | 全失败 | 只失败卡 + 不能点「导入」或点了无效 |
| Import-Saving | 写入 IDB | 底栏按钮 loading |
| Import-Done | 写入完成 | Toast：`n` 或 `n / m` → 回首页 |
| Import-Error | 读文件权限等系统失败 | 短错误 + 可重新选择 |

### 2.3 月详情

| 状态 ID | 条件 | 表现 |
|---------|------|------|
| Detail-Loading | 按月读取 | 骨架 |
| Detail-Ready | 有该月 | 构成列表 |
| Detail-Missing | 月不存在 | 「没有这条」+ 返回 |
| Detail-Error | 读失败 | 重试 / 返回 |

### 2.4 设置 · 归档

| 状态 ID | 条件 | 表现 |
|---------|------|------|
| Archive-ExportIdle | 有数据 | 「导出归档」可点 |
| Archive-ExportDisabled | 无数据 | 按钮禁用 |
| Archive-Exporting | 生成并触发下载 | 按钮 loading |
| Archive-ExportDone | 已触发下载或系统分享 | Toast「已导出」/「已分享」 |
| Archive-ExportFallback | 壳浏览器 download 不稳 | 优先 Web Share；仍失败短错误「导出失败」 |
| Archive-ImportPicking | 选文件中 | 系统控件 |
| Archive-ImportPreview | 校验通过 | 预览将恢复月份数 |
| Archive-ImportInvalid | 格式/version 错 | 短错误，不写库 |
| Archive-Importing | 写入中 | loading |
| Archive-ImportDone | 完成 | Toast → 可回首页 |

### 2.5 全局

| 状态 ID | 条件 | 表现 |
|---------|------|------|
| Toast-Success | 导入/导出成功 | 底或顶短条，success 色，自动关 |
| Toast-Error | 全局失败 | danger 短条，可手动关 |
| Nav | 任意 | loading 时底栏一般仍可切换；写库中可锁当前流 |

---

## 3. Loading 怎么做（轻量）

数据轻，**禁止**全屏厚重开屏动画。

| 场景 | 建议 |
|------|------|
| 首屏读库 &lt; 100ms 体感 | 可不闪 loading；若超过约 150ms 再出骨架，避免闪一下 |
| 解析 / 批量写 | 按钮内小 spinner + 禁用 |
| 骨架 | 2–3 条灰条即可（`surface-muted`），不要花哨 |

颜色：spinner / 骨架用 `--color-border` / `--color-primary`，见 `COLOR.md`。

---

## 4. 文案（短）

| 场景 | 文案 |
|------|------|
| 空首页 | 还没有数据 |
| 空主按钮 | 导入工资条 |
| 缺月 | 缺少上月 |
| 结构变化（二期） | 结构有变化 |
| 近月缺口（二期） | 缺月（列表占位，勿填金额） |
| 段摘要（补强） | 本段实发中位 ¥…（起止） |
| 段对比（补强） | 比上一段多了/少了 ¥… |
| 段内偏高/低（弱） | 偏高月 / 偏低月 |
| 解析中 | 解析中 |
| 导入中 | 导入中 |
| 导出中 | 导出中 |
| 导出成功 | 已导出 |
| 导入成功 | 已恢复 |
| 预览未导入离开 | 未导入，确定离开？ |
| 归档无效 | 无法识别 |
| 读库失败 | 打不开本地数据 |
| 重试 | 重试 |

---

## 5. 与实现

- 页面 props / 状态显式包含：`status: 'empty' | 'loading' | 'ready' | 'error' | …`（可按页细化）  
- 先实现状态分支，再填 Content（与 `FRONTEND.md`「空与错优先」一致）  
- mockup：补 Loading 切换项；实现时对照本表  

## 6. 测试

| ID | 说明 |
|----|------|
| H-S01 | 空库进首页见 Empty，不白屏 |
| H-S02 | 导入多文件时按钮进 Parsing，结束后 Preview |
| H-S03 | 无数据时导出禁用 |
| H-S04 | 坏归档文件见 ImportInvalid，库不被清空 |
| T-S01（可选） | 纯函数/reducer：事件触发后状态迁移正确 |

详见 `TEST.md` 增补引用。

---

## 7. 决策

| 编号 | 决定 |
|------|------|
| S1 | 空/载/错/部分成功/短成功反馈均为第一期范围 |
| S2 | Loading 轻量；优先按钮态与骨架，禁重动画 |
| S3 | 本文件为状态唯一清单；原型与实现对照本表 |
```

