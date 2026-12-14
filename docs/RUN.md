# 本地运行与手机访问（第一期）

> 应用显示名：**工资洞察**  
> 工程目录：`app/`（创建后）  
> 更新：2026-12-14

---

## 1. 环境

- Node.js 18+（本机已有可直接用）  
- 不必 Android Studio / 不必后端  

```bash
cd "d:\salary manager\app"
npm install
npm run dev -- --host
```

终端会打印类似：

- Local: `http://localhost:5173`
- Network: `http://192.168.x.x:5173`

---

## 2. 电脑预览

浏览器打开 Local 地址即可（桌面也会是手机单列布局）。

---

## 3. 手机访问（同一 Wi‑Fi）

1. 手机与电脑连同一局域网。  
2. 打开 Network 地址（注意防火墙放行 Node）。  
3. 优先用 **Chrome** 或系统 Safari 打开（小米/华为等自带浏览器对选文件夹常不可靠）。  
4. （可选）浏览器菜单 → **添加到主屏幕** → 得到 PWA 图标「工资洞察」。

导入工资条：把 HTML 拷到手机 → App 内 **选择文件**（一次一份也行，预览里可 **追加**）→ 确认导入。  
电脑可用「选择文件夹」整夹导入。也可电脑导入后 **导出归档 JSON**，拷到手机「导入归档」。

---

## 4. 生产构建（自用）

```bash
cd "d:\salary manager\app"
npm run build
npm run preview -- --host
```

或把 `dist/` 丢到任意静态服务器。PWA 完整「可安装」通常需要 **HTTPS** 或 localhost；局域网 IP 上 Service Worker 可能受限，开发期以浏览器页为准即可。

---

## 5. 常用脚本（约定）

| 命令 | 用途 |
|------|------|
| `npm run dev -- --host` | 开发 + 手机访问 |
| `npm test` | Vitest |
| `npm run build` | 类型检查 + 打包 |

---

## 6. GitHub Pages（不同 Wi‑Fi 也要用手机时）

适合把 **前端壳** 发到公网 HTTPS，手机用流量也能打开。

1. 代码在 GitHub 仓库（本项目：`Ta321487/Salary-Manage`）。  
2. 推送 `main` 后由 Actions 自动构建并发布 `app/dist/`（工作流：`.github/workflows/pages.yml`）。  
3. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**（首次需点一次）。  
4. 手机打开：`https://ta321487.github.io/Salary-Manage/`（Vite `base` 已配为该子路径）。

**数据在哪：** Pages 上只有网页代码。工资在**当前手机/电脑浏览器本地**；导出的归档 JSON 在**你点导出的那台设备**上，不会自动出现在 GitHub。

同网调试仍用 §3；跨网日常用用 Pages。

---

## 7. 隐私提醒

- 真实 `中软工资条/` 仅本机使用；勿推到公开仓库（已在 `.gitignore`）。  
- 测试用脱敏夹具放 `app` 内 testdata。  
- 清浏览器站点数据会清空 IndexedDB → 先 **导出归档**。
```

