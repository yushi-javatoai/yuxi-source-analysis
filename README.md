# Yuxi 源码分析

**在线站点 → [yuxi-source-analysis-7anq5v82xzf.qoder.zone](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone)**

一个课程式的开源架构分析站点，以真实源码为证据，拆解 [xerrors/Yuxi](https://github.com/xerrors/Yuxi)（语析，可私有部署的企业智能体基座）的架构、状态机与运行边界。

[![在线站点](docs/preview.png)](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone)

- 分析基线：`v0.8.1.beta2` / commit [`b5c46a20a`](https://github.com/xerrors/Yuxi/tree/b5c46a20a)
- 站点代码许可：[Apache License 2.0](LICENSE)
- 内容来源：Yuxi 源码、`ARCHITECTURE.md`、`docs/` 与 README（MIT）；详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

## 内容

| 板块 | 说明 |
| --- | --- |
| 项目概览 | 一句话定位、关键指标、代码构成图表、五层架构剖面 |
| 架构图谱 | 5 层 React Flow 交互图，节点可打开职责与源码路径；附官方架构 SVG |
| 核心模块 | 8 个模块详情：职责、关键源码、上下游、设计要点、架构不变量 |
| 运行流程 | 4 条关键流程：对话全链路、文档入库与检索、人工审批、后台与定时 |
| 产品实景 | README 6 组 30 张截图，附原文案与对应源码机制说明 |
| 源码地图 | 真实目录树 + 搜索过滤 + 固定 commit 的 GitHub 跳转 |
| 全站搜索 | `Ctrl/Cmd + K` 检索模块、概念、源码路径与截图 |

## 设计

视觉参考公开课程站 [轩辕编程宇宙 · DeepSeek Harness 教程](https://www.xuanyuancode.com/learn-deepseek-harness) 的设计语言，并针对源码分析场景重新组织：

- 暖纸底色 `#F5EDDB`、墨色 `#1C1C1C`、焦橙强调 `#C2410C`、品牌黄 `#FAC94A`
- 标题 Alimama ShuHeiTi；正文 17px / 1.95 行高（Noto Sans SC / PingFang SC / Microsoft YaHei 系统栈）；路径与标识使用 JetBrains Mono
- 三栏课程结构：侧栏课程地图 260px｜正文 788px｜本页导航 220px，内容总宽 1180px
- 硬阴影、2px 墨边、胶囊按钮；`prefers-reduced-motion` 下关闭动效
- 已在 Chrome 100% 缩放下验证 1600 / 1440 / 1024 / 390 宽度：正文不小于 16px，无横向溢出

## 技术栈

- 前端：React 19 + TypeScript + Vite
- UI：Mantine（AppShell、Tabs、Accordion、Drawer、Spotlight 等）
- 可视化：React Flow、ECharts
- 路由与状态：React Router、Zustand（仅在需要时）
- 后端：Python Flask，本地开发提供 REST API
- 构建：生产构建切换为静态 JSON + 本地化截图，便于 Qoder Sites 等静态托管

## 快速开始

```bash
# 1. 安装前端依赖
npm install

# 2. 安装 Flask 依赖（建议虚拟环境）
python -m venv .venv
# Windows
.venv/Scripts/pip install -r requirements.txt
# macOS / Linux
# source .venv/bin/activate && pip install -r requirements.txt

# 3. 生成数据与素材（需要本机存在 Yuxi 仓库）
# Windows PowerShell: $env:YUXI_REPO="D:/agent_sourcecode_workspace/Yuxi"
export YUXI_REPO=D:/agent_sourcecode_workspace/Yuxi
npm run data:fetch   # README 截图 → public/media（WebP）
npm run data:build   # 扫描仓库 → public/data/*.json

# 4. 同时启动 Flask (5000) 与 Vite (5173)
npm run dev
```

访问 http://127.0.0.1:5173 。`npm run dev:web` / `npm run dev:api` 可分别启动。

## 构建与验证

```bash
npm run typecheck
npm run data:check
npm run build        # 数据检查 → typecheck → vite build → dist 校验
npm run preview      # 静态模式预览（无 Flask）
npm run audit:ui     # Playwright 多分辨率截图与交互审计
```

审计覆盖：正文字号与标题字体加载、无横向溢出、架构图节点 Drawer、官方架构图切换、产品实景 Lightbox、Spotlight 搜索、移动端导航、深链直达与控制台错误。

## 数据管线

```
Yuxi 仓库（只读）
  └─ scripts/extract.mjs ──► public/data/{site,modules,flows,architecture,tree,search-index}.json
README 截图（oss-img）
  └─ scripts/fetch-media.mjs ──► public/media/readme/*.webp + public/brand/*.svg + media.json
data/curated/*.json ──► 人工整理的模块、流程、图谱与截图映射（事实基线）
```

- 本地开发：前端经 `/api/*` 调用 Flask。
- 生产构建：`__DATA_SOURCE__` 切换为 `static`，前端读取 `/data/*.json`，截图从 `/media` 本地加载，无外部图床依赖。
- 源码链接统一固定 commit `b5c46a20a`，避免分支漂移。

## 部署

```bash
npm run build
# Qoder Sites：prepare_site(webDirectory="dist", spa=true)
# 或任意静态托管：将 dist/ 作为站点根目录，并开启 SPA 回退
```

项目仍保留 Flask 本地 API（`server/app.py`），用于开发与数据校验。

## 许可

- 站点代码：[Apache License 2.0](LICENSE)
- 分析对象 Yuxi 与 README 截图/文案：MIT，版权归原作者
- 字体与设计参考：见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

本项目为独立第三方分析站点，与 Yuxi 官方无隶属关系。
