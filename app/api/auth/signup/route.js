import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'Please continue with Google to create a verified account.' },
    { status: 403 }
  );
}