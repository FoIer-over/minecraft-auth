// 后端主应用入口

import express from 'express';
import path from 'path';
import { setupSecurityMiddleware } from './middleware/security';
import { logger, requestLogger, errorLogger } from './logger/logger';
import authRouter from './yggdrasil/auth';
import sessionserverRouter from './yggdrasil/sessionserver';

const app = express();
const PORT = process.env.PORT || 3000;

// 设置安全中间件
setupSecurityMiddleware(app);

// 设置请求日志中间件
app.use(requestLogger);

// 静态文件服务
app.use('/skins', express.static(path.join(process.env.STORAGE_DIR || '../../storage', 'skins')));
app.use('/capes', express.static(path.join(process.env.STORAGE_DIR || '../../storage', 'capes')));

// Yggdrasil API路由
app.use('/auth', authRouter);
app.use('/sessionserver', sessionserverRouter);

// API状态检查
app.get('/status', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'Minecraft Auth Server', version: '1.0.0' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 错误处理中间件
app.use(errorLogger);
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('未捕获的错误', { error: err.message, stack: err.stack });
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  logger.info(`服务器正在运行，端口：${PORT}`);
  logger.info(`API状态检查：http://localhost:${PORT}/status`);
  logger.info(`Yggdrasil认证API：http://localhost:${PORT}/auth`);
  logger.info(`会话服务器API：http://localhost:${PORT}/sessionserver`);
});

export default app;