// Yggdrasil会话服务器API实现

import express from 'express';
import { db } from '../utils/database';
import { logger } from '../logger/logger';

const router = express.Router();

// 获取角色属性
router.get('/session/minecraft/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const unsigned = req.query.unsigned === 'true';

    if (!id) {
      return res.status(400).json({ error: '缺少角色ID' });
    }

    // 查找角色
    const playerName = id; // 简化处理，实际应用中应转换ID
    const playerSkin = await db.getPlayerSkinByName(playerName);
    
    if (!playerSkin) {
      return res.status(404).json({ error: '角色不存在' });
    }

    // 获取皮肤信息
    const skin = await db.getSkinById(playerSkin.skin_id);
    if (!skin) {
      return res.status(404).json({ error: '皮肤不存在' });
    }

    // 获取披风信息（如果有）
    let cape = null;
    if (playerSkin.cape_id) {
      cape = await db.getCapeById(playerSkin.cape_id);
    }

    // 构建响应
    const response = {
      id: id.padStart(32, '0'),
      name: playerName,
      properties: [
        {
          name: 'textures',
          value: Buffer.from(JSON.stringify({
            timestamp: Date.now(),
            profileId: id.padStart(32, '0'),
            profileName: playerName,
            isPublic: true,
            textures: {
              SKIN: {
                url: `${req.protocol}://${req.get('host')}/skins/${skin.filename}`,
                metadata: {
                  model: skin.type
                }
              },
              ...(cape ? {
                CAPE: {
                  url: `${req.protocol}://${req.get('host')}/capes/${cape.filename}`
                }
              } : {})
            }
          })).toString('base64'),
          ...(unsigned ? {} : {
            signature: '' // 实际应用中应添加签名
          })
        }
      ]
    };

    logger.info('获取角色属性成功', { playerName });
    res.json(response);
  } catch (error) {
    logger.error('获取角色属性失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 连接服务器
router.post('/session/minecraft/join', async (req, res) => {
  try {
    const { accessToken, selectedProfile, serverId } = req.body;

    if (!accessToken || !selectedProfile || !serverId) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 简化处理，实际应用中应验证accessToken
    logger.info('玩家连接服务器', {
      selectedProfile: selectedProfile.name,
      serverId
    });

    // 连接成功返回空对象
    res.json({});
  } catch (error) {
    logger.error('玩家连接服务器失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 检查服务器会话
router.post('/session/minecraft/hasJoined', async (req, res) => {
  try {
    const { username, serverId, ip } = req.query;
    const unsigned = req.query.unsigned === 'true';

    if (!username || !serverId) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    // 查找角色
    const playerSkin = await db.getPlayerSkinByName(username as string);
    if (!playerSkin) {
      return res.status(204).send(); // 角色不存在，返回204 No Content
    }

    // 获取皮肤信息
    const skin = await db.getSkinById(playerSkin.skin_id);
    if (!skin) {
      return res.status(204).send();
    }

    // 获取披风信息（如果有）
    let cape = null;
    if (playerSkin.cape_id) {
      cape = await db.getCapeById(playerSkin.cape_id);
    }

    // 构建响应
    const response = {
      id: (username as string).padStart(32, '0'),
      name: username,
      properties: [
        {
          name: 'textures',
          value: Buffer.from(JSON.stringify({
            timestamp: Date.now(),
            profileId: (username as string).padStart(32, '0'),
            profileName: username,
            isPublic: true,
            textures: {
              SKIN: {
                url: `${req.protocol}://${req.get('host')}/skins/${skin.filename}`,
                metadata: {
                  model: skin.type
                }
              },
              ...(cape ? {
                CAPE: {
                  url: `${req.protocol}://${req.get('host')}/capes/${cape.filename}`
                }
              } : {})
            }
          })).toString('base64'),
          ...(unsigned ? {} : {
            signature: '' // 实际应用中应添加签名
          })
        }
      ]
    };

    logger.info('检查服务器会话成功', { username });
    res.json(response);
  } catch (error) {
    logger.error('检查服务器会话失败', { error: (error as Error).message });
    res.status(500).json({ error: '服务器内部错误' });
  }
});

export default router;