"use client";

import * as React from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icons";
import { useSession } from "@/lib/use-session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUpPage() {
  const { signIn } = useSession();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [agree, setAgree] = React.useState(false);
  const [errors, setErrors] = React.useState<{ name?: string; email?: string; password?: string; agree?: string }>({});
  const [status, setStatus] = React.useState<"idle" | "loading" | "done">("idle");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Enter your name.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!agree) next.agree = "Please accept the terms to continue.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setStatus("loading");
    window.setTimeout(() => {
      // Demo only: store a local profile so the header shows the account menu.
      signIn({ name: name.trim(), email: email.trim(), source: "form" });
      setStatus("done");
    }, 700);
  }

  if (status === "done") {
    return (
      <AuthLayout title="Account created" subtitle="Demo sign-up complete — your profile is stored in this browser only.">
        <div className="rounded-lg border border-accent-line bg-accent-soft/60 p-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
            <Icon name="check" size={16} strokeWidth={2} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">Welcome, {name.trim() || "there"}</p>
          <p className="mt-1 text-sm text-muted">You are signed in with a demo session. Save your first scenario from any calculator — it stays in this browser.</p>
        </div>
        <div className="mt-5 space-y-2">
          <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "md", className: "w-full" })}>
            Go to dashboard
            <Icon name="arrowRight" size={15} />
          </Link>
          <Link href="/calculators" className={buttonClasses({ variant: "outline", size: "md", className: "w-full" })}>
            Browse calculators
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free while you explore — upgrade when you need unlimited scenarios."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/signin" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Full name" htmlFor="signup-name" error={errors.name}>
          <Input id="signup-name" autoComplete="name" placeholder="Nora Alvarez" value={name} invalid={!!errors.name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={errors.email}>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            invalid={!!errors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password" htmlFor="signup-password" hint="At least 8 characters." error={errors.password}>
          <Input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            invalid={!!errors.password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-[var(--accent)]"
            />
            <span>
              I agree to the{" "}
              <Link href="/legal/terms" className="text-accent hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/legal/privacy" className="text-accent hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.agree && (
            <p className="mt-1 text-2xs text-danger" role="alert">
              {errors.agree}
            </p>
          )}
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={status === "loading"}>
          {status === "loading" ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}
