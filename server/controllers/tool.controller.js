import { Tool } from '../models/Tool.js';
import { Category } from '../models/Category.js';
import { Favorite } from '../models/Favorite.js';
import { Review } from '../models/Review.js';
import { PremiumService } from '../models/PremiumService.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { findTools, syncCategoryToolCount } from '../services/tool.service.js';
import { writeLog } from '../services/log.service.js';

export const listTools = asyncHandler(async (req, res) => {
  const { data, pagination } = await findTools(req.query);
  res.json({ success: true, data, pagination });
});

export const getToolBySlug = asyncHandler(async (req, res) => {
  const tool = await Tool.findOne({ slug: req.params.slug }).populate('category', 'name slug');
  if (!tool) throw ApiError.notFound('Tool not found');
  res.json({ success: true, data: tool });
});

export const visitTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.id);
  if (!tool) throw ApiError.notFound('Tool not found');

  tool.clickCount += 1;
  await tool.save();

  if (req.user) {
    await writeLog({
      action: LOG_ACTIONS.TOOL_VISIT,
      user: req.user._id,
      req,
      targetType: 'Tool',
      targetId: tool._id,
      message: tool.name,
    });
  }

  res.json({ success: true, data: { link: tool.link } });
});

export const createTool = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.category);
  if (!category) throw ApiError.badRequest('Category not found');

  const tool = await Tool.create({ ...req.body, createdBy: req.user._id });
  await syncCategoryToolCount(category._id);
  await writeLog({ action: LOG_ACTIONS.TOOL_CREATE, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: tool.name });

  res.status(201).json({ success: true, data: tool });
});

const UPDATABLE_FIELDS = ['name', 'description', 'shortDescription', 'link', 'logoUrl', 'category', 'tags', 'pricingType', 'sourceType', 'isFeatured'];

export const updateTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.id);
  if (!tool) throw ApiError.notFound('Tool not found');

  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) throw ApiError.badRequest('Category not found');
  }

  const previousCategoryId = tool.category;

  for (const field of UPDATABLE_FIELDS) {
    if (req.body[field] !== undefined) tool[field] = req.body[field];
  }

  await tool.save();

  if (!previousCategoryId.equals(tool.category)) {
    await syncCategoryToolCount(previousCategoryId);
    await syncCategoryToolCount(tool.category);
  }

  await writeLog({ action: LOG_ACTIONS.TOOL_UPDATE, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: tool.name });

  res.json({ success: true, data: tool });
});

export const deleteTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.id);
  if (!tool) throw ApiError.notFound('Tool not found');

  await Promise.all([
    Favorite.deleteMany({ tool: tool._id }),
    Review.deleteMany({ tool: tool._id }),
    PremiumService.deleteMany({ tool: tool._id }),
  ]);

  const categoryId = tool.category;
  await tool.deleteOne();
  await syncCategoryToolCount(categoryId);

  await writeLog({ action: LOG_ACTIONS.TOOL_DELETE, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: tool.name });

  res.json({ success: true, message: 'Tool deleted' });
});

export default { listTools, getToolBySlug, visitTool, createTool, updateTool, deleteTool };
