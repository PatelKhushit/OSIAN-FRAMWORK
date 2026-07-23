import { Tool } from '../models/Tool.js';
import { Category } from '../models/Category.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegExp } from '../utils/escapeRegExp.js';

// Typeahead needs prefix matching ("sho" -> "Shodan") as the user types.
// $text only matches whole (stemmed) words, so an anchored regex is used
// here instead — the paginated Tool Explorer's `search` param still uses
// $text for full relevance-ranked queries, which is the right tool there.
export const globalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || req.query.search || '').trim();
  if (!q) {
    return res.json({ success: true, data: { tools: [], categories: [] } });
  }

  const prefixPattern = new RegExp(`^${escapeRegExp(q)}`, 'i');

  const [tools, categories] = await Promise.all([
    Tool.find({ $or: [{ name: prefixPattern }, { tags: prefixPattern }] })
      .sort({ viewCount: -1 })
      .limit(8)
      .select('name slug shortDescription pricingType sourceType logoUrl')
      .populate('category', 'name slug'),
    Category.find({ name: prefixPattern, isActive: true }).limit(5).select('name slug icon'),
  ]);

  res.json({ success: true, data: { tools, categories } });
});

export default { globalSearch };
