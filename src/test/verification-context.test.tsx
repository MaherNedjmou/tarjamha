import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { initialOrders } from "@/data/orders";
import { initialTranslators } from "@/data/translators";
import { AppProvider, useApp } from "@/context/AppContext";
import type { MockDocument } from "@/types";

const storageKey = "translora-prototype-v1";

describe("credential verification state", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("preserves a saved translator and uploaded credential with the legacy filename", async () => {
    const translator = initialTranslators.find((item) => item.id === "t1")!;
    const savedDocument: MockDocument = {
      name: "Sworn-translator-certification.pdf",
      size: "48 KB",
      type: "application/pdf",
      url: "data:application/pdf;base64,JVBERi0=",
    };
    localStorage.setItem(storageKey, JSON.stringify({
      orders: initialOrders,
      translators: [{ ...translator, firstName: "Saved", certificates: [savedDocument] }],
    }));

    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    expect(result.current.translators.find((item) => item.id === "t1")?.firstName).toBe("Saved");
    expect(result.current.translators.find((item) => item.id === "t1")?.certificates).toEqual([savedDocument]);
  });

  it("enforces translator submissions and Admin-only approval while persisting the review", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    const document: MockDocument = {
      name: "credential.pdf",
      size: "12 KB",
      type: "application/pdf",
      url: "data:application/pdf;base64,JVBERi0=",
      demoOnly: false,
    };

    act(() => {
      result.current.login("client");
    });
    let response: { ok: boolean; message: string } | undefined;
    act(() => {
      response = result.current.submitVerification("t1", [document]);
    });
    expect(response?.ok).toBe(false);

    act(() => {
      result.current.login("translator");
    });
    act(() => {
      response = result.current.submitVerification("t1", [document]);
    });
    expect(response?.ok).toBe(true);
    expect(result.current.translators.find((item) => item.id === "t1")?.certificates[0].url).toBe(document.url);

    act(() => {
      result.current.login("client");
    });
    act(() => {
      response = result.current.reviewVerification("t1", "Verified");
    });
    expect(response?.ok).toBe(false);

    act(() => {
      result.current.login("admin");
    });
    act(() => {
      response = result.current.reviewVerification("t1", "Verified");
    });
    expect(response?.ok).toBe(true);
    expect(result.current.translators.find((item) => item.id === "t1")?.verification).toBe("Verified");

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}") as { translators?: Array<{ id: string; verification: string; certificates: MockDocument[] }> };
      const persistedTranslator = saved.translators?.find((item) => item.id === "t1");
      expect(persistedTranslator?.verification).toBe("Verified");
      expect(persistedTranslator?.certificates[0].url).toBe(document.url);
    });
  });
});
