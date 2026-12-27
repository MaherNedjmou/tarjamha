import type { MockDocument } from "@/types";

export function createUploadedDocument(file: File): Promise<MockDocument> {
  if (file.size === 0) return Promise.reject(new Error(`${file.name} is empty.`));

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
        size: file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`,
        type: file.type || "application/octet-stream",
        url: reader.result,
      });
    };
    reader.readAsDataURL(file);
  });
}
