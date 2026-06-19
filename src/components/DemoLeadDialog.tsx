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
      <DialogContent className="border-stone-200 bg-stone-50 text-stone-900 sm:max-w-md">
        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-stone-900">
              <ArrowUpRight className="h-5 w-5 text-stone-50" />
            </div>
            <DialogTitle className="text-2xl font-medium">
              We'll be in touch.
            </DialogTitle>
            <DialogDescription className="mt-3 text-stone-600">
              Thanks — a member of our team will reach out shortly.
            </DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                Request a demo
              </span>
              <DialogTitle className="mt-2 text-2xl font-medium leading-tight">
                Leave your details.
              </DialogTitle>
              <DialogDescription className="text-stone-600">
                We'll reach out with access to the demo.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-5">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                  Name
                </label>
                <input
                  {...register("name")}
                  autoComplete="name"
                  placeholder="Your full name"
                  className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-700">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-stone-500">
                  Phone
                </label>
                <input
                  {...register("phone")}
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 555 123 4567"
                  className="mt-2 w-full border-b border-stone-200 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-7 py-4 text-sm font-medium text-stone-50 transition-transform active:scale-[0.98] disabled:opacity-50"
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
