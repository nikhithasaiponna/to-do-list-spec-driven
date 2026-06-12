import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { App } from "../src/App.js";

describe("<App />", () => {
  it("renders the scaffold heading", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /scaffold up/i }),
    ).toBeInTheDocument();
  });
});
