import { createFileRoute, Link } from "@tanstack/react-router";
import {
  MousePointerClick,
  GitBranch,
  Sparkles,
  BarChart3,
  ArrowUpRight,
} from "lucide-react";
import { DemoLeadDialog } from "@/components/DemoLeadDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FormFlow — Forms, refined." },
      {
        name: "description",
        content:
          "FormFlow is a premium form builder for crafting conversational, beautifully designed forms that convert.",
      },
      { property: "og:title", content: "FormFlow — Forms, refined." },
      {
        property: "og:description",
        content:
          "A premium form builder for crafting conversational, beautifully designed forms that convert.",
      },
    ],
  }),
  component: Index,
});

const features = [
  {
    n: "01",
    icon: MousePointerClick,
    title: "Composed by hand, built by drag.",
    description:
      "An editor that respects your taste. Compose fields with the precision of a typesetter and the speed of a thought.",
  },
  {
    n: "02",
    icon: GitBranch,
    title: "Logic that listens.",
    description:
      "Branch, skip, personalize. Every respondent gets a path tailored to what they've already told you.",
  },
  {
    n: "03",
    icon: Sparkles,
    title: "Beautiful by default.",
    description:
      "Considered typography, refined motion, and a palette that turns a survey into something worth signing.",
  },
  {
    n: "04",
    icon: BarChart3,
    title: "Insight, the moment it happens.",
    description:
      "Real-time analytics, completion rates, and drop-off detection — presented with the clarity of an annual report.",
  },
];

const marqueeItems = [
  "Surveys",
  "NPS",
  "Onboarding",
  "Lead capture",
  "Feedback",
  "Quizzes",
  "Applications",
  "Research",
];

function Monogram({ tone = "emerald" }: { tone?: "emerald" | "cream" }) {
  const bg = tone === "emerald" ? "bg-emerald-deep text-cream" : "bg-cream text-emerald-deep";
  return (
    <div className={`relative flex h-9 w-9 items-center justify-center ${bg}`}>
      <span className="font-display text-base font-bold leading-none">F</span>
      <span className="absolute -right-px -top-px h-2 w-2 bg-gold" />
    </div>
  );
}

