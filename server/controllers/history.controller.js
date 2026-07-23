import { Log } from '../models/Log.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const getHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);

  const basePipeline = [
    { $match: { user: req.user._id, action: LOG_ACTIONS.TOOL_VISIT, hiddenFromHistory: false, targetId: { $ne: null } } },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$targetId', lastVisitedAt: { $first: '$createdAt' } } },
    { $project: { _id: 0, toolId: '$_id', lastVisitedAt: 1 } },
    { $sort: { lastVisitedAt: -1 } },
  ];

  const [rows, countRows] = await Promise.all([
    Log.aggregate([...basePipeline, { $skip: skip }, { $limit: limit }]),
    Log.aggregate([...basePipeline, { $count: 'total' }]),
  ]);

  const totalItems = countRows[0]?.total || 0;

  const populated = await Log.populate(rows, {
    path: 'toolId',
    model: 'Tool',
    select: 'name slug shortDescription logoUrl pricingType',
  });

  const data = populated.filter((row) => row.toolId).map((row) => ({ tool: row.toolId, lastVisitedAt: row.lastVisitedAt }));

  res.json({ success: true, data, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const clearHistory = asyncHandler(async (req, res) => {
  await Log.updateMany({ user: req.user._id, action: LOG_ACTIONS.TOOL_VISIT }, { $set: { hiddenFromHistory: true } });
  res.json({ success: true, message: 'History cleared' });
});

export default { getHistory, clearHistory };
