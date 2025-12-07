// 日志系统配置

import winston from 'winston';
import path from 'path';
import { db } from '../utils/database';

// 日志级别
const logLevel = process.env.LOG_LEVEL || 'info';

// 日志格式
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.json()
);

// 控制台日志格式（更易读）
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    const meta = Object.keys(metadata).length ? JSON.stringify(metadata) : '';
    return `${timestamp} [${level}] ${message} ${meta}`;
  })
);

// 创建日志记录器
const logger = winston.createLogger({
  level: logLevel,
  format: logFormat,
  defaultMeta: { service: 'minecraft-auth' },
  transports: [
    // 错误日志文件
    new winston.transports.File({
      filename: path.join(process.env.LOG_DIR || '../../logs', 'error.log'),
      level: 'error',
      maxsize: 5 * 1024 * 1024, // 5MB
      maxFiles: 5,
    }),
    // 所有日志文件
    new winston.transports.File({
      filename: path.join(process.env.LOG_DIR || '../../logs', 'combined.log'),
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
    }),
    // 控制台输出
    new winston.transports.Console({
      format: consoleFormat,
    }),
  ],
});

// 简化的数据库日志功能，直接使用logger的方法记录到数据库
const logToDatabase = async (
  level: 'debug' | 'info' | 'warn' | 'error',
  message: string,
  metadata: Record<string, any>
) => {
  try {
    await db.createLog({
      level,
      message,
      metadata,
    });
  } catch (error) {
    console.error('Failed to log to database:', error);
  }
};

// 请求日志中间件
import express from 'express';

const requestLogger = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const start = Date.now();
  const { method, url, ip, headers } = req;
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;
    
    logger.info('HTTP Request', {
      method,
      url,
      statusCode,
      duration: `${duration}ms`,
      ip,
      userAgent: headers['user-agent'],
    });
    
    // 异步记录到数据库，不阻塞请求
    logToDatabase('info', 'HTTP Request', {
      method,
      url,
      statusCode,
      duration: `${duration}ms`,
      ip,
      userAgent: headers['user-agent'],
    });
  });
  
  next();
};

// 错误日志中间件
const errorLogger = (err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('HTTP Error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
  });
  
  // 异步记录到数据库，不阻塞请求
  logToDatabase('error', 'HTTP Error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
  });
  
  next(err);
};

export {
  logger,
  requestLogger,
  errorLogger,
};
