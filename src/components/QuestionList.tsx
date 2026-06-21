import { Star } from "lucide-react";

export type QuestionType = "text" | "multiple_choice" | "rating";

export type QuestionOptions = {
  choices?: string[];
  max?: number;
};

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  options: QuestionOptions;
  position: number;
};

export type Answers = Record<string, string | number>;

type Props = {
  questions: Question[];
  answers: Answers;
  onChange: (questionId: string, value: string | number) => void;
  disabled?: boolean;
};

export function QuestionList({ questions, answers, onChange, disabled }: Props) {
  if (questions.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-100/60 p-8 text-center text-sm text-stone-500">
        This form has no questions yet.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-2xl border border-stone-200 bg-white p-6 lg:p-8">
          <legend className="px-2 text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
            Question {i + 1}
          </legend>
          <p className="text-base font-medium text-stone-900">{q.label || "Untitled question"}</p>
          <div className="mt-4">
            <QuestionInput
              question={q}
              value={answers[q.id]}
              onChange={(v) => onChange(q.id, v)}
              disabled={disabled}
            />
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function QuestionInput({
  question,
  value,
  onChange,
  disabled,
}: {
  question: Question;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
  disabled?: boolean;
}) {
  if (question.type === "text") {
    return (
      <textarea
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={3}
        placeholder="Your answer"
        aria-label={question.label}
        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:bg-white focus:outline-none disabled:opacity-60"
      />
    );
  }

  if (question.type === "multiple_choice") {
    const choices = question.options.choices ?? [];
    if (choices.length === 0) {
      return <p className="text-sm text-stone-400">No choices configured.</p>;
    }
    return (
      <div className="space-y-2">
        {choices.map((choice, idx) => {
          const id = `${question.id}-${idx}`;
          return (
            <label
              key={id}
              htmlFor={id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                value === choice
                  ? "border-stone-900 bg-stone-900 text-stone-50"
                  : "border-stone-200 bg-white text-stone-900 hover:bg-stone-100"
              } ${disabled ? "pointer-events-none opacity-60" : ""}`}
            >
              <input
                type="radio"
                id={id}
                name={question.id}
                checked={value === choice}
                onChange={() => onChange(choice)}
                disabled={disabled}
                className="sr-only"
              />
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                  value === choice ? "border-stone-50" : "border-stone-300"
                }`}
              >
                {value === choice && <span className="h-2 w-2 rounded-full bg-stone-50" />}
              </span>
              <span>{choice}</span>
            </label>
          );
        })}
      </div>
    );
  }

  // rating
  const max = Math.max(1, Math.min(10, question.options.max ?? 5));
  const current = typeof value === "number" ? value : 0;
  const statusId = `rating-status-${question.id}`;
  return (
    <div>
      <div className="flex items-center gap-1.5" role="group" aria-label={question.label}>
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            disabled={disabled}
            aria-label={`${n} of ${max}`}
            aria-pressed={n === current}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              n <= current ? "text-stone-900" : "text-stone-300"
            } hover:bg-stone-100 disabled:pointer-events-none`}
          >
            <Star
              className="h-6 w-6"
              fill={n <= current ? "currentColor" : "none"}
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <span
        id={statusId}
        role="status"
        aria-live="polite"
        className="mt-1 block text-xs text-stone-500"
      >
        {current > 0 ? `${current} / ${max}` : `Pick a rating (1\u2013${max})`}
      </span>
    </div>
  );
}
