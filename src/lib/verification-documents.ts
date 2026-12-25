import type { MockDocument } from "@/types";

export type CredentialReviewState = "sample" | "manual-review";

export function classifyCredentialDocument(document: MockDocument): CredentialReviewState {
  return document.demoOnly === true ? "sample" : "manual-review";
}

export function canApproveCredentialSubmission(documents: MockDocument[]): boolean {
  return documents.some((document) => classifyCredentialDocument(document) === "manual-review" && Boolean(document.url));
}

export function createVerificationDocument(file: File): Promise<MockDocument> {
  const isPdf = file.type.toLowerCase() === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf) return Promise.reject(new Error("Upload a PDF credential document."));
  if (file.size === 0) return Promise.reject(new Error("The selected PDF is empty."));

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}. Please try again.`));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Could not read ${file.name}. Please try again.`));
        return;
      }

      resolve({
        name: file.name,
        size: file.size >= 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`,
        type: "application/pdf",
        url: reader.result.replace(/^data:[^;,]*/, "data:application/pdf"),
        demoOnly: false,
      });
    };
    reader.readAsDataURL(file);
  });
}
