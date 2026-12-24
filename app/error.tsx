"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap section stack">
      <h2>We couldn’t load this page.</h2>
      <button className="btn primary" onClick={reset}>
        Try again
      </button>
      <a href="/">Return home</a>
    </div>
  );
}
