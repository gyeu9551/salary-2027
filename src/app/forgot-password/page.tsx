"use client";

import * as React from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<"idle" | "loading" | "done">("idle");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter the email address you signed up with.");
      return;
    }
    setError(null);
    setStatus("loading");
    window.setTimeout(() => setStatus("done"), 600);
  }

  if (status === "done") {
    return (
      <AuthLayout title="Check your inbox" subtitle="If an account exists for that address, a reset link is on its way.">
        <div className="rounded-lg border border-accent-line bg-accent-soft/60 p-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
            <Icon name="mail" size={16} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">Reset link sent to {email.trim()}</p>
          <p className="mt-1 text-sm text-muted">The link expires in 30 minutes. In this demo no email is actually sent.</p>
        </div>
        <div className="mt-5 space-y-2">
          <Link href="/signin" className={buttonClasses({ variant: "primary", size: "md", className: "w-full" })}>
            Back to sign in
          </Link>
          <Button variant="ghost" className="w-full" onClick={() => setStatus("idle")}>
            Use a different email
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll email you a link to choose a new password."
      footer={
        <>
          Remembered it?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" htmlFor="forgot-email" error={error ?? undefined}>
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            invalid={!!error}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
          />
        </Field>
        <Button type="submit" variant="primary" className="w-full" disabled={status === "loading"}>
          {status === "loading" ? "Sending…" : "Send reset link"}
        </Button>
      </form>
    </AuthLayout>
  );
}
