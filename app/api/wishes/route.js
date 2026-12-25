import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Wish from "../../../models/Wish";

function makeSlug(partnerName = "love") {
  const clean =
    partnerName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 20) || "wish";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${clean}-${rand}`;
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const partnerName = body?.config?.partnerName?.trim();
    const welcomeTitle = body?.config?.welcomeTitle?.trim();

    if (!partnerName || !welcomeTitle) {
      return NextResponse.json(
        { error: "Partner name and welcome title are required." },
        { status: 400 }
      );
    }

    let slug = makeSlug(partnerName);
    while (await Wish.exists({ slug })) {
      slug = makeSlug(partnerName);
    }

    const wish = await Wish.create({
      slug,
      occasion: body.occasion || "birthday",
      config: {
        welcomeTitle,
        partnerName,
        senderName: body?.config?.senderName?.trim() || "Me",
        balloonWords:
          Array.isArray(body?.config?.balloonWords) &&
          body.config.balloonWords.length === 4
            ? body.config.balloonWords
            : ["You", "are", "my", "Sunshine"],
        reasons: Array.isArray(body?.config?.reasons) ? body.config.reasons : [],
        letterSalutation:
          body?.config?.letterSalutation?.trim() || "Dearest My Love,",
        letterParagraphs: Array.isArray(body?.config?.letterParagraphs)
          ? body.config.letterParagraphs
          : [],
        letterSignature:
          body?.config?.letterSignature?.trim() || "Forever yours, Me ❤️",
        finalHeading:
          body?.config?.finalHeading?.trim() || "I Love You Forever & Always ❤️",
        finalMessage: body?.config?.finalMessage?.trim() || "",
      },
      musicUrl: body.musicUrl?.trim() || "",
      musicVolume:
        typeof body.musicVolume === "number" ? body.musicVolume : 0.45,
      photos: Array.isArray(body.photos) ? body.photos : [],
    });

    return NextResponse.json(
      { ok: true, slug: wish.slug, url: `/wish/${wish.slug}` },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wishes error:", err);
    return NextResponse.json(
      { error: "Failed to save wish." },
      { status: 500 }
    );
  }
}