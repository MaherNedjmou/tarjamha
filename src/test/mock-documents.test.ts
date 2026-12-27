import { describe, expect, it } from "vitest";
import { createUploadedDocument } from "@/lib/mock-documents";

describe("uploaded document previews", () => {
  it("retains uploaded file contents in a local data URL", async () => {
    const document = await createUploadedDocument(new File(["translated text"], "translation.txt", { type: "text/plain" }));

    expect(document).toMatchObject({
      name: "translation.txt",
      type: "text/plain",
      url: expect.stringMatching(/^data:text\/plain;base64,/),
    });
    expect(document.url).toContain(btoa("translated text"));
  });

  it("rejects empty uploads", async () => {
    await expect(createUploadedDocument(new File([], "empty.pdf", { type: "application/pdf" })))
      .rejects.toThrow("empty");
  });
});
