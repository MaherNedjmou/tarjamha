import { describe, expect, it } from "vitest";
import { initialTranslators } from "@/data/translators";
import {
  canApproveCredentialSubmission,
  classifyCredentialDocument,
  createVerificationDocument,
} from "@/lib/verification-documents";
import type { MockDocument } from "@/types";

describe("translator credential document review", () => {
  it("stores uploaded PDF bytes and leaves authenticity for Admin review", async () => {
    const file = new File(["%PDF-1.7\ncredential"], "credential.pdf", { type: "" });
    const document = await createVerificationDocument(file);

    expect(document.name).toBe("credential.pdf");
    expect(document.type).toBe("application/pdf");
    expect(document.demoOnly).toBe(false);
    expect(document.url).toMatch(/^data:application\/pdf;base64,/);
    expect(classifyCredentialDocument(document)).toBe("manual-review");
    expect(canApproveCredentialSubmission([document])).toBe(true);
  });

  it("keeps explicitly marked demonstration documents blocked", () => {
    const sample = initialTranslators.find((translator) => translator.id === "t1")!.certificates[0];

    expect(classifyCredentialDocument(sample)).toBe("sample");
    expect(canApproveCredentialSubmission([sample])).toBe(false);
  });

  it("sends unclassified documents with a file reference to manual review", () => {
    const unclassified: MockDocument = {
      name: "previously-uploaded.pdf",
      size: "320 KB",
      type: "application/pdf",
      url: "data:application/pdf;base64,JVBERi0=",
    };

    expect(classifyCredentialDocument(unclassified)).toBe("manual-review");
    expect(canApproveCredentialSubmission([unclassified])).toBe(true);
  });

  it("rejects non-PDF files without losing accepted uploads", async () => {
    await expect(createVerificationDocument(new File(["image"], "credential.png", { type: "image/png" })))
      .rejects.toThrow("Upload a PDF credential document.");
  });
});
