import mongoose from 'mongoose';

const SiteBannerSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'top-banner',
    },
    enabled: { type: Boolean, default: false },
    text: { type: String, trim: true, maxlength: 160, default: '' },
    couponCode: { type: String, trim: true, uppercase: true, maxlength: 32, default: '' },
    linkHref: { type: String, trim: true, maxlength: 200, default: '' },
    linkLabel: { type: String, trim: true, maxlength: 40, default: '' },
  },
  { timestamps: true }
);

export default mongoose.models.SiteBanner ||
  mongoose.model('SiteBanner', SiteBannerSchema);
