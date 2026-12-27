import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AppProvider, useApp } from "@/context/AppContext";
import { initialOrders } from "@/data/orders";
import { initialTranslators } from "@/data/translators";
import { canTranslatorViewClient, hasVerifiedOfficialCertification } from "@/lib/order-utils";

describe("translator reviews", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps mock rating scores but clears legacy sample reviews on hydration", async () => {
    const seededWithLegacyReview = {
      ...initialTranslators[0],
      rating: 4.8,
      reviewCount: 12,
      reviews: [{ id: "legacy-review", author: "Sample client", rating: 5, text: "Old sample", date: "2026-01-01" }],
    };
    localStorage.setItem("translora-prototype-v1", JSON.stringify({
      orders: initialOrders,
      translators: [seededWithLegacyReview],
    }));

    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    expect(result.current.translators[0]).toMatchObject({
      rating: initialTranslators[0].rating,
      reviewCount: 0,
      reviews: [],
    });
  });

  it("allows only the owning client to review a completed order with delivered documents", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.login("client");
    });

    let premature: { ok: boolean; message: string } | undefined;
    act(() => {
      premature = result.current.submitReview("TR-2403", 5, "Excellent work");
    });
    expect(premature?.ok).toBe(false);

    act(() => {
      expect(result.current.updateOrder("TR-2403", { status: "Awaiting Final Payment" }).ok).toBe(true);
    });
    act(() => {
      expect(result.current.processPayment("TR-2403", "CIB", true)).toBe(true);
    });

    let submitted: { ok: boolean; message: string } | undefined;
    act(() => {
      submitted = result.current.submitReview("TR-2403", 5, "Excellent work");
    });
    expect(submitted?.ok).toBe(true);
    expect(result.current.orders.find((order) => order.id === "TR-2403")?.review?.rating).toBe(5);
    expect(result.current.translators.find((translator) => translator.id === "t3")).toMatchObject({
      rating: 5,
      reviewCount: 1,
      reviews: [expect.objectContaining({ orderId: "TR-2403", rating: 5 })],
    });

    let duplicate: { ok: boolean; message: string } | undefined;
    act(() => {
      duplicate = result.current.submitReview("TR-2403", 4, "Second review");
    });
    expect(duplicate?.ok).toBe(false);
  });
});

describe("anonymous client details", () => {
  it("hides client identity until the translator accepts the request", () => {
    expect(canTranslatorViewClient("Pending")).toBe(false);
    expect(canTranslatorViewClient("Rejected")).toBe(false);
    expect(canTranslatorViewClient("Cancelled")).toBe(false);
    expect(canTranslatorViewClient("Accepted")).toBe(true);
  });
});

describe("official certification badge", () => {
  it("is shown only for translators with verified official credentials", () => {
    expect(hasVerifiedOfficialCertification({
      type: "Official Certified Translator",
      verification: "Verified",
    })).toBe(true);
    expect(hasVerifiedOfficialCertification({
      type: "Freelance Translator",
      verification: "Verified",
    })).toBe(false);
    expect(hasVerifiedOfficialCertification({
      type: "Official Certified Translator",
      verification: "Pending Review",
    })).toBe(false);
  });
});
