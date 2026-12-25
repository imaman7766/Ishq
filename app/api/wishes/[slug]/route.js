import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/mongodb";
import Wish from "../../../../models/Wish";

export async function GET(_req, context) {
  try {
    await connectDB();
    const { slug } = await context.params;

    const wish = await Wish.findOne({ slug }).lean();
    if (!wish) {
      return NextResponse.json({ error: "Wish not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, wish }, { status: 200 });
  } catch (err) {
    console.error("GET /api/wishes/[slug] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch wish." },
      { status: 500 }
    );
  }
}