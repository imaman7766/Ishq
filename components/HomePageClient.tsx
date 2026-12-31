"use client";
import { type CatalogOverride, useLiveCatalog } from '../hooks/useLiveCatalog';
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Header } from "./Header";
import { LivePreviewModal } from "./LivePreviewModal";
import { LiveSandbox } from "./LiveSandbox";
import { TemplateCard } from "./TemplateCard";
import {
  CURRENCIES,
  CurrencyCode,
  FAQ_ITEMS,
  GIFT_TEMPLATES,
  GiftTemplate,
  OCCASION_CATEGORIES,
  OccasionCategory,
  PRICING_TIERS,
  formatPrice,
} from "../data/templates";
import { AppPage } from "../types/store";

const STORAGE_CURRENCY = "ishq_currency_v1";

const VALUE_POINTS = [
  {
    title: "Six interactive stages",
    detail: "Welcome screen, balloon pops, cake candles, reasons tabs, sealed letter, and gift box.",
  },
  {
    title: "Ready in minutes",
    detail: "Personalize every message, color mood, and photo directly from your browser.",
  },
  {
    title: "Gentle built-in music",
    detail: "Pair every surprise with a soft music-box chime that plays smoothly on phones.",
  },
  {
    title: "One private link",
    detail: "Opens effortlessly in any browser with zero app downloads or sign-ins.",
  },
];

const HERO_SHOWCASE = [
  {
    label: "Birthday",
    templateId: "signature-birthday-wish",
    caption: "Live birthday demo",
    image: "/assets/images/template_birthday_editorial_1798350706552.jpg",
    alt: "Smartphone on pale travertine displaying a warm golden birthday photo collage beside a taper candle",
  },
  {
    label: "Anniversary",
    templateId: "rosewood-anniversary",
    caption: "Signature 6-stage flow",
    image: "/assets/images/hero_digital_gift_showcase_1798350706060.jpg",
    alt: "Overhead view of a matte smartphone showing a soft floral digital wish card beside a wax-sealed envelope",
  },
  {
    label: "Proposal",
    templateId: "midnight-confession",
    caption: "Twilight letter edition",
    image: "/assets/images/template_proposal_letter_1798350707393.jpg",
    alt: "Dark smartphone beside a textured ivory wax-sealed envelope displaying a starry twilight sky",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01.",
    title: "Pick a template",
    detail: "Explore birthday, anniversary, proposal, festive, or friendship themes on the Templates page.",
  },
  {
    step: "02.",
    title: "Personalize 6 stages",
    detail: "Edit recipient name, 4 balloon words, 4 reasons tabs, letter paragraphs, photos, and chime.",
  },
  {
    step: "03.",
    title: "Preview live",
    detail: "Jump directly through every stage inside the phone frame to verify pacing and spelling.",
  },
  {
    step: "04.",
    title: "Share one link",
    detail: "Copy your unique wish link and send it right on time for midnight or any special moment.",
  },
];

const STAGE_WALKTHROUGH = [
  {
    num: "01",
    title: "Playful Welcome",
    note: "A warm greeting with a lighthearted “No” button that nudges them toward opening the surprise.",
  },
  {
    num: "02",
    title: "Pop Four Balloons",
    note: "Four interactive balloons pop one by one to reveal your custom short line or secret message.",
  },
  {
    num: "03",
    title: "Cake & Candle Wish",
    note: "A quiet pause to make a wish and tap to blow out glowing candles right on the screen.",
  },
  {
    num: "04",
    title: "Four Reasons Tabs",
    note: "Four tabbed keepsake cards celebrating small habits, inside jokes, and favorite memories.",
  },
  {
    num: "05",
    title: "Wax-Sealed Letter",
    note: "An envelope that breaks open into your full handwritten-style note and signature.",
  },
  {
    num: "06",
    title: "Gift Box & Photos",
    note: "Unwrap a closing surprise revealing your photo slider, captions, and replay button.",
  },
];

