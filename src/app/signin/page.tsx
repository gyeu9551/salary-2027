"use client";

import * as React from "react";
import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";
import { Button, buttonClasses } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icons";
import { useSession } from "@/lib/use-session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const { session, signIn, signInDemo, signOut } = useSession();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});
  const [status, setStatus] = React.useState<"idle" | "loading" | "done">("idle");

  // Already signed in (e.g. arriving from the account menu).
  React.useEffect(() => {
    if (session && status === "idle") setStatus("done");
  }, [session, status]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: { email?: string; password?: string } = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setStatus("loading");
    window.setTimeout(() => {
      // Demo only: the profile is stored in localStorage; no credentials are kept or sent.
      signIn({ name: "Nora Alvarez", email: email.trim(), source: "form" });
      setStatus("done");
    }, 700);
  }

  if (status === "done") {
    return (
      <AuthLayout title="You're signed in" subtitle="Demo sign-in complete — your session is stored in this browser only.">
        <div className="rounded-lg border border-accent-line bg-accent-soft/60 p-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
            <Icon name="check" size={16} strokeWidth={2} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">Welcome back, {session?.name ?? "Nora"}</p>
          <p className="mt-1 text-sm text-muted">
            Your board and scenarios stay in this browser. The header now shows your account menu.
          </p>
        </div>
        <div className="mt-5 space-y-2">
          <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "md", className: "w-full" })}>
            Open dashboard
            <Icon name="arrowRight" size={15} />
          </Link>
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              signOut();
              setStatus("idle");
            }}
          >
            <Icon name="signout" size={15} />
            Sign out (demo)
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Sign in to Finboard"
      subtitle="Pick up your scenario board where you left it."
      footer={
        <>
          New to Finboard?{" "}
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" htmlFor="signin-email" error={errors.email}>
          <Input
            id="signin-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            invalid={!!errors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Password" htmlFor="signin-password" error={errors.password}>
          <Input
            id="signin-password"
            type="password"
            autoComplete="current-password"
            placeholder="At least 8 characters"
            value={password}
            invalid={!!errors.password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input type="checkbox" className="h-3.5 w-3.5 accent-[var(--accent)]" defaultChecked /> Remember me
          </label>
          <Link href="/forgot-password" className="text-accent hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={status === "loading"}>
          {status === "loading" ? "Signing in…" : "Sign in"}
        </Button>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            signInDemo();
            setStatus("done");
          }}
        >
          <Icon name="spark" size={15} />
          Use the demo account — Nora Alvarez
        </Button>
        <Link href="/dashboard" className={buttonClasses({ variant: "outline", size: "md", className: "w-full" })}>
          Continue without an account
        </Link>
      </form>
    </AuthLayout>
  );
}
