import mongoose from 'mongoose';
import { LOG_LEVELS } from '../config/constants.js';

const logSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: LOG_LEVELS,
      default: 'info',
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    message: {
      type: String,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    targetType: {
      type: String,
      default: null,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    ip: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    hiddenFromHistory: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

logSchema.index({ createdAt: -1 });
logSchema.index({ action: 1, createdAt: -1 });
logSchema.index({ user: 1, createdAt: -1 });

export const Log = mongoose.model('Log', logSchema);

export default Log;
