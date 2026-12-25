"use client";

import { useState } from "react";

const DEFAULT_REASONS = [
  {
    icon: "💖",
    tab: "Smile",
    title: "Your Smile",
    text: "It brightens even my hardest days.",
  },
  {
    icon: "✨",
    tab: "Kindness",
    title: "Your Kind Heart",
    text: "The way you care makes everything feel warmer.",
  },
  {
    icon: "🌸",
    tab: "Vibe",
    title: "Your Presence",
    text: "Being around you feels like home.",
  },
  {
    icon: "🎶",
    tab: "Moments",
    title: "Little Moments",
    text: "Every memory with you stays special.",
  },
];

export default function CreateWishPage() {
  const [occasion, setOccasion] = useState("birthday");
  const [partnerName, setPartnerName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [welcomeTitle, setWelcomeTitle] = useState("Happy Birthday");
  const [balloonWords, setBalloonWords] = useState([
    "You",
    "are",
    "my",
    "Sunshine",
  ]);
  const [reasons, setReasons] = useState(DEFAULT_REASONS);
  const [letterSalutation, setLetterSalutation] = useState("Dearest My Love,");
  const [letterText, setLetterText] = useState(
    "From the moment you came into my life, every day has felt a little brighter.\n\nThank you for being you and making these moments unforgettable."
  );
  const [letterSignature, setLetterSignature] = useState(
    "Forever yours, Me ❤️"
  );
  const [finalHeading, setFinalHeading] = useState(
    "I Love You Forever & Always ❤️"
  );
  const [finalMessage, setFinalMessage] = useState(
    "Wishing you endless joy today and always."
  );
  const [musicUrl, setMusicUrl] = useState("");
  const [musicVolume, setMusicVolume] = useState(0.45);

  const [photos, setPhotos] = useState([]);
  const [manualPhotoUrl, setManualPhotoUrl] = useState("");
  const [manualPhotoCaption, setManualPhotoCaption] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdWish, setCreatedWish] = useState(null);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  function updateBalloonWord(index, value) {
    setBalloonWords((prev) =>
      prev.map((word, idx) => (idx === index ? value : word))
    );
  }

  function updateReason(index, field, value) {
    setReasons((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  }

  async function handleFileUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setError("");

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary keys (.env.local) set nahi hain. Abhi ke liye neeche Direct Photo URL se photo add kar sakte hain."
      );
      return;
    }

    setUploading(true);
    try {
      const uploadedItems = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", uploadPreset);

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await res.json();
        if (!res.ok || !data.secure_url) {
          throw new Error(data?.error?.message || "Cloudinary upload failed.");
        }

        uploadedItems.push({
          url: data.secure_url,
          caption: file.name.replace(/\.[^/.]+$/, ""),
        });
      }

      setPhotos((prev) => [...prev, ...uploadedItems]);
    } catch (err) {
      setError(err.message || "Photo upload mein error aaya.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addManualPhoto() {
    const trimmedUrl = manualPhotoUrl.trim();
    if (!trimmedUrl) return;

    setPhotos((prev) => [
      ...prev,
      {
        url: trimmedUrl,
        caption: manualPhotoCaption.trim(),
      },
    ]);
    setManualPhotoUrl("");
    setManualPhotoCaption("");
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setCreatedWish(null);

    if (!partnerName.trim() || !welcomeTitle.trim()) {
      setError("Partner name aur welcome title bharna zaroori hai.");
      return;
    }

    setSubmitting(true);
    try {
      const paragraphs = letterText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const payload = {
        occasion,
        config: {
          welcomeTitle: welcomeTitle.trim(),
          partnerName: partnerName.trim(),
          senderName: senderName.trim() || "Me",
          balloonWords: balloonWords.map((w, i) =>
            w.trim() || ["You", "are", "my", "Sunshine"][i]
          ),
          reasons,
          letterSalutation: letterSalutation.trim() || "Dearest My Love,",
          letterParagraphs: paragraphs,
          letterSignature: letterSignature.trim() || "Forever yours, Me ❤️",
          finalHeading:
            finalHeading.trim() || "I Love You Forever & Always ❤️",
          finalMessage: finalMessage.trim(),
        },
        musicUrl: musicUrl.trim(),
        musicVolume: Number(musicVolume) || 0.45,
        photos,
      };

      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || "Wish save nahi ho paayi.");
      }

      setCreatedWish(data);
    } catch (err) {
      setError(err.message || "Submit karte waqt error aaya.");
    } finally {
      setSubmitting(false);
    }
  }

  const sharePath = createdWish?.url || "";

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-rose-400">
            Ishq Builder
          </p>
          <h1 className="text-3xl font-bold mt-1">Create a Custom Wish</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Details bhariye, photos add kijiye, aur shareable wish link generate
            kijiye.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
        >
          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Partner Name *
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g. Naira"
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Your Name (Sender)
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Aman"
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Welcome Title *
              </label>
              <input
                type="text"
                value={welcomeTitle}
                onChange={(e) => setWelcomeTitle(e.target.value)}
                placeholder="Happy Birthday"
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Occasion</label>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              >
                <option value="birthday">Birthday</option>
                <option value="anniversary">Anniversary</option>
                <option value="proposal">Proposal / Special</option>
                <option value="appreciation">Just Because</option>
              </select>
            </div>
          </div>

          {/* 4 Balloon Words */}
          <div>
            <label className="block text-sm font-medium mb-2">
              4 Balloon Words
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {balloonWords.map((word, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={word}
                  onChange={(e) => updateBalloonWord(idx, e.target.value)}
                  placeholder={`Word ${idx + 1}`}
                  className="rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
                />
              ))}
            </div>
          </div>

          {/* 4 Reasons */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              4 Reasons Why They Are Special
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reasons.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-neutral-800/70 border border-neutral-700/80 space-y-2"
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={item.icon}
                      onChange={(e) => updateReason(idx, "icon", e.target.value)}
                      className="w-14 rounded-lg bg-neutral-900 border border-neutral-700 px-2 py-1.5 text-sm text-center"
                      aria-label={`Reason ${idx + 1} icon`}
                    />
                    <input
                      type="text"
                      value={item.tab}
                      onChange={(e) => updateReason(idx, "tab", e.target.value)}
                      placeholder="Tab label"
                      className="flex-1 rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => updateReason(idx, "title", e.target.value)}
                    placeholder="Reason heading"
                    className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-sm"
                  />
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => updateReason(idx, "text", e.target.value)}
                    placeholder="Reason note"
                    className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Love Letter */}
          <div className="space-y-3">
            <label className="block text-sm font-medium">Love Letter</label>
            <input
              type="text"
              value={letterSalutation}
              onChange={(e) => setLetterSalutation(e.target.value)}
              placeholder="Salutation"
              className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
            />
            <textarea
              rows={5}
              value={letterText}
              onChange={(e) => setLetterText(e.target.value)}
              placeholder="Write paragraphs separated by a blank line..."
              className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={letterSignature}
              onChange={(e) => setLetterSignature(e.target.value)}
              placeholder="Signature"
              className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
            />
          </div>

          {/* Final Section & Music */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Final Heading
              </label>
              <input
                type="text"
                value={finalHeading}
                onChange={(e) => setFinalHeading(e.target.value)}
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Background Music URL (MP3/Audio)
              </label>
              <input
                type="url"
                value={musicUrl}
                onChange={(e) => setMusicUrl(e.target.value)}
                placeholder="https://example.com/song.mp3"
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">
                Final Closing Message
              </label>
              <input
                type="text"
                value={finalMessage}
                onChange={(e) => setFinalMessage(e.target.value)}
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Music Volume ({Math.round(musicVolume * 100)}%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          {/* Photos: Cloudinary Upload + Manual URL Fallback */}
          <div className="space-y-3 pt-2 border-t border-neutral-800">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">
                Photos ({photos.length})
              </label>
              <span className="text-xs text-neutral-400">
                {cloudName && uploadPreset
                  ? "Cloudinary Ready"
                  : "Cloudinary keys pending (URL option active)"}
              </span>
            </div>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              disabled={uploading}
              className="block w-full text-sm text-neutral-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-rose-600 file:text-white hover:file:bg-rose-500"
            />
            {uploading && (
              <p className="text-xs text-amber-400">
                Cloudinary par photo upload ho rahi hai...
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="url"
                value={manualPhotoUrl}
                onChange={(e) => setManualPhotoUrl(e.target.value)}
                placeholder="Direct photo URL (https://...)"
                className="sm:col-span-2 rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addManualPhoto}
                className="rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 px-3 py-2 text-sm font-medium"
              >
                + Add URL
              </button>
            </div>
            <input
              type="text"
              value={manualPhotoCaption}
              onChange={(e) => setManualPhotoCaption(e.target.value)}
              placeholder="Optional photo caption"
              className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
            />

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {photos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-neutral-800 border border-neutral-700 overflow-hidden"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption || `Photo ${idx + 1}`}
                      className="w-full h-28 object-cover"
                    />
                    <div className="p-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-neutral-300 truncate">
                        {photo.caption || `Memory ${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="text-xs text-rose-400 hover:text-rose-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-lg bg-rose-950/60 border border-rose-700 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploading}
            className="w-full rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 py-3 font-semibold text-white transition"
          >
            {submitting ? "Saving Wish..." : "Create Wish & Get Link"}
          </button>
        </form>

        {createdWish && (
          <div className="rounded-2xl bg-emerald-950/50 border border-emerald-700 p-5 space-y-2">
            <p className="text-sm font-semibold text-emerald-300">
              Wish saved successfully!
            </p>
            <p className="text-sm text-neutral-200">
              Slug: <span className="font-mono">{createdWish.slug}</span>
            </p>
            <p className="text-sm text-neutral-200">
              Shareable Path:{" "}
              <a
                href={sharePath}
                className="underline text-emerald-300 font-mono"
              >
                {sharePath}
              </a>
            </p>
          </div>
        )}
      </div>
    </main>
  );
}