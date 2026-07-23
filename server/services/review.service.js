import { Review } from '../models/Review.js';
import { Tool } from '../models/Tool.js';
import { REVIEW_STATUS } from '../config/constants.js';

// Recomputed via aggregation (not a running average) so edits, approvals, and
// deletes all stay consistent, while GET /api/tools stays a cheap flat read.
export async function recomputeToolRatingStats(toolId) {
  const [stats] = await Review.aggregate([
    { $match: { tool: toolId, status: REVIEW_STATUS.APPROVED } },
    { $group: { _id: '$tool', avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ]);

  await Tool.updateOne(
    { _id: toolId },
    {
      $set: {
        avgRating: stats ? Math.round(stats.avgRating * 10) / 10 : 0,
        reviewCount: stats ? stats.reviewCount : 0,
      },
    }
  );
}

export default { recomputeToolRatingStats };
