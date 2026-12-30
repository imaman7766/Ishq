import { NextResponse } from 'next/server';
import { getSession } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    await connectDB();
    const user = await User.findById(session.userId).select('+passwordHash').lean();
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        avatar: user.avatar || '',
        hasPassword: Boolean(user.passwordHash),
      },
    });
  } catch (err) {
    if (err?.digest === 'HANGING_PROMISE_REJECTION' || err?.digest === 'DYNAMIC_SERVER_USAGE') {
      throw err;
    }
    console.error('GET /api/auth/me error:', err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}