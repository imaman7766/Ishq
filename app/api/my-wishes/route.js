import { NextResponse } from 'next/server';
import { getSession } from '../../../lib/auth';
import { connectDB } from '../../../lib/mongodb';
import Wish from '../../../models/Wish';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const docs = await Wish.find({ ownerId: session.userId })
      .sort({ createdAt: -1 })
      .lean();

    const wishes = docs.map((w) => ({
      id: String(w._id),
      slug: w.slug,
      templateSlug: w.templateSlug || 'signature-birthday-wish',
      occasion: w.occasion || 'birthday',
      title: w.customData?.headline || w.config?.welcomeTitle || 'Special Wish',
      recipientName: w.customData?.recipientName || w.config?.partnerName || 'Someone special',
      createdAt: w.createdAt || null,
      url: `/wish/${w.slug}`,
    }));

    return NextResponse.json({ ok: true, wishes });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('GET /api/my-wishes error:', err);
    return NextResponse.json({ error: '...' }, { status: 500 });
  }
}