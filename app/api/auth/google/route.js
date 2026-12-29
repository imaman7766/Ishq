import { OAuth2Client } from 'google-auth-library';
import { NextResponse } from 'next/server';
import { isSameOrigin, setSessionCookie, signSessionToken } from '../../../../lib/auth';
import { connectDB } from '../../../../lib/mongodb';
import User from '../../../../models/User';

const client = new OAuth2Client();

export async function POST(request) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
    }

    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId) {
      return NextResponse.json(
        { error: 'Google login is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => null);
    const credential = body?.credential;
    if (typeof credential !== 'string' || credential.length < 20) {
      return NextResponse.json({ error: 'Invalid Google credential.' }, { status: 400 });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload?.email || payload?.email_verified !== true) {
      return NextResponse.json(
        { error: 'Google email could not be verified.' },
        { status: 401 }
      );
    }

    const email = payload.email.trim().toLowerCase();
    const name = (payload.name || email.split('@')[0]).trim().slice(0, 80);
    const avatar =
      typeof payload.picture === 'string' && payload.picture.startsWith('https://')
        ? payload.picture
        : '';

    await connectDB();

    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] }).select('+passwordHash');

    if (user) {
      let changed = false;
      if (!user.googleId) {
        user.googleId = payload.sub;
        changed = true;
      }
      if (!user.emailVerified) {
        user.emailVerified = true;
        changed = true;
      }
      if (!user.avatar && avatar) {
        user.avatar = avatar;
        changed = true;
      }
      if (changed) await user.save();
    } else {
      user = await User.create({
        name,
        email,
        googleId: payload.sub,
        avatar,
        emailVerified: true,
        authProvider: 'google',
      });
    }

    const token = await signSessionToken(
      {
        userId: String(user._id),
        name: user.name,
        email: user.email,
      },
      '30d'
    );

    const response = NextResponse.json({
  ok: true,
  needsPassword: !user.passwordHash,
  user: {
    id: String(user._id),
    name: user.name,
    email: user.email,
    avatar: user.avatar || '',
  },
});

    setSessionCookie(response, token, true);
    return response;
  } catch (err) {
    console.error('POST /api/auth/google error:', err);
    return NextResponse.json({ error: 'Google sign-in failed. Please try again.' }, { status: 401 });
  }
}