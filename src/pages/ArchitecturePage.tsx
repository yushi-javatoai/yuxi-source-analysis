import { useState } from 'react';
import { Alert, Badge, Button, Group, Loader, Modal, Tabs, Text } from '@mantine/core';
import { IconMaximize } from '@tabler/icons-react';
import { getArchitecture, getModules } from '../data/client';
import { useData } from '../hooks/useData';
import { GraphCanvas } from '../components/GraphCanvas';
import { layerPalette } from '../theme';
import { sourceTreeUrl } from '../data/sourceLinks';
import { CourseHeader, CourseLayout } from '../components/CourseLayout';

export function ArchitecturePage() {
  const { data: architecture, error } = useData(getArchitecture);
  const { data: modules } = useData(getModules);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (error) {
    return (
      <div className="page">
        <Alert color="red">架构数据加载失败：{error.message}</Alert>
      </div>
    );
  }
  if (!architecture || !modules) {
    return (
      <div className="page" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Loader color="rust" />
      </div>
    );
  }

  const aside = (
    <aside className="rail-panels" style={{ marginTop: 0 }}>
      <div className="rail-card">
        <div className="rail-title">五层图例</div>
        <div className="rail-links">
          {architecture.layers.map((layer) => (
            <span key={layer.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5, color: 'var(--ink-soft)' }}>
              <span className="legend-dot" style={{ background: layerPalette[layer.id] }} />
              {layer.index} {layer.label}
            </span>
          ))}
        </div>
      </div>
      <div className="rail-card">
        <div className="rail-title">阅读方式</div>
        <p className="rail-note">
          先点开节点看职责与源码路径，再沿边观察调用方向。异步投递用动画边标出；MiniMap 可快速定位。
        </p>
      </div>
      <div className="rail-card">
        <div className="rail-title">规模</div>
        <p className="rail-note">
          {architecture.nodes.length} 个节点 · {architecture.edges.length} 条依赖
          <br />
          基线 commit b5c46a20a
        </p>
      </div>
    </aside>
  );

  return (
    <div className="page">
      <CourseHeader
        eyebrow="ARCHITECTURE MAP · 建立全貌"
        title="五层架构与运行边界"
        lede="按“表现层 → 接入层 → 业务域 → 基础设施 → 执行侧”组织。交互图谱补充了源码分析中的模块、依赖与执行边界；官方架构图保留 README 的业务全貌。"
        meta={
          <>
            <span>{architecture.nodes.length} NODES</span>
            <span>{architecture.edges.length} EDGES</span>
            <span>5 LAYERS</span>
            <span>@b5c46a20a</span>
          </>
        }
      />

      <CourseLayout wide aside={aside}>
        <Tabs defaultValue="interactive" color="rust" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="interactive">交互图谱</Tabs.Tab>
            <Tabs.Tab value="official">官方架构图</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="interactive" pt="md">
            <GraphCanvas architecture={architecture} modules={modules} />
            <Text size="xs" c="dimmed" mt="sm">
              边类型：HTTP / 事件 / 数据 / 投递 / 执行 / 认证；动画边表示异步 dispatch。
            </Text>
          </Tabs.Panel>

          <Tabs.Panel value="official" pt="md">
            <div className="chart-panel">
              <Group justify="space-between" mb="sm" wrap="wrap">
                <div>
                  <div className="chart-title">Yuxi 系统架构图</div>
                  <div className="chart-sub">.github/media/architecture.svg · README 官方图</div>
                </div>
                <Group gap={8}>
                  <Button size="xs" variant="light" color="rust" leftSection={<IconMaximize size={14} />} onClick={() => setZoomOpen(true)}>
                    放大查看
                  </Button>
                  <Button size="xs" variant="subtle" color="gray" component="a" href={sourceTreeUrl('.github/media/architecture.svg')} target="_blank" rel="noreferrer">
                    原始文件
                  </Button>
                </Group>
              </Group>
              <img
                src="/brand/architecture.svg"
                alt="Yuxi 官方系统架构图"
                style={{ width: '100%', borderRadius: 6, border: '1px solid var(--line)', background: '#ffffff' }}
              />
            </div>
          </Tabs.Panel>
        </Tabs>
      </CourseLayout>

      <Modal opened={zoomOpen} onClose={() => setZoomOpen(false)} size="95%" title="Yuxi 官方架构图" centered>
        <img src="/brand/architecture.svg" alt="Yuxi 官方系统架构图（放大）" style={{ width: '100%' }} />
      </Modal>

      <Group gap={8} mt="md" wrap="wrap">
        <Badge variant="light" color="gray">源码事实 · b5c46a20a</Badge>
        <Badge variant="light" color="gray">图例颜色与课程视觉一致</Badge>
      </Group>
    </div>
  );
}
