import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ClientProfilePanel, TranslatorProfilePanel } from "@/components/account-panels";
import { AppProvider } from "@/context/AppContext";

describe("translator profile dashboard tabs", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows account plan and payout controls", () => {
    render(<TranslatorProfilePanel />, { wrapper: AppProvider });

    const accountTab = screen.getByRole("tab", { name: "Account & payouts" });
    fireEvent.mouseDown(accountTab, { button: 0 });
    fireEvent.click(accountTab);

    expect(screen.getByRole("heading", { name: "Account type" })).toBeVisible();
    expect(screen.getByRole("button", { name: /Premium/ })).toBeVisible();
    expect(screen.getByText("3,000 DA")).toBeVisible();
    expect(screen.getByText("Payout details")).toBeVisible();
    expect(screen.getByText("CCP account number")).toBeVisible();
    expect(screen.getByRole("switch", { name: "Custom quotations" })).toBeVisible();
    expect(screen.getByLabelText("Price per page (DA)")).toBeVisible();
    expect(screen.getByRole("button", { name: "Save professional profile" })).toBeVisible();
  });

  it("offers the requested services and previous-work section", () => {
    render(<TranslatorProfilePanel />, { wrapper: AppProvider });

    const expertiseTab = screen.getByRole("tab", { name: "Expertise & services" });
    fireEvent.mouseDown(expertiseTab, { button: 0 });
    fireEvent.click(expertiseTab);
    expect(screen.getByText("Machine translation post-editing")).toBeVisible();
    expect(screen.getByLabelText("About you")).toBeVisible();

    const workTab = screen.getByRole("tab", { name: "Qualifications & works" });
    fireEvent.mouseDown(workTab, { button: 0 });
    fireEvent.click(workTab);
    expect(screen.getByText("Share up to three sample files with clients.")).toBeVisible();
    expect(screen.getByText("0/3")).toBeVisible();
  });

  it("saves client contact details in local profile state", async () => {
    render(<ClientProfilePanel />, { wrapper: AppProvider });

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Client Profile Test" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("translora-prototype-v1") ?? "{}") as {
        clients?: Array<{ id: string; name: string }>;
      };
      expect(saved.clients?.find((client) => client.id === "c1")?.name).toBe("Client Profile Test");
    });
  });
});
