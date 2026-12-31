"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { VelvetBirthdayCreator } from "../../components/wish-templates/velvet-birthday/VelvetBirthdayCreator";
import { LanternProposalCreator } from '../../components/wish-templates/lantern-proposal/LanternProposalCreator';
import { MidnightNewYearCreator } from '../../components/wish-templates/midnight-new-year/MidnightNewYearCreator';
import { RazorpayCheckoutButton } from "../../components/RazorpayCheckoutButton";

const MAX_AUDIO_MB = 10;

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

const PRESET_MUSIC_TRACKS = [
  { label: "No Music / Custom", url: "" },
  { label: "Romantic Piano (Preset)", url: "/music/romantic-piano.mp3" },
  { label: "Soft Acoustic (Preset)", url: "/music/soft-acoustic.mp3" },
  { label: "Birthday Chime (Preset)", url: "/music/birthday-chime.mp3" },
];

const PREVIEW_STEPS = [
  { id: "welcome", label: "1. Welcome" },
  { id: "balloons", label: "2. Balloons" },
  { id: "reasons", label: "3. Reasons" },
  { id: "letter", label: "4. Letter" },
  { id: "photos", label: "5. Photos" },
  { id: "final", label: "6. Final" },
];

function CreateWishPageContent() {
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
  const [uploadCaption, setUploadCaption] = useState("");

  const [previewStep, setPreviewStep] = useState("welcome");
  const [activeReasonIdx, setActiveReasonIdx] = useState(0);

  const [uploading, setUploading] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdWish, setCreatedWish] = useState(null);
  const [priceINR, setPriceINR] = useState(99);

  useEffect(() => {
    fetch("/api/catalog-settings", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const live = data?.overrides?.["signature-birthday-wish"]?.priceINR;
        if (typeof live === "number" && live > 0) setPriceINR(live);
      })
      .catch(() => {});
  }, []);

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
          caption: uploadCaption.trim() || file.name.replace(/\.[^/.]+$/, ""),
        });
      }

      setPhotos((prev) => [...prev, ...uploadedItems]);
      setUploadCaption("");
    } catch (err) {
      setError(err.message || "Photo upload mein error aaya.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleAudioUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    if (file.size > MAX_AUDIO_MB * 1024 * 1024) {
      setError(`Audio file ${MAX_AUDIO_MB}MB se chhoti rakhein.`);
      e.target.value = "";
      return;
    }

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary keys set nahi hain. Abhi ke liye Preset select karein ya Direct Music URL paste karein."
      );
      e.target.value = "";
      return;
    }

    setUploadingAudio(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", uploadPreset);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();
      if (!res.ok || !data.secure_url) {
        throw new Error(data?.error?.message || "Audio upload failed.");
      }

      setMusicUrl(data.secure_url);
    } catch (err) {
      setError(err.message || "Audio upload mein error aaya.");
    } finally {
      setUploadingAudio(false);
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

  function validateForm() {
    setError("");
    setCreatedWish(null);

    if (uploading || uploadingAudio) {
      setError("Photo ya audio upload complete hone do pehle.");
      return false;
    }
    if (!partnerName.trim() || !welcomeTitle.trim()) {
      setError("Partner name aur welcome title bharna zaroori hai.");
      return false;
    }
    return true;
  }

  async function submitWish(orderId) {
    setSubmitting(true);
    setError("");
    try {
      const paragraphs = letterText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const payload = {
        orderId,
        templateSlug: "signature-birthday-wish",
        occasion,
        config: {
          welcomeTitle: welcomeTitle.trim(),
          partnerName: partnerName.trim(),
          senderName: senderName.trim() || "Me",
          balloonWords: balloonWords.map(
            (w, i) => w.trim() || ["You", "are", "my", "Sunshine"][i]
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
        credentials: "include",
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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;
  }


  const sharePath = createdWish?.url || "";
  const previewParagraphs = letterText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const currentReason = reasons[activeReasonIdx] || reasons[0];

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-rose-400">
            Ishq Builder
          </p>
          <h1 className="text-3xl font-bold mt-1">Create a Custom Wish</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Form bharte jaiye aur saath mein Full Interactive Preview ke
            sections switch karke dekhiye.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 space-y-6 bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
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
                  placeholder="e.g. PartnerName"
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
                  placeholder="e.g. SenderName"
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
                <label className="block text-sm font-medium mb-1">
                  Occasion
                </label>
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
                        onChange={(e) =>
                          updateReason(idx, "icon", e.target.value)
                        }
                        className="w-14 rounded-lg bg-neutral-900 border border-neutral-700 px-2 py-1.5 text-sm text-center"
                        aria-label={`Reason ${idx + 1} icon`}
                      />
                      <input
                        type="text"
                        value={item.tab}
                        onChange={(e) =>
                          updateReason(idx, "tab", e.target.value)
                        }
                        placeholder="Tab label"
                        className="flex-1 rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        updateReason(idx, "title", e.target.value)
                      }
                      placeholder="Reason heading"
                      className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-2.5 py-1.5 text-sm"
                    />
                    <textarea
                      rows={2}
                      value={item.text}
                      onChange={(e) =>
                        updateReason(idx, "text", e.target.value)
                      }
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
                  Music Volume ({Math.round(musicVolume * 100)}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={musicVolume}
                  onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                  className="w-full mt-2"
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

              <div className="sm:col-span-2 space-y-3 p-4 rounded-xl bg-neutral-800/50 border border-neutral-700/80">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-sm font-medium">
                    Background Music (Preset, Upload, ya Direct URL)
                  </label>
                  <span className="text-xs text-neutral-400">
                    Max {MAX_AUDIO_MB}MB upload
                  </span>
                </div>

                <select
                  value={
                    PRESET_MUSIC_TRACKS.some((t) => t.url === musicUrl)
                      ? musicUrl
                      : ""
                  }
                  onChange={(e) => setMusicUrl(e.target.value)}
                  className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm"
                >
                  {PRESET_MUSIC_TRACKS.map((track, idx) => (
                    <option key={idx} value={track.url}>
                      {track.label}
                    </option>
                  ))}
                </select>

                <div className="space-y-1">
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    disabled={uploadingAudio}
                    className="block w-full text-xs text-neutral-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-rose-600 file:text-white hover:file:bg-rose-500"
                  />
                  {uploadingAudio && (
                    <p className="text-xs text-amber-400">
                      Audio Cloudinary par upload ho raha hai...
                    </p>
                  )}
                </div>

                <input
                  type="url"
                  value={musicUrl}
                  onChange={(e) => setMusicUrl(e.target.value)}
                  placeholder="https://example.com/song.mp3 ya /music/romantic-piano.mp3"
                  className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm"
                />

                {musicUrl.trim() && (
                  <div className="pt-1 space-y-1">
                    <p className="text-xs text-neutral-400">Audio Preview:</p>
                    <audio
                      controls
                      src={musicUrl.trim()}
                      className="w-full h-9"
                    />
                  </div>
                )}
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
              <input
                type="text"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
                placeholder="Uploaded photos ke liye caption (khali chhodne par file name aayega)"
                className="w-full rounded-lg bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm"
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

            {submitting && (
              <p className="text-center text-xs text-neutral-300">Saving Wish...</p>
            )}
            <div className="text-neutral-900">
              <RazorpayCheckoutButton
                templateSlug="signature-birthday-wish"
                templateTitle="Golden Hour Birthday Wish"
                priceINR={priceINR}
                prefillName={senderName.trim()}
                onBeforePay={validateForm}
                onPaid={async (orderId) => {
                  await submitWish(orderId);
                }}
              />
            </div>
          </form>

          {/* RIGHT: Full Interactive Wish Preview */}
          <aside className="lg:col-span-6 lg:sticky lg:top-6 space-y-4">
            <div className="rounded-3xl bg-gradient-to-b from-rose-950/80 via-neutral-900 to-neutral-950 border border-rose-500/30 p-5 sm:p-6 space-y-5 shadow-2xl">
              {/* Top Bar + Step Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-widest text-rose-300 font-semibold">
                    Full Interactive Preview
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-500/30 capitalize">
                    {occasion}
                  </span>
                </div>
                <span className="text-[11px] text-neutral-400">
                  Music: {musicUrl.trim() ? "Ready ✓" : "Off"} (
                  {Math.round(musicVolume * 100)}%)
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/10">
                {PREVIEW_STEPS.map((step) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setPreviewStep(step.id)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition ${
                      previewStep === step.id
                        ? "bg-rose-600 text-white shadow"
                        : "bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700"
                    }`}
                  >
                    {step.label}
                  </button>
                ))}
              </div>

              {/* Stage Viewport */}
              <div className="min-h-[340px] rounded-2xl bg-black/30 border border-white/10 p-5 flex flex-col justify-between">
                {previewStep === "welcome" && (
                  <div className="my-auto text-center space-y-3 py-6">
                    <p className="text-xs uppercase tracking-[0.25em] text-rose-300">
                      Special Wish For
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-bold text-white">
                      {welcomeTitle.trim() || "Happy Birthday"}
                    </h2>
                    <p className="text-xl font-semibold text-rose-300">
                      {partnerName.trim() || "Your Special Someone"} ❤️
                    </p>
                    <p className="text-xs text-neutral-400 pt-2">
                      Sent with love by {senderName.trim() || "Me"}
                    </p>
                  </div>
                )}

                {previewStep === "balloons" && (
                  <div className="my-auto space-y-6 py-4 text-center">
                    <p className="text-xs uppercase tracking-widest text-rose-300">
                      Floating Balloons Stage
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      {balloonWords.map((word, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl py-6 px-2 bg-gradient-to-b from-rose-500/35 to-pink-700/20 border border-rose-400/40 flex flex-col items-center justify-center shadow-lg"
                        >
                          <span className="text-lg mb-1">🎈</span>
                          <span className="text-sm font-semibold text-white break-words max-w-full">
                            {word.trim() ||
                              ["You", "are", "my", "Sunshine"][idx]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {previewStep === "reasons" && (
                  <div className="my-auto space-y-4 py-2">
                    <p className="text-xs uppercase tracking-widest text-rose-300 text-center">
                      4 Reasons Why You Are Special
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {reasons.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveReasonIdx(idx)}
                          className={`text-xs px-3 py-1.5 rounded-full border transition ${
                            activeReasonIdx === idx
                              ? "bg-rose-600/90 border-rose-400 text-white"
                              : "bg-neutral-800/80 border-neutral-700 text-neutral-300 hover:bg-neutral-700"
                          }`}
                        >
                          {item.icon} {item.tab || `Reason ${idx + 1}`}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-neutral-900/90 border border-rose-500/25 p-5 text-center space-y-2">
                      <div className="text-3xl">{currentReason.icon}</div>
                      <h3 className="text-xl font-bold text-white">
                        {currentReason.title || "Special Reason"}
                      </h3>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        {currentReason.text ||
                          "Write why this moment or trait means so much."}
                      </p>
                    </div>
                  </div>
                )}

                {previewStep === "letter" && (
                  <div className="my-auto rounded-2xl bg-amber-50/95 text-neutral-900 p-5 sm:p-6 space-y-3 shadow-inner">
                    <p className="text-sm font-semibold text-rose-700">
                      {letterSalutation.trim() || "Dearest My Love,"}
                    </p>
                    <div className="space-y-2.5 text-sm leading-relaxed text-neutral-800 max-h-56 overflow-y-auto pr-1">
                      {previewParagraphs.length > 0 ? (
                        previewParagraphs.map((p, i) => <p key={i}>{p}</p>)
                      ) : (
                        <p className="italic text-neutral-400">
                          Aapka love letter yahan dikhega...
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-right text-rose-700 pt-2">
                      {letterSignature.trim() || "Forever yours, Me ❤️"}
                    </p>
                  </div>
                )}

                {previewStep === "photos" && (
                  <div className="my-auto space-y-3 py-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs uppercase tracking-widest text-rose-300">
                        Memories Gallery
                      </p>
                      <span className="text-xs text-neutral-400">
                        {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
                      </span>
                    </div>

                    {photos.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
                        {photos.map((photo, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl overflow-hidden bg-neutral-900 border border-neutral-700"
                          >
                            <img
                              src={photo.url}
                              alt={photo.caption || `Memory ${idx + 1}`}
                              className="w-full h-24 object-cover"
                            />
                            <p className="text-xs px-2 py-1.5 text-neutral-200 truncate">
                              {photo.caption || `Memory ${idx + 1}`}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-sm text-neutral-400">
                        Abhi koi photo add nahi hui hai. Form se photo upload ya
                        URL add karein.
                      </div>
                    )}
                  </div>
                )}

                {previewStep === "final" && (
                  <div className="my-auto text-center space-y-3 py-6">
                    <p className="text-xs uppercase tracking-widest text-rose-300">
                      Final Closing
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white">
                      {finalHeading.trim() || "I Love You Forever & Always ❤️"}
                    </h2>
                    <p className="text-sm text-neutral-300 max-w-md mx-auto leading-relaxed">
                      {finalMessage.trim() ||
                        "Wishing you endless joy today and always."}
                    </p>
                    <p className="text-xs text-rose-300 pt-2">
                      — {senderName.trim() || "Me"}
                    </p>
                  </div>
                )}

                {/* Bottom Step Navigation */}
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const i = PREVIEW_STEPS.findIndex(
                        (s) => s.id === previewStep
                      );
                      if (i > 0) setPreviewStep(PREVIEW_STEPS[i - 1].id);
                    }}
                    disabled={previewStep === PREVIEW_STEPS[0].id}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40"
                  >
                    ← Prev Stage
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const i = PREVIEW_STEPS.findIndex(
                        (s) => s.id === previewStep
                      );
                      if (i < PREVIEW_STEPS.length - 1)
                        setPreviewStep(PREVIEW_STEPS[i + 1].id);
                    }}
                    disabled={
                      previewStep === PREVIEW_STEPS[PREVIEW_STEPS.length - 1].id
                    }
                    className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 disabled:opacity-40 text-white"
                  >
                    Next Stage →
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>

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
function CreateWishRouter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateSlug = searchParams.get("template");
  const [authState, setAuthState] = useState("checking"); // "checking" | "ok"

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setAuthState("ok");
        } else {
          const target = templateSlug
            ? `/create?template=${encodeURIComponent(templateSlug)}`
            : "/create";
          router.replace(`/login?next=${encodeURIComponent(target)}`);
        }
      })
      .catch(() => {
        if (!active) return;
        router.replace("/login?next=/create");
      });

    return () => {
      active = false;
    };
  }, [router, templateSlug]);

  if (authState !== "ok") {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-muted)] flex items-center justify-center text-sm">
        Checking your account...
      </div>
    );
  }

  if (templateSlug === "velvet-midnight-birthday") {
    return <VelvetBirthdayCreator />;
  }
  if (templateSlug === "lantern-proposal") {
    return <LanternProposalCreator />;
  }
  if (templateSlug === "midnight-new-year") {
    return <MidnightNewYearCreator />;
  }

  return <CreateWishPageContent />;
}

export default function CreateWishPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-neutral-950 text-neutral-300 flex items-center justify-center">
          Loading...
        </div>
      }
    >
      <CreateWishRouter />
    </Suspense>
  );
}