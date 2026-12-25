import mongoose from "mongoose";

const ReasonSchema = new mongoose.Schema(
  {
    icon: { type: String, default: "💖" },
    tab: { type: String, required: true },
    title: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const PhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    caption: { type: String, default: "" },
  },
  { _id: false }
);

const WishSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    occasion: { type: String, default: "birthday" },
    config: {
      welcomeTitle: { type: String, required: true },
      partnerName: { type: String, required: true },
      senderName: { type: String, default: "Me" },
      balloonWords: { type: [String], default: ["You", "are", "my", "Sunshine"] },
      reasons: { type: [ReasonSchema], default: [] },
      letterSalutation: { type: String, default: "Dearest My Love," },
      letterParagraphs: { type: [String], default: [] },
      letterSignature: { type: String, default: "Forever yours, Me ❤️" },
      finalHeading: { type: String, default: "I Love You Forever & Always ❤️" },
      finalMessage: { type: String, default: "" },
    },
    musicUrl: { type: String, default: "" },
    musicVolume: { type: Number, default: 0.45 },
    photos: { type: [PhotoSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.models.Wish || mongoose.model("Wish", WishSchema);