"use client";

import { useEffect, useRef, useState } from "react";
import { addVoiceItems, deleteItems, setItemCategory } from "../actions";
import {
  createPauseSplitter,
  parseVoice,
  type VoiceItem,
} from "@/lib/parseVoice";

// Przeglądarkowe rozpoznawanie mowy nie ma jeszcze typów w TypeScripcie.
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult:
    | ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void)
    | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionClass = new () => Recognition;

type Result = Awaited<ReturnType<typeof addVoiceItems>>;

const SILENCE_MS = 3000; // tyle ciszy kończy dyktowanie
const START_MS = 8000; // tyle czekamy na pierwsze słowo

const ERRORS: Record<string, string> = {
  "not-allowed":
    "Brak zgody na mikrofon. Włącz go dla tej strony w ustawieniach przeglądarki.",
  "service-not-allowed":
    "Rozpoznawanie mowy jest wyłączone. Na iPhonie włącz Dyktowanie w ustawieniach klawiatury.",
  "audio-capture": "Nie znaleziono mikrofonu.",
  network: "Rozpoznawanie mowy wymaga internetu. Sprawdź połączenie.",
  "language-not-supported": "Ta przeglądarka nie rozpoznaje polskiego.",
};

// Chrome na Androidzie powtarza wcześniejszy tekst w kolejnych wynikach.
function withoutRepeats(phrases: string[]) {
  if (!/android/i.test(navigator.userAgent)) return phrases;
  return phrases.filter(
    (p, i) => !phrases[i + 1]?.toLowerCase().startsWith(p.toLowerCase()),
  );
}

export default function VoiceAdd({ categoryId }: { categoryId?: number }) {
  const [status, setStatus] = useState<"idle" | "listening" | "saving">("idle");
  const [heard, setHeard] = useState("");
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState<Result["items"]>([]);
  const [categories, setCategories] = useState<Result["categories"]>([]);
  const [unsaved, setUnsaved] = useState<VoiceItem[]>([]);
  const recognition = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // wyjście ze strony wyłącza mikrofon i niczego nie zapisuje
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      const r = recognition.current;
      if (!r) return;
      recognition.current = null;
      r.onresult = r.onerror = r.onend = null;
      r.abort();
      setStatus("idle");
      setHeard("");
    },
    [],
  );

  async function save(items: VoiceItem[]) {
    setUnsaved([]);
    setMessage("");
    setStatus("saving");
    try {
      const result = await addVoiceItems(items, categoryId);
      setCategories(result.categories);
      setAdded(result.items);
    } catch {
      setUnsaved(items);
      setMessage(`Nie zapisano: ${items.map((i) => i.name).join(", ")}.`);
    } finally {
      setStatus("idle");
    }
  }

  function start() {
    setMessage("");
    setHeard("");
    setAdded([]);
    setUnsaved([]);

    const w = window as unknown as {
      SpeechRecognition?: RecognitionClass;
      webkitSpeechRecognition?: RecognitionClass;
    };
    const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Speech) {
      setMessage(
        "Ta przeglądarka nie obsługuje mówienia. Otwórz stronę w Chrome albo Safari.",
      );
      return;
    }

    const r = new Speech();
    r.lang = "pl-PL";
    r.continuous = true;
    r.interimResults = true;

    let phrases: string[] = [];
    const splitters: ReturnType<typeof createPauseSplitter>[] = [];
    let failed = false;
    const stopAfter = (ms: number) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => r.stop(), ms);
    };

    r.onresult = (e) => {
      const now = Date.now();
      const heardNow = withoutRepeats(
        Array.from(e.results, (result) => result[0].transcript.trim()).filter(
          Boolean,
        ),
      );
      // sekunda przerwy = kolejny produkt
      phrases = heardNow.flatMap((text, i) =>
        (splitters[i] ??= createPauseSplitter())(text, now),
      );
      setHeard(phrases.join(", "));
      stopAfter(SILENCE_MS);
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      failed = true;
      setMessage(
        ERRORS[e.error] ?? "Mikrofon nie zadziałał. Spróbuj jeszcze raz.",
      );
    };
    r.onend = () => {
      clearTimeout(timer.current);
      recognition.current = null;
      setHeard("");
      const items = parseVoice(phrases);
      if (items.length > 0) return void save(items);
      if (!failed) setMessage("Nic nie usłyszałem. Spróbuj jeszcze raz.");
      setStatus("idle");
    };

    try {
      r.start();
    } catch {
      setMessage("Mikrofon nie zadziałał. Spróbuj jeszcze raz.");
      return;
    }
    recognition.current = r;
    setStatus("listening");
    stopAfter(START_MS);
  }

  async function move(id: number, to: number | null) {
    const before = added;
    setMessage("");
    setAdded((a) => a.map((i) => (i.id === id ? { ...i, categoryId: to } : i)));
    try {
      await setItemCategory(id, to);
    } catch {
      setAdded(before);
      setMessage("Nie udało się zmienić kategorii. Spróbuj jeszcze raz.");
    }
  }

  async function undo() {
    const ids = added.map((i) => i.id);
    setStatus("saving");
    try {
      await deleteItems(ids);
      setAdded([]);
      setMessage("Cofnięto.");
    } catch {
      setMessage("Nie udało się cofnąć. Spróbuj jeszcze raz.");
    } finally {
      setStatus("idle");
    }
  }

  const listening = status === "listening";

  return (
    <section
      aria-label="Dodawanie głosem"
      className="mb-6 rounded-2xl border border-line bg-white p-3"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (listening ? recognition.current?.stop() : start())}
          disabled={status === "saving"}
          aria-label={listening ? "Zakończ i dodaj" : "Dodaj głosem"}
          className={`grid size-12 shrink-0 place-items-center rounded-full text-white transition active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:opacity-50 ${
            listening
              ? "bg-red-600 motion-safe:animate-pulse"
              : "bg-leaf hover:bg-leaf-dark"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            {listening ? (
              <rect
                x="7"
                y="7"
                width="10"
                height="10"
                rx="1.5"
                fill="currentColor"
              />
            ) : (
              <>
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </>
            )}
          </svg>
        </button>
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="font-semibold">
            {listening
              ? "Słucham…"
              : status === "saving"
                ? "Zapisuję…"
                : "Powiedz, co kupić"}
          </p>
          <p className="text-sm text-muted">
            {listening
              ? heard || "Mów z krótką przerwą między produktami."
              : message || "Np. „mleko, dwa chleby i kilogram jabłek”"}
          </p>
        </div>
      </div>

      {unsaved.length > 0 && (
        <button
          type="button"
          onClick={() => save(unsaved)}
          className="btn btn-primary mt-3 w-full"
        >
          Zapisz ponownie
        </button>
      )}

      {added.length > 0 && (
        <div className="mt-3 border-t border-line pt-3">
          <ul className="space-y-2" aria-label="Dodane produkty">
            {added.map((i) => (
              <li key={i.id} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 break-words text-sm">
                  <span className="font-medium">{i.name}</span> ×{i.quantity}
                </span>
                <select
                  value={i.categoryId ?? ""}
                  onChange={(e) =>
                    move(i.id, e.target.value ? Number(e.target.value) : null)
                  }
                  disabled={status === "saving"}
                  aria-label={`Kategoria: ${i.name}`}
                  className="field w-40 shrink-0 py-1.5"
                >
                  <option value="">Bez kategorii</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={undo}
            disabled={status === "saving"}
            className="btn btn-ghost mt-3 w-full disabled:opacity-50"
          >
            Cofnij
          </button>
        </div>
      )}
    </section>
  );
}
