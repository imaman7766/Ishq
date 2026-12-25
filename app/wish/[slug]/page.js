"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

function WishViewerContent() {
  const params = useParams();
  const slug = params?.slug;

  const [wish, setWish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [poppedBalloons, setPoppedBalloons] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef(null);

  useEffect(() => {
    if (!slug) return;

    let active = true;
    async function loadWish() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/wishes/${slug}`);
        const data = await res.json();
        if (!res.ok || !data.ok || !data.wish) {
          throw new Error(data?.error || "Wish nahi mili.");
        }
        if (active) {
          setWish(data.wish);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Wish load karne mein error aaya.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWish();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (audioRef.current && wish) {
      audioRef.current.volume =
        typeof wish.musicVolume === "number" ? wish.musicVolume : 0.45;
    }
  }, [wish]);

  function toggleBalloon(idx) {
    setPoppedBalloons((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  }

  async function toggleMusic() {
    if (!audioRef.current || !wish?.musicUrl) return;
    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch {
      setIsPlaying(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
        <p className="text-neutral-400">Wish load ho rahi hai...</p>
      </main>
    );
  }

  if (error || !wish) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-bold text-rose-400">Wish Not Found</h1>
        <p className="text-sm text-neutral-400">
          {error || "Yeh wish link exist nahi karta."}
        </p>
        <a
          href="/create"
          className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-sm font-medium text-white"
        >
          Create a New Wish
        </a>
      </main>
    );
  }

  const cfg = wish.config || {};
  const balloons =
    Array.isArray(cfg.balloonWords) && cfg.balloonWords.length > 0
      ? cfg.balloonWords
      : ["You", "are", "my", "Sunshine"];
  const reasons = Array.isArray(cfg.reasons) ? cfg.reasons : [];
  const paragraphs = Array.isArray(cfg.letterParagraphs)
    ? cfg.letterParagraphs
    : [];
  const photos = Array.isArray(wish.photos) ? wish.photos : [];
  const currentReason = reasons[activeTab] || null;

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Top Bar & Music */}
        <div className="flex items-center justify-between gap-4 border-b border-neutral-800 pb-4">
          <span className="text-xs uppercase tracking-widest text-rose-400">
            {wish.occasion || "Special Wish"}
          </span>

          <div className="flex items-center gap-3">
            {wish.musicUrl && (
              <>
                <audio
                  ref={audioRef}
                  src={wish.musicUrl}
                  loop
                  onEnded={() => setIsPlaying(false)}
                />
                <button
                  type="button"
                  onClick={toggleMusic}
                  className="rounded-full bg-rose-600 hover:bg-rose-500 px-4 py-1.5 text-xs font-medium text-white"
                >
                  {isPlaying ? "Pause Music" : "Play Music"}
                </button>
              </>
            )}
            <a
              href="/create"
              className="rounded-full bg-neutral-800 hover:bg-neutral-700 px-3.5 py-1.5 text-xs text-neutral-200"
            >
              + Make Yours
            </a>
          </div>
        </div>

        {/* Hero / Welcome */}
        <section className="text-center space-y-3 py-4">
          <p className="text-sm text-rose-300">
            For {cfg.partnerName} · From {cfg.senderName || "Me"}
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white">
            {cfg.welcomeTitle}
          </h1>
        </section>

        {/* Interactive Balloons */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-center">
            Tap Each Balloon
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {balloons.map((word, idx) => {
              const popped = poppedBalloons.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleBalloon(idx)}
                  className={`rounded-2xl p-4 border text-center transition ${
                    popped
                      ? "bg-rose-950/60 border-rose-500 text-rose-200"
                      : "bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-white"
                  }`}
                >
                  <div className="text-2xl mb-1">{popped ? "💖" : "🎈"}</div>
                  <div className="text-sm font-medium">
                    {popped ? word : `Balloon ${idx + 1}`}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Reasons Tabs */}
        {reasons.length > 0 && (
          <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Reasons You Matter</h2>
            <div className="flex flex-wrap gap-2">
              {reasons.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                    activeTab === idx
                      ? "bg-rose-600 text-white"
                      : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                  }`}
                >
                  {item.icon} {item.tab || `Reason ${idx + 1}`}
                </button>
              ))}
            </div>

            {currentReason && (
              <div className="rounded-xl bg-neutral-800/80 border border-neutral-700 p-4 space-y-1.5">
                <h3 className="text-base font-semibold text-rose-300">
                  {currentReason.title}
                </h3>
                <p className="text-sm text-neutral-200 leading-relaxed">
                  {currentReason.text}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Photo Gallery */}
        {photos.length > 0 && (
          <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Memories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {photos.map((photo, idx) => (
                <figure
                  key={idx}
                  className="rounded-xl overflow-hidden bg-neutral-800 border border-neutral-700"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || `Memory ${idx + 1}`}
                    className="w-full h-56 object-cover"
                  />
                  {photo.caption && (
                    <figcaption className="p-3 text-xs text-neutral-300">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Love Letter */}
        <section className="rounded-2xl bg-neutral-900 border border-neutral-800 p-6 sm:p-8 space-y-4">
          <p className="text-base font-medium text-rose-300">
            {cfg.letterSalutation}
          </p>
          <div className="space-y-3 text-sm sm:text-base text-neutral-200 leading-relaxed">
            {paragraphs.length > 0 ? (
              paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
            ) : (
              <p>Wishing you all the happiness in the world.</p>
            )}
          </div>
          <p className="text-sm font-medium text-neutral-300 pt-2">
            {cfg.letterSignature}
          </p>
        </section>

        {/* Final Message */}
        <section className="rounded-2xl bg-gradient-to-br from-rose-950/60 to-neutral-900 border border-rose-800/50 p-6 sm:p-8 text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">{cfg.finalHeading}</h2>
          {cfg.finalMessage && (
            <p className="text-sm text-neutral-300">{cfg.finalMessage}</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function WishViewerPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
          <p className="text-neutral-400">Wish load ho rahi hai...</p>
        </main>
      }
    >
      <WishViewerContent />
    </Suspense>
  );
}