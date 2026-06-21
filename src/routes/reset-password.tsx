import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Reset password — FormFlow" },
      { name: "description", content: "Set a new password for your FormFlow account." },
    ],
  }),
  component: ResetPasswordPage,
});

const requestSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
});

const newPasswordSchema = z
  .object({
    password: z.string().min(6, "At least 6 characters"),
    confirm: z.string().min(6, "At least 6 characters"),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });

type RequestValues = z.infer<typeof requestSchema>;
type NewPasswordValues = z.infer<typeof newPasswordSchema>;

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<"request" | "set">("request");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setPhase("set");
      }
    });
  }, []);

  const requestForm = useForm<RequestValues>({ resolver: zodResolver(requestSchema) });
  const newPasswordForm = useForm<NewPasswordValues>({
    resolver: zodResolver(newPasswordSchema),
  });

  const onRequestReset = async (values: RequestValues) => {
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
  };

  const onSetNewPassword = async (values: NewPasswordValues) => {
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated — you're signed in.");
    navigate({ to: "/dashboard" });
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
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col px-6 py-20 lg:px-10">
        {phase === "request" ? (
          <>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
              Account
            </span>
            <h1 className="mt-3 text-4xl font-light leading-[1.1] tracking-tight">
              <span className="font-medium">Reset password.</span>
            </h1>
            <p className="mt-4 text-stone-600">
              Enter your email and we'll send you a link to set a new password.
            </p>

            {sent ? (
              <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 text-center lg:p-8">
                <p className="text-sm text-stone-700">
                  Check your inbox — a reset link is on its way.
                </p>
                <Link
                  to="/auth"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
                >
                  Back to sign in
                </Link>
              </div>
            ) : (
              <form
                onSubmit={requestForm.handleSubmit(onRequestReset)}
                className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 lg:p-8"
              >
                <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                  Email
                </label>
                <input
                  {...requestForm.register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
                {requestForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-red-700">
                    {requestForm.formState.errors.email.message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={requestForm.formState.isSubmitting}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98] disabled:opacity-50"
                >
                  {requestForm.formState.isSubmitting ? "Sending…" : "Send reset link"}
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                <div className="mt-4 text-center">
                  <Link
                    to="/auth"
                    className="text-xs font-medium text-stone-500 hover:text-stone-900"
                  >
                    Back to sign in
                  </Link>
                </div>
              </form>
            )}
          </>
        ) : (
          <>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
              Account
            </span>
            <h1 className="mt-3 text-4xl font-light leading-[1.1] tracking-tight">
              <span className="font-medium">New password.</span>
            </h1>
            <p className="mt-4 text-stone-600">Choose a new password for your account.</p>

            <form
              onSubmit={newPasswordForm.handleSubmit(onSetNewPassword)}
              className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 lg:p-8"
            >
              <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                New password
              </label>
              <input
                {...newPasswordForm.register("password")}
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
              />
              {newPasswordForm.formState.errors.password && (
                <p className="mt-1 text-xs text-red-700">
                  {newPasswordForm.formState.errors.password.message}
                </p>
              )}

              <label className="mt-6 block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                Confirm password
              </label>
              <input
                {...newPasswordForm.register("confirm")}
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
              />
              {newPasswordForm.formState.errors.confirm && (
                <p className="mt-1 text-xs text-red-700">
                  {newPasswordForm.formState.errors.confirm.message}
                </p>
              )}

              <button
                type="submit"
                disabled={newPasswordForm.formState.isSubmitting}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98] disabled:opacity-50"
              >
                {newPasswordForm.formState.isSubmitting ? "Updating…" : "Update password"}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
