"use client";

import { useState } from "react";

export async function resize(file: File, max = 800): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}

export default function ImageField({ initial = "" }: { initial?: string }) {
  const [preview, setPreview] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      setPreview(await resize(file));
    } catch {
      alert("Nie udało się wczytać tego zdjęcia. Spróbuj innego pliku.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name="imageData" value={preview} />
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="size-14 rounded-xl object-cover" />
      )}
      <label className="btn btn-ghost cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-leaf">
        {busy ? "Wczytuję…" : preview ? "Zmień zdjęcie" : "Dodaj zdjęcie"}
        <input
          type="file"
          accept="image/*"
          onChange={onChange}
          className="sr-only"
        />
      </label>
      {preview && (
        <button
          type="button"
          onClick={() => setPreview("")}
          className="text-sm text-muted hover:text-ink"
        >
          Usuń
        </button>
      )}
    </div>
  );
}
