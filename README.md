# Yuxi 源码分析

<p align="center">
  <sub>COURSE-STYLE SOURCE ATLAS · 语析企业智能体基座</sub><br />
  <strong>把 78,536 行源码，拆成一门 13 节课的架构课</strong>
</p>

<p align="center">
  <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone"><img src="https://img.shields.io/badge/Live-yuxi--source--analysis-C2410C?style=flat-square" alt="Live Site" /></a>
  <img src="https://img.shields.io/badge/Lessons-13-FAC94A?style=flat-square" alt="13 Lessons" />
  <img src="https://img.shields.io/badge/License-Apache--2.0-FAC94A?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/React-19-3E6B8F?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Flask-3-1C1C1C?style=flat-square&logo=flask&logoColor=white" alt="Flask" />
  <a href="https://github.com/yushi-javatoai/yuxi-source-analysis/stargazers"><img src="https://img.shields.io/github/stars/yushi-javatoai/yuxi-source-analysis?style=flat-square&color=FAC94A" alt="Stars" /></a>
</p>

<p align="center">
  <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone">
    <img src="docs/assets/hero.png" alt="Yuxi 源码分析 · 13 节课程式架构课" width="1200" />
  </a>
</p>

<p align="center">
  <strong><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone">在线学习 → yuxi-source-analysis-7anq5v82xzf.qoder.zone</a></strong>
</p>

