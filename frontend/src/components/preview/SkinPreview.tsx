// 3D皮肤预览组件

import React, { useEffect, useRef } from 'react';
import { SkinViewer } from 'skinview3d';

interface SkinPreviewProps {
  skinUrl?: string;
  capeUrl?: string;
  width?: number;
  height?: number;
  autoRotate?: boolean;
}

const SkinPreview: React.FC<SkinPreviewProps> = ({
  skinUrl,
  capeUrl,
  width = 300,
  height = 400,
  autoRotate = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<SkinViewer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 创建canvas元素
    const canvas = document.createElement('canvas');
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(canvas);

    // 初始化SkinViewer
    viewerRef.current = new SkinViewer({
      canvas,
      width,
      height,
      background: 0xffffff,
    });
    
    // 设置自动旋转
    if (viewerRef.current) {
      viewerRef.current.autoRotate = autoRotate;
      viewerRef.current.autoRotateSpeed = 0.5;
    }

    // 清理函数
    return () => {
      viewerRef.current?.dispose();
      canvas.remove();
    };
  }, [width, height]);

  // 更新皮肤
  useEffect(() => {
    if (!viewerRef.current || !skinUrl) return;

    try {
      // 加载皮肤
      viewerRef.current.loadSkin(skinUrl);
    } catch (error) {
      console.error('Failed to load skin:', error);
    }
  }, [skinUrl]);

  // 更新披风
  useEffect(() => {
    if (!viewerRef.current) return;

    try {
      if (capeUrl) {
        // 加载披风
        viewerRef.current.loadCape(capeUrl);
      } else {
        // 移除披风
        viewerRef.current.loadCape(null);
      }
    } catch (error) {
      console.error('Failed to load cape:', error);
    }
  }, [capeUrl]);

  // 控制自动旋转
  useEffect(() => {
    if (!viewerRef.current) return;

    viewerRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  return (
    <div
      ref={containerRef}
      style={{
        width,
        height,
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    />
  );
};

export default SkinPreview;