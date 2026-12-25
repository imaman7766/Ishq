import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-950 via-neutral-950 to-black text-white flex flex-col">
      {/* Navbar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-rose-300 via-pink-400 to-amber-200 bg-clip-text text-transparent">
            Ishq
          </span>
        </div>
        <Link
          href="/create"
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-medium transition"
        >
          Create Wish
        </Link>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-200 text-xs font-medium mb-6">
          ✨ Personalized Interactive Wishing Pages
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight mb-6">
          Turn your feelings into an{" "}
          <span className="bg-gradient-to-r from-rose-400 via-pink-300 to-amber-200 bg-clip-text text-transparent">
            unforgettable wish
          </span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-300 max-w-2xl mb-10 leading-relaxed">
          Create a beautiful, animated webpage with custom letters, photo
          galleries, and heartfelt memories—ready to share with a single link in
          seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link
            href="/create"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white font-semibold shadow-lg shadow-rose-900/40 transition transform hover:-translate-y-0.5"
          >
            Create Your Wish Free →
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-neutral-200 font-medium transition"
          >
            See What&apos;s Inside
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="w-full max-w-5xl mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="text-2xl mb-3">📸</div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Photo Memories
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Upload your favorite moments directly and display them in a clean,
            animated gallery.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="text-2xl mb-3">💌</div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Custom Letters
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Write personal messages, special reasons, and heartfelt notes made
            just for them.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
          <div className="text-2xl mb-3">🔗</div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Instant Share Link
          </h3>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Get a unique, ready-to-share link right after creating—perfect for
            WhatsApp or Instagram.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 text-center text-xs text-neutral-500">
        Made with love • Ishq Platform
      </footer>
    </main>
  );
}