"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { addItems } from "../actions";

type Category = { id: number; name: string };

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="btn btn-primary disabled:opacity-50">
      {pending ? "Zapisuję…" : "Zapisz produkty"}
    </button>
  );
}

export default function AddItemsForm({
  categories,
  defaultCategoryId,
}: {
  categories: Category[];
  defaultCategoryId?: number;
}) {
  const [rows, setRows] = useState<number[]>([0]);
  const [nextId, setNextId] = useState(1);

  function addRow() {
    setRows((r) => [...r, nextId]);
    setNextId((n) => n + 1);
  }

  function removeRow(id: number) {
    setRows((r) => (r.length > 1 ? r.filter((x) => x !== id) : r));
  }

  return (
    <form action={addItems} className="space-y-3">
      {rows.map((id) => (
        <div
          key={id}
          className="space-y-2 rounded-2xl border border-line bg-white p-3"
        >
          <input
            name="name"
            placeholder="Co trzeba kupić? Np. mleko"
            className="field"
            autoComplete="off"
          />
          <div className="flex items-center gap-2">
            <select
              name="quantity"
              defaultValue={1}
              aria-label="Ilość"
              className="field w-24"
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  × {n}
                </option>
              ))}
            </select>
            <select
              name="categoryId"
              defaultValue={defaultCategoryId ? String(defaultCategoryId) : ""}
              aria-label="Kategoria"
              className="field min-w-0 flex-1"
            >
              <option value="">Bez kategorii</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => removeRow(id)}
              aria-label="Usuń wiersz"
              className="grid size-10 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-red-50 hover:text-red-600"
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
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" onClick={addRow} className="btn btn-ghost">
          Dodaj kolejny wiersz
        </button>
        <SaveButton />
      </div>
    </form>
  );
}
