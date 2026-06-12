import { useEffect, useState } from "react";

type HealthState = "loading" | "ok" | "error";

export function App() {
  const [state, setState] = useState<HealthState>("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then((res) => res.json())
      .then((body) => {
        if (!cancelled) setState(body.ok ? "ok" : "error");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <h1>To-Do</h1>
      <p data-testid="health">
        {state === "loading" ? "checking backend…" : `ok: ${state === "ok"}`}
      </p>
    </main>
  );
}
