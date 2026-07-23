import mongoose from 'mongoose';
import { PREMIUM_PLANS } from '../config/constants.js';

const premiumServiceSchema = new mongoose.Schema(
  {
    tool: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tool',
      required: true,
      unique: true,
    },
    planName: {
      type: String,
      enum: PREMIUM_PLANS,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      maxlength: 500,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

premiumServiceSchema.index({ isActive: 1, priority: -1 });

export const PremiumService = mongoose.model('PremiumService', premiumServiceSchema);

export default PremiumService;
