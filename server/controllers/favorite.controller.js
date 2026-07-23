import { Favorite } from '../models/Favorite.js';
import { Tool } from '../models/Tool.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { writeLog } from '../services/log.service.js';

export const listFavorites = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };

  const [favorites, totalItems] = await Promise.all([
    Favorite.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: 'tool', populate: { path: 'category', select: 'name slug' } }),
    Favorite.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: favorites.map((f) => f.tool).filter(Boolean),
    pagination: buildPaginationMeta({ page, limit, totalItems }),
  });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.toolId);
  if (!tool) throw ApiError.notFound('Tool not found');

  const existing = await Favorite.findOne({ user: req.user._id, tool: tool._id });
  if (existing) throw ApiError.conflict('Tool is already in your favorites');

  await Favorite.create({ user: req.user._id, tool: tool._id });
  tool.favoriteCount += 1;
  await tool.save();

  await writeLog({ action: LOG_ACTIONS.FAVORITE_ADD, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: tool.name });

  res.status(201).json({ success: true, message: 'Added to favorites' });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOneAndDelete({ user: req.user._id, tool: req.params.toolId });
  if (!favorite) throw ApiError.notFound('Favorite not found');

  await Tool.updateOne({ _id: req.params.toolId, favoriteCount: { $gt: 0 } }, { $inc: { favoriteCount: -1 } });

  await writeLog({ action: LOG_ACTIONS.FAVORITE_REMOVE, user: req.user._id, req, targetType: 'Tool', targetId: req.params.toolId });

  res.json({ success: true, message: 'Removed from favorites' });
});

export default { listFavorites, addFavorite, removeFavorite };
