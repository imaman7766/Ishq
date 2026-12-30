import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin';
import { connectDB } from '../../../../lib/mongodb';
import Wish from '../../../../models/Wish';

export async function GET(req) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit')) || 50));

    // Select safe metadata only — never expose customData / passcodes
    const docs = await Wish.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('slug templateSlug occasion title recipientName config.partnerName config.senderName createdAt')
      .lean();

    const wishes = docs.map((w) => ({
      id: String(w._id),
      slug: w.slug,
      templateSlug: w.templateSlug || 'signature-birthday-wish',
      occasion: w.occasion || 'birthday',
      title: w.title || `Wish for ${w.recipientName || w.config?.partnerName || 'Special Someone'}`,
      recipientName: w.recipientName || w.config?.partnerName || '-',
      senderName: w.config?.senderName || '-',
      createdAt: w.createdAt || null,
      url: `/wish/${w.slug}`,
    }));

    return NextResponse.json({ ok: true, wishes });
  } catch (err) {
    console.error('GET /api/admin/wishes error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}