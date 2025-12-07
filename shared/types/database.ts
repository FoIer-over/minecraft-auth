// 共享数据库类型定义

// 用户表
export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
  is_admin: boolean;
}

// 角色表
export interface Role {
  id: number;
  name: string;
  description: string;
  created_at: Date;
  updated_at: Date;
}

// 用户角色关联表
export interface UserRole {
  user_id: number;
  role_id: number;
}

// 皮肤表
export interface Skin {
  id: number;
  user_id: number;
  name: string;
  filename: string;
  type: 'steve' | 'alex';
  is_public: boolean;
  is_approved: boolean;
  created_at: Date;
  updated_at: Date;
}

// 披风表
export interface Cape {
  id: number;
  user_id: number;
  name: string;
  filename: string;
  is_public: boolean;
  is_approved: boolean;
  created_at: Date;
  updated_at: Date;
}

// 角色皮肤关联表
export interface PlayerSkin {
  id: number;
  player_name: string;
  skin_id: number;
  cape_id: number | null;
  created_at: Date;
  updated_at: Date;
}

// 日志表
export interface Log {
  id: number;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  metadata: Record<string, any>;
  created_at: Date;
}

// 配置表
export interface Config {
  key: string;
  value: any;
  updated_at: Date;
}