"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { flush, useOutbox } from "@/lib/outbox";
import { deleteAllBought } from "../actions";

export default function DeleteAllBought({
  count,
  readAt,
}: {
  count: number;
  readAt: number;
}) {
  const router = useRouter();
  const { changes, waiting } = useOutbox();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  // kupione/usunięte zapisały się po wczytaniu tej strony: odśwież liczby
  const outdated =
    !waiting && [...changes.values()].some((c) => (c.savedAt ?? 0) >= readAt);
  useEffect(() => {
    if (outdated) router.refresh();
  }, [outdated, readAt, router]);

  async function remove() {
    if (!confirm("Usunąć wszystko kupione ze wszystkich kategorii?")) return;
    setBusy(true);
    setError(false);
    try {
      // najpierw zaległe zmiany, żeby nie usunąć czegoś właśnie odznaczonego
      if (!(await flush())) throw new Error("offline");
      await deleteAllBought();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (count === 0) return null;

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        className="btn btn-ghost w-full hover:border-red-600 hover:text-red-600 disabled:opacity-50"
      >
        {busy ? "Usuwam…" : `Usuń wszystko kupione (${count})`}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          Nie udało się usunąć. Sprawdź internet i spróbuj jeszcze raz.
        </p>
      )}
    </div>
  );
}
