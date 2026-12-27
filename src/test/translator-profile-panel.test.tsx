import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { TranslatorProfilePanel } from "@/components/account-panels";
import { AppProvider } from "@/context/AppContext";

describe("translator profile dashboard tabs", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens the pricing and review step and renders its controls", () => {
    render(<TranslatorProfilePanel />, { wrapper: AppProvider });

    const pricingTab = screen.getByRole("tab", { name: "Pricing & review" });
    fireEvent.mouseDown(pricingTab, { button: 0 });
    fireEvent.click(pricingTab);

    expect(screen.getByRole("heading", { name: "Pricing configuration" })).toBeVisible();
    expect(screen.getByRole("switch", { name: "Custom quotations" })).toBeVisible();
    expect(screen.getByLabelText("Price per page (DA)")).toBeVisible();
    expect(screen.getByRole("button", { name: "Save professional profile" })).toBeVisible();
  });
});
