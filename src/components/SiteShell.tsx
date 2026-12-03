import { ReactNode, useEffect, useState } from 'react';
import {
  AppShell,
  Burger,
  Drawer,
  Group,
  ScrollArea,
  UnstyledButton,
} from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { IconBrandGithub, IconSearch } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';
import { SearchSpotlight } from './SearchSpotlight';
import { getFlows, getModules } from '../data/client';
import { useData } from '../hooks/useData';

const topNav = [
  { label: '概览', to: '/' },
  { label: '架构图谱', to: '/architecture' },
  { label: '产品实景', to: '/showcase' },
  { label: '源码地图', to: '/source-tree' },
];

const shortModule: Record<string, string> = {
  'agent-runtime': 'Agent 运行链路',
  extensions: '工具与 MCP 扩展',
  knowledge: '知识库与图谱',
  identity: '身份与权限',
  workspace: '工作区与沙盒',
  'background-jobs': '后台与定时任务',
  'frontend-session': '前端会话工作区',
  'data-infra': '数据与基础设施',
};

const shortFlow: Record<string, string> = {
  'chat-roundtrip': '一次对话全链路',
  'document-ingest': '文档入库与检索',
  'approval-wait': '人工审批与恢复',
  'background-schedule': '后台作业与定时',
};

function isActive(pathname: string, to: string) {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
}

function CourseSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const { data: modules } = useData(getModules);
  const { data: flows } = useData(getFlows);

  return (
    <div className="course-sidebar">
      <Link to="/" className="sidebar-home" onClick={onNavigate}>
        <span className="sidebar-home-title">Yuxi 源码分析</span>
        <span className="sidebar-home-sub">企业智能体基座 · 深度拆解</span>
        <span className="sidebar-home-meta">COURSE MAP · b5c46a20a</span>
      </Link>

      <ScrollArea className="sidebar-scroll" type="never" offsetScrollbars>
        <nav aria-label="课程地图">
          <div className="sidebar-section">
            <div className="sidebar-label">
              <span className="sidebar-roman">I</span> 建立全貌
            </div>
            <Link to="/" className="sidebar-link" data-active={pathname === '/'} onClick={onNavigate}>
              <span className="sidebar-link-num">00</span> 项目概览
            </Link>
            <Link to="/architecture" className="sidebar-link" data-active={pathname === '/architecture'} onClick={onNavigate}>
              <span className="sidebar-link-num">01</span> 架构图谱
            </Link>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">
              <span className="sidebar-roman">II</span> 核心模块
            </div>
            <Link to="/modules" className="sidebar-link" data-active={pathname === '/modules'} onClick={onNavigate}>
              <span className="sidebar-link-num">02</span> 模块索引
            </Link>
            {(modules ?? []).map((module, index) => (
              <Link
                key={module.id}
                to={`/modules/${module.id}`}
                className="sidebar-link sidebar-link-deep"
                data-active={pathname === `/modules/${module.id}`}
                onClick={onNavigate}
              >
                <span className="sidebar-link-num">{String(index + 1).padStart(2, '0')}</span>
                {shortModule[module.id] ?? module.title}
              </Link>
            ))}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">
              <span className="sidebar-roman">III</span> 运行流程
            </div>
            <Link to="/flows" className="sidebar-link" data-active={pathname === '/flows'} onClick={onNavigate}>
              <span className="sidebar-link-num">03</span> 流程索引
            </Link>
            {(flows ?? []).map((flow, index) => (
              <Link
                key={flow.id}
                to={`/flows/${flow.id}`}
                className="sidebar-link sidebar-link-deep"
                data-active={pathname === `/flows/${flow.id}`}
                onClick={onNavigate}
              >
                <span className="sidebar-link-num">{String(index + 1).padStart(2, '0')}</span>
                {shortFlow[flow.id] ?? flow.title}
              </Link>
            ))}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label">
              <span className="sidebar-roman">IV</span> 证据与实践
            </div>
            <Link to="/showcase" className="sidebar-link" data-active={pathname === '/showcase'} onClick={onNavigate}>
              <span className="sidebar-link-num">04</span> 产品实景
            </Link>
            <Link to="/source-tree" className="sidebar-link" data-active={pathname === '/source-tree'} onClick={onNavigate}>
              <span className="sidebar-link-num">05</span> 源码地图
            </Link>
          </div>
        </nav>

        <div className="sidebar-meta">
          <div className="sidebar-meta-row">
            <span>基线版本</span>
            <strong>v0.8.1.beta2</strong>
          </div>
          <div className="sidebar-meta-row">
            <span>提交</span>
            <strong>@b5c46a20a</strong>
          </div>
          <div className="sidebar-meta-row">
            <span>许可</span>
            <strong>Apache-2.0</strong>
          </div>
          <p>
            基于 xerrors/Yuxi 源码整理；
            <br />
            README 截图来自原仓库（MIT）。
          </p>
        </div>
      </ScrollArea>
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [opened, setOpened] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpened(false);
  }, [location.pathname]);

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 268, breakpoint: 'md', collapsed: { mobile: !opened } }}
      padding={0}
      className="site-shell"
    >
      <AppShell.Header className="site-header">
        <div className="header-inner">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={() => setOpened((value) => !value)} hiddenFrom="md" size="sm" color="white" aria-label="打开导航" />
            <Link to="/" className="brand" aria-label="Yuxi 源码分析首页">
              <img src="/brand/yuxi-lockup-on-dark.svg" alt="Yuxi" className="brand-lockup" />
              <span className="brand-suffix">源码分析</span>
            </Link>
          </Group>

          <nav className="header-nav" aria-label="主导航">
            {topNav.map((item) => (
              <Link key={item.to} to={item.to} className="header-nav-link" data-active={isActive(location.pathname, item.to)}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <UnstyledButton className="search-trigger" onClick={spotlight.open} aria-label="打开全站搜索">
              <IconSearch size={15} stroke={2} />
              <span className="search-trigger-label">搜索</span>
              <span className="search-kbd">Ctrl K</span>
            </UnstyledButton>
            <a className="header-pill" href="https://github.com/yushi-javatoai/yuxi-source-analysis" target="_blank" rel="noreferrer">
              <IconBrandGithub size={15} stroke={1.8} />
              <span className="header-pill-label">GitHub</span>
            </a>
            <a className="header-pill header-pill-brand" href="https://www.apache.org/licenses/LICENSE-2.0" target="_blank" rel="noreferrer">
              Apache-2.0
            </a>
          </div>
        </div>
      </AppShell.Header>

      <AppShell.Navbar className="site-navbar">
        <CourseSidebar />
      </AppShell.Navbar>

      <AppShell.Main className="site-main">
        {children}
        <footer className="site-footer">
          <div className="footer-inner">
            <div>
              <div className="footer-brand">Yuxi 源码分析</div>
              <p>以源码为证据，拆解语析企业智能体基座的架构、状态机与运行边界。</p>
            </div>
            <div className="footer-links">
              <a href="https://github.com/xerrors/Yuxi/tree/b5c46a20a" target="_blank" rel="noreferrer">
                分析对象 · xerrors/Yuxi @b5c46a20a
              </a>
              <a href="https://github.com/yushi-javatoai/yuxi-source-analysis" target="_blank" rel="noreferrer">
                GitHub 仓库 · Apache-2.0
              </a>
              <span>README 截图与文案来自 Yuxi 原仓库（MIT License）</span>
            </div>
          </div>
        </footer>
      </AppShell.Main>

      <Drawer opened={opened} onClose={() => setOpened(false)} size="86%" title="课程地图" hiddenFrom="md">
        <CourseSidebar onNavigate={() => setOpened(false)} />
      </Drawer>

      <SearchSpotlight />
    </AppShell>
  );
}
