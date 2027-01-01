"use client";

import { useSyncExternalStore } from "react";

// Kupione/usunięte widać od razu, a zapis na serwer leci w tle.
// Niewysłane zmiany leżą w localStorage i są ponawiane, aż się uda.

type Change = {
  done?: boolean;
  deleted?: boolean;
  seq: number;
  savedAt?: number; // czas serwera; brak = jeszcze niewysłane
};
type Snapshot = { changes: ReadonlyMap<number, Change>; failed: boolean };

const KEY = "zakupy-niewyslane";
const EMPTY: Snapshot = { changes: new Map(), failed: false };

let state = EMPTY;
let seq = 0;
let loaded = false;
let running: Promise<boolean> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retryDelay = 2000;
const listeners = new Set<() => void>();

const pending = () => [...state.changes].filter(([, c]) => !c.savedAt);

function set(next: Partial<Snapshot>) {
  state = { ...state, ...next };
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(
        pending().map(([id, c]) => ({ id, done: c.done, deleted: c.deleted })),
      ),
    );
  } catch {
    // brak miejsca lub tryb prywatny: zmiany zostają w pamięci
  }
  listeners.forEach((l) => l());
}

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as {
      id: number;
      done?: boolean;
      deleted?: boolean;
    }[];
    const changes = new Map(state.changes);
    for (const { id, done, deleted } of saved)
      if (!changes.has(id)) changes.set(id, { done, deleted, seq: ++seq });
    state = { ...state, changes };
  } catch {
    // uszkodzony zapis pomijamy
  }
  window.addEventListener("online", () => void flush());
  if (pending().length) void flush();
}

async function send(): Promise<boolean> {
  clearTimeout(retryTimer);
  for (let batch = pending(); batch.length; batch = pending()) {
    batch = batch.slice(0, 500);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          batch.map(([id, c]) => ({ id, done: c.done, deleted: c.deleted })),
        ),
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { now } = (await res.json()) as { now: number };

      const changes = new Map(state.changes);
      for (const [id, c] of batch)
        // kliknięte ponownie w trakcie wysyłania? zostaje w kolejce
        if (changes.get(id)?.seq === c.seq)
          changes.set(id, { ...c, savedAt: now });
      retryDelay = 2000;
      set({ changes, failed: false });
    } catch {
      set({ failed: true });
      retryTimer = setTimeout(() => void flush(), retryDelay);
      retryDelay = Math.min(retryDelay * 2, 30_000);
      return false;
    }
  }
  return true;
}

/** Wysyła zaległe zmiany. Zwraca true, gdy wszystko jest zapisane. */
export function flush(): Promise<boolean> {
  running ??= send().finally(() => {
    running = null;
  });
  return running;
}

export function change(
  ids: number[],
  update: { done?: boolean; deleted?: boolean },
) {
  const changes = new Map(state.changes);
  for (const id of ids) changes.set(id, { ...update, seq: ++seq });
  set({ changes });
  void flush();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  load();
  return () => {
    listeners.delete(listener);
  };
}

export function useOutbox() {
  const { changes, failed } = useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
  const waiting = [...changes.values()].some((c) => !c.savedAt);
  return { changes, waiting, failed: failed && waiting };
}

/** Nakłada lokalne zmiany na listę, którą serwer odczytał o `readAt`. */
export function applyChanges<T extends { id: number; done: boolean }>(
  items: T[],
  changes: ReadonlyMap<number, Change>,
  readAt: number,
): T[] {
  return items
    .flatMap((item) => {
      const c = changes.get(item.id);
      // serwer czytał już po zapisie, więc wie lepiej
      if (!c || (c.savedAt && c.savedAt < readAt)) return [item];
      if (c.deleted) return [];
      return [{ ...item, done: c.done ?? item.done }];
    })
    .sort((a, b) => Number(a.done) - Number(b.done) || b.id - a.id);
}
