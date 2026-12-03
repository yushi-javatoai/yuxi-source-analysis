import { Badge, Button, Divider, Drawer, Group, SimpleGrid, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import type { ArchLayer, ArchNode, ModuleData } from '../data/types';
import { layerPalette } from '../theme';
import { PathRef } from './PathRef';

export function NodeDrawer({
  node,
  opened,
  onClose,
  layers,
  modules,
}: {
  node: ArchNode | null;
  opened: boolean;
  onClose: () => void;
  layers: ArchLayer[];
  modules: ModuleData[];
}) {
  const layer = layers.find((item) => item.id === node?.layer);
  const module = modules.find((item) => item.id === node?.moduleId);
  const color = node ? layerPalette[node.layer] ?? layerPalette.ungrouped : undefined;

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={440}
      title={
        <Group gap={8}>
          <span className="legend-dot" style={{ background: color }} />
          <Text fw={600} size="sm">
            节点详情
          </Text>
        </Group>
      }
      styles={{ body: { paddingTop: 8 } }}
    >
      {node ? (
        <div>
          <div className="detail-kicker" style={{ marginBottom: 8 }}>
            {layer ? `${layer.index} · ${layer.label}` : node.layer}
            {module ? ` / ${module.index}` : ''}
          </div>
          <Text className="mono" size="lg" fw={600} style={{ wordBreak: 'break-word' }}>
            {node.label}
          </Text>
          <Text size="sm" c="dimmed" mt={6} style={{ lineHeight: 1.7 }}>
            {node.subtitle}
          </Text>
          {layer ? (
            <Text size="xs" c="dimmed" mt={10}>
              {layer.description}
            </Text>
          ) : null}

          <Divider my="md" />
          <Text className="side-title">依赖 / 边界</Text>
          <div className="chip-row">
            {node.deps.map((dep) => (
              <Badge key={dep} variant="light" color="gray" size="sm">
                {dep}
              </Badge>
            ))}
          </div>

          <Divider my="md" />
          <Text className="side-title">关键源码</Text>
          <div style={{ display: 'grid', gap: 8 }}>
            {node.paths.map((path) => (
              <PathRef key={path} path={path} />
            ))}
          </div>

          {module ? (
            <>
              <Divider my="md" />
              <Button
                component={Link}
                to={`/modules/${module.id}`}
                onClick={onClose}
                variant="light"
                rightSection={<IconArrowRight size={15} />}
                fullWidth
              >
                打开模块详情 · {module.title}
              </Button>
            </>
          ) : null}

          <SimpleGrid cols={2} mt="md" spacing="xs">
            <div>
              <Text className="side-title" mb={4}>
                源码链接
              </Text>
              <Text size="xs" c="dimmed">
                固定 commit b5c46a20a
              </Text>
            </div>
          </SimpleGrid>
        </div>
      ) : null}
    </Drawer>
  );
}