export function HomePageClient({ initialOverrides }: { initialOverrides?: Record<string, CatalogOverride> }) {
  const { templates } = useLiveCatalog(initialOverrides);
  const router = useRouter();
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [heroIdx, setHeroIdx] = useState(0);
  const [stageGuideIdx, setStageGuideIdx] = useState(0);
  const [previewTemplate, setPreviewTemplate] = useState<GiftTemplate | null>(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_CURRENCY);
      if (saved && saved in CURRENCIES) setCurrency(saved as CurrencyCode);
    } catch {
      // ignore
    }
  }, []);

  const handleCurrency = (code: CurrencyCode) => {
    setCurrency(code);
    try {
      window.localStorage.setItem(STORAGE_CURRENCY, code);
    } catch {
      // ignore
    }
  };

  const featuredTemplates = useMemo(
  () => templates.filter((t) => t.status === "live" && t.isFeatured).slice(0, 3),
  [templates],
);

  const navigate = (targetPage: AppPage, sectionId?: string) => {
    if (targetPage === "templates") {
      router.push("/templates");
      return;
    }
    if (targetPage === "create") {
      router.push("/create");
      return;
    }
    if (targetPage === "login") {
      router.push("/login");
      return;
    }
    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToTemplates = (cat: OccasionCategory = "All") => {
    const query = cat === "All" ? "" : `?category=${encodeURIComponent(cat)}`;
    router.push(`/templates${query}`);
  };

  const handleUseTemplate = (template: GiftTemplate) => {
    router.push(`/create?template=${encodeURIComponent(template.slug)}`);
  };

  const heroItems = (() => {
    const liveList = templates.filter((t) => t.status === "live" && t.imageUrl);
    const pool = liveList.length > 0 ? liveList : templates.filter((t) => t.imageUrl);
    const shortLabel = (slug: string, category: string) => {
      if (slug === "midnight-new-year") return "New Year";
      if (slug === "lantern-proposal") return "Proposal";
      if (slug === "velvet-midnight-birthday") return "Velvet Bday";
      if (slug === "signature-birthday-wish") return "Birthday";
      return category === "Love & Proposal" ? "Proposal" : category;
    };
    return pool.slice(0, 3).map((tpl) => ({
      label: shortLabel(tpl.slug, tpl.category),
      template: tpl,
      caption: `${tpl.stagesCount}-stage live demo · ₹${tpl.priceINR}`,
      image: tpl.imageUrl as string,
      alt: tpl.imageAlt || tpl.title,
    }));
  })();
  const safeHeroIdx = heroIdx < heroItems.length ? heroIdx : 0;
  const activeHero = heroItems[safeHeroIdx] ?? {
    label: HERO_SHOWCASE[0].label,
    template: templates[0],
    caption: HERO_SHOWCASE[0].caption,
    image: HERO_SHOWCASE[0].image,
    alt: HERO_SHOWCASE[0].alt,
  };
  const activeHeroTemplate = activeHero.template ?? templates[0];

  return (
    <div id="top" className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header currentPage="home" savedWishCount={0} onNavigate={navigate} />

      <main>
        {/* 1. Split Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-14 pt-10 md:pb-20 md:pt-14">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[var(--color-accent)]">
                Interactive wish studio
              </p>
              <h1 className="mt-3 text-[clamp(2.45rem,4.7vw,3.9rem)] font-medium leading-[1.06] tracking-tight text-[var(--color-ink)] text-balance">
                Turn a heartfelt wish into a link{" "}
                <em className="font-normal italic text-[var(--color-accent)]">
                  they will keep
                </em>
              </h1>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-[var(--color-muted)]">
                Create interactive surprise websites for birthdays, anniversaries, proposals,
                and festivals—personalized with popping balloons, cake candles, sealed letters,
                photos, and gentle music.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => goToTemplates("All")}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[var(--color-accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
                >
                  Explore Templates
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(activeHeroTemplate)}
                  className="whitespace-nowrap shrink-0 rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface)] cursor-pointer"
                >
                  Try Live Demo
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-muted)]">
                <span>{templates.filter((t) => t.status === "live").length} live themes</span>
                <span aria-hidden="true">·</span>
                <span>Essential Template </span>
                <span aria-hidden="true">·</span>
                <span>No app required</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-surface)] sm:min-h-[410px]">
                <img
                  src={activeHero.image}
                  alt={activeHero.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-opacity duration-300 lg:h-full"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-white/80">{activeHero.caption}</p>
                      <p className="font-display mt-0.5 text-xl font-medium text-white">
                        {activeHeroTemplate.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(activeHeroTemplate)}
                      className="whitespace-nowrap shrink-0 rounded-md bg-white px-4 py-2 text-xs font-medium text-[#171316] transition-colors hover:bg-[#F4ECEF] cursor-pointer"
                    >
                      Play Demo
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-white/20 pt-3">
                    {heroItems.map((item, idx) => (
                      <button
                        key={item.template.id}
                        type="button"
                        onClick={() => setHeroIdx(idx)}
                        className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          idx === safeHeroIdx
                            ? "bg-white text-[#171316]"
                            : "text-white/80 hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 border-t border-[var(--color-line)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_POINTS.map((point) => (
              <div key={point.title}>
                <h2 className="font-sans text-sm font-semibold text-[var(--color-ink)]">
                  {point.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--color-muted)]">
                  {point.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Featured Collection */}
        <section className="border-t border-[var(--color-line)] py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-medium text-[var(--color-accent)]">
                  Featured collection
                </p>
                <h2 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance sm:text-4xl">
                  Start with a signature theme
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div
                  className="inline-flex rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] p-1 shrink-0"
                  role="group"
                  aria-label="Select display currency"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => handleCurrency(code)}
                      className={`whitespace-nowrap shrink-0 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        currency === code
                          ? "bg-[var(--color-ink)] text-white"
                          : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => goToTemplates("All")}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-sm font-medium text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                >
                  View all {templates.length} templates
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  currency={currency}
                  onPreview={setPreviewTemplate}
                  onUseTemplate={handleUseTemplate}
                />
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--color-line)] pt-6 text-sm">
              <span className="text-xs font-medium text-[var(--color-muted)]">
                Browse by occasion
              </span>
              {OCCASION_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => goToTemplates(cat)}
                  className="text-xs font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. How It Works & 6-Stage Journey + Sandbox */}
        <section
          id="how-it-works"
          className="border-t border-[var(--color-line)] bg-[var(--color-surface)]/65 py-16 md:py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[var(--color-accent)]">How it works</p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance sm:text-4xl">
                Four quiet steps from template to surprise
              </h2>
            </div>

            <div className="mt-10 grid gap-8 border-b border-[var(--color-line)] pb-14 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step}>
                  <p className="tabular-nums font-display text-xl font-medium text-[var(--color-accent)]">
                    {item.step}
                  </p>
                  <h3 className="mt-2 font-sans text-base font-semibold text-[var(--color-ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-b border-[var(--color-line)] py-12">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="text-xs font-medium text-[var(--color-accent)]">
                    Inside every wish
                  </p>
                  <h3 className="font-display mt-1 text-2xl font-medium text-[var(--color-ink)]">
                    Six moments they unfold one by one
                  </h3>
                </div>
                <p className="text-xs text-[var(--color-muted)]">Select a stage to inspect it</p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {STAGE_WALKTHROUGH.map((stage, idx) => {
                  const active = idx === stageGuideIdx;
                  return (
                    <button
                      key={stage.num}
                      type="button"
                      onClick={() => setStageGuideIdx(idx)}
                      className={`rounded-md border px-3 py-3 text-left transition-colors cursor-pointer ${
                        active
                          ? "border-[var(--color-accent)] bg-[var(--color-paper)] text-[var(--color-ink)]"
                          : "border-[var(--color-line)] bg-transparent text-[var(--color-muted)] hover:bg-[var(--color-paper)]/60 hover:text-[var(--color-ink)]"
                      }`}
                    >
                      <span
                        className={`tabular-nums text-[11px] font-medium ${
                          active ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"
                        }`}
                      >
                        {stage.num}
                      </span>
                      <p className="mt-1 text-xs font-semibold">{stage.title}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col justify-between gap-4 rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] px-5 py-4 sm:flex-row sm:items-center">
                <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-muted)]">
                  <span className="font-semibold text-[var(--color-ink)]">
                    {STAGE_WALKTHROUGH[stageGuideIdx].num}.{" "}
                    {STAGE_WALKTHROUGH[stageGuideIdx].title} —{" "}
                  </span>
                  {STAGE_WALKTHROUGH[stageGuideIdx].note}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(templates[0])}
                  className="whitespace-nowrap shrink-0 text-xs font-medium text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                >
                  Open preview →
                </button>
              </div>
            </div>

            <div className="pt-14">
              <LiveSandbox onUseTemplate={handleUseTemplate} />
            </div>
          </div>
        </section>

        {/* 4. Pricing */}
        <section id="pricing" className="border-t border-[var(--color-line)] py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[var(--color-accent)]">Pricing</p>
                <h2 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance sm:text-4xl">
                  Simple, transparent pricing for every occasion
                </h2>
              </div>
              <div
                className="inline-flex rounded-md border border-[var(--color-line)] bg-[var(--color-paper)] p-1 shrink-0"
                role="group"
                aria-label="Select display currency"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleCurrency(code)}
                    className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      currency === code
                        ? "bg-[var(--color-ink)] text-white"
                        : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {PRICING_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`flex flex-col rounded-lg border p-6 ${
                    tier.featured
                      ? "border-[var(--color-accent)] bg-[var(--color-blush)]/45"
                      : "border-[var(--color-line)] bg-[var(--color-paper)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-medium text-[var(--color-ink)]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="text-xs font-medium text-[var(--color-accent)]">
                        Most chosen
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">
                    {tier.summary}
                  </p>
                  <div className="mt-6 flex items-baseline gap-2 border-t border-[var(--color-line)] pt-5">
                    <span className="tabular-nums text-3xl font-semibold text-[var(--color-ink)]">
                      {formatPrice(tier.priceINR, currency)}
                    </span>
                    <span className="text-xs text-[var(--color-muted)]">{tier.priceSuffix}</span>
                  </div>
                  <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[var(--color-muted)]">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() =>
                      tier.id === "starter"
                        ? handleUseTemplate(templates[0])
                        : goToTemplates("All")
                    }
                    className={`mt-7 w-full rounded-md px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      tier.featured
                        ? "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)]"
                        : "border border-[var(--color-line)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FAQ */}
        <section
          id="faq"
          className="border-t border-[var(--color-line)] bg-[var(--color-surface)]/50 py-16 md:py-20"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[var(--color-accent)]">Questions</p>
              <h2 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance">
                Platform details at a glance
              </h2>
            </div>
            <div className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)] lg:col-span-8">
              {FAQ_ITEMS.map((item, idx) => {
                const expanded = openFaq === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenFaq(expanded ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                    >
                      <span className="font-sans text-[15px] font-semibold text-[var(--color-ink)]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200 ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {expanded && (
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-[var(--color-muted)]">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Closing CTA */}
        <section className="border-t border-[var(--color-line)] bg-[var(--color-paper)] py-16 md:py-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
            <p className="text-sm font-medium text-[var(--color-accent)]">Ready when you are</p>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-[var(--color-ink)] text-balance sm:text-5xl">
              Give someone a moment they can revisit anytime
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--color-muted)]">
              Pick a live template and preview every stage before sharing your private link.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => handleUseTemplate(templates[0])}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[var(--color-accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Create a Wish
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToTemplates("All")}
                className="whitespace-nowrap rounded-md border border-[var(--color-line)] bg-[var(--color-canvas)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface)] cursor-pointer"
              >
                Browse All Templates
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-line)] bg-[var(--color-canvas)] py-12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-[var(--color-muted)]">
          <p>© 2026 Ishq. All rights reserved.</p>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#pricing" className="hover:text-[var(--color-ink)]">Pricing</a>
            <a href="/privacy" className="hover:text-[var(--color-ink)]">Privacy Policy</a>
            <a href="/terms" className="hover:text-[var(--color-ink)]">Terms & Conditions</a>
            <a href="/refund" className="hover:text-[var(--color-ink)]">Refund Policy</a>
            <a href="/contact" className="hover:text-[var(--color-ink)]">Contact Us</a>
          </nav>
        </div>
      </footer>{/* Footer */}
    

      <LivePreviewModal
        template={previewTemplate}
        currency={currency}
        onClose={() => setPreviewTemplate(null)}
        onUseTemplate={handleUseTemplate}
      />
    </div>
  );
}