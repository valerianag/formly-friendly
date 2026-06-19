import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Check, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Question, QuestionType } from "@/components/QuestionList";

export const Route = createFileRoute("/_authenticated/dashboard/forms/$formId/responses")({
  head: ({ loaderData }) => ({
    meta: [
      { title: `Responses: ${loaderData?.title ?? "Form"} — FormFlow` },
      { name: "description", content: "Responses to your form." },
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
        <Link
          to="/dashboard"
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-100"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  ),
  component: ResponsesPage,
});

type ResponseRow = {
  id: string;
  answers: Record<string, string | number> | null;
  submitted_at: string;
};

function ResponsesPage() {
  const { formId } = Route.useParams();
  const form = Route.useLoaderData();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<ResponseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [{ data: qs, error: qErr }, { data: rs, error: rErr }] = await Promise.all([
        supabase
          .from("questions")
          .select("id,type,label,options,position")
          .eq("form_id", formId)
          .order("position", { ascending: true }),
        supabase
          .from("responses")
          .select("id,answers,submitted_at")
          .eq("form_id", formId)
          .order("submitted_at", { ascending: false }),
      ]);
      if (!active) return;
      if (qErr) toast.error(qErr.message);
      if (rErr) toast.error(rErr.message);
      setQuestions(
        (qs ?? []).map((q) => ({
          id: q.id,
          type: q.type as QuestionType,
          label: q.label,
          options: (q.options as Question["options"]) ?? {},
          position: q.position,
        })),
      );
      setResponses((rs ?? []) as ResponseRow[]);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [formId]);

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/forms/${formId}` : "";

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Share link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy. URL: " + shareUrl);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6 lg:px-10">
          <Link
            to="/dashboard/forms/$formId"
            params={{ formId }}
            className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to editor
          </Link>
          <button
            type="button"
            onClick={copyShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Share link"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12 lg:px-10">
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
          Responses
        </span>
        <h1 className="mt-3 text-3xl font-light leading-[1.1] tracking-tight md:text-4xl">
          <span className="font-medium">{form.title}</span>
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          {responses.length} {responses.length === 1 ? "response" : "responses"} collected.
        </p>

        {loading ? (
          <p className="py-12 text-center text-sm text-stone-500">Loading…</p>
        ) : responses.length === 0 ? (
          <p className="mt-12 rounded-2xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-sm text-stone-500">
            No responses yet. Share your form to start collecting answers.
          </p>
        ) : (
          <ol className="mt-10 space-y-4">
            {responses.map((r, i) => (
              <li
                key={r.id}
                className="rounded-2xl border border-stone-200 bg-white p-6 lg:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                    Response #{responses.length - i}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-stone-400">
                    {new Date(r.submitted_at).toLocaleString()}
                  </span>
                </div>
                <dl className="mt-5 space-y-4">
                  {questions.length === 0 ? (
                    <p className="text-sm text-stone-500">
                      This form has no questions, but a submission was recorded.
                    </p>
                  ) : (
                    questions.map((q) => {
                      const value = r.answers?.[q.id];
                      return (
                        <div key={q.id}>
                          <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                            {q.label}
                          </dt>
                          <dd className="mt-1 text-sm text-stone-900">
                            <AnswerView question={q} value={value} />
                          </dd>
                        </div>
                      );
                    })
                  )}
                </dl>
              </li>
            ))}
          </ol>
        )}
      </main>
    </div>
  );
}

function AnswerView({
  question,
  value,
}: {
  question: Question;
  value: string | number | undefined;
}) {
  if (value === undefined || value === null || value === "") {
    return <span className="text-stone-400">— No answer</span>;
  }
  if (question.type === "rating") {
    const max = question.options.max ?? 5;
    const n = typeof value === "number" ? value : Number(value);
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-flex items-center gap-0.5 text-stone-900">
          {Array.from({ length: max }, (_, i) => i + 1).map((m) => (
            <Star
              key={m}
              className="h-4 w-4"
              fill={m <= n ? "currentColor" : "none"}
              strokeWidth={1.5}
            />
          ))}
        </span>
        <span className="text-stone-500">
          {n} / {max}
        </span>
      </span>
    );
  }
  return <span className="whitespace-pre-wrap">{String(value)}</span>;
}
