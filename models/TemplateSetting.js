import mongoose from 'mongoose';

const TemplateSettingSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    priceINR: {
      type: Number,
      min: 0,
      default: null,
    },
    originalPriceINR: {
      type: Number,
      min: 0,
      default: null,
    },
    status: {
      type: String,
      enum: ['live', 'coming_soon'],
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: null,
    },
    sortOrder: {
      type: Number,
      min: 0,
      max: 9999,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.models.TemplateSetting ||
  mongoose.model('TemplateSetting', TemplateSettingSchema);
