import { Review } from '../models/Review.js';
import { Tool } from '../models/Tool.js';
import { REVIEW_STATUS, LOG_ACTIONS } from '../config/constants.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';
import { recomputeToolRatingStats } from '../services/review.service.js';
import { writeLog } from '../services/log.service.js';

export const listReviewsForTool = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.toolId).select('_id');
  if (!tool) throw ApiError.notFound('Tool not found');

  const { page, limit, skip } = parsePagination(req.query);
  const filter = { tool: tool._id, status: REVIEW_STATUS.APPROVED };

  const [reviews, totalItems] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'username avatarUrl'),
    Review.countDocuments(filter),
  ]);

  res.json({ success: true, data: reviews, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const createOrUpdateReview = asyncHandler(async (req, res) => {
  const tool = await Tool.findById(req.params.toolId).select('_id');
  if (!tool) throw ApiError.notFound('Tool not found');

  const { rating, comment } = req.body;

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, tool: tool._id },
    { rating, comment: comment || '', status: REVIEW_STATUS.PENDING, moderatedBy: null, moderatedAt: null },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );

  await writeLog({ action: LOG_ACTIONS.REVIEW_CREATE, user: req.user._id, req, targetType: 'Tool', targetId: tool._id, message: `Rating ${rating}` });

  res.status(201).json({ success: true, data: review, message: 'Review submitted for moderation' });
});

export const updateOwnReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');
  if (!review.user.equals(req.user._id)) throw ApiError.forbidden('You can only edit your own review');

  const { rating, comment } = req.body;
  const wasApproved = review.status === REVIEW_STATUS.APPROVED;

  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;
  review.status = REVIEW_STATUS.PENDING;
  review.moderatedBy = null;
  review.moderatedAt = null;

  await review.save();
  if (wasApproved) await recomputeToolRatingStats(review.tool);

  res.json({ success: true, data: review, message: 'Review updated and resubmitted for moderation' });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  const isOwner = review.user.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw ApiError.forbidden('You can only delete your own review');

  const wasApproved = review.status === REVIEW_STATUS.APPROVED;
  const toolId = review.tool;
  await review.deleteOne();
  if (wasApproved) await recomputeToolRatingStats(toolId);

  await writeLog({ action: LOG_ACTIONS.REVIEW_DELETE, user: req.user._id, req, targetType: 'Review', targetId: review._id });

  res.json({ success: true, message: 'Review deleted' });
});

export const listMyReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { user: req.user._id };

  const [reviews, totalItems] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('tool', 'name slug'),
    Review.countDocuments(filter),
  ]);

  res.json({ success: true, data: reviews, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const listAllReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [reviews, totalItems] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'username email').populate('tool', 'name slug'),
    Review.countDocuments(filter),
  ]);

  res.json({ success: true, data: reviews, pagination: buildPaginationMeta({ page, limit, totalItems }) });
});

export const approveReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  review.status = REVIEW_STATUS.APPROVED;
  review.moderatedBy = req.user._id;
  review.moderatedAt = new Date();
  await review.save();
  await recomputeToolRatingStats(review.tool);

  await writeLog({ action: LOG_ACTIONS.REVIEW_APPROVE, user: req.user._id, req, targetType: 'Review', targetId: review._id });

  res.json({ success: true, data: review });
});

export const rejectReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound('Review not found');

  const wasApproved = review.status === REVIEW_STATUS.APPROVED;
  review.status = REVIEW_STATUS.REJECTED;
  review.moderatedBy = req.user._id;
  review.moderatedAt = new Date();
  await review.save();
  if (wasApproved) await recomputeToolRatingStats(review.tool);

  await writeLog({ action: LOG_ACTIONS.REVIEW_REJECT, user: req.user._id, req, targetType: 'Review', targetId: review._id });

  res.json({ success: true, data: review });
});

export default {
  listReviewsForTool,
  createOrUpdateReview,
  updateOwnReview,
  deleteReview,
  listMyReviews,
  listAllReviews,
  approveReview,
  rejectReview,
};
