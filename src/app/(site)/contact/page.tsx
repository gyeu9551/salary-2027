"use client";

import * as React from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/typography";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Icon } from "@/components/ui/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPICS = [
  { value: "sales", label: "Sales and licensing" },
  { value: "support", label: "Template support" },
  { value: "custom", label: "Custom calculator request" },
  { value: "other", label: "Something else" },
];

export default function ContactPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [topic, setTopic] = React.useState("sales");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<{ name?: string; email?: string; message?: string }>({});
  const [status, setStatus] = React.useState<"idle" | "loading" | "done">("idle");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Tell us your name.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (message.trim().length < 10) next.message = "A little more detail helps (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setStatus("loading");
    window.setTimeout(() => setStatus("done"), 700);
  }

  return (
    <div className="container-page py-12 lg:py-16">
      <PageHeader
        eyebrow="Contact"
        title="Questions about the template? Write to us."
        description="Licensing, customization or a calculator you wish existed — send a note and we will get back within two business days."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-xl border border-line bg-card p-6 sm:p-8">
          {status === "done" ? (
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-ink">
                <Icon name="check" size={18} strokeWidth={2} />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-ink">Message received</h2>
              <p className="mt-2 text-sm text-muted">
                Thanks {name.trim()} — this is a template demo, so nothing was actually sent. In production this form would post to
                your support inbox.
              </p>
              <div className="mt-6 flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setStatus("idle");
                    setMessage("");
                  }}
                >
                  Send another
                </Button>
                <Link href="/" className={buttonClasses({ variant: "ghost", size: "md" })}>
                  Back to home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor="contact-name" error={errors.name}>
                  <Input id="contact-name" value={name} invalid={!!errors.name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </Field>
                <Field label="Email" htmlFor="contact-email" error={errors.email}>
                  <Input id="contact-email" type="email" value={email} invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </Field>
              </div>
              <Field label="Topic" htmlFor="contact-topic">
                <Select id="contact-topic" value={topic} options={TOPICS} onChange={(e) => setTopic(e.target.value)} />
              </Field>
              <Field label="Message" htmlFor="contact-message" error={errors.message}>
                <textarea
                  id="contact-message"
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full rounded-md border border-line bg-card px-3 py-2 text-sm text-ink placeholder:text-faint transition-colors hover:border-line-strong focus:border-accent focus:ring-2 focus:ring-[var(--focus-ring)] focus:outline-none"
                  aria-invalid={!!errors.message || undefined}
                />
              </Field>
              <Button type="submit" variant="primary" size="md" disabled={status === "loading"}>
                {status === "loading" ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-lg border border-line bg-surface p-5">
            <p className="eyebrow mb-3">Other ways to get answers</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 text-ink-2">
                <Icon name="info" size={16} className="text-accent" /> Read the <Link href="/faq" className="text-accent hover:underline">FAQ</Link>
              </li>
              <li className="flex items-center gap-2.5 text-ink-2">
                <Icon name="mail" size={16} className="text-accent" /> hello@finboard.example
              </li>
              <li className="flex items-center gap-2.5 text-ink-2">
                <Icon name="clock" size={16} className="text-accent" /> Replies within 2 business days
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-card p-5 text-sm text-muted">
            <p className="font-medium text-ink">Need a calculator we do not have yet?</p>
            <p className="mt-1.5">
              Tell us the formula and the inputs you would want. Each new calculator is one engine function, one registry entry and a
              test file.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
