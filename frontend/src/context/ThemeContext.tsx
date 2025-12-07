// 主题上下文

import React, { createContext, useState, useEffect, useContext } from 'react';
import { ConfigProvider, theme } from 'antd';

// 主题类型
type ThemeMode = 'light' | 'dark' | 'system';

// 主题上下文类型
interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

// 创建主题上下文
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// 主题配置
const lightTheme = {
  algorithm: theme.defaultAlgorithm,
};

const darkTheme = {
  algorithm: theme.darkAlgorithm,
};

// 主题提供者组件
interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // 从localStorage获取主题模式，默认为system
  const [mode, setMode] = useState<ThemeMode>(() => {
    const savedMode = localStorage.getItem('themeMode') as ThemeMode;
    return savedMode || 'system';
  });

  // 检测系统主题
  const [systemDark, setSystemDark] = useState(false);

  // 监听系统主题变化
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
      setSystemDark(mediaQuery.matches);
    };

    // 初始检查
    handleChange();
    
    // 添加监听
    mediaQuery.addEventListener('change', handleChange);
    
    // 清理
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // 保存主题模式到localStorage
  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  // 计算当前是否为深色主题
  const isDark = mode === 'dark' || (mode === 'system' && systemDark);

  // 提供主题上下文值
  const contextValue: ThemeContextType = {
    mode,
    setMode,
    isDark,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      <ConfigProvider
        theme={isDark ? darkTheme : lightTheme}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

// 自定义Hook，用于使用主题上下文
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
