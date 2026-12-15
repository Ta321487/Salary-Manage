# 技术方案

> 状态：**已冻结（第一期）** — 2026-12-14 修订  
> 对齐：`PRD.md`、`USER_STORIES.md`、`ROADMAP.md`、`FRONTEND.md`、`BACKEND.md`  

> 修订原因：磁盘不足以安装 Android Studio；目标仍要**手机可用** → 改为 **Web / PWA**

## 1. 决策记录

| 编号 | 议题 | 决定 |
|------|------|------|
| T1 | 客户端 | **手机优先的 Web + PWA**（可「添加到主屏幕」） |
| T1′ | 安卓原生 | **停车场**（有空间/需要商店包时再做；产品口径可复用） |
| T2 | HTML 解析 | 浏览器 **`DOMParser`** + 表头白名单（不依赖 Jsoup / JVM） |
| T3 | 原始文件 | 解析后 **不保留** 原 HTML 正文 |

## 2. 推荐栈（冻结）

| 层 | 选型 |
|----|------|
| 运行环境 | 手机 Chrome / Safari 等现代浏览器；可安装为 PWA |
| 工程 | **Vite** + **TypeScript** |
| UI | **React**（与现有 `docs/mockups` 信息架构对齐，便于 vibe coding） |
| 路由 | React Router（首页 / 导入 / 设置 / 月详情） |
| 本地库 | **IndexedDB**（推荐 `idb`）；月度工资记录 |
| 偏好 | `localStorage` 或 IDB 配置表（对比模式等） |
| 解析 | `DOMParser` 读 HTML 表格；备注规则解析夜班 |
| 金额存储 | **分**（`number` 整数），界面格式化为元 |
| 静态资源 / PWA | `vite-plugin-pwa`（manifest + service worker） |
| 网络 / 账号 / 云 | **无**（第一期纯前端；数据不出浏览器源） |
| 图表 | **不做**（决策 D） |
| 开发机 | 本机已有 **Node 24**、**JDK 非必需**；用 **Cursor** 开发即可，不必 Android Studio / IDEA |

桌面浏览器可用于开发预览；**验收以手机视口为准**。

## 3. 架构

```
UI（React 页面，移动布局）
  → hooks / 薄状态层
    → Domain（口径：环比 / 缺月 / 归因 / 结构提示）纯函数
      → Data（DOMParser 解析、IndexedDB、偏好）
```

原则：

- 口径逻辑与 UI 分离，可用 Vitest 单测 Domain / Parser  
- 服从 PRD / 路线图第一期，不先做 Won’t  
- 禁止「顺手」加登录、上传工资条、云同步、OCR  

## 4. 解析与隐私

- 输入：`<input type="file" accept=".html,text/html" multiple>`（批量，Must）  
- 同月重复：默认 **覆盖更新**  
- 部分失败：成功写入 + 失败列表，不整批回滚  
- 表头白名单入库；构成展示用**原字段名**；默认 UI 滤非 0  
- 另存备注（脱敏）与可选夜班解析金额（供主因）  
- 黑名单丢弃：身份证号、姓名、工号、E-HR 编号等  
- **T3**：不存原 HTML 正文（可存文件名 / 内容哈希去重）  
- 测试夹具必须已脱敏  

## 5. 与用户故事的对应

| 优先实现 | 故事 | 技术要点 |
|----------|------|----------|
| 1 | US-M3 导入 | file input 多选 → DOMParser → 白名单 → IndexedDB |
| 2 | US-M1 涨跌 | Domain 实发环比 → 首页状态 |
| 3 | US-M2 缺月 | Domain：无上月则不环比 |
| 4 | US-M4 夜班主因 | 备注解析 + 归因排序 |
| 贯穿 | US-M5 本地 | 无服务端；IDB 在浏览器源内 |
| 5 | US-M6 归档 | 生成/解析 archive JSON；触发下载与 file input |
| 6 | US-M7 月详情 | 原表 fields 非 0 列表 |
| 二期 | US-S1 / S3 | 结构提示、近月缺口（已交付；US-S2 停车场） |
| 已交付 | US-S6 / 弱 S7 | 结构段切分 + 中位数摘要 → 首页「本段」；偏离/出勤对照 |

## 6. 工程约定（第一期）

- 应用名：**工资洞察**（见 `BRAND.md`）  
- 数据模型与字段黑白名单：见 `DATA_MODEL.md`  
- 仓库内新建 `app/`，与 `docs/`、`中软工资条/` 并列  
- `npm create vite@latest`（React + TS）起步  
- 运行方式见 `RUN.md`（`vite --host` 同网手机调试）  
- PWA：manifest 使用「工资洞察」；生产 HTTPS 或 localhost 便于安装  
- 验收锚点：2026-10 实发约 2640，相对 2026-09 少约 70  

### 6.1 浏览器基线

| 支持 | 不保证 |
|------|--------|
| 近两年 **Chrome for Android** | IE / 旧 WebView |
| 近两年 **Safari on iOS** | 极老 Android 系统浏览器 |
| 桌面 Chrome / Edge 最新版（开发预览） | |

以 **手机竖屏** 为验收标准。

**产品兼容原则（全应用，不限导入）：**

1. **主路径必须在国产壳浏览器也能走完**（小米/华为等）：看涨跌、选文件导入、追加、归档导入导出、删除。  
2. **能力用渐进增强**：文件夹选择、Web Share、PWA 安装等有则用，无则隐藏或降级，**禁止点了没反应**。  
3. **失败给短反馈**（见 `STATES.md`），不依赖特定浏览器说明书。  
4. **推荐 Chrome**，但不把推荐当成唯一能用的条件。

## 7. 手机怎么用（第一期交付形态）

详见 **`RUN.md`**。摘要：同 Wi‑Fi 打开 Network 地址 → 可选「添加到主屏幕」。跨设备靠 **归档 JSON**（`ARCHIVE.md`），不靠服务器。

## 8. 明确不做（技术侧 · 第一期）

- Android Studio / 安卓原生工程  
- 服务端解析、上传工资条  
- OCR、通用 PDF  
- 加密持久化原件  
- 依赖 IDEA 的桌面 Java UI（与「要手机」不一致）

