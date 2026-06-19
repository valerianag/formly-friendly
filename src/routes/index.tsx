import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { DemoLeadDialog } from "@/components/DemoLeadDialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FormFlow — Forms, refined." },
      {
        name: "description",
        content:
          "FormFlow is a quiet form builder for crafting clear, considered forms that people actually finish.",
      },
      { property: "og:title", content: "FormFlow — Forms, refined." },
      {
        property: "og:description",
        content:
          "A quiet form builder for crafting clear, considered forms that people actually finish.",
      },
    ],
  }),
  component: Index,
});

const features = [
  {
    title: "Composed by hand.",
    description:
      "An editor that respects your taste. Compose fields with the precision of a typesetter and the speed of a thought.",
  },
  {
    title: "Logic that listens.",
    description:
      "Branch, skip, personalize. Every respondent gets a path tailored to what they've already told you.",
  },
  {
    title: "Quiet by default.",
    description:
      "Considered typography, restrained motion, and a palette that turns a survey into something worth signing.",
  },
  {
    title: "Insight, when it happens.",
    description:
      "Real-time analytics, completion rates, and drop-off detection — presented with the clarity of an annual report.",
  },
];

function Index() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      {/* Nav */}
      <header className="border-b border-stone-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900">
              <div className="h-2.5 w-2.5 rotate-45 border-2 border-stone-50" />
            </div>
            <span className="text-base font-semibold tracking-tight">FormFlow</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-stone-600 md:flex">
            <a href="#features" className="transition-colors hover:text-stone-900">
              Features
            </a>
            <Link to="/dashboard" className="transition-colors hover:text-stone-900">
              Dashboard
            </Link>
          </nav>
          <DemoLeadDialog>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
            >
              Try the demo
            </button>
          </DemoLeadDialog>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pt-24 pb-28 lg:px-10 lg:pt-32 lg:pb-36">
        <div className="max-w-2xl">
          <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-full bg-stone-900">
            <div className="h-4 w-4 rotate-45 border-2 border-stone-50" />
          </div>

          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Now available
          </span>

          <h1 className="mt-4 text-5xl font-light leading-[1.05] tracking-tight md:text-7xl">
            Refined forms,
            <br />
            <span className="font-medium">simply delivered.</span>
          </h1>

          <p className="mt-8 max-w-md text-base leading-relaxed text-stone-600 md:text-lg">
            A thoughtful approach to form building. We focus on the essentials, so you can focus on
            the answers.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <DemoLeadDialog>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98]"
              >
                Try the demo
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </DemoLeadDialog>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-transparent px-7 py-4 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100"
            >
              Go to dashboard
            </Link>
          </div>
        </div>

        {/* Quiet visual */}
        <div className="relative mt-20 flex h-[260px] w-full items-center justify-center overflow-hidden rounded-3xl bg-stone-100">
          <div className="absolute h-48 w-48 rounded-full border border-stone-300/70" />
          <div className="absolute h-32 w-32 rounded-full border border-stone-300/70" />
          <div className="absolute h-16 w-16 rounded-full border border-stone-300/70" />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-stone-200">
        <div className="mx-auto max-w-5xl px-6 py-24 lg:px-10 lg:py-32">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
            What's inside
          </span>
          <h2 className="mt-4 max-w-2xl text-3xl font-light leading-[1.1] tracking-tight md:text-5xl">
            Everything you need.{" "}
            <span className="font-medium">Nothing you don't.</span>
          </h2>

          <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-2">
            {features.map(({ title, description }) => (
              <article key={title} className="bg-stone-50 p-8">
                <h3 className="text-lg font-medium text-stone-900">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-stone-200">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center lg:px-10 lg:py-32">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Begin
          </span>
          <h2 className="mt-4 text-3xl font-light leading-[1.1] tracking-tight md:text-5xl">
            A form <span className="font-medium">worth signing.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-stone-600">
            Step inside a live demo. No accounts, no friction — just the work, presented properly.
          </p>
          <div className="mt-10 flex justify-center">
            <DemoLeadDialog>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-8 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98]"
              >
                Try the demo
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </DemoLeadDialog>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-6 py-10 text-xs text-stone-500 md:flex-row md:items-center lg:px-10">
          <span className="font-medium text-stone-900">FormFlow</span>
          <span className="uppercase tracking-[0.2em]">
            © {new Date().getFullYear()} — Crafted with intent
          </span>
        </div>
      </footer>
    </div>
  );
}
