import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20, "Phone number is too long")
    .regex(/^[+\d][\d\s\-().]{6,}$/, "Enter a valid phone number"),
});

type FormValues = z.infer<typeof schema>;

export function DemoLeadDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    const { error } = await supabase.from("leads").insert(values);
    if (error) {
      toast.error("Couldn't submit — please try again.");
      return;
    }
    setDone(true);
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      // reset on close so reopening shows a fresh form
      setTimeout(() => {
        setDone(false);
        reset();
      }, 200);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="border-gold/40 bg-cream text-emerald-deep sm:max-w-md">
        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center bg-gold">
              <ArrowUpRight className="h-5 w-5 text-emerald-deep" />
            </div>
            <DialogTitle className="font-display text-2xl font-bold">
              We'll be in touch.
            </DialogTitle>
            <DialogDescription className="mt-3 text-emerald-deep/70">
              Thanks — a member of our team will reach out shortly.
            </DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.32em] text-emerald">
                  Request a demo
                </span>
              </div>
              <DialogTitle className="font-display text-3xl font-bold leading-tight">
                Leave your details.
              </DialogTitle>
              <DialogDescription className="text-emerald-deep/70">
                We'll reach out with access to the demo.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald">
                  Name
                </label>
                <input
                  {...register("name")}
                  autoComplete="name"
                  placeholder="Your full name"
                  className="mt-2 w-full border-b border-emerald-deep/30 bg-transparent py-2 text-lg text-emerald-deep placeholder:text-emerald-deep/30 focus:border-emerald-deep focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald">
                  Phone
                </label>
                <input
                  {...register("phone")}
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 555 123 4567"
                  className="mt-2 w-full border-b border-emerald-deep/30 bg-transparent py-2 text-lg text-emerald-deep placeholder:text-emerald-deep/30 focus:border-emerald-deep focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-3 bg-emerald-deep px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-50"
              >
                {isSubmitting ? "Sending…" : "Request demo"}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
