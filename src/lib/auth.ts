/*!
 * Finboard — Demo session (localStorage)
 * src/lib/auth.ts
 *
 * A UI-only demo session: sign-in stores a small profile object in
 * localStorage and the header/sidebar react to it. No credentials are kept and
 * nothing is sent anywhere — swap readSession/signIn/signOut for real auth.
 */

export interface Session {
  name: string;
  email: string;
  /** Which demo account was used ("demo" = Nora Alvarez sample workspace). */
  source: "demo" | "form";
}

export const SESSION_KEY = "finboard.session.v1";
export const SESSION_EVENT = "finboard:session-changed";

export const DEMO_PROFILE: Session = {
  name: "Nora Alvarez",
  email: "nora@alvarez.studio",
  source: "demo",
};

export function normalizeSession(input: unknown): Session | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 60) : "";
  const email = typeof raw.email === "string" ? raw.email.trim().slice(0, 120) : "";
  if (name.length < 1 || email.length < 3) return null;
  return { name, email, source: raw.source === "demo" ? "demo" : "form" };
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return normalizeSession(JSON.parse(raw));
  } catch {
    return null;
  }
}

function emit(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(SESSION_EVENT));
  }
}

export function signIn(session: Session): Session {
  const clean = normalizeSession(session) ?? DEMO_PROFILE;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(clean));
    } catch {
      /* private mode — session lasts for this page view only */
    }
    emit();
  }
  return clean;
}

export function signOut(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  emit();
}
