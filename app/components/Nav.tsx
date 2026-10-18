import Link from "next/link";

export default function Nav() {
  return (
    <header className="mx-auto flex max-w-xl items-center justify-between px-5 pt-6">
      <Link
        href="/"
        className="flex items-center gap-2 text-lg font-bold tracking-tight"
      >
        <span className="grid size-8 place-items-center rounded-lg bg-sticker text-base">
          🛒
        </span>
        Zakupy
      </Link>
      <Link href="/dodaj-item" className="btn btn-primary">
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Dodaj produkty
      </Link>
    </header>
  );
}
