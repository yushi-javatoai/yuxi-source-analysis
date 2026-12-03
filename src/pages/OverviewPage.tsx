import { Loader } from '@mantine/core';
import { IconArrowRight, IconCircleCheck } from '@tabler/icons-react';
import type { EChartsOption } from 'echarts';
import { Link } from 'react-router-dom';
import { getArchitecture, getFlows, getMedia, getModules, getOverview } from '../data/client';
import { useData } from '../hooks/useData';
import { chartTheme } from '../theme';
import { EChart } from '../components/EChart';
import { MetricCard } from '../components/MetricCard';
import { SectionHeader } from '../components/SectionHeader';
import { ProgressBar } from '../components/ProgressBar';
import { buildCourse } from '../course';
import { useProgress } from '../store/progress';

export function OverviewPage() {
  const { data: site, error } = useData(getOverview);
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);
  const { data: architecture } = useData(getArchitecture);
  const { data: media } = useData(getMedia);
  const { completed } = useProgress();
  const course = buildCourse(modules, flows, architecture);
  const finished = course.lessons.filter((lesson) => completed.includes(lesson.route)).length;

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
      textStyle: { color: colors.text, fontSize: 13 },
      valueFormatter: (value) => `${Number(value).toLocaleString('en-US')} 行`,
    },
    xAxis: {
      type: 'value',
      axisLabel: { color: colors.subText, fontSize: 12 },
      splitLine: { lineStyle: { color: colors.axis, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: site.charts.codeByLayer.map((entry) => entry.name),
      axisLabel: { color: colors.text, fontSize: 12, fontFamily: 'JetBrains Mono, monospace' },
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
          fontSize: 11.5,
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
      textStyle: { color: colors.text, fontSize: 13 },
    },
    legend: {
      bottom: 0,
      icon: 'rect',
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: colors.subText, fontSize: 12 },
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

  const firstLesson = course.lessons[0];
  const heroVolumes = course.volumes.length
    ? course.volumes
    : [
        { id: 'I', numeral: 'I', title: '建立全貌', subtitle: '先看懂它为什么存在', lessons: [] },
        { id: 'II', numeral: 'II', title: '核心模块', subtitle: '每个零件解决什么问题', lessons: [] },
        { id: 'III', numeral: 'III', title: '运行链路', subtitle: '把模块串成一条完整旅程', lessons: [] },
        { id: 'IV', numeral: 'IV', title: '证据与实践', subtitle: '回到真实界面与源码', lessons: [] },
      ];

  return (
    <div>
      <section className="home-hero">
        <div className="home-hero-inner">
          <div>
            <div className="hero-eyebrow">COURSE · 13 LESSONS · 4 VOLUMES</div>
            <h1>
              从<em>一条消息</em>
              <br />
              到<span className="hl">一次交付</span>
            </h1>
            <p className="home-lede">
              {site.course.subtitle} 不背模块名，也不做目录翻译：先提出一个具体问题，再给最小方案，
              发现它撑不住的地方，然后亲手把架构「逼」出来。
            </p>
            <div className="hero-actions">
              <Link className="pill-btn pill-primary" to={firstLesson?.route ?? '/architecture'}>
                从第 1 课出发 <IconArrowRight size={16} />
              </Link>
              <a className="pill-btn pill-ghost" href="#course-map">
                浏览学习地图 ↓
              </a>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-card">
              <div className="hero-card-head">
                <span>课程结构</span>
                <span className="mono">13 LESSONS</span>
              </div>
              {heroVolumes.map((volume) => (
                <div className="hero-layer" key={volume.id}>
                  <span>{volume.numeral}</span>
                  <div>
                    <strong>{volume.title}</strong>
                    <small>{volume.subtitle}</small>
                  </div>
                  <span className="hero-layer-count">{volume.lessons.length || '—'}</span>
                </div>
              ))}
              <div className="hero-card-foot">
                <span>{course.lessons.length || 13} 节主课 · 约 {course.totalMinutes || 105} 分钟</span>
                <span>2 篇附录</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="home-paper">
        <div className="page">
          <section className="section" style={{ marginTop: 0 }}>
            <div className="home-intro-eyebrow">HOW WE LEARN · 学习方式</div>
            <h2 className="section-title" style={{ marginBottom: 12 }}>
              所有架构，都是被问题逼出来的
            </h2>
            <p style={{ maxWidth: 760, color: 'var(--ink-soft)', fontSize: 16.5 }}>
              没有人一开始就设计出 Input、Turn、Run 和 lease。每一层结构，都是为了修补上一版撑不住的地方。
              所以这门课不先讲名词，而是先让你站到那个问题面前。
            </p>
            <div className="method-grid">
              {site.course.method.map((step) => (
                <div className="method-step" key={step.num}>
                  <span className="method-num">{step.num}</span>
                  <strong>{step.title}</strong>
                  <span>{step.text}</span>
                </div>
              ))}
            </div>
            <blockquote className="method-quote">
              「{site.course.quote}」
              <span>YUXI SOURCE ATLAS · 学习原则</span>
            </blockquote>
          </section>

          <section className="section" id="course-map">
            <SectionHeader
              eyebrow="CURRICULUM · 学习地图"
              title="四卷 · 13 课 + 两篇附录，一条路"
              description={site.course.mapIntro}
              extra={
                <Link to={firstLesson?.route ?? '/architecture'} className="pill-btn pill-light" style={{ padding: '8px 16px', fontSize: 13 }}>
                  从第 1 课出发 <IconArrowRight size={14} />
                </Link>
              }
            />

            <div className="landing-progress">
              <div style={{ minWidth: 180 }}>
                <div className="hero-eyebrow" style={{ color: 'var(--accent)', marginBottom: 4 }}>
                  YOUR PROGRESS
                </div>
                <div style={{ fontSize: 14, color: 'var(--ink-soft)' }}>
                  已完成 {finished} / {course.lessons.length || 13} 课
                </div>
              </div>
              <ProgressBar value={finished} total={course.lessons.length || 13} label="学习进度" />
            </div>

            <div className="course-map-card" style={{ marginTop: 18 }}>
              {course.volumes.length ? (
                course.volumes.map((volume) => {
                  const done = volume.lessons.filter((lesson) => completed.includes(lesson.route)).length;
                  return (
                    <div className="course-map-volume" key={volume.id}>
                      <div className="volume-name">
                        <span className="volume-numeral">卷 {volume.numeral}</span>
                        <span className="volume-title">{volume.title}</span>
                        <span className="volume-sub">{volume.subtitle}</span>
                        <span className="volume-progress">
                          {done}/{volume.lessons.length} 完成
                        </span>
                      </div>
                      <div className="volume-lessons">
                        {volume.lessons.map((lesson) => (
                          <Link
                            key={lesson.route}
                            to={lesson.route}
                            className="volume-node"
                            data-done={completed.includes(lesson.route)}
                          >
                            <span className="volume-node-circle">{lesson.number}</span>
                            <span className="volume-node-name">{lesson.title}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="empty-panel">学习地图加载中…</div>
              )}
            </div>

            <div className="course-list">
              {course.volumes.map((volume) => (
                <div className="course-list-volume" key={volume.id}>
                  <div className="course-list-head">
                    <strong>
                      卷 {volume.numeral} · {volume.title}
                    </strong>
                    <span>{volume.subtitle}</span>
                  </div>
                  {volume.lessons.map((lesson) => {
                    const isDone = completed.includes(lesson.route);
                    return (
                      <Link
                        key={lesson.route}
                        to={lesson.route}
                        className="course-list-row"
                        data-done={isDone}
                      >
                        <span className="course-list-number">{isDone ? <IconCircleCheck size={17} /> : lesson.number}</span>
                        <span>
                          <span className="course-list-title">{lesson.title}</span>
                          <span className="course-list-question">{lesson.question}</span>
                        </span>
                        <span className="course-list-meta">
                          <span>{lesson.minutes} 分钟</span>
                          <span>{lesson.level}</span>
                          {isDone ? <span className="done">已完成</span> : <span>去学习 →</span>}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
          </section>

          <section className="section">
            <SectionHeader
              eyebrow="APPENDIX A · 项目体量"
              title="这门课在拆什么"
              description="统计口径来自仓库扫描：9 个后端业务域、478 个 Python 文件、78,536 行代码、213 个 Vue 组件、618 篇文档。"
            />
            <div className="metric-grid metric-grid-wide">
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
            <details className="appendix-details">
              <summary>展开代码构成图表</summary>
              <div className="chart-grid" style={{ marginTop: 14 }}>
                <div className="chart-panel">
                  <div className="chart-title">后端分层代码行数</div>
                  <div className="chart-sub">backend/yuxi · 按顶层目录统计</div>
                  <EChart option={layerOption} height={300} />
                </div>
                <div className="chart-panel">
                  <div className="chart-title">文件构成</div>
                  <div className="chart-sub">Python / Vue / Markdown</div>
                  <EChart option={fileOption} height={300} />
                </div>
              </div>
            </details>
          </section>

          <section className="section">
            <SectionHeader
              eyebrow="APPENDIX B · 产品证据"
              title="六组真实产品界面"
              description="截图不是装饰：每一组都能在源码里找到对应的契约、状态机与边界。"
              extra={
                <Link to="/showcase" className="pill-btn pill-light" style={{ padding: '8px 16px', fontSize: 13 }}>
                  全部 30 张 <IconArrowRight size={14} />
                </Link>
              }
            />
            <div className="card-grid">
              {media?.groups.map((group) => (
                <Link key={group.id} to={`/showcase?group=${group.id}`} className="module-card" style={{ minHeight: 170 }}>
                  <div className="module-index">EVIDENCE · {group.items.length} 张</div>
                  <h3 className="module-card-title">{group.title}</h3>
                  <div className="module-card-tagline">{group.intro}</div>
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <SectionHeader eyebrow="APPENDIX C · 工程附录" title="技术栈与架构不变量" />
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
        </div>
      </div>
    </div>
  );
}
