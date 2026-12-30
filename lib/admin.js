import { NextResponse } from 'next/server';
import { getSession } from './auth';
import { connectDB } from './mongodb';
import User from '../models/User';

function getAdminEmailSet() {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export async function requireAdmin(req) {
  const adminEmails = getAdminEmailSet();
  if (adminEmails.size === 0) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Admin access is not configured.' },
        { status: 403 }
      ),
    };
  }

  const session = await getSession(req);
  if (!session?.userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  await connectDB();
  const user = await User.findById(session.userId).select('email name').lean();
  const email = user?.email?.trim().toLowerCase();

  if (!email || !adminEmails.has(email)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { ok: true, user: { id: String(user._id), email, name: user.name || '' } };
}