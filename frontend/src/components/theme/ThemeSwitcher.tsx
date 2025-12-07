// 主题切换组件

import React from 'react';
import { Select, Space, Tooltip } from 'antd';
import {
  BulbOutlined,
  BulbFilled,
  CloudOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';

const { Option } = Select;

const ThemeSwitcher: React.FC = () => {
  const { mode, setMode } = useTheme();

  // 主题选项
  const themeOptions = [
    {
      value: 'light',
      label: '亮色',
      icon: <BulbOutlined />,
    },
    {
      value: 'dark',
      label: '暗色',
      icon: <BulbFilled />,
    },
    {
      value: 'system',
      label: '跟随系统',
      icon: <CloudOutlined />,
    },
  ];

  // 处理主题切换
  const handleThemeChange = (value: string) => {
    setMode(value as 'light' | 'dark' | 'system');
  };

  return (
    <Tooltip title="切换主题">
      <Space>
        <Select
          value={mode}
          onChange={handleThemeChange}
          style={{ width: 150 }}
          size="small"
        >
          {themeOptions.map((option) => (
            <Option key={option.value} value={option.value}>
              <Space>
                {option.icon}
                {option.label}
              </Space>
            </Option>
          ))}
        </Select>
      </Space>
    </Tooltip>
  );
};

export default ThemeSwitcher;