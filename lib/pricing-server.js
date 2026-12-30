import TemplateSetting from '@/models/TemplateSetting';
import Coupon from '@/models/Coupon';
import { GIFT_TEMPLATES } from '@/data/catalog';

export async function getAuthoritativeTemplatePrice(slug) {
  const base = GIFT_TEMPLATES.find((t) => t.slug === slug);
  if (!base) return null;

  const override = await TemplateSetting.findOne({ slug }).lean();
  const status = override?.status ?? base.status;
  if (status !== 'live') return null;

  const priceINR = Number(override?.priceINR ?? base.priceINR ?? 0);
  if (!Number.isFinite(priceINR) || priceINR <= 0) return null;

  return { slug, title: base.title, priceINR: Math.round(priceINR) };
}

export async function computeCouponDiscount(rawCode, basePriceINR) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { coupon: null, discountINR: 0, error: null };

  const coupon = await Coupon.findOne({ code, active: true }).lean();
  if (!coupon) return { coupon: null, discountINR: 0, error: 'Invalid or inactive coupon code.' };

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { coupon: null, discountINR: 0, error: 'This coupon has expired.' };
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return { coupon: null, discountINR: 0, error: 'Coupon usage limit reached.' };
  }
  if (coupon.minOrderINR && basePriceINR < coupon.minOrderINR) {
    return {
      coupon: null,
      discountINR: 0,
      error: `Minimum order ₹${coupon.minOrderINR} required for this coupon.`,
    };
  }

  let discountINR = 0;
  if (coupon.discountType === 'percent') {
    discountINR = Math.round((basePriceINR * Number(coupon.value || 0)) / 100);
  } else {
    discountINR = Math.round(Number(coupon.value || 0));
  }

  // Razorpay min payable = ₹1 (100 paise)
  discountINR = Math.max(0, Math.min(discountINR, basePriceINR - 1));
  return { coupon, discountINR, error: null };
}