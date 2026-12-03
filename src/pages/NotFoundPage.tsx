import { Button } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { CourseHeader } from '../components/CourseLayout';

export function NotFoundPage() {
  return (
    <div className="page">
      <CourseHeader
        eyebrow="404 · NOT FOUND"
        title="这条路径不在本次分析基线里"
        lede="目标模块或流程可能不存在。请从概览、模块索引或源码地图重新进入。"
      />
      <div className="hero-actions">
        <Button component={Link} to="/" leftSection={<IconArrowLeft size={15} />} color="rust">
          返回概览
        </Button>
        <Button component={Link} to="/modules" variant="light" color="gray">
          浏览模块
        </Button>
        <Button component={Link} to="/source-tree" variant="subtle" color="gray">
          源码地图
        </Button>
      </div>
    </div>
  );
}
