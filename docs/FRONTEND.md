# 前端怎么写（工程约定）

> 目的：对齐「前端工程师通常怎么组织代码」；实现 `app/` 时按本文执行。  
> 栈：Vite + React + TypeScript + IndexedDB + PWA（见 `TECH.md`）  
> 更新：2026-12-14

---

## 1. 总原则

1. **UI 薄、业务厚**：页面只负责展示与触发；涨跌/缺月/归因在纯函数里算。  
2. **先数据形状，再页面**：先定 Type / Domain，再堆 JSX。  
3. **小步可测**：Parser、环比、主因用 Vitest 单测；不靠点页面才知道算错。  
4. **产品文档是护栏**：`PRD` / `COLOR` / `USER_STORIES`；不顺手加登录、云、图表。  
5. **够用即可**：个人工具，不做企业级整套 Clean Architecture 表演。

---

## 2. 目录（第一期）

```
app/
  src/
    domain/          # 纯 TS：环比、缺月、主因、金额分↔元（无 React）
    data/            # 解析 DOMParser、IndexedDB、偏好读写
    components/      # 可复用 UI 块（底栏、结论句、列表行）
    pages/           # 路由页：Home / Import / Preview / Detail / Settings
    styles/          # tokens.css（COLOR.md 变量）、全局
    App.tsx
    main.tsx
  public/            # PWA 图标等
  index.html
```

- `domain` **禁止** import React。  
- `pages` 可以调 `domain` + `data`；复杂逻辑不要直接写在超长 JSX 里。

---

## 3. 日常写法（习惯）

| 习惯 | 做法 |
|------|------|
| 组件 | 函数组件；一文件一主要组件 |
| 状态 | 页内 `useState` / `useReducer`；跨页数据走 data 层，不先上大而全全局 store |
| 副作用 | `useEffect` 只做订阅/加载；算口径放 render 前的纯函数或 `useMemo` 仅在确有需要时 |
| 事件 | `onClick` → 调用明确函数（`handleImport`），少写内联长逻辑 |
| 样式 | CSS 变量来自 `COLOR.md`；优先 CSS Module 或普通 CSS，避免内联样式堆色值 |
| 命名 | 组件 PascalCase；函数/文件 camelCase；类型 PascalCase |
| 金额 | 存储与计算用**分（整数）**；显示再 format |
| 列表 key | 稳定 id（如 `yyyy-MM`），不用随机下标凑合 |
| 空与错 | 先画空/载/错（见 `STATES.md`），再填快乐路径 |

---

## 4. 代码顺序（写一个功能时）

以前端常见节奏为准：

1. **类型**（`PayslipMonth`、`HomeVerdict`…）  
2. **Domain 纯函数 + 单测**（环比、主因）  
3. **Data**（parse HTML、读写 IDB）  
4. **页面/组件**接上  
5. **对照故事验收**（如 10 月实发、相对 9 月少约 70）

不要：一上来复制整页 mockup HTML 进 React 却没有 Domain。

---

## 5. 质量底线

- TypeScript `strict` 打开  
- **测试按 `TEST.md`**：Domain / Parser / Archive 必须有 Vitest；真机表随发布勾选  
- 不提交真实身份夹具；用脱敏 HTML  
- 不写 `any` 糊弄过门（实在要有，局部 + 注释原因）  
- 提交前 `npm test` 与 `npm run build` 通过  

---

## 6. 和 vibe coding 的关系

可以让 AI 写初稿，但合并时检查：

- 有没有把口径塞进 JSX？  
- 有没有违反 `COLOR.md` 硬编码色？  
- 有没有多出云/登录/图表？  
- Domain 能不能单测？  

**约定：后续在本仓库写前端，就按本文 + `TECH.md` + `COLOR.md` 来。**
```

