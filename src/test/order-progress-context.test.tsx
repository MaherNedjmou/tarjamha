import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AppProvider, useApp } from "@/context/AppContext";

describe("translator progress updates", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("updates the assigned order and appends a persisted timeline entry", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.login("translator");
    });

    let response: { ok: boolean; message: string } | undefined;
    act(() => {
      response = result.current.updateTranslatorProgress("TR-2401", 70);
    });

    expect(response?.ok).toBe(true);
    expect(result.current.orders.find((order) => order.id === "TR-2401")?.progress).toBe(70);
    expect(result.current.orders.find((order) => order.id === "TR-2401")?.timeline.at(-1)?.detail).toBe("Translation progress is now 70%.");

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem("translora-prototype-v1") ?? "{}") as { orders?: Array<{ id: string; progress: number }> };
      expect(saved.orders?.find((order) => order.id === "TR-2401")?.progress).toBe(70);
    });
  });

  it("rejects a translator's attempt to update an order assigned to someone else", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.login("translator");
    });

    let response: { ok: boolean; message: string } | undefined;
    act(() => {
      response = result.current.updateTranslatorProgress("TR-2402", 70);
    });

    expect(response?.ok).toBe(false);
    expect(result.current.orders.find((order) => order.id === "TR-2402")?.progress).toBe(0);
  });

  it("rejects client access to the translator progress update operation", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.login("client");
    });

    let response: { ok: boolean; message: string } | undefined;
    act(() => {
      response = result.current.updateTranslatorProgress("TR-2401", 70);
    });

    expect(response?.ok).toBe(false);
    expect(result.current.orders.find((order) => order.id === "TR-2401")?.progress).toBe(65);
  });

  it("preserves Admin dispute-resolution permissions", async () => {
    const { result } = renderHook(() => useApp(), { wrapper: AppProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));

    act(() => {
      result.current.login("admin");
    });

    let response: { ok: boolean; message: string } | undefined;
    act(() => {
      response = result.current.resolveDispute("TR-2412", "release");
    });

    expect(response?.ok).toBe(true);
    expect(result.current.orders.find((order) => order.id === "TR-2412")?.status).toBe("Completed");
  });
});
