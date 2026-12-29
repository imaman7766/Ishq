import { NextResponse } from "next/server";
import { getSession } from "../../../lib/auth";
import { connectDB } from "../../../lib/mongodb";
import Wish from "../../../models/Wish";

function makeSlug(partnerName = "love") {
  const clean =
    String(partnerName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 20) || "wish";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${clean}-${rand}`;
}

function safeString(value, fallback = "", maxLen = 5000) {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : fallback;
}

export async function POST(req) {
  try {
    await connectDB();
    const session = await getSession().catch(() => null);
    if (!session?.userId) {
  return NextResponse.json(
    { ok: false, error: 'Please log in to create a wish.' },
    { status: 401 }
  );
}
    const body = await req.json();

    const templateSlug = safeString(body?.templateSlug, "signature-birthday-wish", 80);
    const rawCustom =
      body?.customData && typeof body.customData === "object" && !Array.isArray(body.customData)
        ? body.customData
        : null;

    const partnerName = safeString(
      body?.config?.partnerName ?? rawCustom?.recipientName,
      "",
      80
    );
    const welcomeTitle = safeString(
      body?.config?.welcomeTitle ?? rawCustom?.headline,
      partnerName ? `Happy Birthday, ${partnerName}` : "",
      160
    );

    if (!partnerName || !welcomeTitle) {
      return NextResponse.json(
        { error: "Recipient name and title are required." },
        { status: 400 }
      );
    }

    let slug = makeSlug(partnerName);
    while (await Wish.exists({ slug })) {
      slug = makeSlug(partnerName);
    }

    const wish = await Wish.create({
      slug,
      templateSlug,
      ownerId: session?.userId || null,
      occasion: safeString(body?.occasion, "birthday", 40),
      customData: rawCustom,
      config: {
        welcomeTitle,
        partnerName,
        senderName: safeString(body?.config?.senderName ?? rawCustom?.senderName, "Me", 80),
        balloonWords:
          Array.isArray(body?.config?.balloonWords) && body.config.balloonWords.length === 4
            ? body.config.balloonWords.map((w) => safeString(w, "", 40))
            : ["You", "are", "my", "Sunshine"],
        reasons: Array.isArray(body?.config?.reasons) ? body.config.reasons : [],
        letterSalutation: safeString(
          body?.config?.letterSalutation ?? rawCustom?.letterSalutation,
          "Dearest My Love,",
          120
        ),
        letterParagraphs: Array.isArray(body?.config?.letterParagraphs)
          ? body.config.letterParagraphs.map((p) => safeString(p, "", 2000))
          : [],
        letterSignature: safeString(
          body?.config?.letterSignature ?? rawCustom?.letterSignOff,
          "Forever yours",
          120
        ),
        finalHeading: safeString(body?.config?.finalHeading, "Happy Birthday", 160),
        finalMessage: safeString(body?.config?.finalMessage, "", 600),
      },
      musicUrl: safeString(body?.musicUrl, "", 500),
      musicVolume: typeof body?.musicVolume === "number" ? body.musicVolume : 0.45,
      photos: Array.isArray(body?.photos) ? body.photos : [],
    });

    return NextResponse.json(
      { ok: true, slug: wish.slug, templateSlug: wish.templateSlug, url: `/wish/${wish.slug}` },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wishes error:", err);
    return NextResponse.json({ error: "Failed to save wish." }, { status: 500 });
  }
}