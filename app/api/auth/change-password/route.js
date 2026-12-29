import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { getSession, isSameOrigin } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function POST(request) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
    }

    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Please log in first.' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (!currentPassword) {
      return NextResponse.json({ error: 'Enter your current password.' }, { status: 400 });
    }
    if (newPassword.length < 6 || newPassword.length > 100) {
      return NextResponse.json(
        { error: 'New password must be between 6 and 100 characters.' },
        { status: 400 }
      );
    }
    if (newPassword !== confirmPassword) {
      return NextResponse.json({ error: 'New passwords do not match.' }, { status: 400 });
    }
    if (newPassword === currentPassword) {
      return NextResponse.json(
        { error: 'New password must be different from current password.' },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findById(session.userId).select('+passwordHash');
    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: 'No password set yet. Use Set Password instead.' },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/auth/change-password error:', err);
    return NextResponse.json({ error: 'Could not update password.' }, { status: 500 });
  }
}