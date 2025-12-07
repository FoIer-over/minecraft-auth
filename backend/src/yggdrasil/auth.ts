// Yggdrasil认证API实现

import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { db } from '../utils/database';
import { logger } from '../logger/logger';

const router = express.Router();

// JWT配置
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ? parseInt(process.env.JWT_EXPIRES_IN) : 3600; // 1小时（秒）
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN ? parseInt(process.env.REFRESH_TOKEN_EXPIRES_IN) : 604800; // 7天（秒）

// 存储刷新令牌（实际应用中应存储在数据库中）
const refreshTokens = new Map<string, { userId: number; expiresAt: number }>();

// 生成JWT令牌
const generateToken = (userId: number, isRefreshToken: boolean = false) => {
  const options: jwt.SignOptions = {
    expiresIn: isRefreshToken ? REFRESH_TOKEN_EXPIRES_IN : JWT_EXPIRES_IN,
  };
  return jwt.sign({ userId }, JWT_SECRET as string, options);
};

// 验证JWT令牌
const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number };
  } catch (error) {
    return null;
  }
};

// 用户认证
router.post('/authenticate', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    // 查找用户
    const user = await db.getUserByUsername(username);
    if (!user || !user.is_active) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    // 生成访问令牌和刷新令牌
    const accessToken = generateToken(user.id);
    const refreshToken = generateToken(user.id, true);

    // 存储刷新令牌
    refreshTokens.set(refreshToken, {
      userId: user.id,
      expiresAt: Date.now() + REFRESH_TOKEN_EXPIRES_IN * 1000,
    });

    logger.info('用户认证成功', { userId: user.id, username: user.username });

    res.json({
      accessToken,
      clientToken: req.body.clientToken || 'unknown-client',
      availableProfiles: [
        {
          id: user.id.toString().padStart(32, '0'),
          name: user.username,
        },
      ],
      selectedProfile: {
        id: user.id.toString().padStart(32, '0'),
        name: user.username,
      },
    });
  } catch (error) {
    logger.error('认证失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 刷新访问令牌
router.post('/refresh', async (req, res) => {
  try {
    const { accessToken, clientToken, selectedProfile } = req.body;

    if (!accessToken || !clientToken) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 验证刷新令牌
    const payload = verifyToken(accessToken);
    if (!payload) {
      return res.status(401).json({ error: '无效的刷新令牌' });
    }

    // 检查刷新令牌是否存在
    const refreshTokenData = refreshTokens.get(accessToken);
    if (!refreshTokenData || refreshTokenData.expiresAt < Date.now()) {
      return res.status(401).json({ error: '刷新令牌已过期或无效' });
    }

    // 生成新的访问令牌
    const newAccessToken = generateToken(payload.userId);

    logger.info('访问令牌刷新成功', { userId: payload.userId });

    res.json({
      accessToken: newAccessToken,
      clientToken,
      selectedProfile,
    });
  } catch (error) {
    logger.error('刷新令牌失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 验证访问令牌
router.post('/validate', async (req, res) => {
  try {
    const { accessToken, clientToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: '缺少访问令牌' });
    }

    // 验证访问令牌
    const payload = verifyToken(accessToken);
    if (!payload) {
      return res.status(401).json({ error: '无效的访问令牌' });
    }

    // 检查用户是否存在且活跃
    const user = await db.getUserById(payload.userId);
    if (!user || !user.is_active) {
      return res.status(401).json({ error: '用户不存在或已禁用' });
    }

    logger.info('访问令牌验证成功', { userId: payload.userId });

    // 验证成功返回空对象
    res.json({});
  } catch (error) {
    logger.error('验证访问令牌失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 使访问令牌失效
router.post('/invalidate', async (req, res) => {
  try {
    const { accessToken, clientToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: '缺少访问令牌' });
    }

    // 验证访问令牌
    const payload = verifyToken(accessToken);
    if (payload) {
      // 从内存中移除刷新令牌（实际应用中应从数据库中移除）
      refreshTokens.forEach((value, token) => {
        if (value.userId === payload.userId) {
          refreshTokens.delete(token);
        }
      });

      logger.info('访问令牌失效成功', { userId: payload.userId });
    }

    // 无论令牌是否有效，都返回空对象
    res.json({});
  } catch (error) {
    logger.error('使访问令牌失效失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 登出用户
router.post('/signout', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    // 查找用户
    const user = await db.getUserByUsername(username);
    if (!user) {
      // 用户名不存在，仍返回成功
      return res.json({});
    }

    // 验证密码
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (passwordMatch) {
      // 移除所有该用户的刷新令牌
      refreshTokens.forEach((value, token) => {
        if (value.userId === user.id) {
          refreshTokens.delete(token);
        }
      });

      logger.info('用户登出成功', { userId: user.id, username: user.username });
    }

    // 无论密码是否正确，都返回空对象
    res.json({});
  } catch (error) {
    logger.error('用户登出失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

export default router;
