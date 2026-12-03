import { Loader } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import type { EChartsOption } from 'echarts';
import { Link } from 'react-router-dom';
import { getMedia, getOverview } from '../data/client';
import { useData } from '../hooks/useData';
import { chartTheme } from '../theme';
import { EChart } from '../components/EChart';
import { MetricCard } from '../components/MetricCard';
import { SectionHeader } from '../components/SectionHeader';
import { CourseLayout } from '../components/CourseLayout';
import { PageTOC } from '../components/PageTOC';

const thread = [
  { num: '01', title: '持久接收', text: 'Input 与 Receipt 冻结原始提交' },
  { num: '02', title: '调度执行', text: 'Turn / Run 与唯一 lease 所有权' },
  { num: '03', title: '知识与工具', text: '混合检索、MCP、Skills 与审批' },
  { num: '04', title: '终态收敛', text: 'PostgreSQL 事实 + Redis SSE' },
  { num: '05', title: '交付复用', text: 'Workdir、附件与团队共享' },
];

export function OverviewPage() {
  const { data: site, error } = useData(getOverview);
  const { data: media } = useData(getMedia);

  if (error) {
    return (
      <div className="page">
        <div className="empty-panel">数据加载失败：{error.message}。请确认 Flask API 或静态数据可用。</div>
      </div>
    );
  }
  if (!site) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  const colors = chartTheme;

  const layerOption: EChartsOption = {
    backgroundColor: 'transparent',
    grid: { left: 76, right: 32, top: 18, bottom: 26 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: colors.tooltipBg,
      borderColor: colors.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: colors.text, fontSize: 12 },
      valueFormatter: (value) => `${Number(value).toLocaleString('en-US')} 行`,
    },
    xAxis: {
      type: 'value',
      axisLabel: { color: colors.subText, fontSize: 10 },
      splitLine: { lineStyle: { color: colors.axis, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: site.charts.codeByLayer.map((entry) => entry.name),
      axisLabel: { color: colors.text, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' },
      axisLine: { lineStyle: { color: colors.axis } },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        data: site.charts.codeByLayer.map((entry, index) => ({
          value: entry.value,
          itemStyle: { color: colors.palette[index % colors.palette.length], borderRadius: [0, 4, 4, 0] },
        })),
        barWidth: 14,
        label: {
          show: true,
          position: 'right',
          color: colors.subText,
          fontSize: 10,
          formatter: (params) => Number(params.value).toLocaleString('en-US'),
        },
      },
    ],
  };

  const fileOption: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: colors.tooltipBg,
      borderColor: colors.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: colors.text, fontSize: 12 },
    },
    legend: {
      bottom: 0,
      icon: 'rect',
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: colors.subText, fontSize: 11 },
    },
    series: [
      {
        type: 'pie',
        radius: ['48%', '72%'],
        center: ['50%', '42%'],
        itemStyle: { borderColor: '#ffffff', borderWidth: 3 },
        label: { show: false },
        data: site.charts.fileMix.map((entry, index) => ({
          name: `${entry.name} · ${entry.unit}`,
          value: entry.value,
          itemStyle: { color: colors.palette[index % colors.palette.length] },
        })),
      },
    ],
  };

  return (
    <div>
      <section className="home-hero">
        <div className="home-hero-inner">
          <div>
            <div className="hero-eyebrow">YUXI SOURCE ATLAS · 源码拆解</div>
            <h1>
              拆解 <em>语析 Yuxi</em>
              <br />
              企业智能体的
              <br />
              <span className="hl">架构与运行现场</span>
            </h1>
            <p className="home-lede">
              {site.tagline} 本站以 {site.repo.version} / commit {site.repo.commit} 为基线，沿一条主线拆开 5 层架构、
              8 个核心模块与 4 条关键流程，并用 README 的真实产品界面作为架构的对照证据。
            </p>
            <div className="hero-actions">
              <Link className="pill-btn pill-primary" to="/architecture">
                从架构图谱开始 <IconArrowRight size={16} />
              </Link>
              <a className="pill-btn pill-ghost" href="#course-map">
                浏览课程地图 ↓
              </a>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-card">
              <div className="hero-card-head">
                <span>系统剖面</span>
                <span className="mono">v0.8.1.beta2</span>
              </div>
              {site.layersHint.map((layer) => (
                <div className="hero-layer" key={layer.id}>
                  <span>{layer.index}</span>
                  <div>
                    <strong>{layer.label}</strong>
                    <small>{layer.text}</small>
                  </div>
                </div>
              ))}
              <div className="hero-card-foot">
                <span>{site.counts.pyFiles} py · {site.counts.vueFiles} vue</span>
                <span>{site.counts.composeServices} services</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="home-paper" id="course-map">
        <div className="page">
          <CourseLayout
            aside={
              <PageTOC
                extra={
                  <div className="rail-panels">
                    <div className="rail-card">
                      <div className="rail-title">分析基线</div>
                      <p className="rail-note">
                        xerrors/Yuxi · v0.8.1.beta2
                        <br />
                        commit {site.repo.commit}
                        <br />
                        截图 30 张 · 文档 618 篇
                      </p>
                    </div>
                    <div className="rail-card">
                      <div className="rail-title">快速进入</div>
                      <div className="rail-links">
                        <Link to="/modules/agent-runtime">Agent 运行链路</Link>
                        <Link to="/flows/chat-roundtrip">一次对话全链路</Link>
                        <Link to="/showcase">产品实景</Link>
                      </div>
                    </div>
                  </div>
                }
              />
            }
          >
            <section className="home-intro">
              <div className="home-intro-eyebrow">ONE THREAD · 一条主线</div>
              <h2>先看生命周期，再看知识、工具与执行边界</h2>
              <p>
                输入如何被持久化，Run 由谁拥有，工具与知识在哪个边界被开放，最终结果又如何回到对话与工作区。
                沿着这条主线，零散的目录与名词会自然连成一套系统。
              </p>
              <div className="thread-steps">
                {thread.map((step) => (
                  <div className="thread-step" key={step.num}>
                    <span className="thread-step-num">{step.num}</span>
                    <strong>{step.title}</strong>
                    <span>{step.text}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="section">
              <SectionHeader
                eyebrow="MEASUREMENTS"
                title="一眼看懂项目体量"
                description="统计口径：backend/yuxi 下的 Python 文件与行数、frontend/src 的 Vue 组件、docs 的 Markdown 文档与 Compose 服务。"
              />
              <div className="metric-grid">
                {site.metrics.map((metric) => (
                  <MetricCard
                    key={metric.key}
                    metric={metric}
                    value={
                      metric.key === 'beta'
                        ? site.repo.version
                        : site.counts[metric.key as keyof typeof site.counts]
                    }
                  />
                ))}
              </div>
            </section>

            <section className="section">
              <SectionHeader
                eyebrow="FOUR CUTS"
                title="四个先看懂的切面"
                description="如果只读四个地方，从生命周期、知识、工具面与隔离执行面入手，再顺着流程图展开细节。"
              />
              <div className="highlight-grid">
                {site.highlights.map((highlight, index) => (
                  <Link key={highlight.title} to={highlight.route} className="highlight-card">
                    <div className="highlight-index">0{index + 1} / PILLAR</div>
                    <div className="highlight-title">{highlight.title}</div>
                    <div className="highlight-text">{highlight.text}</div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="section">
              <SectionHeader
                eyebrow="CODE & SURFACE"
                title="代码体量与构成"
                description="仓库实时扫描生成；分层行数与文件构成共同描述系统重心。"
              />
              <div className="chart-grid">
                <div className="chart-panel">
                  <div className="chart-title">后端分层代码行数</div>
                  <div className="chart-sub">backend/yuxi · 按顶层目录统计</div>
                  <EChart option={layerOption} height={310} />
                </div>
                <div className="chart-panel">
                  <div className="chart-title">文件构成</div>
                  <div className="chart-sub">Python / Vue / Markdown</div>
                  <EChart option={fileOption} height={310} />
                </div>
              </div>
            </section>

            <section className="section">
              <SectionHeader
                eyebrow="FIVE LAYERS"
                title="从表现层到执行侧"
                description="架构图采用分层泳道；每一层都有明确的协议边界与事实来源。"
              />
              <div className="metric-grid">
                {site.layersHint.map((layer) => (
                  <div className="metric-card" key={layer.id}>
                    <div className="metric-label">{layer.index} / LAYER</div>
                    <div className="metric-value" style={{ fontSize: 22, marginTop: 10 }}>
                      {layer.label}
                    </div>
                    <div className="metric-detail">{layer.text}</div>
                  </div>
                ))}
                <Link className="metric-card" to="/architecture" style={{ textDecoration: 'none' }}>
                  <div className="metric-label">OPEN MAP</div>
                  <div className="metric-value" style={{ fontSize: 22, marginTop: 10 }}>
                    打开交互图谱 →
                  </div>
                  <div className="metric-detail">节点可点击查看职责、依赖与源码路径</div>
                </Link>
              </div>
            </section>

            <section className="section">
              <SectionHeader
                eyebrow="PRODUCT EVIDENCE"
                title="六组真实产品界面"
                description="README 的截图不是装饰：每一组都能在源码中找到对应的契约、状态机与边界。"
              />
              <div className="card-grid">
                {media?.groups.map((group) => (
                  <Link key={group.id} to={`/showcase?group=${group.id}`} className="module-card" style={{ minHeight: 180 }}>
                    <div className="module-index">EVIDENCE · {group.items.length} 张</div>
                    <h3 className="module-card-title">{group.title}</h3>
                    <div className="module-card-tagline">{group.intro}</div>
                  </Link>
                ))}
              </div>
            </section>

            <section className="section">
              <SectionHeader eyebrow="STACK & INVARIANTS" title="技术栈与架构不变量" />
              <div className="stack-chips" style={{ marginBottom: 20 }}>
                {site.stack.map((item) => (
                  <span className="stack-chip" key={item.name}>
                    <strong>{item.name}</strong>
                    <span className="role">{item.role}</span>
                  </span>
                ))}
              </div>
              <ul className="principles">
                {site.principles.map((principle) => (
                  <li key={principle}>{principle}</li>
                ))}
              </ul>
            </section>
          </CourseLayout>
        </div>
      </div>
    </div>
  );
}
