# Yuxi 源码分析

<p align="center">
  <sub>COURSE-STYLE SOURCE ATLAS · 语析企业智能体基座</sub><br />
  <strong>把 78,536 行源码，拆成一门可以逛的架构课</strong>
</p>

<p align="center">
  <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone"><img src="https://img.shields.io/badge/Live-yuxi--source--analysis-C2410C?style=flat-square" alt="Live Site" /></a>
  <img src="https://img.shields.io/badge/License-Apache--2.0-FAC94A?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/React-19-3E6B8F?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Flask-3-1C1C1C?style=flat-square&logo=flask&logoColor=white" alt="Flask" />
  <a href="https://github.com/yushi-javatoai/yuxi-source-analysis/stargazers"><img src="https://img.shields.io/github/stars/yushi-javatoai/yuxi-source-analysis?style=flat-square&color=FAC94A" alt="Stars" /></a>
</p>

<p align="center">
  <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone">
    <img src="docs/assets/hero.png" alt="Yuxi 源码分析 · 课程式架构地图" width="1200" />
  </a>
</p>

<p align="center">
  <strong><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone">在线浏览 → yuxi-source-analysis-7anq5v82xzf.qoder.zone</a></strong>
</p>

> 不是 API 文档，也不是目录翻译。沿着 **Input → Turn → Run → 工具 / 审批 → 终态** 的真实状态机，把语析 Yuxi 的企业智能体基座拆成 5 层架构、8 个模块、4 条链路和 30 张可核对的产品实景。
>
> 分析基线：`v0.8.1.beta2` / commit [`b5c46a20a`](https://github.com/xerrors/Yuxi/tree/b5c46a20a)。每一条结论都能点回固定 commit 的源码。

## 为什么值得一个 Star

|  | |
| --- | --- |
| **真源码** | 所有关键路径指向固定 commit `b5c46a20a`，不是会漂移的 `main` 分支链接。 |
| **真链路** | Input 持久化、ARQ 投递、Run lease、steer 接管、人工等待、SSE 快照恢复，全部按事务边界拆解。 |
| **真产品** | README 的 6 组 30 张截图逐张标注“对应哪段源码机制”，界面与实现互相印证。 |
| **真能逛** | 三栏课程布局、本页导航、`Ctrl/Cmd + K` 全站搜索、React Flow 分层图谱、源码树过滤。 |
| **可复现** | 数据由脚本扫描仓库生成；截图本地化；多分辨率与交互审计脚本随仓库提供。 |

## 先看两个动图

### 01 · 架构图谱：缩放、拖拽、点开任意节点

<p align="center">
  <img src="docs/assets/demo-architecture.gif" alt="架构图谱交互：缩放拖拽与节点详情抽屉" width="920" />
</p>

从五层泳道进入，点开 `agents` 节点，直接看到职责、依赖、关键源码路径和模块深读入口。

### 02 · 全站搜索：从一个词直接落到源码

<p align="center">
  <img src="docs/assets/demo-search.gif" alt="Ctrl+K 全站搜索 runner 并跳转源码地图" width="920" />
</p>

`Ctrl + K` 输入 `runner`，结果同时覆盖文件、目录、流程步骤与概念；点选后落到源码地图，并自动展开路径。

## 页面一览

<table>
  <tr>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/agent-runtime"><img src="docs/assets/module.png" alt="模块详情页" /></a><br /><sub><b>模块深读</b> · 职责 / 关键路径 / 上下游 / 架构不变量</sub></td>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/showcase"><img src="docs/assets/showcase.png" alt="产品实景页" /></a><br /><sub><b>产品实景</b> · 30 张 README 截图与机制对照</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/source-tree"><img src="docs/assets/source-tree.png" alt="源码地图" /></a><br /><sub><b>源码地图</b> · 真实目录树、职责标注与 GitHub 定点跳转</sub></td>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone"><img src="docs/assets/search.png" alt="全站搜索" /></a><br /><sub><b>全站搜索</b> · 模块、路径、流程、截图统一检索</sub></td>
  </tr>
</table>

## 内容地图

| 模块 | 你会在里面看到什么 |
| --- | --- |
| [Agent 运行链路](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/agent-runtime) | Input / Receipt / Turn / Run、scheduler、lease 心跳、steer 与审批等待 |
| [工具 · MCP · Skills · 插件](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/extensions) | 工具目录、MCP OAuth、Skills 投影、部署插件注册与激活 |
| [知识库 RAG 与图谱](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/knowledge) | 解析、分块、Milvus 混合检索、Neo4j 图谱、评估与知识 MCP |
| [身份与权限](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/identity) | ActorScope、OIDC、JWT / API Key、App / end_user 解析 |
| [工作区与沙盒](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/workspace) | Workdir、no-follow 文件边界、Cube VM 与 sandbox-runner |
| [后台任务与定时调度](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/background-jobs) | ARQ worker、Job 行、lease / heartbeat、定时任务 |
| [前端会话工作区](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/frontend-session) | sessionRuntime、Thread SSE、断线快照恢复、文件预览会话 |
| [数据与基础设施](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/data-infra) | PostgreSQL、Redis、MinIO、Milvus、Neo4j 的职责边界 |

**四条流程**：[一次对话全链路](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/flows/chat-roundtrip) · [文档入库与检索](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/flows/document-ingest) · [人工审批与恢复](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/flows/approval-wait) · [后台作业与定时](https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/flows/background-schedule)

## 关键数字

- **9** 个后端业务域，**478** 个 Python 文件 / **78,536** 行代码
- **213** 个 Vue 组件，**618** 篇设计文档，**14** 个 Compose 服务
- **27** 个架构节点 / **31** 条依赖，**8** 个模块深读，**4** 条运行链路，**30** 张产品截图
- 全部基于 `b5c46a20a` 固定提交，源码链接不随 `main` 漂移

## 设计

视觉参考公开课程站 [轩辕编程宇宙 · DeepSeek Harness 教程](https://www.xuanyuancode.com/learn-deepseek-harness) 的设计语言，并针对源码分析重新组织信息架构：

- 暖纸 `#F5EDDB` · 墨色 `#1C1C1C` · 焦橙 `#C2410C` · 品牌黄 `#FAC94A`
- 标题 Alimama ShuHeiTi；正文 17px / 1.95 行高（Noto Sans SC / PingFang SC / Microsoft YaHei）；路径使用 JetBrains Mono
- 三栏课程结构：课程地图 260px｜正文 788px｜本页导航 220px，总宽 1180px
- 2px 墨边、硬阴影、胶囊按钮；支持 `prefers-reduced-motion`
- 已在 Chrome 100% 缩放下验证 1600 / 1440 / 1024 / 390 宽度：正文不小于 16px，无横向溢出

## 技术栈

- 前端：React 19 + TypeScript + Vite
- UI：Mantine（AppShell、Tabs、Accordion、Drawer、Spotlight）
- 可视化：React Flow、ECharts
- 后端：Python Flask（本地开发 REST API）
- 数据：JSON 文件 + 脚本扫描 Yuxi 仓库生成；README 截图本地化为 WebP

## 本地运行

```bash
npm install

python -m venv .venv
.venv/Scripts/pip install -r requirements.txt   # macOS/Linux: source .venv/bin/activate && pip install -r requirements.txt

# 需要本机存在 Yuxi 仓库
export YUXI_REPO=D:/agent_sourcecode_workspace/Yuxi   # PowerShell: $env:YUXI_REPO="D:/agent_sourcecode_workspace/Yuxi"
npm run data:fetch     # README 截图 → WebP
npm run data:build     # 扫描源码 → public/data/*.json

npm run dev            # Flask :5000 + Vite :5173
```

构建与验证：

```bash
npm run build          # 数据检查 → typecheck → vite build → dist 校验
npm run preview        # 静态模式预览
npm run audit:ui       # Playwright 多分辨率截图与交互审计
npm run record:demos   # 重新录制 docs/assets 动图（需先 preview）
```

## 数据管线

```text
Yuxi 仓库（只读）
  └─ scripts/extract.mjs ──► public/data/{site,modules,flows,architecture,tree,search-index}.json
README 截图（oss-img）
  └─ scripts/fetch-media.mjs ──► public/media/readme/*.webp + media.json
data/curated/*.json ──► 人工整理的模块、流程、图谱与截图映射
scripts/record-demos.mjs ──► docs/assets/demo-*.gif（CDP 录屏 + gifenc）
```

开发模式经 `/api/*` 调用 Flask；生产构建切换为静态 `/data/*.json` 与本地 `/media`，无外部图床依赖。

## 许可与声明

- 站点代码：[Apache License 2.0](LICENSE)
- 分析对象 Yuxi 与 README 截图 / 文案：MIT，版权归原作者
- 字体、设计参考与第三方素材：[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- 本项目为独立第三方源码分析，与 Yuxi 官方无隶属关系

---

<p align="center">
  <sub>如果这个项目帮你更快读懂了 Yuxi，欢迎点一个 Star。</sub>
</p>
