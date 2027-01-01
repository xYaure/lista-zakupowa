"use client";

import Link from "next/link";
import { applyChanges, change, useOutbox } from "@/lib/outbox";
import ItemRow from "./ItemRow";
import VoiceAdd from "./VoiceAdd";

type Item = { id: number; name: string; quantity: number; done: boolean };

export default function CategoryView({
  title,
  categoryId,
  items: serverItems,
  readAt,
  children,
}: {
  title: string;
  categoryId?: number;
  items: Item[];
  readAt: number;
  children?: React.ReactNode;
}) {
  const { changes } = useOutbox();
  const items = applyChanges(serverItems, changes, readAt);
  const bought = items.filter((i) => i.done);

  function deleteBought() {
    if (!confirm(`Usunąć kupione z „${title}” (${bought.length})?`)) return;
    change(
      bought.map((i) => i.id),
      { deleted: true },
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-muted">
            {items.length === 0
              ? "Nic tu jeszcze nie ma."
              : `Do kupienia: ${items.length - bought.length} z ${items.length}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={
              categoryId ? `/dodaj-item?kategoria=${categoryId}` : "/dodaj-item"
            }
            className="btn btn-primary"
          >
            + Dodaj
          </Link>
          {children}
        </div>
      </div>

      <VoiceAdd categoryId={categoryId} />

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onToggle={() => change([item.id], { done: !item.done })}
              onDelete={() => change([item.id], { deleted: true })}
            />
          ))}
        </ul>
      )}

      {bought.length > 0 && (
        <button
          type="button"
          onClick={deleteBought}
          className="btn btn-ghost mt-4 w-full hover:border-red-600 hover:text-red-600"
        >
          Usuń kupione ({bought.length})
        </button>
      )}
    </>
  );
}
