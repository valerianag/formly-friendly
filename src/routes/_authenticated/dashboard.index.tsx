import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, ArrowLeft, Copy, Check, Pencil, MessageSquare, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard/")({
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
  responseCount: number;
};

function Dashboard() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [forms, setForms] = useState<FormRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = async () => {
    const { data: rows, error } = await supabase
      .from("forms")
      .select("id,title,description,created_at,responses(count)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      setError(error.message);
      return;
    }
    setForms(
      (rows ?? []).map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        created_at: r.created_at,
        responseCount: (r.responses as unknown as { count: number }[])[0]?.count ?? 0,
      })),
    );
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("forms")
      .insert({ title: title.trim(), description: description.trim() || null })
      .select("id")
      .single();
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setTitle("");
    setDescription("");
    if (data?.id) {
      navigate({
        to: "/dashboard/forms/$formId",
        params: { formId: data.id },
      });
      return;
    }
    load();
  };

  const onSignOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const onExportData = async () => {
    const { data: formsData } = await supabase
      .from("forms")
      .select("id,title,description,created_at")
      .eq("user_id", user.id);
    if (!formsData || formsData.length === 0) {
      toast("No data to export.");
      return;
    }
    const formIds = formsData.map((f) => f.id);
    const [{ data: questionsData }, { data: responsesData }] = await Promise.all([
      supabase.from("questions").select("*").in("form_id", formIds),
      supabase.from("responses").select("*").in("form_id", formIds),
    ]);
    const payload = {
      exported_at: new Date().toISOString(),
      forms: formsData.map((f) => ({
        ...f,
        questions: (questionsData ?? []).filter((q) => q.form_id === f.id),
        responses: (responsesData ?? []).filter((r) => r.form_id === f.id),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `formflow-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export downloaded.");
  };

  const onDeleteAccount = async () => {
    if (
      !window.confirm(
        "Delete your account? This will permanently delete all your forms, questions, and responses. This cannot be undone.",
      )
    )
      return;
    const { error } = await supabase.rpc("delete_user");
    if (error) {
      toast.error("Couldn't delete account: " + error.message);
      return;
    }
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
    toast.success("Account deleted.");
  };

  const copyShareLink = async (formId: string) => {
    const url = `${window.location.origin}/forms/${formId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(formId);
      toast.success("Share link copied");
      setTimeout(() => setCopiedId((id) => (id === formId ? null : id)), 1800);
    } catch {
      toast.error("Couldn't copy. URL: " + url);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900">
              <div className="h-2.5 w-2.5 rotate-45 border-2 border-stone-50" />
            </div>
            <span className="text-base font-semibold tracking-tight">FormFlow</span>
          </Link>
          <div className="flex items-center gap-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to site
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
          Workspace
        </span>
        <h1 className="mt-3 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          Welcome,{" "}
          <span className="font-bold text-stone-900">
            {(user.user_metadata?.display_name as string | undefined) ??
              (user.user_metadata?.full_name as string | undefined) ??
              (user.user_metadata?.name as string | undefined) ??
              user.email}
          </span>
          .
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600">
          Create a new form, then add questions and share it with respondents.
        </p>

        <form
          onSubmit={onSave}
          className="mt-12 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:p-8"
        >
          <label className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Customer feedback survey"
            required
            className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-xl font-semibold text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />

          <label className="mt-6 block text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short note about what this form is for."
            rows={3}
            className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />

          {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-stone-50 shadow-sm transition-all hover:bg-stone-800 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "Saving…" : "Save & add questions"}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        <section className="mt-16">
          <div className="flex items-center justify-between border-b border-stone-200 pb-4">
            <h2 className="text-2xl font-bold tracking-tight text-stone-900">Your forms</h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
              {forms.length} total
            </span>
          </div>

          {forms.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500">
              No forms yet. Create your first one above.
            </p>
          ) : (
            <ul>
              {forms.map((f) => (
                <li key={f.id} className="border-b border-stone-100 py-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold tracking-tight text-stone-900">{f.title}</h3>
                      {f.description && (
                        <p className="mt-2 text-sm leading-relaxed text-stone-600">{f.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.2em] text-stone-400">
                        <span>{new Date(f.created_at).toLocaleString()}</span>
                        <span className="text-stone-600">
                          {f.responseCount} {f.responseCount === 1 ? "response" : "responses"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to="/dashboard/forms/$formId"
                      params={{ formId: f.id }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <Link
                      to="/dashboard/forms/$formId/responses"
                      params={{ formId: f.id }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      View responses
                    </Link>
                    <button
                      type="button"
                      onClick={() => copyShareLink(f.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
                    >
                      {copiedId === f.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Share link
                        </>
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-20 border-t border-stone-200 pt-10">
          <h2 className="text-sm font-semibold tracking-tight text-stone-900">Account</h2>
          <p className="mt-1 text-xs text-stone-500">
            Export a copy of your data or permanently delete your account.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportData}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100"
            >
              <Download className="h-3.5 w-3.5" />
              Export my data
            </button>
            <button
              type="button"
              onClick={onDeleteAccount}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete account
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
