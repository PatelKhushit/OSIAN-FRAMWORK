import { User } from '../models/User.js';
import { Tool } from '../models/Tool.js';
import { Category } from '../models/Category.js';
import { Favorite } from '../models/Favorite.js';
import { Review } from '../models/Review.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

export const getOverview = asyncHandler(async (req, res) => {
  const [
    userCount,
    toolCount,
    categoryCount,
    favoriteCount,
    reviewsByStatus,
    topViewedTools,
    topRatedTools,
    topFavoritedTools,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments({}),
    Tool.countDocuments({}),
    Category.countDocuments({}),
    Favorite.countDocuments({}),
    Review.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Tool.find().sort({ viewCount: -1 }).limit(5).select('name slug viewCount'),
    Tool.find({ reviewCount: { $gt: 0 } }).sort({ avgRating: -1 }).limit(5).select('name slug avgRating reviewCount'),
    Tool.find().sort({ favoriteCount: -1 }).limit(5).select('name slug favoriteCount'),
    User.find().sort({ createdAt: -1 }).limit(5).select('username email role createdAt'),
  ]);

  const reviewStatusCounts = reviewsByStatus.reduce(
    (acc, row) => ({ ...acc, [row._id]: row.count }),
    { pending: 0, approved: 0, rejected: 0 }
  );

  res.json({
    success: true,
    data: {
      totals: { users: userCount, tools: toolCount, categories: categoryCount, favorites: favoriteCount },
      reviewStatusCounts,
      topViewedTools,
      topRatedTools,
      topFavoritedTools,
      recentUsers,
    },
  });
});

const TOOL_SORT_FIELDS = ['viewCount', 'clickCount', 'favoriteCount', 'avgRating', 'reviewCount', 'createdAt'];

export const getToolAnalytics = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const sortField = TOOL_SORT_FIELDS.includes(req.query.sortBy) ? req.query.sortBy : 'viewCount';
  const sortDir = req.query.sortDir === 'asc' ? 1 : -1;

  const [tools, totalItems] = await Promise.all([
    Tool.find()
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limit)
      .populate('category', 'name slug')
      .select('name slug viewCount clickCount favoriteCount avgRating reviewCount category createdAt'),
    Tool.countDocuments({}),
  ]);

  res.json({ success: true, data: tools, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const getUserGrowth = asyncHandler(async (req, res) => {
  const days = Math.min(365, Math.max(7, parseInt(req.query.days, 10) || 30));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const growth = await User.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({ success: true, data: growth.map((row) => ({ date: row._id, count: row.count })) });
});

export default { getOverview, getToolAnalytics, getUserGrowth };
