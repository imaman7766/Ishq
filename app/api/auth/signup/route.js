import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { isSameOrigin, setSessionCookie, signSessionToken } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const rawName = typeof body?.name === 'string' ? body.name.trim() : '';
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawPassword = typeof body?.password === 'string' ? body.password : '';

    if (rawName.length < 2 || rawName.length > 80) {
      return NextResponse.json({ error: 'Please enter a valid name.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(rawEmail) || rawEmail.length > 160) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (rawPassword.length < 6 || rawPassword.length > 128) {
      return NextResponse.json(
        { error: 'Password must be between 6 and 128 characters.' },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: rawEmail }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(rawPassword, 12);
    const user = await User.create({
      name: rawName,
      email: rawEmail,
      passwordHash,
    });

    const token = await signSessionToken(
      { userId: user._id.toString(), email: user.email, name: user.name },
      '30d'
    );

    const response = NextResponse.json(
      { user: { id: user._id.toString(), name: user.name, email: user.email } },
      { status: 201 }
    );
    setSessionCookie(response, token, true);
    return response;
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }
    console.error('Signup error:', err);
    return NextResponse.json({ error: 'Could not create account.' }, { status: 500 });
  }
}