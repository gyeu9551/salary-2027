"use client";

import * as React from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f6f4ef", color: "#101917", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
        <main id="main" style={{ maxWidth: 560, margin: "0 auto", padding: "96px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#5a6560" }}>Finboard</p>
          <h1 style={{ fontSize: 32, lineHeight: 1.1, margin: "12px 0 0" }}>The app could not start.</h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: "#3d4a46", marginTop: 16 }}>
            An unexpected error stopped the page from rendering. Your saved scenarios stay in this browser — reload to try again.
          </p>
          {error.digest && <p style={{ fontSize: 11, color: "#5a6560", marginTop: 12 }}>Reference: {error.digest}</p>}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              height: 40,
              padding: "0 18px",
              borderRadius: 8,
              border: "none",
              background: "#0e6a4e",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
