"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, endpoints } from "@/lib/api";

const topics = [
  "Order support",
  "Product enquiry",
  "Bulk or wholesale orders",
  "Feedback",
  "Something else",
] as const;

const schema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid phone number")
    .or(z.literal("")),
  topic: z.enum(topics),
  message: z.string().min(10, "Tell us a little more (10+ characters)").max(2000),
  website: z.string().optional(), // honeypot: real users never see or fill this
});
type Values = z.infer<typeof schema>;

const labelCls = "text-sm font-medium text-neutral-700";
const errCls = "text-xs text-red-600";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { topic: "Order support" },
  });

  async function onSubmit({ website, ...values }: Values) {
    setError("");
    if (website) {
      setSent(true); // looks like a bot: pretend it worked, send nothing
      return;
    }
    try {
      await apiFetch(endpoints.contact, {
        method: "POST",
        body: JSON.stringify(values),
      });
      reset();
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-center rounded-2xl border border-neutral-200 bg-white p-10 text-center"
      >
        <CheckCircle2 className="size-12 text-accent" aria-hidden="true" />
        <h2 className="mt-4 font-heading text-2xl text-navy">Thank you!</h2>
        <p className="mt-2 max-w-sm text-sm text-neutral-500">
          We have your message and will get back to you within 24 hours.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => setSent(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="name" className={labelCls}>Name</label>
          <Input id="name" autoComplete="name" className="h-11" {...register("name")} />
          {errors.name && <p className={errCls}>{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className={labelCls}>Email</label>
          <Input id="email" type="email" autoComplete="email" className="h-11" {...register("email")} />
          {errors.email && <p className={errCls}>{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="phone" className={labelCls}>
            Phone <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <Input id="phone" type="tel" autoComplete="tel" className="h-11" {...register("phone")} />
          {errors.phone && <p className={errCls}>{errors.phone.message}</p>}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="topic" className={labelCls}>How can we help?</label>
          <select
            id="topic"
            className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            {...register("topic")}
          >
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="message" className={labelCls}>Message</label>
        <textarea
          id="message"
          rows={6}
          className="w-full resize-y rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          {...register("message")}
        />
        {errors.message && <p className={errCls}>{errors.message.message}</p>}
      </div>

      {/* Honeypot: hidden from people, visible to bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full bg-navy hover:bg-navy-dark"
      >
        {isSubmitting ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}