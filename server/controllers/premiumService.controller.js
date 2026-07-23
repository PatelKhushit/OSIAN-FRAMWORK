import { PremiumService } from '../models/PremiumService.js';
import { Tool } from '../models/Tool.js';
import { LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { writeLog } from '../services/log.service.js';

export const listActivePremiumServices = asyncHandler(async (req, res) => {
  const now = new Date();
  const services = await PremiumService.find({
    isActive: true,
    $or: [{ endDate: null }, { endDate: { $gte: now } }],
  })
    .sort({ priority: -1, createdAt: -1 })
    .populate({ path: 'tool', populate: { path: 'category', select: 'name slug' } });

  res.json({ success: true, data: services });
});

export const createPremiumService = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.body.tool);
  if (!tool) throw ApiError.badRequest('Tool not found');

  const existing = await PremiumService.findOne({ tool: tool._id });
  if (existing) throw ApiError.conflict('This tool already has a premium listing');

  const service = await PremiumService.create({ ...req.body, createdBy: req.user._id });
  tool.isPremiumListing = true;
  await tool.save();

  await writeLog({ action: LOG_ACTIONS.PREMIUM_CREATE, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: tool.name });

  res.status(201).json({ success: true, data: service });
});

export const updatePremiumService = asyncHandler(async (req, res) => {
  const service = await PremiumService.findById(req.params.id);
  if (!service) throw ApiError.notFound('Premium listing not found');

  const { planName, isActive, startDate, endDate, priority, notes } = req.body;
  if (planName !== undefined) service.planName = planName;
  if (isActive !== undefined) service.isActive = isActive;
  if (startDate !== undefined) service.startDate = startDate;
  if (endDate !== undefined) service.endDate = endDate;
  if (priority !== undefined) service.priority = priority;
  if (notes !== undefined) service.notes = notes;

  await service.save();
  await Tool.updateOne({ _id: service.tool }, { $set: { isPremiumListing: service.isActive } });

  await writeLog({ action: LOG_ACTIONS.PREMIUM_UPDATE, user: req.user._id, req, targetType: 'Tool', targetId: service.tool });

  res.json({ success: true, data: service });
});

export const deletePremiumService = asyncHandler(async (req, res) => {
  const service = await PremiumService.findById(req.params.id);
  if (!service) throw ApiError.notFound('Premium listing not found');

  await service.deleteOne();
  await Tool.updateOne({ _id: service.tool }, { $set: { isPremiumListing: false } });

  await writeLog({ action: LOG_ACTIONS.PREMIUM_DELETE, user: req.user._id, req, targetType: 'Tool', targetId: service.tool });

  res.json({ success: true, message: 'Premium listing removed' });
});

export default { listActivePremiumServices, createPremiumService, updatePremiumService, deletePremiumService };
