import { Log } from '../models/Log.js';

export async function writeLog({
  level = 'info',
  action,
  message = '',
  user = null,
  targetType = null,
  targetId = null,
  req = null,
  metadata = {},
}) {
  try {
    await Log.create({
      level,
      action,
      message,
      user,
      targetType,
      targetId,
      ip: req?.ip || '',
      userAgent: req?.headers?.['user-agent'] || '',
      metadata,
    });
  } catch (error) {
    console.error('Failed to write log entry:', error.message);
  }
}

export default writeLog;
