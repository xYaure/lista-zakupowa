"use client";

import { useOutbox } from "@/lib/outbox";

export default function SyncStatus() {
  const { failed } = useOutbox();
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-5"
    >
      {failed && (
        <p className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white shadow-lg">
          Słaby internet. Zmiany zapiszą się same.
        </p>
      )}
    </div>
  );
}
