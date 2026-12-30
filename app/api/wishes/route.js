import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSession, isSameOrigin } from "../../../lib/auth";
import { connectDB } from "../../../lib/mongodb";
import Order from "../../../models/Order";
import Wish from "../../../models/Wish";
import User from "../../../models/User";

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
  let paidOrder = null;

  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ ok: false, error: "Invalid origin." }, { status: 403 });
    }

    await connectDB();
    const session = await getSession().catch(() => null);
    if (!session?.userId) {
      return NextResponse.json(
        { ok: false, error: "Please log in to create a wish." },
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

    const adminEmails = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const dbUser = await User.findById(session.userId).select("email").lean();
    const isAdmin = adminEmails.includes(String(dbUser?.email || "").toLowerCase());

    if (!isAdmin) {
      const orderId = String(body?.orderId || "").trim();
      if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
        return NextResponse.json(
          { error: "Payment required before creating wish." },
          { status: 402 }
        );
      }

      paidOrder = await Order.findOneAndUpdate(
        {
          _id: orderId,
          ownerId: String(session.userId),
          templateSlug,
          status: "paid",
          consumed: false,
        },
        { $set: { consumed: true } },
        { new: true }
      );

      if (!paidOrder) {
        return NextResponse.json(
          { error: "Valid unused payment order not found." },
          { status: 402 }
        );
      }
    }

    let slug = makeSlug(partnerName);
    while (await Wish.exists({ slug })) {
      slug = makeSlug(partnerName);
    }

    let wish;
    try {
      wish = await Wish.create({
        slug,
        templateSlug,
        ownerId: session.userId,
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
    } catch (createErr) {
      // Wish save fail hua to paid order wapas unlock kar do
      if (paidOrder) {
        await Order.updateOne({ _id: paidOrder._id }, { $set: { consumed: false } }).catch(() => {});
      }
      throw createErr;
    }

    if (paidOrder) {
      await Order.updateOne({ _id: paidOrder._id }, { $set: { wishSlug: wish.slug } });
    }

    return NextResponse.json(
      { ok: true, slug: wish.slug, templateSlug: wish.templateSlug, url: `/wish/${wish.slug}` },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/wishes error:", err);
    return NextResponse.json({ error: "Failed to save wish." }, { status: 500 });
  }
}