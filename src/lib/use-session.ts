"use client";

import * as React from "react";
import { DEMO_PROFILE, SESSION_EVENT, SESSION_KEY, readSession, signIn as storeSignIn, signOut as storeSignOut, type Session } from "@/lib/auth";

/** Subscribe to the demo session stored in localStorage. */
export function useSession(): {
  session: Session | null;
  signedIn: boolean;
  signIn: (session: Session) => void;
  signInDemo: () => void;
  signOut: () => void;
} {
  const [session, setSession] = React.useState<Session | null>(null);

  React.useEffect(() => {
    const sync = () => setSession(readSession());
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY || e.key === null) sync();
    };
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const signIn = React.useCallback((next: Session) => setSession(storeSignIn(next)), []);
  const signInDemo = React.useCallback(() => setSession(storeSignIn(DEMO_PROFILE)), []);
  const signOut = React.useCallback(() => {
    storeSignOut();
    setSession(null);
  }, []);

  return { session, signedIn: !!session, signIn, signInDemo, signOut };
}
