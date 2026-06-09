import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  MousePointerClick,
  GitBranch,
  Sparkles,
  BarChart3,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FormFlow — Build forms people actually want to fill out" },
      {
        name: "description",
        content:
          "FormFlow is a delightful form builder for creating conversational, beautiful forms that convert. No code required.",
      },
      { property: "og:title", content: "FormFlow — Build forms people actually want to fill out" },
      {
        property: "og:description",
        content:
          "Create conversational, beautiful forms that convert. Drag-and-drop builder, logic, templates, and analytics.",
      },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: MousePointerClick,
    title: "Drag-and-drop builder",
    description:
      "Compose forms in seconds with an intuitive editor. No code, no friction, no learning curve.",
  },
  {
    icon: GitBranch,
    title: "Smart conditional logic",
    description:
      "Show the right question at the right time. Branch, skip, and personalize based on answers.",
  },
  {
    icon: Sparkles,
    title: "Beautiful by default",
    description:
      "Every form looks polished out of the box. Thoughtful templates and typography do the heavy lifting.",
  },
  {
    icon: BarChart3,
    title: "Insights as they happen",
    description:
      "Watch responses roll in with real-time analytics, completion rates, and drop-off detection.",
  },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-tight">FormFlow</span>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <a href="#features">Features</a>
        </Button>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pt-16 pb-24 text-center sm:pt-24 sm:pb-32">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          A new way to build forms
        </div>
        <h1 className="text-5xl font-semibold tracking-tight text-foreground sm:text-6xl md:text-7xl">
          Build forms people
          <br />
          <span className="text-muted-foreground">actually want to fill out.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          FormFlow turns dull surveys into conversations. Design beautiful, intelligent forms in
          minutes — and watch your response rates climb.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" className="group h-12 px-6 text-base">
            Try the demo
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
          <p className="text-sm text-muted-foreground">No signup required</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need. Nothing you don't.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              The essentials for building forms that feel effortless — for you and the people
              filling them out.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group rounded-2xl border border-border bg-card p-8 transition-shadow hover:shadow-lg"
              >
                <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-card-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Ready to make forms you're proud of?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
          Try a live demo form and see how natural form-filling can feel.
        </p>
        <div className="mt-10">
          <Button size="lg" className="group h-12 px-6 text-base">
            Try the demo
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} FormFlow</span>
          <span>Made with care.</span>
        </div>
      </footer>
    </div>
  );
}
