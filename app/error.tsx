"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="py-10 text-center">
      <h1 className="text-2xl font-bold tracking-tight">
        Nie udało się wczytać listy
      </h1>
      <p className="mt-2 text-muted">
        Twoje produkty są bezpieczne. Spróbuj jeszcze raz za chwilę.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="btn btn-primary mt-5"
      >
        Spróbuj ponownie
      </button>
    </div>
  );
}
