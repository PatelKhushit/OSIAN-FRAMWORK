import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';
import { PRICING_TYPES, SOURCE_TYPES } from '../config/constants.js';

const URL_REGEX = /^https?:\/\/.+/i;

const toolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    shortDescription: {
      type: String,
      maxlength: 160,
      default: '',
    },
    link: {
      type: String,
      required: true,
      match: URL_REGEX,
    },
    logoUrl: {
      type: String,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      set: (tags) => (Array.isArray(tags) ? tags.map((t) => t.trim().toLowerCase()).filter(Boolean) : []),
    },
    pricingType: {
      type: String,
      enum: PRICING_TYPES,
      required: true,
      index: true,
    },
    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      default: 'Website',
      index: true,
    },
    isPremiumListing: {
      type: Boolean,
      default: false,
      index: true,
    },
    viewCount: {
      type: Number,
      default: 0,
      index: true,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    favoriteCount: {
      type: Number,
      default: 0,
    },
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

toolSchema.index({ name: 'text', description: 'text', tags: 'text' }, { weights: { name: 5, tags: 3, description: 1 }, name: 'ToolTextIndex' });
toolSchema.index({ category: 1, pricingType: 1, createdAt: -1 });
toolSchema.index({ createdAt: -1 });
// Supports anchored-prefix regex lookups used by the typeahead search endpoint.
toolSchema.index({ name: 1 });

toolSchema.pre('validate', function generateSlug() {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name);
  }
});

export const Tool = mongoose.model('Tool', toolSchema);

export default Tool;
