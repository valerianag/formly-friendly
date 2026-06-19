import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuestionList, type Question, type QuestionType, type Answers } from "@/components/QuestionList";

export const Route = createFileRoute("/forms/$formId")({
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Form"}` },
      {
        name: "description",
        content: loaderData?.description ?? "Fill out this form.",
      },
      { property: "og:title", content: loaderData?.title ?? "Form" },
      {
        property: "og:description",
        content: loaderData?.description ?? "Fill out this form.",
      },
    ],
  }),
  loader: async ({ params }) => {
    const { data, error } = await supabase
      .from("forms")
      .select("id,title,description")
      .eq("id", params.formId)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw notFound();
    return data;
  },
  errorComponent: ({ error, reset }) => (
    <div className="flex min-h-screen items-center justify-center px-6 text-center">
      <div>
        <p className="text-sm text-red-700">{error.message}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-100"
        >
          Retry
        </button>
      </div>
    </div>
  ),
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center px-6 text-center">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Form not found</h1>
        <p className="mt-2 text-sm text-stone-600">The link may be incorrect or the form removed.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-100"
        >
          Back home
        </Link>
      </div>
    </div>
  ),
  component: PublicFormPage,
});

function PublicFormPage() {
  const { formId } = Route.useParams();
  const form = Route.useLoaderData();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from("questions")
        .select("id,type,label,options,position")
        .eq("form_id", formId)
        .order("position", { ascending: true });
      if (!active) return;
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      setQuestions(
        (data ?? []).map((q) => ({
          id: q.id,
          type: q.type as QuestionType,
          label: q.label,
          options: (q.options as Question["options"]) ?? {},
          position: q.position,
        })),
      );
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [formId]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const { error } = await supabase.from("responses").insert({
      form_id: formId,
      answers,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900">
              <div className="h-2.5 w-2.5 rotate-45 border-2 border-stone-50" />
            </div>
            <span className="text-base font-semibold tracking-tight">FormFlow</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-16 lg:px-10">
        {done ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-stone-900">
              <Check className="h-6 w-6 text-stone-50" />
            </div>
            <h1 className="mt-6 text-3xl font-light tracking-tight md:text-4xl">
              <span className="font-medium">Thanks!</span>
            </h1>
            <p className="mt-3 text-stone-600">Your response was saved.</p>
          </div>
        ) : (
          <>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
              Form
            </span>
            <h1 className="mt-3 text-4xl font-light leading-[1.1] tracking-tight md:text-5xl">
              <span className="font-medium">{form.title}</span>
            </h1>
            {form.description && (
              <p className="mt-4 max-w-xl text-base text-stone-600">{form.description}</p>
            )}

            <form onSubmit={onSubmit} className="mt-10">
              {loading ? (
                <p className="py-10 text-center text-sm text-stone-500">Loading…</p>
              ) : (
                <QuestionList
                  questions={questions}
                  answers={answers}
                  onChange={(qid, v) => setAnswers((prev) => ({ ...prev, [qid]: v }))}
                />
              )}

              <div className="mt-10 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || loading || questions.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98] disabled:opacity-50"
                >
                  {submitting ? "Submitting…" : "Submit response"}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
