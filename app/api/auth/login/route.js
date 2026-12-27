import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { isSameOrigin, setSessionCookie, signSessionToken } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawPassword = typeof body?.password === 'string' ? body.password : '';
    const rememberMe = Boolean(body?.rememberMe);

    if (!rawEmail || !rawPassword) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email: rawEmail }).select('+passwordHash');
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const match = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!match) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = await signSessionToken(
      { userId: user._id.toString(), email: user.email, name: user.name },
      rememberMe ? '30d' : '1d'
    );

    const response = NextResponse.json({
      user: { id: user._id.toString(), name: user.name, email: user.email },
    });
    setSessionCookie(response, token, rememberMe);
    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Could not log in.' }, { status: 500 });
  }
}