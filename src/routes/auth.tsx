import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Sign in — FormFlow" },
      { name: "description", content: "Sign in or create your FormFlow account." },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});
type Values = z.infer<typeof schema>;

function friendlyAuthError(message: string, mode: "login" | "signup"): string {
  const m = message.toLowerCase();
  if (mode === "login") {
    if (m.includes("invalid login credentials") || m.includes("invalid_credentials")) {
      return "We couldn't find an account with that email and password. Check your details or sign up.";
    }
    if (m.includes("email not confirmed")) {
      return "Please confirm your email before signing in.";
    }
  }
  if (mode === "signup") {
    if (m.includes("already registered") || m.includes("user already")) {
      return "An account with this email already exists. Try signing in instead.";
    }
    if (m.includes("password")) {
      return message; // password rule messages from Supabase are already clear
    }
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  return message;
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const switchMode = (next: "login" | "signup") => {
    setMode(next);
    setAuthError(null);
  };

  const onSubmit = async (values: Values) => {
    setAuthError(null);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: { emailRedirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) {
        setAuthError(friendlyAuthError(error.message, "signup"));
        return;
      }
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });
        if (signInError) {
          setAuthError(friendlyAuthError(signInError.message, "login"));
          return;
        }
      }
      navigate({ to: "/dashboard" });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setAuthError(friendlyAuthError(error.message, "login"));
      return;
    }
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
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
          {mode === "login" ? "Welcome back" : "Create account"}
        </span>
        <h1 className="mt-3 text-4xl font-light leading-[1.1] tracking-tight">
          <span className="font-medium">{mode === "login" ? "Sign in." : "Sign up."}</span>
        </h1>
        <p className="mt-4 text-stone-600">
          {mode === "login"
            ? "Sign in to access your dashboard."
            : "Create an account to start building forms."}
        </p>

        <div className="mt-8 inline-flex w-fit rounded-full border border-stone-200 bg-white p-1 text-xs">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              mode === "login" ? "bg-stone-900 text-stone-50" : "text-stone-600"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`rounded-full px-4 py-1.5 transition-colors ${
              mode === "signup" ? "bg-stone-900 text-stone-50" : "text-stone-600"
            }`}
          >
            Sign up
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 lg:p-8"
        >
          <label
            htmlFor="email"
            className="block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500"
          >
            Email
          </label>
          <input
            {...register("email")}
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-required="true"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1 text-xs text-red-700">
              {errors.email.message}
            </p>
          )}

          <label
            htmlFor="password"
            className="mt-6 block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500"
          >
            Password
          </label>
          <input
            {...register("password")}
            id="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="••••••••"
            aria-required="true"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
          />
          {errors.password && (
            <p id="password-error" role="alert" className="mt-1 text-xs text-red-700">
              {errors.password.message}
            </p>
          )}

          {mode === "login" && (
            <div className="mt-2 text-right">
              <Link
                to="/reset-password"
                className="text-xs text-stone-500 hover:text-stone-900"
              >
                Forgot password?
              </Link>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              aria-live="polite"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting
              ? mode === "login"
                ? "Signing in…"
                : "Creating account…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
