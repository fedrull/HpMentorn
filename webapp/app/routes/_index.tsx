import { Button } from "~/components/ui/button";
import { Star } from "lucide-react";
import { motion } from "framer-motion";

const StarIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <Star {...props} className="fill-yellow-400 stroke-yellow-400" />
);

export default function LandingPage() {
  /* Feature cards – strikt typade för TS */
  const features: { title: string; desc: string }[] = [
    {
      title: "Högre poäng snabbare",
      desc: "Våra användare ökar i snitt +0.5 HP‑poäng på 6 veckor."
    },
    {
      title: "Plugga 50 % mindre tid",
      desc: "Smart prioritering gör att du lägger tiden exakt där den ger mest resultat."
    },
    {
      title: "Mindre stress & tydlig plan",
      desc: "Du vet alltid nästa steg och ser din prognos i realtid – lugn i magen inför provdagen."
    }
  ];

  return (
    <main className="bg-white text-gray-900">
      {/* -------------------------------------------------- */}
      {/* HERO SECTION (full‑bleed)                         */}
      {/* -------------------------------------------------- */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen h-[75vh] md:h-[80vh] text-white overflow-hidden">
        <img
          src="/images/Frontend/pexels-photo-3807755.webp"
          alt="Student som pluggar"
          className="absolute inset-0 w-full h-full object-cover object-[40%_30%]"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/60" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-extrabold tracking-tight md:leading-[1.1] max-w-3xl"
          >
            Plugga smartare.<br className="hidden md:block" /> Höj ditt resultat.
          </motion.h1>
          <p className="mt-4 text-lg max-w-xl text-white/90">
            Gå från 0.9 → 1.4+ på bara 6 veckor – utan att plugga ihjäl dig.
          </p>
          <p className="mt-3 text-sm text-white/80">⭐ 4.9/5 • 10 000+ användare</p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 flex flex-wrap gap-4 justify-center"
          >
            <Button size="lg">Börja gratis</Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white bg-white/20 hover:bg-white hover:text-black"
            >
              Se hur det funkar
            </Button>
          </motion.div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* FEATURES SECTION                                  */}
      {/* -------------------------------------------------- */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12">Resultat du kan förvänta dig</h2>
          <div className="grid sm:grid-cols-3 gap-10 text-left">
            {features.map((f, i) => (
              <div key={i} className="space-y-3">
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* UI MOCKUP SECTION                                 */}
      {/* -------------------------------------------------- */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold">Se plattformen</h2>
          <p className="text-gray-600 mt-2 mb-10">Dashboarden ger dig full koll på dina styrkor och svagheter.</p>
          <img
            src="/images/Frontend/dashboard.png"
            alt="HP‑Mentorn dashboard"
            className="mx-auto rounded-xl shadow-lg border w-full max-w-3xl"
          />
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* TESTIMONIALS                                      */}
      {/* -------------------------------------------------- */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold">Vad säger våra användare?</h2>
          <div className="flex justify-center gap-1 mt-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} className="w-5 h-5" />
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-1">4.9 i snittbetyg från 112 omdömen</p>
          <div className="grid sm:grid-cols-2 gap-8 mt-10 text-left">
            <div className="bg-gray-50 p-6 rounded-xl">
              <p className="italic text-gray-700">“Jag gick från 0.9 till 1.55 på två månader. Bästa studieverktyget jag testat.”</p>
              <div className="mt-4 text-sm font-medium">Sofia, 22 – Göteborg</div>
            </div>
            <div className="bg-gray-50 p-6 rounded-xl">
              <p className="italic text-gray-700">“Kändes som att ha en personlig coach. Jag höjde min poäng snabbare än väntat.”</p>
              <div className="mt-4 text-sm font-medium">Amir, 19 – Malmö</div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* FAQ SECTION                                       */}
      {/* -------------------------------------------------- */}
      <section className="relative -mx-[calc((100vw-100%)/2)] w-screen py-24 px-6 bg-gray-100">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-10">Vanliga frågor</h2>
          <div className="space-y-8 text-left">
            <div>
              <h3 className="font-semibold text-lg">Är det gratis att testa?</h3>
              <p className="text-gray-600">Ja – du kan börja utan kort och använda grundfunktionerna kostnadsfritt.</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg">Hur funkar AI‑coachningen?</h3>
              <p className="text-gray-600">Vår modell analyserar varje svar och skräddarsyr nästa quiz för att maximera din inlärning.</p>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- */}
      {/* FINAL CTA                                         */}
      {/* -------------------------------------------------- */}
      <section className="bg-gray-900 text-white py-24 text-center px-6">
        <h2 className="text-3xl font-bold">Redo att börja?</h2>
        <p className="text-gray-400 mt-2 mb-8">Inga kortuppgifter. Ingen bindning. Bara resultat.</p>
        <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100">Skapa konto gratis</Button>
      </section>
    </main>
  );
}
