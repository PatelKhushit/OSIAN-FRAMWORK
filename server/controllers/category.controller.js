import { Category } from '../models/Category.js';
import { Tool } from '../models/Tool.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { writeLog } from '../services/log.service.js';

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 });
  res.json({ success: true, data: categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) throw ApiError.notFound('Category not found');

  const { page, limit, skip } = parsePagination(req.query);
  const [tools, totalItems] = await Promise.all([
    Tool.find({ category: category._id }).sort({ viewCount: -1 }).skip(skip).limit(limit).populate('category', 'name slug'),
    Tool.countDocuments({ category: category._id }),
  ]);

  res.json({
    success: true,
    data: { category, tools },
    pagination: buildPaginationMeta({ page, limit, totalItems }),
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  await writeLog({
    action: LOG_ACTIONS.CATEGORY_CREATE,
    user: req.user._id,
    req,
    targetType: 'Category',
    targetId: category._id,
    message: `Created category ${category.name}`,
  });
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  const { name, description, icon, order, isActive } = req.body;
  if (name !== undefined) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (order !== undefined) category.order = order;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save();
  await writeLog({ action: LOG_ACTIONS.CATEGORY_UPDATE, user: req.user._id, req, targetType: 'Category', targetId: category._id });
  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found');

  const toolCount = await Tool.countDocuments({ category: category._id });
  if (toolCount > 0) {
    throw ApiError.conflict(`Cannot delete category with ${toolCount} associated tool(s). Reassign or delete them first.`);
  }

  await category.deleteOne();
  await writeLog({
    action: LOG_ACTIONS.CATEGORY_DELETE,
    user: req.user._id,
    req,
    targetType: 'Category',
    targetId: category._id,
    message: `Deleted category ${category.name}`,
  });
  res.json({ success: true, message: 'Category deleted' });
});

export default { listCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory };
