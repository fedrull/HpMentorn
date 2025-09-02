// app/routes/_index.tsx
import { Button } from "~/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Star,
  ShieldCheck,
  Timer,
  Brain,
  BarChart3,
  PlayCircle,
} from "lucide-react";

export default function LandingPage() {
  // ---- Data (easy to A/B) ----
  const proof = { users: "10 000+", rating: "4.9/5", reviews: "112+" };

  const steps = [
    { icon: Timer, title: "Snabbt nivåtest", desc: "Ta ett kort starttest på 5–7 minuter." },
    { icon: Brain, title: "Personlig plan", desc: "AI analyserar dina svagheter och sätter en plan." },
    { icon: CheckCircle2, title: "15 min/dag", desc: "Korta pass bygger poäng utan stress." },
  ];

  const outcomes = [
    {
      icon: BarChart3,
      title: "+0.5 poäng på 6 veckor",
      desc: "Adaptiva quiz fokuserar där varje minut ger mest effekt.",
    },
    {
      icon: Timer,
      title: "Plugga 50 % mindre",
      desc: "Prioritering och repetition sparar tid utan att tappa resultat.",
    },
    {
      icon: ShieldCheck,
      title: "Trygg inför provet",
      desc: "Simuleringar + tydlig prognos minskar stressen rejält.",
    },
  ];

  const faqs = [
    {
      q: "Är det gratis att börja?",
      a: "Ja. Du får grundfunktioner gratis (begränsat antal frågor per del). Uppgradera när du vill.",
    },
    {
      q: "Vilka delar tränar jag?",
      a: "Alla delar: ELF, LÄS, MEK, ORD, KVA, NOG, DTK. Systemet prioriterar dina svagheter.",
    },
    {
      q: "Behöver jag kort för att prova?",
      a: "Nej. Inga kortuppgifter krävs för att starta.",
    },
  ];

  // ---- Lightweight analytics hook ----
  const track = (event: string, payload?: Record<string, any>) => {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({ event, ...payload });
  };

  return (
    <main className="bg-white text-gray-900">
      {/* ===================== LUXURY HERO (keeps your image & colors) ===================== */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen overflow-hidden">
        <img
          src="/images/Frontend/pexels-photo-3807755.webp"
          alt="Student som pluggar inför Högskoleprovet"
          className="h-[72vh] md:h-[78vh] w-full object-cover object-[40%_30%]"
          loading="eager"
          decoding="async"
        />

        {/* Layered gradients + vignette for premium depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/50 to-black/70" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_40%,rgba(0,0,0,0.25),transparent)]" />

        <div className="absolute inset-0 flex items-center justify-center px-6">
          <div className="max-w-3xl w-full">
            <div className="mx-auto rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl ring-1 ring-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.35)] p-8 md:p-10 text-center text-white">
              {/* Proof: gold stars */}
              <div className="flex items-center justify-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 stroke-yellow-300" />
                ))}
                <span className="ml-2 text-xs tracking-wide text-white/80">
                  {proof.rating} · {proof.users} studenter
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-3 text-5xl md:text-6xl font-extrabold tracking-tight md:leading-[1.05] text-balance"
              >
                Plugga smartare.<br className="hidden md:block" /> Höj ditt resultat.
              </motion.h1>

              <p className="mt-4 text-base md:text-lg text-white/85 max-w-2xl mx-auto">
                Gå från 0.9 → 1.4+ på 6 veckor med personliga quiz, tydlig plan och provsimulator.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
                <Button
                  size="lg"
                  className="h-11 px-6 text-base shadow-lg shadow-blue-500/20"
                  onClick={() => {
                    track("click_hero_start");
                    window.location.href = "/auth/register";
                  }}
                >
                  Börja gratis
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="h-11 px-6 text-base border-white/30 bg-white/5 hover:bg-white hover:text-black"
                  onClick={() => (window.location.href = "#how-it-works")}
                >
                  Se hur det funkar
                </Button>
              </div>

              <p className="mt-3 text-xs text-white/70">Inga kortuppgifter. Avsluta när du vill.</p>
            </div>
          </div>
        </div>

        {/* Subtle frame lines */}
        <div className="absolute top-0 left-0 right-0 h-px bg-white/10" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/10" />
      </section>

      {/* ===================== HOW IT WORKS (glassy icons) ===================== */}
      <section
        id="how-it-works"
        className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-white"
      >
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center">Så funkar det</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={i}
              className="text-center rounded-2xl border border-slate-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-sm"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-slate-50 to-slate-100 border border-slate-200">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-gray-600">{desc}</p>
            </div>
          ))}
        </div>

          <div className="mt-10 flex justify-center">
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                track("click_hiw_start");
                window.location.href = "/auth/register";
              }}
            >
              Skapa konto gratis
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== OUTCOMES (premium cards) ===================== */}
      <section className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center">Resultat du kan förvänta dig</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {outcomes.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white p-6 border border-slate-200/70 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.15)] ring-1 ring-white/60"
              >
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-5 w-5" />
                  <h3 className="text-lg font-semibold">{title}</h3>
                </div>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PRODUCT PROOF (glass video frame) ===================== */}
      <section className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold">Se hur det funkar</h2>
          <p className="mt-2 text-gray-600">Från fråga → feedback → nästa rekommenderade quiz.</p>

          <div className="mt-8 rounded-3xl border border-slate-200/70 bg-white/60 backdrop-blur-sm p-2 shadow-lg">
            {/* Poster only for now to avoid 404; add a source when you have /public/videos/landing-demo.mp4 */}
            <video
              className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200"
              autoPlay
              playsInline
              muted
              loop
              poster="/images/Frontend/dashboard.png"
            />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              className="gap-2"
              onClick={() => {
                track("click_demo_try");
                window.location.href = "/questions/demo";
              }}
            >
              Prova 1 uppgift
              <PlayCircle className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                track("click_demo_all_features");
                window.location.href = "/premium";
              }}
            >
              Se alla funktioner
            </Button>
          </div>
        </div>
      </section>

      {/* ===================== PRICING TEASER (elevated) ===================== */}
      <section className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center">Börja gratis. Uppgradera när du vill.</h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {/* Free */}
            <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm ring-1 ring-white/60">
              <h3 className="text-xl font-semibold">Gratis</h3>
              <p className="text-gray-600 mt-1">Perfekt för att komma igång.</p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  "4 frågor/ämne (ELF/KVA/NOG/DTK/LÄS/MEK/ORD)",
                  "Dagliga 15-minuterspass",
                  "Grundläggande förklaringar",
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="mt-6 w-full"
                onClick={() => {
                  track("click_pricing_free");
                  window.location.href = "/auth/register";
                }}
              >
                Börja gratis
              </Button>
            </div>

            {/* Premium */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm ring-1 ring-blue-600/20 border-slate-200/70">
              <div className="flex items-baseline justify-between">
                <h3 className="text-xl font-semibold">Premium</h3>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">Mest populär</span>
              </div>
              <p className="text-gray-600 mt-1">För dig som vill maxa resultatet.</p>
              <ul className="mt-4 space-y-2 text-sm">
                {[
                  "Obegränsat med frågor",
                  "AI-förklaringar & förslag på nästa steg",
                  "Provsimulator och tidsmål",
                  "Detaljerad prognos per del",
                ].map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="mt-6 w-full"
                variant="outline"
                onClick={() => {
                  track("click_pricing_premium");
                  window.location.href = "/premium";
                }}
              >
                Se pris & innehåll
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== TESTIMONIALS (initial avatars) ===================== */}
      <section className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold">Vad säger våra användare?</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 text-left">
            {[
              {
                quote:
                  "Jag gick från 0.9 till 1.55 på två månader. Bästa studieverktyget jag testat.",
                name: "Sofia, 22 – Göteborg",
                initials: "S",
              },
              {
                quote:
                  "Kändes som att ha en personlig coach. Jag höjde min poäng snabbare än väntat.",
                name: "Amir, 19 – Malmö",
                initials: "A",
              },
            ].map((t, i) => (
              <figure
                key={i}
                className="rounded-2xl border border-slate-200/70 bg-gray-50 p-6 ring-1 ring-white/60"
              >
                <blockquote className="italic text-gray-700">“{t.quote}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  {/* Initial avatar (no external images needed) */}
                  <div className="h-9 w-9 rounded-full bg-gradient-to-b from-slate-100 to-slate-200 border border-slate-300 flex items-center justify-center text-sm font-semibold text-slate-700">
                    {t.initials}
                  </div>
                  <span className="text-sm font-medium">{t.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FAQ (clean accordion + JSON-LD) ===================== */}
      <section className="py-16 md:py-24 px-6 -mx-[calc((100vw-100%)/2)] w-screen bg-gray-100">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center">Vanliga frågor</h2>
          <div className="mt-8 space-y-4">
            {faqs.map(({ q, a }, i) => (
              <details
                key={i}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 [&_summary]:cursor-pointer"
              >
                <summary className="flex items-center justify-between text-lg font-medium">
                  {q}
                  <span className="ml-3 text-gray-400 group-open:rotate-180 transition-transform">
                    ⌄
                  </span>
                </summary>
                <p className="mt-2 text-gray-600">{a}</p>
              </details>
            ))}
          </div>
        </div>

        {/* FAQ JSON-LD for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            }),
          }}
        />
      </section>

      {/* ===================== FINAL CTA (dark luxe) ===================== */}
      <section className="bg-gradient-to-b from-gray-900 to-black text-white py-20 text-center px-6 -mx-[calc((100vw-100%)/2)] w-screen">
        <h2 className="text-3xl font-bold">Redo att börja?</h2>
        <p className="text-gray-400 mt-2">Börja gratis — inga kortuppgifter, ingen bindning.</p>
        <div className="mt-8 flex justify-center">
          <Button
            size="lg"
            className="bg-white text-gray-900 hover:bg-gray-100"
            onClick={() => {
              track("click_final_start");
              window.location.href = "/auth/register";
            }}
          >
            Skapa konto gratis
          </Button>
        </div>
      </section>
    </main>
  );
}
