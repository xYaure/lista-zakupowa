"use client";

import { useRef, useState } from "react";
import { resize } from "@/app/components/ImageField";

export default function CategoryImageButton({
  action,
  hasImage,
}: {
  action: (formData: FormData) => void | Promise<void>;
  hasImage: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dataRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      dataRef.current!.value = await resize(file);
      formRef.current!.requestSubmit();
    } catch {
      alert("Nie udało się wczytać tego zdjęcia. Spróbuj innego pliku.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  function remove() {
    if (!confirm("Usunąć zdjęcie kategorii?")) return;
    dataRef.current!.value = "";
    formRef.current!.requestSubmit();
  }

  return (
    <form
      ref={formRef}
      action={action}
      className="flex shrink-0 items-center gap-1"
    >
      <input ref={dataRef} type="hidden" name="imageData" defaultValue="" />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={onChange}
        className="sr-only"
        tabIndex={-1}
      />

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        aria-label={hasImage ? "Zmień zdjęcie" : "Dodaj zdjęcie"}
        title={hasImage ? "Zmień zdjęcie" : "Dodaj zdjęcie"}
        className={
          hasImage
            ? "grid size-10 place-items-center rounded-xl border border-line bg-white text-muted transition hover:border-leaf hover:text-ink disabled:opacity-50"
            : "btn btn-ghost disabled:opacity-50"
        }
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
        {!hasImage && (busy ? "Wczytuję…" : "Dodaj zdjęcie")}
      </button>

      {hasImage && (
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          aria-label="Usuń zdjęcie"
          title="Usuń zdjęcie"
          className="grid size-10 place-items-center rounded-xl text-muted transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </form>
  );
}
