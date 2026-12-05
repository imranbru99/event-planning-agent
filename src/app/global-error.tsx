"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f3ddd9", color: "#241c1c", fontFamily: "Georgia, serif", padding: "4rem 1.5rem" }}>
        <p style={{ letterSpacing: "0.18em", textTransform: "uppercase", color: "#7f1d1d", fontSize: 12 }}>Hostwork</p>
        <h1 style={{ fontSize: "3rem", fontWeight: 500 }}>The studio needs a moment.</h1>
        <p>This view could not be rendered.</p>
        <button
          type="button"
          onClick={() => reset()}
          style={{ background: "#7f1d1d", color: "#f8e6e4", border: 0, borderRadius: 999, padding: "0.7rem 1.1rem", cursor: "pointer" }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
