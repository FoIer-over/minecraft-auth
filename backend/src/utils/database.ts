// 简单的内存数据库服务，用于开发和测试
// 后续可以替换为SQLite或其他数据库

import { User, Role, UserRole, Skin, Cape, PlayerSkin, Log, Config } from '../../../shared/types/database';

class Database {
  private users: Map<number, User> = new Map();
  private roles: Map<number, Role> = new Map();
  private userRoles: Map<string, UserRole> = new Map();
  private skins: Map<number, Skin> = new Map();
  private capes: Map<number, Cape> = new Map();
  private playerSkins: Map<number, PlayerSkin> = new Map();
  private logs: Map<number, Log> = new Map();
  private configs: Map<string, Config> = new Map();

  private userCounter = 1;
  private roleCounter = 1;
  private skinCounter = 1;
  private capeCounter = 1;
  private playerSkinCounter = 1;
  private logCounter = 1;

  // 用户相关方法
  async createUser(user: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    const now = new Date();
    const newUser: User = {
      ...user,
      id: this.userCounter++,
      created_at: now,
      updated_at: now,
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async getUserById(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser: User = {
      ...user,
      ...updates,
      updated_at: new Date(),
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // 角色相关方法
  async createRole(role: Omit<Role, 'id' | 'created_at' | 'updated_at'>): Promise<Role> {
    const now = new Date();
    const newRole: Role = {
      ...role,
      id: this.roleCounter++,
      created_at: now,
      updated_at: now,
    };
    this.roles.set(newRole.id, newRole);
    return newRole;
  }

  async getRoleById(id: number): Promise<Role | undefined> {
    return this.roles.get(id);
  }

  async getAllRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  // 用户角色关联方法
  async addUserRole(userRole: UserRole): Promise<UserRole> {
    const key = `${userRole.user_id}:${userRole.role_id}`;
    this.userRoles.set(key, userRole);
    return userRole;
  }

  async removeUserRole(user_id: number, role_id: number): Promise<void> {
    const key = `${user_id}:${role_id}`;
    this.userRoles.delete(key);
  }

  async getUserRoles(user_id: number): Promise<Role[]> {
    const roleIds = Array.from(this.userRoles.values())
      .filter(ur => ur.user_id === user_id)
      .map(ur => ur.role_id);
    return roleIds.map(roleId => this.roles.get(roleId)).filter((r): r is Role => r !== undefined);
  }

  // 皮肤相关方法
  async createSkin(skin: Omit<Skin, 'id' | 'created_at' | 'updated_at'>): Promise<Skin> {
    const now = new Date();
    const newSkin: Skin = {
      ...skin,
      id: this.skinCounter++,
      created_at: now,
      updated_at: now,
    };
    this.skins.set(newSkin.id, newSkin);
    return newSkin;
  }

  async getSkinById(id: number): Promise<Skin | undefined> {
    return this.skins.get(id);
  }

  async getUserSkins(user_id: number): Promise<Skin[]> {
    return Array.from(this.skins.values()).filter(skin => skin.user_id === user_id);
  }

  async getPublicSkins(): Promise<Skin[]> {
    return Array.from(this.skins.values()).filter(skin => skin.is_public && skin.is_approved);
  }

  async updateSkin(id: number, updates: Partial<Skin>): Promise<Skin | undefined> {
    const skin = this.skins.get(id);
    if (!skin) return undefined;

    const updatedSkin: Skin = {
      ...skin,
      ...updates,
      updated_at: new Date(),
    };
    this.skins.set(id, updatedSkin);
    return updatedSkin;
  }

  // 披风相关方法
  async createCape(cape: Omit<Cape, 'id' | 'created_at' | 'updated_at'>): Promise<Cape> {
    const now = new Date();
    const newCape: Cape = {
      ...cape,
      id: this.capeCounter++,
      created_at: now,
      updated_at: now,
    };
    this.capes.set(newCape.id, newCape);
    return newCape;
  }

  async getCapeById(id: number): Promise<Cape | undefined> {
    return this.capes.get(id);
  }

  async getUserCapes(user_id: number): Promise<Cape[]> {
    return Array.from(this.capes.values()).filter(cape => cape.user_id === user_id);
  }

  async getPublicCapes(): Promise<Cape[]> {
    return Array.from(this.capes.values()).filter(cape => cape.is_public && cape.is_approved);
  }

  async updateCape(id: number, updates: Partial<Cape>): Promise<Cape | undefined> {
    const cape = this.capes.get(id);
    if (!cape) return undefined;

    const updatedCape: Cape = {
      ...cape,
      ...updates,
      updated_at: new Date(),
    };
    this.capes.set(id, updatedCape);
    return updatedCape;
  }

  // 角色皮肤关联方法
  async createPlayerSkin(playerSkin: Omit<PlayerSkin, 'id' | 'created_at' | 'updated_at'>): Promise<PlayerSkin> {
    const now = new Date();
    const newPlayerSkin: PlayerSkin = {
      ...playerSkin,
      id: this.playerSkinCounter++,
      created_at: now,
      updated_at: now,
    };
    this.playerSkins.set(newPlayerSkin.id, newPlayerSkin);
    return newPlayerSkin;
  }

  async getPlayerSkinByName(player_name: string): Promise<PlayerSkin | undefined> {
    return Array.from(this.playerSkins.values()).find(ps => ps.player_name === player_name);
  }

  async updatePlayerSkin(player_name: string, updates: Partial<PlayerSkin>): Promise<PlayerSkin | undefined> {
    const playerSkin = await this.getPlayerSkinByName(player_name);
    if (!playerSkin) return undefined;

    const updatedPlayerSkin: PlayerSkin = {
      ...playerSkin,
      ...updates,
      updated_at: new Date(),
    };
    this.playerSkins.set(updatedPlayerSkin.id, updatedPlayerSkin);
    return updatedPlayerSkin;
  }

  // 日志相关方法
  async createLog(log: Omit<Log, 'id' | 'created_at'>): Promise<Log> {
    const now = new Date();
    const newLog: Log = {
      ...log,
      id: this.logCounter++,
      created_at: now,
    };
    this.logs.set(newLog.id, newLog);
    return newLog;
  }

  async getLogs(limit: number = 100, offset: number = 0): Promise<Log[]> {
    return Array.from(this.logs.values())
      .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
      .slice(offset, offset + limit);
  }

  // 配置相关方法
  async setConfig(key: string, value: any): Promise<Config> {
    const now = new Date();
    const config: Config = {
      key,
      value,
      updated_at: now,
    };
    this.configs.set(key, config);
    return config;
  }

  async getConfig(key: string): Promise<Config | undefined> {
    return this.configs.get(key);
  }

  async getAllConfigs(): Promise<Config[]> {
    return Array.from(this.configs.values());
  }
}

export const db = new Database();
