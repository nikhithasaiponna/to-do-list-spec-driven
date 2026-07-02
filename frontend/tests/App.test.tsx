import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { App } from "../src/App.js";

describe("<App />", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ ok: true }),
      })) as unknown as typeof fetch,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /to-do/i })).toBeInTheDocument();
  });

  it("calls /api/health and renders the result", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId("health")).toHaveTextContent(/ok: true/i);
    });
    expect(fetch).toHaveBeenCalledWith("/api/health");
  });
});
