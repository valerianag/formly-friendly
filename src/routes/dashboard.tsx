import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — FormFlow" },
      { name: "description", content: "Create and manage your forms." },
    ],
  }),
  component: Dashboard,
});

type FormRow = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
};

function Dashboard() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [forms, setForms] = useState<FormRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data, error } = await supabase
      .from("forms")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setForms(data ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase
      .from("forms")
      .insert({ title: title.trim(), description: description.trim() || null });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setTitle("");
    setDescription("");
    load();
  };

  return (
    <div className="min-h-screen bg-cream text-emerald-deep">
      <header className="border-b border-gold/30">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 lg:px-10">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            FormFlow
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-deep hover:text-emerald"
          >
            <ArrowUpRight className="h-3.5 w-3.5 rotate-180" />
            Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
        <div className="mb-10 flex items-center gap-3">
          <span className="h-px w-8 bg-gold" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald">
            Workspace
          </span>
        </div>
        <h1
          className="font-display font-bold leading-[1] tracking-tight"
          style={{ fontSize: "clamp(2.25rem, 5vw, 3.5rem)" }}
        >
          Dashboard
        </h1>
        <p className="mt-4 max-w-xl text-base text-emerald-deep/75">
          Create a new form, then watch it appear in your library below.
        </p>

        <form
          onSubmit={onSave}
          className="mt-12 border border-gold/40 bg-white/40 p-6 lg:p-8"
        >
          <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Customer feedback survey"
            required
            className="mt-2 w-full border-b border-emerald-deep/30 bg-transparent py-2 font-display text-2xl font-bold text-emerald-deep placeholder:text-emerald-deep/30 focus:border-emerald-deep focus:outline-none"
          />

          <label className="mt-6 block text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short note about what this form is for."
            rows={3}
            className="mt-2 w-full border-b border-emerald-deep/30 bg-transparent py-2 text-base text-emerald-deep placeholder:text-emerald-deep/30 focus:border-emerald-deep focus:outline-none"
          />

          {error && (
            <p className="mt-4 text-sm text-red-700">{error}</p>
          )}

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="inline-flex items-center gap-3 bg-emerald-deep px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {loading ? "Saving…" : "Save form"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>

        <section className="mt-16">
          <div className="flex items-center justify-between border-b border-gold/40 pb-4">
            <h2 className="font-display text-xl font-bold">Your forms</h2>
            <span className="text-[11px] uppercase tracking-[0.22em] text-emerald/70">
              {forms.length} total
            </span>
          </div>

          {forms.length === 0 ? (
            <p className="py-10 text-center text-sm text-emerald-deep/60">
              No forms yet. Create your first one above.
            </p>
          ) : (
            <ul>
              {forms.map((f) => (
                <li
                  key={f.id}
                  className="border-b border-gold/30 py-6"
                >
                  <h3 className="font-display text-lg font-bold text-emerald-deep">
                    {f.title}
                  </h3>
                  {f.description && (
                    <p className="mt-1 text-sm text-emerald-deep/75">{f.description}</p>
                  )}
                  <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-emerald/60">
                    {new Date(f.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
