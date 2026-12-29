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
    const password = typeof body?.password === 'string' ? body.password : '';
    const confirmPassword = typeof body?.confirmPassword === 'string' ? body.confirmPassword : '';

    if (password.length < 6 || password.length > 100) {
      return NextResponse.json(
        { error: 'Password must be between 6 and 100 characters.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(session.userId).select('+passwordHash');
    if (!user) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    if (user.passwordHash) {
      return NextResponse.json(
        { error: 'A password is already set for this account.' },
        { status: 400 }
      );
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('POST /api/auth/set-password error:', err);
    return NextResponse.json({ error: 'Could not save password.' }, { status: 500 });
  }
}