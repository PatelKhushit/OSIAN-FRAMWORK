import { Log } from '../models/Log.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const listLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const { level, action, user, from, to } = req.query;

  const filter = {};
  if (level) filter.level = level;
  if (action) filter.action = action;
  if (user) filter.user = user;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const [logs, totalItems] = await Promise.all([
    Log.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'username email'),
    Log.countDocuments(filter),
  ]);

  res.json({ success: true, data: logs, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const getLogById = asyncHandler(async (req, res) => {
  const log = await Log.findById(req.params.id).populate('user', 'username email');
  if (!log) throw ApiError.notFound('Log not found');
  res.json({ success: true, data: log });
});

export default { listLogs, getLogById };
