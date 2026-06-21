import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Check,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Type,
  ListChecks,
  Star,
  MessageSquare,
  GripVertical,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuestionList, type Question, type QuestionType, type Answers } from "@/components/QuestionList";
import { captureDbError } from "@/lib/telemetry";

export const Route = createFileRoute("/_authenticated/dashboard/forms/$formId")({
  head: () => ({
    meta: [
      { title: "Edit form — FormFlow" },
      { name: "description", content: "Edit your form questions." },
    ],
  }),
  loader: async ({ params }) => {
    const [{ data: form, error: formError }, { data: qs, error: qError }] = await Promise.all([
      supabase.from("forms").select("id,title,description").eq("id", params.formId).maybeSingle(),
      supabase
        .from("questions")
        .select("id,form_id,type,label,options,position")
        .eq("form_id", params.formId)
        .order("position", { ascending: true }),
    ]);
    if (formError) throw formError;
    if (qError) throw qError;
    if (!form) throw notFound();
    return { form, questions: qs ?? [] };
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
        <p className="mt-2 text-sm text-stone-600">
          It may have been deleted, or you don't have access.
        </p>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-100"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  ),
  component: EditForm,
});

type DbQuestion = {
  id: string;
  form_id: string;
  type: string;
  label: string;
  options: unknown;
  position: number;
};

function EditForm() {
  const { formId } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const navigate = useNavigate();

  const [title, setTitle] = useState(loaderData.form.title);
  const [description, setDescription] = useState(loaderData.form.description ?? "");
  const [savedTitle, setSavedTitle] = useState(loaderData.form.title);
  const [savedDescription, setSavedDescription] = useState(loaderData.form.description ?? "");
  const [questions, setQuestions] = useState<Question[]>(
    loaderData.questions.map((q: DbQuestion) => ({
      id: q.id,
      type: q.type as QuestionType,
      label: q.label,
      options: (q.options as Question["options"]) ?? {},
      position: q.position,
    })),
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState<Answers>({});
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);

  const isDirty = title !== savedTitle || description !== savedDescription;

  const warnings = questions.reduce<string[]>((acc, q, i) => {
    if (!q.label.trim()) acc.push(`Question ${i + 1} has no label.`);
    if (q.type === "multiple_choice" && (q.options.choices ?? []).length === 0)
      acc.push(`Question ${i + 1} (multiple choice) has no choices.`);
    return acc;
  }, []);

  const shareUrl = useMemo(
    () => (typeof window !== "undefined" ? `${window.location.origin}/forms/${formId}` : ""),
    [formId],
  );

  const saveFormMeta = async () => {
    const nextTitle = title.trim() || "Untitled form";
    const nextDescription = description.trim() ? description.trim() : null;
    setSaving(true);
    const { error } = await supabase
      .from("forms")
      .update({ title: nextTitle, description: nextDescription })
      .eq("id", formId);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      captureDbError(error, { formId, boundary: "saveFormMeta" });
      return;
    }
    setTitle(nextTitle);
    setDescription(nextDescription ?? "");
    setSavedTitle(nextTitle);
    setSavedDescription(nextDescription ?? "");
    toast.success("Form saved");
  };

  const deleteForm = async () => {
    if (!window.confirm("Delete this form and all its questions and responses? This can't be undone.")) return;
    setDeleting(true);
    const { error } = await supabase.from("forms").delete().eq("id", formId);
    setDeleting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Form deleted");
    navigate({ to: "/dashboard" });
  };

  const addQuestion = async (type: QuestionType) => {
    const defaults: Record<QuestionType, { label: string; options: Record<string, unknown> }> = {
      text: { label: "Short answer question", options: {} },
      multiple_choice: {
        label: "Multiple choice question",
        options: { choices: ["Option 1", "Option 2"] },
      },
      rating: { label: "How would you rate this?", options: { max: 5 } },
    };
    const nextPos = questions.length
      ? Math.max(...questions.map((q) => q.position)) + 1
      : 0;
    const { data, error } = await supabase
      .from("questions")
      .insert({
        form_id: formId,
        type,
        label: defaults[type].label,
        options: defaults[type].options as never,
        position: nextPos,
      })
      .select("id,form_id,type,label,options,position")
      .single();
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data) {
      setQuestions((prev) => [
        ...prev,
        {
          id: data.id,
          type: data.type as QuestionType,
          label: data.label,
          options: (data.options as Question["options"]) ?? {},
          position: data.position,
        },
      ]);
    }
  };

  const updateQuestion = async (id: string, patch: Partial<Question>) => {
    const prev = questions;
    setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q)));
    const dbPatch: Record<string, unknown> = {};
    if (patch.label !== undefined) dbPatch.label = patch.label;
    if (patch.options !== undefined) dbPatch.options = patch.options;
    if (patch.position !== undefined) dbPatch.position = patch.position;
    if (Object.keys(dbPatch).length === 0) return;
    const { error } = await supabase
      .from("questions")
      .update(dbPatch as never)
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      captureDbError(error, { formId, boundary: "updateQuestion" });
      setQuestions(prev);
    }
  };

  const deleteQuestion = async (id: string) => {
    const prev = questions;
    setQuestions((qs) => qs.filter((q) => q.id !== id));
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      setQuestions(prev);
    }
  };

  const reorder = async (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const fromIdx = questions.findIndex((q) => q.id === sourceId);
    const toIdx = questions.findIndex((q) => q.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...questions];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    const renumbered = next.map((q, i) => ({ ...q, position: i }));
    const prev = questions;
    setQuestions(renumbered);
    const changed = renumbered.filter((q, i) => prev.find((p) => p.id === q.id)?.position !== i);
    const { error } = await supabase
      .from("questions")
      .upsert(changed.map((q) => ({ id: q.id, form_id: formId, position: q.position })));
    if (error) {
      toast.error("Couldn't reorder. Refresh to try again.");
      captureDbError(error, { formId, boundary: "reorder" });
      setQuestions(prev);
    }
  };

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
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard/forms/$formId/responses"
              params={{ formId }}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Responses
            </Link>
            <button
              type="button"
              onClick={copyShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy link"}
            </button>
            <button
              type="button"
              onClick={deleteForm}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? "Deleting…" : "Delete"}
            </button>
            <button
              type="button"
              onClick={saveFormMeta}
              disabled={!isDirty || saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-50 shadow-sm transition-colors hover:bg-stone-800 disabled:opacity-40"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving…" : isDirty ? "Save" : "Saved"}
            </button>
            <a
              href={shareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
            >
              Open
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12 lg:px-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
          Form editor
        </span>

        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:p-8">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled form"
            className="w-full border-b border-stone-200 bg-transparent py-2 text-4xl font-bold tracking-tight text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description (optional)"
            rows={2}
            className="mt-4 w-full resize-none border-b border-stone-200 bg-transparent py-2 text-base leading-relaxed text-stone-600 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
          {isDirty && (
            <p className="mt-3 text-xs text-stone-500">Unsaved changes — click Save to keep them.</p>
          )}
        </div>

        <div className="mt-10 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-stone-900">Questions</h2>
          <button
            type="button"
            onClick={() => {
              setPreviewAnswers({});
              setPreviewMode((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
          >
            {previewMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {previewMode ? "Exit preview" : "Preview"}
          </button>
        </div>

        {warnings.length > 0 && !previewMode && (
          <ul className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 space-y-1">
            {warnings.map((w) => (
              <li key={w}>⚠ {w}</li>
            ))}
          </ul>
        )}

        {previewMode ? (
          <div className="mt-6">
            <QuestionList
              questions={questions}
              answers={previewAnswers}
              onChange={(qid, v) => setPreviewAnswers((prev) => ({ ...prev, [qid]: v }))}
            />
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {questions.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-500">
                No questions yet. Add your first below.
              </p>
            ) : (
              questions.map((q, i) => (
                <QuestionEditor
                  key={q.id}
                  index={i}
                  question={q}
                  isDragging={dragId === q.id}
                  onChange={(patch) => updateQuestion(q.id, patch)}
                  onDelete={() => deleteQuestion(q.id)}
                  onDragStart={() => setDragId(q.id)}
                  onDragEnd={() => setDragId(null)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragId && dragId !== q.id) reorder(dragId, q.id);
                  }}
                />
              ))
            )}

            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-4">
              <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                Add a question
              </p>
              <div className="flex flex-wrap gap-2">
                <AddButton icon={<Type className="h-3.5 w-3.5" />} onClick={() => addQuestion("text")}>
                  Text
                </AddButton>
                <AddButton
                  icon={<ListChecks className="h-3.5 w-3.5" />}
                  onClick={() => addQuestion("multiple_choice")}
                >
                  Multiple choice
                </AddButton>
                <AddButton
                  icon={<Star className="h-3.5 w-3.5" />}
                  onClick={() => addQuestion("rating")}
                >
                  Rating
                </AddButton>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function AddButton({
  icon,
  onClick,
  children,
}: {
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
    >
      <Plus className="h-3.5 w-3.5" />
      {icon}
      {children}
    </button>
  );
}

function QuestionEditor({
  index,
  question,
  isDragging,
  onChange,
  onDelete,
  onDragStart,
  onDragEnd,
  onDragOver,
}: {
  index: number;
  question: Question;
  isDragging: boolean;
  onChange: (patch: Partial<Question>) => void;
  onDelete: () => void;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
}) {
  const typeLabels: Record<QuestionType, string> = {
    text: "Text",
    multiple_choice: "Multiple choice",
    rating: "Rating",
  };

  return (
    <div
      onDragOver={onDragOver}
      className={`rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 transition-opacity ${
        isDragging ? "opacity-40" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              onDragStart();
            }}
            onDragEnd={onDragEnd}
            aria-label="Drag to reorder"
            className="cursor-grab rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Question {index + 1}
          </span>
          <span className="rounded-full border border-stone-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-stone-600">
            {typeLabels[question.type]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <IconBtn label="Delete" onClick={onDelete} danger>
            <Trash2 className="h-3.5 w-3.5" />
          </IconBtn>
        </div>
      </div>

      <input
        value={question.label}
        onChange={(e) => onChange({ label: e.target.value })}
        onBlur={(e) => onChange({ label: e.target.value })}
        placeholder="Question text"
        className="mt-3 w-full border-b border-stone-200 bg-transparent py-2 text-base font-medium text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
      />

      {question.type === "multiple_choice" && (
        <ChoicesEditor
          choices={question.options.choices ?? []}
          onChange={(choices) => onChange({ options: { ...question.options, choices } })}
        />
      )}

      {question.type === "rating" && (
        <div className="mt-4 flex items-center gap-3 text-sm text-stone-600">
          <span>Scale</span>
          <select
            value={question.options.max ?? 5}
            onChange={(e) =>
              onChange({ options: { ...question.options, max: Number(e.target.value) } })
            }
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm focus:border-stone-900 focus:outline-none"
          >
            {[3, 5, 7, 10].map((n) => (
              <option key={n} value={n}>
                1–{n}
              </option>
            ))}
          </select>
        </div>
      )}

      {question.type === "text" && (
        <p className="mt-3 text-xs text-stone-500">Respondents type their own answer.</p>
      )}
    </div>
  );
}

function ChoicesEditor({
  choices,
  onChange,
}: {
  choices: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="mt-4 space-y-2">
      {choices.map((c, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            value={c}
            onChange={(e) => {
              const next = [...choices];
              next[i] = e.target.value;
              onChange(next);
            }}
            placeholder={`Option ${i + 1}`}
            className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onChange(choices.filter((_, idx) => idx !== i))}
            disabled={choices.length <= 1}
            aria-label="Remove choice"
            className="rounded-full border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...choices, `Option ${choices.length + 1}`])}
        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100"
      >
        <Plus className="h-3.5 w-3.5" />
        Add option
      </button>
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full border border-stone-200 p-1.5 transition-colors disabled:opacity-40 ${
        danger ? "text-red-700 hover:bg-red-50" : "text-stone-700 hover:bg-stone-100"
      }`}
    >
      {children}
    </button>
  );
}
