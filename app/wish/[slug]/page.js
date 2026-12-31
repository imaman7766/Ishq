"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import {VelvetBirthdayTemplate} from "../../../components/wish-templates/velvet-birthday/VelvetBirthdayTemplate";
import { LanternProposalTemplate } from '../../../components/wish-templates/lantern-proposal/LanternProposalTemplate';
import { MidnightNewYearTemplate } from '../../../components/wish-templates/midnight-new-year/MidnightNewYearTemplate';

const BALLOON_COLORS = [
  "#fb7185",
  "#f472b6",
  "#fda4af",
  "#e879f9",
];

const NO_HINTS = [
  "Nice try! 😉",
  "Are you sure?",
  "Just click Yes! 💖",
];

const BG_HEARTS = Array.from({ length: 18 }, (_, i) => ({
  symbol: ["♥", "♡", "✿", "✦"][i % 4],
  left: `${(i * 5.7 + (i % 3) * 4) % 98}%`,
  size: `${14 + ((i * 7) % 18)}px`,
  duration: `${9 + ((i * 3) % 10)}s`,
  delay: `${-((i * 2.3) % 15)}s`,
}));

function WishViewerContent() {
  const params = useParams();
  const slug = params?.slug;

  const [wish, setWish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 6-Stage state
  const [stage, setStage] = useState(1);
  const [stageVisible, setStageVisible] = useState(true);
  const [noClicks, setNoClicks] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [poppedBalloons, setPoppedBalloons] = useState([]);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

  // Music & confetti
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animFrameRef = useRef(null);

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

  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const photos = Array.isArray(wish?.photos) ? wish.photos : [];

  useEffect(() => {
    if (!giftOpen || photos.length <= 1) return;
    const timer = setInterval(() => {
      setPhotoIdx((prev) => (prev + 1) % photos.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [giftOpen, photos.length]);

  function transitionToStage(nextNum) {
    if (nextNum === stage) return;
    setStageVisible(false);
    setTimeout(() => {
      setStage(nextNum);
      requestAnimationFrame(() => {
        setStageVisible(true);
      });
    }, 300);
  }

  function fireConfetti(options = {}) {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const count = options.particleCount || 80;
    const spread = options.spread || 70;
    const ox = (options.origin?.x ?? 0.5) * canvas.width;
    const oy = (options.origin?.y ?? 0.6) * canvas.height;
    const colors = ["#fb7185", "#f472b6", "#fda4af", "#fde68a", "#ffffff"];

    for (let i = 0; i < count; i++) {
      const angle =
        -Math.PI / 2 + ((Math.random() - 0.5) * spread * Math.PI) / 180;
      const speed = 4 + Math.random() * 7;
      particlesRef.current.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        rot: Math.random() * 360,
        rs: (Math.random() - 0.5) * 10,
        alpha: 1,
        decay: 0.012,
      });
    }

    if (!animFrameRef.current) {
      const step = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.02);
        for (const p of particlesRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.16;
          p.rot += p.rs;
          p.alpha -= p.decay;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
        if (particlesRef.current.length > 0) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    }
  }

  async function playMusic() {
    if (!audioRef.current || !wish?.musicUrl) return;
    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  async function toggleMusic() {
    if (!audioRef.current || !wish?.musicUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      await playMusic();
    }
  }

  function dodgeNo() {
    setNoClicks((prev) => prev + 1);
    setNoOffset({
      x: (Math.random() - 0.5) * 120,
      y: (Math.random() - 0.5) * 40,
    });
  }

  function handleYes() {
    playMusic();
    fireConfetti({ particleCount: 90, spread: 80, origin: { x: 0.5, y: 0.5 } });
    transitionToStage(2);
  }

  function handlePopBalloon(idx) {
    if (poppedBalloons.includes(idx)) return;
    setPoppedBalloons((prev) => [...prev, idx]);
    fireConfetti({ particleCount: 28, spread: 50, origin: { x: 0.5, y: 0.55 } });
  }

  function handleBlowCandles() {
    if (candlesBlown) return;
    setCandlesBlown(true);
    fireConfetti({ particleCount: 95, spread: 85, origin: { x: 0.5, y: 0.45 } });
  }

  function handleOpenEnvelope() {
    if (envelopeOpen) return;
    setEnvelopeOpen(true);
    fireConfetti({ particleCount: 45, spread: 60, origin: { x: 0.5, y: 0.6 } });
  }

  function handleOpenGift() {
    if (giftOpen) return;
    setGiftOpen(true);
    setPhotoIdx(0);
    fireConfetti({ particleCount: 110, spread: 95, origin: { x: 0.5, y: 0.5 } });
  }

  function handleReplay() {
    setNoClicks(0);
    setNoOffset({ x: 0, y: 0 });
    setPoppedBalloons([]);
    setCandlesBlown(false);
    setActiveTab(0);
    setEnvelopeOpen(false);
    setGiftOpen(false);
    setPhotoIdx(0);
    transitionToStage(1);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0c0a09] text-[#f5efe6] flex items-center justify-center p-6"><div className="flex flex-col items-center gap-3"><div className="h-7 w-7 animate-spin rounded-full border-2 border-[#f2ce7e]/25 border-t-[#f2ce7e]" /><p className="text-xs tracking-[0.2em] uppercase text-[#c7b9a1]">Opening your wish...</p></div></main>
    );
  }

  if (error || !wish) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#fff0f5] via-[#ffe4ec] to-[#ffd6e5] text-[#4a2334] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-bold text-rose-600">Wish Not Found</h1>
        <p className="text-sm text-rose-900/75">
          {error || "Yeh wish link exist nahi karta."}
        </p>
        <a
          href="/create"
          className="rounded-full bg-gradient-to-r from-rose-500 to-rose-600 px-6 py-2.5 text-sm font-semibold text-white shadow"
        >
          Create a New Wish
        </a>
      </main>
    );
  }
  if (wish.templateSlug === "velvet-midnight-birthday" && wish.customData) {
    return <VelvetBirthdayTemplate initialConfig={wish.customData} />;
  }
  if (wish.templateSlug === 'lantern-proposal' && wish.customData) {
  return <LanternProposalTemplate initialConfig={wish.customData} />;
  }
  if (wish.templateSlug === 'midnight-new-year' && wish.customData) {
  return <MidnightNewYearTemplate initialConfig={wish.customData} />;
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
  const currentReason = reasons[activeTab] || null;
  const currentPhoto = photos[photoIdx] || null;
  const yesScale = Math.min(1 + noClicks * 0.12, 1.5);
  const noScale = Math.max(1 - noClicks * 0.12, 0.5);

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#fff0f5] via-[#ffe4ec] to-[#ffd6e5] text-[#4a2334] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&family=Poppins:wght@300;400;500;600&display=swap');
        .font-romantic { font-family: 'Dancing Script', cursive; }
        .font-poppins { font-family: 'Poppins', sans-serif; }
        .bg-hearts { position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }
        .bg-heart { position: absolute; bottom: -40px; color: rgba(244, 114, 182, 0.25); animation: floatUp linear infinite; user-select: none; }
        @keyframes floatUp {
          0% { transform: translateY(0) rotate(0deg) scale(0.9); opacity: 0; }
          15% { opacity: 0.7; }
          85% { opacity: 0.5; }
          100% { transform: translateY(-110vh) rotate(25deg) scale(1.15); opacity: 0; }
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.78);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1.5px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 20px 50px rgba(225, 29, 72, 0.12), 0 4px 12px rgba(244, 114, 182, 0.15);
          border-radius: 2rem;
          transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .stage-enter { opacity: 1; transform: translateY(0) scale(1); }
        .stage-exit { opacity: 0; transform: translateY(18px) scale(0.98); }
        .btn-romantic {
          background: linear-gradient(135deg, #fb7185 0%, #e11d48 100%);
          color: #ffffff;
          box-shadow: 0 10px 24px rgba(225, 29, 72, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .btn-romantic:hover { transform: translateY(-2px) scale(1.03); }
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.1); }
          30% { transform: scale(1); }
          45% { transform: scale(1.14); }
        }
        .animate-heartbeat { animation: heartbeat 1.8s ease-in-out infinite; }
        .balloon-shape {
          position: relative;
          width: 74px;
          height: 90px;
          border-radius: 50% 50% 48% 48% / 55% 55% 45% 45%;
          box-shadow: inset -10px -12px 20px rgba(0,0,0,0.08), inset 10px 10px 18px rgba(255,255,255,0.55), 0 12px 20px rgba(225,29,72,0.14);
          animation: bob 3.2s ease-in-out infinite;
          transition: transform 0.28s ease, opacity 0.28s ease;
        }
        .balloon-shape::before {
          content: '';
          position: absolute;
          top: 14px;
          left: 14px;
          width: 13px;
          height: 22px;
          background: rgba(255, 255, 255, 0.55);
          border-radius: 50%;
          transform: rotate(25deg);
        }
        .balloon-shape::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 12px;
          height: 10px;
          background: inherit;
          clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
        }
        .balloon-string {
          width: 2px;
          height: 32px;
          background: rgba(136, 19, 55, 0.25);
          margin-top: 7px;
          border-radius: 2px;
          transition: opacity 0.25s ease;
        }
        @keyframes bob {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-10px) rotate(2deg); }
        }
        .balloon-popped .balloon-shape,
        .balloon-popped .balloon-string {
          transform: scale(1.4);
          opacity: 0;
          pointer-events: none;
        }
        .candle-flame {
          transform-origin: center bottom;
          animation: flicker 0.18s ease-in-out infinite alternate;
          transition: opacity 0.35s ease, transform 0.35s ease;
        }
        .candle-flame.out { opacity: 0; transform: scale(0) translateY(-8px); animation: none; }
        @keyframes flicker {
          0% { transform: scale(1) rotate(-3deg); }
          100% { transform: scale(1.08, 0.94) rotate(3deg); }
        }
        .smoke-puff { opacity: 0; }
        .smoke-puff.rise { animation: smokeRise 1.6s ease-out forwards; }
        @keyframes smokeRise {
          0% { opacity: 0.85; transform: translateY(0) scale(0.6); }
          100% { opacity: 0; transform: translateY(-38px) scale(1.8); }
        }
        .bouquet-sway { transform-origin: bottom center; animation: sway 4s ease-in-out infinite; }
        @keyframes sway {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        .envelope {
          position: relative;
          width: 260px;
          height: 170px;
          background: #ffd1e0;
          border-radius: 0 0 18px 18px;
          box-shadow: 0 16px 35px rgba(225, 29, 72, 0.18);
          margin: 0 auto;
        }
        .envelope-flap {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 98px;
          background: #ffb3cb;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          transform-origin: top center;
          transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 4;
        }
        .envelope-pocket {
          position: absolute;
          inset: 0;
          background: linear-gradient(160deg, #ffe0ea 0%, #ffc4d6 100%);
          clip-path: polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%);
          border-radius: 0 0 18px 18px;
          z-index: 3;
        }
        .envelope-seal {
          position: absolute;
          top: 72px;
          left: 50%;
          transform: translateX(-50%);
          width: 44px;
          height: 44px;
          background: #e11d48;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 1.2rem;
          box-shadow: 0 4px 12px rgba(225, 29, 72, 0.35);
          z-index: 5;
          transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .envelope-open .envelope-flap { transform: rotateX(180deg); z-index: 1; }
        .envelope-open .envelope-seal { opacity: 0; transform: translateX(-50%) scale(0.5); }
        .gift-bounce { animation: giftBounce 1.8s ease-in-out infinite; }
        @keyframes giftBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.03); }
        }
        .gift-lid {
          transition: transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease;
          transform-origin: center bottom;
        }
        .gift-opened .gift-lid { transform: translateY(-48px) rotate(-18deg) scale(1.05); opacity: 0; }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up { animation: fadeInUp 0.45s ease forwards; }
      `}</style>

      {/* Floating Hearts Background */}
      <div className="bg-hearts" aria-hidden="true">
        {BG_HEARTS.map((h, i) => (
          <span
            key={i}
            className="bg-heart"
            style={{
              left: h.left,
              fontSize: h.size,
              animationDuration: h.duration,
              animationDelay: h.delay,
            }}
          >
            {h.symbol}
          </span>
        ))}
      </div>

      <canvas
        ref={confettiCanvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-50"
      />

      {wish.musicUrl && (
        <>
          <audio
            ref={audioRef}
            src={wish.musicUrl}
            loop
            preload="auto"
            onEnded={() => setIsPlaying(false)}
          />
          <button
            type="button"
            onClick={toggleMusic}
            className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-white/90 backdrop-blur px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-600 border border-pink-200 shadow-lg cursor-pointer"
          >
            <span>{isPlaying ? "🎵" : "🔇"}</span>
            <span>{isPlaying ? "Music On" : "Music Off"}</span>
          </button>
        </>
      )}

      <div className="font-poppins relative z-10 w-full max-w-2xl flex flex-col items-center my-auto py-4">
        {/* Top bar */}
        <div className="w-full flex items-center justify-between mb-4 px-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-600/80">
            {wish.occasion || "Special Wish"} · From {cfg.senderName || "Me"}
          </span>
          <a
            href="/create"
            className="rounded-full bg-white/80 hover:bg-white border border-pink-200 px-3.5 py-1 text-xs font-medium text-rose-600 shadow-sm transition"
          >
            + Make Yours
          </a>
        </div>

        {/* 6-Stage Progress Dots */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3, 4, 5, 6].map((dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => transitionToStage(dot)}
              aria-label={`Go to stage ${dot}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                stage === dot
                  ? "w-6 bg-rose-600"
                  : dot < stage
                  ? "w-2 bg-rose-400"
                  : "w-2 bg-rose-500/20"
              }`}
            />
          ))}
        </div>

        {/* STAGE 1: Heartbeat Mascot + Welcome */}
        {stage === 1 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-5 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <div className="animate-heartbeat inline-flex items-center justify-center">
              <svg width="110" height="110" viewBox="0 0 120 120" fill="none">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="#ffe4ec"
                  stroke="#fbcfe8"
                  strokeWidth="4"
                />
                <path
                  d="M60 92C60 92 26 71.5 26 46.5C26 35.5 34.5 27 45 27C51.5 27 57 30.5 60 35.5C63 30.5 68.5 27 75 27C85.5 27 94 35.5 94 46.5C94 71.5 60 92 60 92Z"
                  fill="#fb7185"
                />
                <circle cx="48" cy="54" r="3" fill="#4a2334" />
                <circle cx="72" cy="54" r="3" fill="#4a2334" />
                <path
                  d="M55 61C57 64 63 64 65 61"
                  stroke="#4a2334"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h1 className="font-romantic text-4xl sm:text-6xl font-bold text-rose-600 leading-tight">
              {cfg.welcomeTitle}
            </h1>
            <p className="text-sm sm:text-base text-rose-900/80 max-w-md mx-auto">
              I made a little magical surprise just for you,{" "}
              <span className="font-semibold text-rose-600">
                {cfg.partnerName}
              </span>
              .<br />
              Will you open your surprise?
            </p>
            <div className="relative flex flex-wrap items-center justify-center gap-4 min-h-[76px] pt-1">
              <button
                type="button"
                onClick={handleYes}
                style={{ transform: `scale(${yesScale})` }}
                className="btn-romantic rounded-full px-8 py-3.5 font-semibold text-base sm:text-lg cursor-pointer z-10"
              >
                Yes, show me! 💖
              </button>
              <button
                type="button"
                onMouseEnter={dodgeNo}
                onClick={dodgeNo}
                style={{
                  transform: `translate(${noOffset.x}px, ${noOffset.y}px) scale(${noScale})`,
                }}
                className="bg-white text-rose-500 border-2 border-rose-200 rounded-full px-6 py-3 font-medium text-sm sm:text-base cursor-pointer shadow-sm transition"
              >
                No 🙈
              </button>
            </div>
            {noClicks > 0 && (
              <p className="text-xs text-rose-400 h-4">
                {NO_HINTS[Math.min(noClicks - 1, NO_HINTS.length - 1)]}
              </p>
            )}
          </section>
        )}

        {/* STAGE 2: Glossy Bobbing Balloons */}
        {stage === 2 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-6 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <h2 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-600">
              Pop the Balloons 🎈
            </h2>
            <p className="text-sm sm:text-base text-rose-900/75">
              Tap each floating balloon to reveal a secret message just for you.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-lg mx-auto">
              {balloons.map((word, idx) => {
                const popped = poppedBalloons.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePopBalloon(idx)}
                    className={`relative min-h-[155px] flex flex-col items-center justify-center cursor-pointer ${
                      popped ? "balloon-popped" : ""
                    }`}
                  >
                    <div
                      className="balloon-shape"
                      style={{
                        backgroundColor:
                          BALLOON_COLORS[idx % BALLOON_COLORS.length],
                        animationDelay: `${idx * 0.35}s`,
                      }}
                    />
                    <div className="balloon-string" />
                    <span
                      className={`font-romantic text-2xl sm:text-3xl font-bold text-rose-900 transition-all duration-500 ${
                        popped
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-50 pointer-events-none"
                      }`}
                    >
                      {word}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm font-medium text-rose-500">
              Pop all {balloons.length} balloons ({poppedBalloons.length}/
              {balloons.length})
            </p>
            {poppedBalloons.length >= balloons.length && (
              <button
                type="button"
                onClick={() => transitionToStage(3)}
                className="btn-romantic rounded-full px-8 py-3 font-semibold fade-in-up cursor-pointer"
              >
                Continue ✨
              </button>
            )}
          </section>
        )}

        {/* STAGE 3: 2-Tier Cake SVG + Flicker Flames + Smoke */}
        {stage === 3 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-5 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <h2 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-600">
              Make a Wish 🎂
            </h2>
            <p className="text-sm sm:text-base text-rose-900/75">
              Close your eyes, make your sweetest wish, then tap the cake or
              button below.
            </p>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleBlowCandles}
                className="cursor-pointer"
              >
                <svg width="240" height="210" viewBox="0 0 240 210" fill="none">
                  <ellipse
                    cx="120"
                    cy="186"
                    rx="98"
                    ry="16"
                    fill="#fff"
                    stroke="#fbcfe8"
                    strokeWidth="3"
                  />
                  <rect
                    x="44"
                    y="126"
                    width="152"
                    height="58"
                    rx="14"
                    fill="#fbcfe8"
                  />
                  <path
                    d="M44 138C44 138 60 154 76 138C92 122 106 154 120 138C134 122 150 154 166 138C182 122 196 138 196 138V126H44V138Z"
                    fill="#fff"
                  />
                  <rect
                    x="66"
                    y="78"
                    width="108"
                    height="50"
                    rx="12"
                    fill="#f9a8d4"
                  />
                  <path
                    d="M66 90C66 90 79 104 92 90C105 76 112 104 120 90C128 76 138 104 150 90C162 76 174 90 174 90V78H66V90Z"
                    fill="#fff"
                  />
                  <rect
                    x="88"
                    y="42"
                    width="10"
                    height="36"
                    rx="4"
                    fill="#fde68a"
                  />
                  <path
                    className={`candle-flame ${candlesBlown ? "out" : ""}`}
                    d="M93 16C93 16 101 25 101 30C101 34.4 97.4 38 93 38C88.6 38 85 34.4 85 30C85 25 93 16 93 16Z"
                    fill="#fb923c"
                  />
                  <circle
                    className={`smoke-puff ${candlesBlown ? "rise" : ""}`}
                    cx="93"
                    cy="32"
                    r="5"
                    fill="#e2e8f0"
                  />

                  <rect
                    x="115"
                    y="34"
                    width="10"
                    height="44"
                    rx="4"
                    fill="#a7f3d0"
                  />
                  <path
                    className={`candle-flame ${candlesBlown ? "out" : ""}`}
                    d="M120 8C120 8 128 17 128 22C128 26.4 124.4 30 120 30C115.6 30 112 26.4 112 22C112 17 120 8 120 8Z"
                    fill="#fb923c"
                  />
                  <circle
                    className={`smoke-puff ${candlesBlown ? "rise" : ""}`}
                    cx="120"
                    cy="24"
                    r="5"
                    fill="#e2e8f0"
                  />

                  <rect
                    x="142"
                    y="42"
                    width="10"
                    height="36"
                    rx="4"
                    fill="#bfdbfe"
                  />
                  <path
                    className={`candle-flame ${candlesBlown ? "out" : ""}`}
                    d="M147 16C147 16 155 25 155 30C155 34.4 151.4 38 147 38C142.6 38 139 34.4 139 30C139 25 147 16 147 16Z"
                    fill="#fb923c"
                  />
                  <circle
                    className={`smoke-puff ${candlesBlown ? "rise" : ""}`}
                    cx="147"
                    cy="32"
                    r="5"
                    fill="#e2e8f0"
                  />
                </svg>
              </button>
            </div>
            {candlesBlown && (
              <p className="font-romantic text-2xl sm:text-3xl font-bold text-rose-600 fade-in-up">
                Your wish is on its way ✨
              </p>
            )}
            <div className="flex justify-center">
              {!candlesBlown ? (
                <button
                  type="button"
                  onClick={handleBlowCandles}
                  className="btn-romantic rounded-full px-8 py-3 font-semibold cursor-pointer"
                >
                  Blow Out Candles 💨
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => transitionToStage(4)}
                  className="btn-romantic rounded-full px-8 py-3 font-semibold fade-in-up cursor-pointer"
                >
                  Continue 💕
                </button>
              )}
            </div>
          </section>
        )}

        {/* STAGE 4: Swaying Bouquet + Reasons Tabs */}
        {stage === 4 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-5 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <h2 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-600">
              Reasons Why I Love You 🌷
            </h2>
            <p className="text-sm sm:text-base text-rose-900/75">
              Tap any tab below to read a little piece of my heart.
            </p>
            <div className="bouquet-sway inline-flex justify-center">
              <svg width="110" height="84" viewBox="0 0 110 84" fill="none">
                <path
                  d="M55 78C55 60 36 46 30 30"
                  stroke="#4ade80"
                  strokeWidth="3.5"
                />
                <path d="M55 78V22" stroke="#22c55e" strokeWidth="3.5" />
                <path
                  d="M55 78C55 60 74 46 80 30"
                  stroke="#4ade80"
                  strokeWidth="3.5"
                />
                <path
                  d="M18 24C18 14 26 12 30 22C34 12 42 14 42 24C42 32 36 37 30 37C24 37 18 32 18 24Z"
                  fill="#f472b6"
                />
                <path
                  d="M42 18C42 6 51 4 55 15C59 4 68 6 68 18C68 27 61.5 33 55 33C48.5 33 42 27 42 18Z"
                  fill="#e11d48"
                />
                <path
                  d="M68 24C68 14 76 12 80 22C84 12 92 14 92 24C92 32 86 37 80 37C74 37 68 32 68 24Z"
                  fill="#fb7185"
                />
              </svg>
            </div>
            {reasons.length > 0 && (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 w-full">
                  {reasons.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveTab(idx)}
                      className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                        activeTab === idx
                          ? "btn-romantic -translate-y-0.5"
                          : "bg-white/80 text-rose-900 border border-pink-200 hover:bg-white"
                      }`}
                    >
                      {item.icon} {item.tab || `Reason ${idx + 1}`}
                    </button>
                  ))}
                </div>
                {currentReason && (
                  <div className="w-full bg-white/90 border border-pink-200 rounded-2xl p-5 sm:p-6 shadow-sm min-h-[120px] flex flex-col justify-center fade-in-up">
                    <div className="text-2xl mb-1">
                      {currentReason.icon || "💖"}
                    </div>
                    <h3 className="font-semibold text-rose-600 text-base sm:text-lg mb-1">
                      {currentReason.title}
                    </h3>
                    <p className="text-sm sm:text-base text-rose-900/80 leading-relaxed">
                      {currentReason.text}
                    </p>
                  </div>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => transitionToStage(5)}
              className="btn-romantic rounded-full px-8 py-3 font-semibold cursor-pointer"
            >
              Continue 💌
            </button>
          </section>
        )}

        {/* STAGE 5: Envelope Flap Animation + Love Letter */}
        {stage === 5 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-6 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <h2 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-600">
              A Letter For You 💌
            </h2>
            <p className="text-sm sm:text-base text-rose-900/75">
              {envelopeOpen
                ? "Written with all my heart ✨"
                : "Tap the sealed envelope to open your letter."}
            </p>
            <div
              role="button"
              tabIndex={0}
              onClick={handleOpenEnvelope}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleOpenEnvelope();
              }}
              className={`cursor-pointer ${envelopeOpen ? "envelope-open" : ""}`}
              style={{ perspective: "900px" }}
            >
              <div className="envelope">
                <div className="envelope-flap" />
                <div className="envelope-pocket" />
                <div className="envelope-seal">❤️</div>
              </div>
            </div>

            {envelopeOpen && (
              <div className="w-full text-left bg-[#fffdfb] border-2 border-[#fbcfe8] shadow-[0_18px_40px_rgba(225,29,72,0.14)] rounded-[1.25rem] p-5 sm:p-8 fade-in-up">
                <p className="font-romantic text-2xl sm:text-3xl font-bold text-rose-600 mb-3">
                  {cfg.letterSalutation || "Dearest My Love,"}
                </p>
                <div className="space-y-3 text-sm sm:text-base text-rose-900/85 leading-relaxed">
                  {paragraphs.length > 0 ? (
                    paragraphs.map((para, idx) => <p key={idx}>{para}</p>)
                  ) : (
                    <p>Wishing you all the happiness in the world.</p>
                  )}
                </div>
                <p className="font-romantic text-2xl sm:text-3xl font-bold text-rose-600 mt-5 text-right">
                  {cfg.letterSignature || "Forever yours, Me ❤️"}
                </p>
              </div>
            )}

            {envelopeOpen && (
              <button
                type="button"
                onClick={() => transitionToStage(6)}
                className="btn-romantic rounded-full px-8 py-3 font-semibold fade-in-up cursor-pointer"
              >
                Continue to Final Gift 🎁
              </button>
            )}
          </section>
        )}

        {/* STAGE 6: Bouncing Gift Box + Lid Pop + Photo Carousel */}
        {stage === 6 && (
          <section
            className={`glass-card w-full p-6 sm:p-10 text-center space-y-5 ${
              stageVisible ? "stage-enter" : "stage-exit"
            }`}
          >
            <h2 className="font-romantic text-4xl sm:text-5xl font-bold text-rose-600">
              One Last Surprise 🎁
            </h2>

            {!giftOpen ? (
              <>
                <p className="text-sm sm:text-base text-rose-900/75">
                  Tap the gift box to unwrap your final surprise!
                </p>
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="gift-bounce cursor-pointer"
                  >
                    <svg width="170" height="160" viewBox="0 0 170 160" fill="none">
                      <rect
                        x="30"
                        y="64"
                        width="110"
                        height="82"
                        rx="14"
                        fill="#fb7185"
                        stroke="#e11d48"
                        strokeWidth="2.5"
                      />
                      <rect x="77" y="64" width="16" height="82" fill="#fff1f2" />
                      <g className="gift-lid">
                        <rect
                          x="22"
                          y="42"
                          width="126"
                          height="26"
                          rx="10"
                          fill="#f43f5e"
                          stroke="#be123c"
                          strokeWidth="2.5"
                        />
                        <rect
                          x="77"
                          y="42"
                          width="16"
                          height="26"
                          fill="#fff1f2"
                        />
                        <path
                          d="M85 42C72 22 52 22 56 35C59 42 74 42 85 42Z"
                          fill="#fda4af"
                          stroke="#e11d48"
                          strokeWidth="2"
                        />
                        <path
                          d="M85 42C98 22 118 22 114 35C111 42 96 42 85 42Z"
                          fill="#fda4af"
                          stroke="#e11d48"
                          strokeWidth="2"
                        />
                        <circle cx="85" cy="40" r="6" fill="#e11d48" />
                      </g>
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center space-y-5 fade-in-up">
                {photos.length > 0 && currentPhoto && (
                  <div className="w-64 sm:w-72 bg-white p-3 pb-4 rounded-2xl shadow-lg border border-pink-200 -rotate-1 hover:rotate-0 transition-transform duration-300 flex flex-col items-center">
                    <div className="w-full aspect-square rounded-xl bg-gradient-to-br from-pink-100 via-rose-50 to-pink-200 overflow-hidden relative flex items-center justify-center">
                      <img
                        src={currentPhoto.url}
                        alt={currentPhoto.caption || `Memory ${photoIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotoIdx(
                                (prev) => (prev - 1 + photos.length) % photos.length
                              )
                            }
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 text-rose-600 shadow font-bold z-10 cursor-pointer"
                          >
                            ‹
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotoIdx((prev) => (prev + 1) % photos.length)
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 text-rose-600 shadow font-bold z-10 cursor-pointer"
                          >
                            ›
                          </button>
                        </>
                      )}
                    </div>
                    {currentPhoto.caption && (
                      <p className="font-romantic text-xl text-rose-600 mt-3">
                        {currentPhoto.caption}
                      </p>
                    )}
                    {photos.length > 1 && (
                      <div className="flex items-center justify-center gap-1.5 mt-2">
                        {photos.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setPhotoIdx(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === photoIdx
                                ? "w-4 bg-rose-600"
                                : "w-2 bg-rose-200"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <h3 className="font-romantic text-3xl sm:text-4xl font-bold text-rose-600">
                  {cfg.finalHeading || "I Love You Forever & Always ❤️"}
                </h3>
                {cfg.finalMessage && (
                  <p className="text-sm sm:text-base text-rose-900/80 max-w-md">
                    {cfg.finalMessage}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleReplay}
                  className="btn-romantic rounded-full px-8 py-3 font-semibold cursor-pointer"
                >
                  Replay Surprise ↻
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function WishViewerPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#0c0a09] text-[#f5efe6] flex items-center justify-center p-6"><p className="text-xs tracking-[0.2em] uppercase text-[#c7b9a1]">Opening your wish...</p></main>
      }
    >
      <WishViewerContent />
    </Suspense>
  );
}

