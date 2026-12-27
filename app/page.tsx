"use client";

import { useState } from "react";
import Link from "next/link";

const CATEGORIES = ["All", "Birthday", "Anniversary", "Romantic", "Just Because"];

const DEMO_VIDEO_EMBED_URL = "https://www.youtube.com/embed/xrfKyH2_gzI";
const DEMO_VIDEO_WATCH_URL = "http://www.youtube.com/watch?v=xrfKyH2_gzI";

const MAIN_TEMPLATE = {
  id: "signature-wish",
  title: "Signature Interactive Wish",
  category: "Birthday",
  badge: "1 Active Template",
  desc: "Welcome screen, pop balloons, cake wish, 4 reasons tabs, love letter & photo surprise with music.",
  highlights: [
    "6 Interactive Stages",
    "Background Music Control",
    "Photo Slider & Captions",
  ],
  createUrl: "/create",
};

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const matchesCategory =
    selectedCategory === "All" ||
    MAIN_TEMPLATE.category.toLowerCase() === selectedCategory.toLowerCase();

  const matchesSearch =
    !searchQuery.trim() ||
    MAIN_TEMPLATE.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    MAIN_TEMPLATE.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
    MAIN_TEMPLATE.category.toLowerCase().includes(searchQuery.toLowerCase());

  const showTemplate = matchesCategory && matchesSearch;

  return (
    <main className="min-h-screen bg-[#070b14] text-slate-100 selection:bg-rose-500/30 selection:text-white">
      {/* Top Bar — Logo left side, Create Now right side */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-indigo-600 text-white text-sm shadow-md shadow-rose-500/20">
              I
            </span>
            <span className="tracking-tight text-white">Ishq</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <Link href="/" className="hover:text-white transition">
              Home
            </Link>
            <a href="#templates" className="hover:text-white transition">
              Templates
            </a>
            <Link href="/create" className="hover:text-white transition">
              Create Wish
            </Link>
          </nav>

          <Link
            href="/create"
            className="shrink-0 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition shadow-md shadow-rose-600/25"
          >
            Create Now
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[38rem] rounded-full bg-rose-600/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-20 text-center space-y-5">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-rose-500/10 border border-rose-400/25 text-rose-200 text-xs font-medium">
            ✨ 1 Signature Wish Template Available
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white max-w-3xl mx-auto leading-tight">
            Ek Khaas Wish Banayein,{" "}
            <span className="text-rose-400">Har Moment</span> Ko Yaadgar Karein
          </h1>

          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
            Naam, reasons, love letter, photos aur music set karke turant ek
            shareable wish link banayein.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/create"
              className="rounded-xl bg-rose-600 hover:bg-rose-500 px-6 py-3 text-sm sm:text-base font-semibold text-white transition shadow-lg shadow-rose-600/25"
            >
              Start Creating Wish →
            </Link>
            <button
              type="button"
              onClick={() => setIsDemoOpen(true)}
              className="rounded-xl bg-[#0e1525] hover:bg-[#17223b] border border-white/15 px-6 py-3 text-sm sm:text-base font-semibold text-slate-200 transition"
            >
              ▶ Watch Demo Video
            </button>
          </div>

          {/* 4 Feature Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto pt-8">
            {[
              { icon: "✨", label: "Interactive Stages" },
              { icon: "🖼️", label: "Photo & Caption Support" },
              { icon: "🎵", label: "Music & Volume Control" },
              { icon: "🔗", label: "Instant Wish Link" },
            ].map((feat, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#0c1322]/90 border border-white/10 px-3.5 py-3 text-xs sm:text-sm font-medium text-slate-200 flex items-center justify-center gap-2"
              >
                <span>{feat.icon}</span>
                <span>{feat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Showcase Section (Compact Vertical Card Grid) */}
      <section
        id="templates"
        className="max-w-7xl mx-auto px-4 sm:px-8 py-14 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Explore Templates
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              A hand-picked interactive wish website for special occasions
            </p>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full sm:w-64 rounded-xl bg-[#0c1322] border border-white/15 px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition ${
                selectedCategory === cat
                  ? "bg-rose-600 border-rose-500 text-white shadow-sm shadow-rose-600/30"
                  : "bg-[#0c1322] border-white/10 text-slate-300 hover:border-white/25"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 3-Column Grid with 1 Active Template Card */}
        {showTemplate ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <article className="rounded-2xl bg-[#0c1322] border border-rose-500/25 hover:border-rose-500/50 p-4 flex flex-col justify-between transition shadow-xl">
              <div className="space-y-4">
                {/* Top Preview Box */}
                <div className="relative h-40 w-full rounded-xl bg-gradient-to-br from-rose-200 via-pink-100 to-rose-300 p-3.5 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-950/75 text-white">
                      {MAIN_TEMPLATE.category}
                    </span>
                    <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/80 text-rose-100">
                      {MAIN_TEMPLATE.badge}
                    </span>
                  </div>

                  <div className="text-center pb-2">
                    <p className="text-lg font-serif italic font-semibold text-rose-800 drop-shadow-xs">
                      Happy Birthday, My Love
                    </p>
                  </div>
                </div>

                {/* Title & Short Description */}
                <div className="space-y-1.5 px-1">
                  <h3 className="text-lg font-bold text-white">
                    {MAIN_TEMPLATE.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {MAIN_TEMPLATE.desc}
                  </p>
                </div>

                {/* Bullet Points */}
                <ul className="space-y-1.5 px-1 text-xs text-slate-300">
                  {MAIN_TEMPLATE.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-rose-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Actions */}
              <div className="pt-5 mt-4 space-y-2">
                <Link
                  href={MAIN_TEMPLATE.createUrl}
                  className="block w-full text-center rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 text-sm font-semibold text-white transition"
                >
                  Use Template →
                </Link>
                <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setIsDemoOpen(true)}
                    className="hover:text-rose-300 transition"
                  >
                    Watch Demo
                  </button>
                  <span>•</span>
                  <a
                    href={DEMO_VIDEO_WATCH_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-rose-300 transition"
                  >
                    YouTube ↗
                  </a>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0c1322] border border-white/10 p-8 text-center space-y-3">
            <p className="text-sm text-slate-300">
              Is filter ke liye template hide hai. Sabhi dekhne ke liye{" "}
              <strong className="text-white">All</strong> select karein.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filter
            </button>
          </div>
        )}
      </section>

      {/* Demo Video Modal */}
      {isDemoOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsDemoOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[#0c1322] border border-white/15 p-4 sm:p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Wish Template Demo Video
                </h3>
                <p className="text-xs text-slate-400">
                  Interactive stages, balloons, cake wish, letter & photo surprise preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDemoOpen(false)}
                className="rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition"
              >
                Close ✕
              </button>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
              <iframe
                src={DEMO_VIDEO_EMBED_URL}
                title="Wish Template Demo Video"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <a
                href={DEMO_VIDEO_WATCH_URL}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-rose-300 hover:text-rose-200 underline"
              >
                Open on YouTube ↗
              </a>
              <Link
                href="/create"
                className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition"
              >
                Create This Wish →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© 2026 Ishq</p>
          <Link href="/create" className="hover:text-slate-300 transition">
            Create Wish →
          </Link>
        </div>
      </footer>
    </main>
  );
}