> 不是 API 文档，也不是目录翻译。每课从一个具体问题开始：先给最小方案，发现它撑不住的地方，再亲手把 Input、Turn、Run、lease、MCP、Workdir 这些结构「逼」出来。
>
> 13 节课 · 4 卷 · 48 个讲解站点 · 26 道自测题。全部基于 commit [`b5c46a20a`](https://github.com/xerrors/Yuxi/tree/b5c46a20a)，每条源码路径都能点开核对。

## 快速导航

> 觉得不错？先点个 Star 收藏，再慢慢往下读；每一条源码路径都固定 commit，随时回来核对 ↓

<p align="left">
  <a href="https://github.com/yushi-javatoai/yuxi-source-analysis/stargazers" target="_blank">
    <img src="docs/assets/star-cta.png" alt="觉得有帮助的话，顺手点个 Star 支持一下" width="1100" />
  </a>
</p>

<p align="left">
  <sub><a href="https://github.com/yushi-javatoai/yuxi-source-analysis/stargazers" target="_blank">直接打开 Star 页面 →</a></sub>
</p>

| 入口 | 说明 |
|:---:|:---|
| <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone" target="_blank">在线学习</a> | 直接开始第 1 课 |
| <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/#course-map" target="_blank">学习地图</a> | 13 节课、进度与自测一览 |
| <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/agent-runtime" target="_blank">课程页示例</a> | 看一看「想一想 → 站点 → 自测」 |
| <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/showcase" target="_blank">产品实景</a> | 30 张 README 截图与机制对照 |
| <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/source-tree" target="_blank">源码地图</a> | 真实目录树与固定 commit 跳转 |
| <a href="https://github.com/yushi-javatoai/yuxi-source-analysis" target="_blank">GitHub 仓库</a> | 源码、数据与录制脚本 |

## 为什么值得一个 Star

|  |  |
| --- | --- |
| **先问后答** | 每课都有一个「不用术语也能听懂」的开场问题，先让你想 30 秒，再给答案。 |
| **真的能读懂** | 不堆名词：先最小方案，再发现不足、迭代、总结，每一站只解决一个问题。 |
| **学完能验证** | 26 道自测题，选完立刻解释；48 个讲解站点全部有小结与下一问。 |
| **能回到源码** | 关键路径、架构不变量、固定 commit 链接，从概念直接落到文件。 |
| **有真实证据** | README 的 6 组 30 张产品截图逐张标注对应机制，界面与实现互相印证。 |
| **阅读体验** | 三栏课程布局、本页导航、`Ctrl/Cmd + K` 搜索、React Flow 图谱、学习进度本地保存。 |

## 怎么学：五步，而不是背名词

1. **提出问题**：一个具体到你愿意停下来想一想的场景。
2. **最小方案**：先用最直觉的做法解决它。
3. **发现不足**：看看这个方案在哪一步撑不住。
4. **迭代**：只修补那处不足，新的结构自然出现。
5. **总结**：回头看，你刚走过的那条路，就是源码里的架构。

## 动图演示

### 01 · 一课怎么上：先想一想，再自测

<p align="center">
  <img src="docs/assets/demo-lesson.gif" alt="课程页：停下来想一想与学习小测验" width="920" />
</p>

每课都有「停下来·想一想」卡片和即时反馈的自测题，答对/答错都会解释原因。

### 02 · 架构图谱：缩放、拖拽、点开节点

<p align="center">
  <img src="docs/assets/demo-architecture.gif" alt="架构图谱交互与节点详情抽屉" width="920" />
</p>

点开 `agents` 节点，直接看到职责、依赖、关键源码路径和模块深读入口。

### 03 · 全站搜索：从一个词直接落到源码

<p align="center">
  <img src="docs/assets/demo-search.gif" alt="Ctrl+K 全站搜索 runner 并跳转源码地图" width="920" />
</p>

`Ctrl + K` 输入 `runner`，结果覆盖文件、目录、流程与概念；点选后落到源码地图。

## 学习地图

| 卷 | 课程 | 你会得到什么 |
| --- | --- | --- |
| **I 建立全貌** | 01 架构图谱 | 为什么不能只是「Web 服务 + 模型 API」 |
| **II 核心模块** | 02 Agent 运行链路 · 03 工具 / MCP / Skills / 插件 · 04 知识库与图谱 · 05 身份与权限 · 06 工作区与沙盒 · 07 后台与定时 · 08 前端会话 · 09 数据与基础设施 | 每个零件解决什么问题、边界在哪里 |
| **III 运行链路** | 10 一次对话全链路 · 11 文档入库与检索 · 12 人工审批与恢复 · 13 后台作业与定时 | 把模块串成一条可恢复的旅程 |
| **IV 证据与实践** | 附 1 产品实景 · 附 2 源码地图 | 回到真实界面与文件 |

<p align="center">
  <a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/#course-map">
    <img src="docs/assets/course-map.png" alt="13 节课程学习地图" width="1100" />
  </a>
</p>

## 页面一览

<table>
  <tr>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/agent-runtime"><img src="docs/assets/module.png" alt="课程页：讲解、想一想、源码定位" /></a><br /><sub><b>课程页</b> · 站点讲解 / 想一想 / 回到源码 / 自测</sub></td>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/showcase"><img src="docs/assets/showcase.png" alt="产品实景页" /></a><br /><sub><b>产品实景</b> · 30 张 README 截图与机制对照</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/source-tree"><img src="docs/assets/source-tree.png" alt="源码地图" /></a><br /><sub><b>源码地图</b> · 真实目录树、职责标注与 GitHub 定点跳转</sub></td>
    <td width="50%" align="center"><a href="https://yuxi-source-analysis-7anq5v82xzf.qoder.zone/modules/agent-runtime#quiz"><img src="docs/assets/quiz.png" alt="学习小测验与即时讲解" /></a><br /><sub><b>学习小测验</b> · 26 道题，提交后立刻解释</sub></td>
  </tr>
</table>

## 关键数字

- **13** 节主课 · **4** 卷 · **48** 个讲解站点 · **26** 道自测题 · 约 **109** 分钟
- **9** 个后端业务域，**478** 个 Python 文件 / **78,536** 行代码
- **213** 个 Vue 组件，**618** 篇设计文档，**14** 个 Compose 服务
- **27** 个架构节点 / **31** 条依赖，**30** 张产品截图
- 全部基于 `b5c46a20a` 固定提交，源码链接不随 `main` 漂移

## 技术栈

- 前端：React 19 + TypeScript + Vite
- UI：Mantine（AppShell、Tabs、Accordion、Drawer、Spotlight）
- 可视化：React Flow、ECharts
- 后端：Python Flask（本地开发 REST API）
- 数据：JSON 文件 + 脚本扫描 Yuxi 仓库生成；README 截图本地化为 WebP
- 学习进度：Zustand persist 写入浏览器本地存储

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
npm run audit:ui       # Playwright 多分辨率 + 想一想/测验/进度交互审计
npm run record:demos   # 重新录制 docs/assets 动图（需先 preview）
```

## 数据管线

```text
Yuxi 仓库（只读）
  └─ scripts/extract.mjs ──► public/data/{site,modules,flows,architecture,tree,search-index}.json
README 截图（oss-img）
  └─ scripts/fetch-media.mjs ──► public/media/readme/*.webp + media.json
data/curated/lessons-*.json ──► 13 节课的讲解、想一想、自测与小结
scripts/record-demos.mjs ──► docs/assets/demo-*.gif（CDP 录屏 + gifenc）
```

## 许可与声明

- 站点代码：[Apache License 2.0](LICENSE)
- 分析对象 Yuxi 与 README 截图 / 文案：MIT，版权归原作者
- 字体、设计参考与第三方素材：[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- 本项目为独立第三方源码分析，与 Yuxi 官方无隶属关系

---

<p align="center">
  <sub>如果这门课帮你更快读懂了 Yuxi，<a href="https://github.com/yushi-javatoai/yuxi-source-analysis/stargazers" target="_blank">欢迎点一个 Star</a>。</sub>
</p>
