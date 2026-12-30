import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { isSameOrigin } from '@/lib/auth';
import { getAuthoritativeTemplatePrice, computeCouponDiscount } from '@/lib/pricing-server';

export async function POST(req) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const templateSlug = String(body.templateSlug || '').trim();
  const code = String(body.code || '').trim().toUpperCase();
  if (!templateSlug || !code) {
    return NextResponse.json({ error: 'Template and coupon code required.' }, { status: 400 });
  }

  await connectDB();
  const tpl = await getAuthoritativeTemplatePrice(templateSlug);
  if (!tpl) {
    return NextResponse.json({ error: 'Template not available.' }, { status: 404 });
  }

  const { coupon, discountINR, error } = await computeCouponDiscount(code, tpl.priceINR);
  if (error || !coupon) {
    return NextResponse.json({ error: error || 'Invalid coupon.' }, { status: 400 });
  }

  return NextResponse.json({
    valid: true,
    code: coupon.code,
    basePriceINR: tpl.priceINR,
    discountINR,
    finalAmountINR: tpl.priceINR - discountINR,
  });
}