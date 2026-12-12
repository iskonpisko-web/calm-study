"use client";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const clean = (text: string) =>
  text.replace(/-\n(?=\p{Ll})/gu, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

export async function readFile(file: File, onProgress: (message: string) => void): Promise<{ text: string; source: "pdf" | "image" | "text" }> {
  if (file.size > MAX_FILE_BYTES) throw new Error("That file is over 10 MB. Try a smaller one or paste the text.");

  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    onProgress("Reading the PDF…");
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: false });
    const joined = clean(text.join("\n\n"));
    if (joined.length < 40) throw new Error("This PDF has no selectable text. Upload a photo of the page instead.");
    return { text: joined, source: "pdf" };
  }

  if (file.type.startsWith("image/")) {
    onProgress("Loading the text reader…");
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng", 1, {
      logger: (m) => m.status === "recognizing text" && onProgress(`Reading the photo… ${Math.round(m.progress * 100)}%`),
    });
    try {
      const { data } = await worker.recognize(file);
      const text = clean(data.text);
      if (text.length < 40) throw new Error("Not enough text was found. Try a sharper, well-lit photo.");
      return { text, source: "image" };
    } finally {
      await worker.terminate();
    }
  }

  if (file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name)) {
    return { text: clean(await file.text()), source: "text" };
  }
  throw new Error("Use a PDF, a photo, or a .txt file.");
}