function Index() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-cream text-emerald-deep">
      {/* Nav */}
      <header className="border-b border-gold/30 bg-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <div className="flex items-center gap-3">
            <Monogram />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-bold tracking-tight">FormFlow</span>
              <span className="mt-1 text-[10px] uppercase tracking-[0.22em] text-emerald/70">
                Est. 2026
              </span>
            </div>
          </div>
          <nav className="hidden items-center gap-8 text-sm text-emerald-deep/80 md:flex">
            <a href="#features" className="transition-colors hover:text-emerald-deep">
              Features
            </a>
            <a href="#showcase" className="transition-colors hover:text-emerald-deep">
              Philosophy
            </a>
            <Link to="/dashboard" className="transition-colors hover:text-emerald-deep">
              Dashboard
            </Link>
          </nav>
          <DemoLeadDialog>
            <button
              type="button"
              className="group inline-flex items-center gap-2 border border-emerald-deep px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-deep transition-colors hover:bg-emerald-deep hover:text-cream"
            >
              Try the demo
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </DemoLeadDialog>
        </div>
      </header>

      {/* Hero */}
      <section className="relative w-full bg-emerald-deep text-cream">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" aria-hidden="true">
          <div
            className="absolute -left-1/4 top-1/3 h-[80vh] w-[80vh] rounded-full"
            style={{
              background:
                "radial-gradient(circle at center, oklch(0.745 0.13 85 / 0.55), transparent 60%)",
            }}
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 pt-24 pb-28 lg:px-10 lg:pt-32 lg:pb-36">
          <div className="mb-10 flex items-center gap-4">
            <span className="h-px w-12 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
              Form Builder · Volume I
            </span>
          </div>

          <h1
            className="font-display font-bold leading-[0.95] tracking-tight"
            style={{ fontSize: "clamp(3.25rem, 9vw, 8rem)" }}
          >
            Forms,
            <br />
            <span className="italic text-gold">refined</span>
            <span className="text-cream">.</span>
          </h1>

          <p className="mt-10 max-w-xl text-lg leading-relaxed text-cream/75 md:text-xl">
            FormFlow turns the dull survey into a quiet conversation. Built for teams who believe a
            question, well asked, deserves an answer, well given.
          </p>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <DemoLeadDialog>
              <button
                type="button"
                className="group inline-flex items-center gap-3 bg-gold px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-deep transition-transform hover:-translate-y-0.5"
              >
                Try the demo
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </DemoLeadDialog>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-3 border border-cream/40 px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition-colors hover:bg-cream/10"
            >
              Go to dashboard
            </Link>
          </div>

          <div className="mt-20 grid max-w-3xl grid-cols-1 gap-6 border-t border-gold/30 pt-8 sm:grid-cols-3">
            {[
              ["4.9", "Average rating"],
              ["12k+", "Forms shipped"],
              ["0", "Lines of code"],
            ].map(([stat, label]) => (
              <div key={label}>
                <div className="font-display text-3xl font-bold text-gold">{stat}</div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.22em] text-cream/60">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Marquee */}
      <section className="w-full overflow-hidden border-y border-emerald-deep/15 bg-gold py-5">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <span
              key={i}
              className="mx-10 inline-flex items-center gap-10 text-[12px] font-semibold uppercase tracking-[0.32em] text-emerald-deep"
            >
              {item}
              <span className="h-1 w-1 rounded-full bg-emerald-deep/70" />
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="w-full bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-28 lg:px-10 lg:py-36">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald">
                  The Edition · 02
                </span>
              </div>
              <h2
                className="mt-6 font-display font-bold leading-[1] tracking-tight"
                style={{ fontSize: "clamp(2.5rem, 5vw, 4.5rem)" }}
              >
                Everything you need.
                <br />
                <span className="italic text-emerald">Nothing you don't.</span>
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-emerald-deep/75">
                Four essentials, edited with care. Each one earns its place on the page.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="border-t border-gold/40">
                {features.map(({ n, icon: Icon, title, description }) => (
                  <article
                    key={n}
                    className="group grid grid-cols-12 items-start gap-6 border-b border-gold/40 py-10 transition-colors hover:bg-cream/40"
                  >
                    <div className="col-span-2 sm:col-span-2">
                      <div className="font-display text-2xl font-bold text-gold sm:text-3xl">
                        {n}
                      </div>
                    </div>
                    <div className="col-span-10 sm:col-span-9">
                      <h3 className="font-display text-xl font-bold leading-tight text-emerald-deep sm:text-2xl">
                        {title}
                      </h3>
                      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-emerald-deep/75">
                        {description}
                      </p>
                    </div>
                    <div className="col-span-12 flex justify-end sm:col-span-1">
                      <Icon className="h-6 w-6 text-emerald transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase / Pull quote */}
      <section id="showcase" className="w-full bg-emerald text-cream">
        <div className="mx-auto max-w-5xl px-6 py-28 text-center lg:px-10 lg:py-36">
          <div className="font-display text-7xl leading-none text-gold">"</div>
          <p
            className="mt-2 font-display italic leading-[1.1] tracking-tight"
            style={{ fontSize: "clamp(2rem, 4.5vw, 4rem)" }}
          >
            The first form builder that felt designed, not assembled. Our completion rate climbed
            forty percent in a fortnight.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
              M. Aldridge · Head of Research, Atelier &amp; Co.
            </span>
            <span className="h-px w-10 bg-gold" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="start" className="w-full bg-emerald-deep text-cream">
        <div className="mx-auto max-w-5xl px-6 py-28 text-center lg:px-10 lg:py-36">
          <div className="mb-8 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-gold" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
              Begin · 03
            </span>
            <span className="h-px w-10 bg-gold" />
          </div>
          <h2
            className="font-display font-bold leading-[1] tracking-tight"
            style={{ fontSize: "clamp(2.75rem, 6vw, 5.5rem)" }}
          >
            A form
            <span className="italic text-gold"> worth signing</span>.
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-cream/70">
            Step inside a live demo. No accounts, no friction — just the work, presented properly.
          </p>
          <div className="mt-12">
            <DemoLeadDialog>
              <button
                type="button"
                className="group inline-flex items-center gap-3 bg-gold px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-deep transition-transform hover:-translate-y-0.5"
              >
                Try the demo
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </DemoLeadDialog>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-gold/40 bg-cream">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 text-sm text-emerald-deep/70 md:flex-row md:items-center lg:px-10">
          <div className="flex items-center gap-3">
            <Monogram />
            <span className="font-display text-base font-bold text-emerald-deep">FormFlow</span>
          </div>
          <div className="text-[11px] uppercase tracking-[0.28em]">
            © {new Date().getFullYear()} · Crafted with intent
          </div>
          <div className="flex gap-6 text-[11px] uppercase tracking-[0.22em]">
            <a href="#" className="hover:text-emerald-deep">Twitter</a>
            <a href="#" className="hover:text-emerald-deep">Journal</a>
            <a href="#" className="hover:text-emerald-deep">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
