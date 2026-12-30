import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    ownerId: { type: String, required: true, index: true },
    ownerEmail: { type: String, default: '' },
    templateSlug: { type: String, required: true, index: true },
    couponCode: { type: String, default: null },
    originalAmountINR: { type: Number, required: true },
    discountINR: { type: Number, default: 0 },
    amountINR: { type: Number, required: true },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
      index: true,
    },
    consumed: { type: Boolean, default: false, index: true },
    wishSlug: { type: String, default: null },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);