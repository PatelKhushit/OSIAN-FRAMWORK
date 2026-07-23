import { Tool } from '../models/Tool.js';
import { Category } from '../models/Category.js';
import { parsePagination, buildPaginationMeta } from '../utils/pagination.js';

const SORT_SPECS = {
  popularity: { viewCount: -1 },
  alphabetical: { name: 1 },
  newest: { createdAt: -1 },
  rating: { avgRating: -1 },
};

function splitCsv(value) {
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function findTools(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  let projection = null;
  let sortSpec = SORT_SPECS.popularity;

  const searchText = (query.search || query.q || '').trim();
  if (searchText) {
    filter.$text = { $search: searchText };
    projection = { score: { $meta: 'textScore' } };
    sortSpec = { score: { $meta: 'textScore' } };
  }

  if (query.category) {
    const category = await Category.findOne({ slug: query.category }).select('_id');
    // Unknown slug intentionally filters to zero results rather than erroring.
    filter.category = category ? category._id : null;
  }

  if (query.tags) {
    const tags = splitCsv(query.tags).map((t) => t.toLowerCase());
    if (tags.length) filter.tags = { $in: tags };
  }

  if (query.pricingType) {
    const values = splitCsv(query.pricingType);
    if (values.length) filter.pricingType = { $in: values };
  }

  if (query.sourceType) {
    const values = splitCsv(query.sourceType);
    if (values.length) filter.sourceType = { $in: values };
  }

  if (query.premium === 'true') {
    filter.isPremiumListing = true;
  }

  // An explicit sort always overrides textScore relevance ordering.
  if (query.sort && SORT_SPECS[query.sort]) {
    sortSpec = SORT_SPECS[query.sort];
  }

  const [data, totalItems] = await Promise.all([
    Tool.find(filter, projection).sort(sortSpec).skip(skip).limit(limit).populate('category', 'name slug'),
    Tool.countDocuments(filter),
  ]);

  return { data, pagination: buildPaginationMeta({ page, limit, totalItems }) };
}

export async function syncCategoryToolCount(categoryId) {
  if (!categoryId) return;
  const count = await Tool.countDocuments({ category: categoryId });
  await Category.updateOne({ _id: categoryId }, { $set: { toolCount: count } });
}

export default { findTools, syncCategoryToolCount };
