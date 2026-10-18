import { Suspense } from "react";
import Link from "next/link";
import AddProductLink, { plusIcon } from "./AddProductLink";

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
      <Suspense
        fallback={
          <Link href="/dodaj-item" className="btn btn-primary">
            {plusIcon}
            Dodaj produkty
          </Link>
        }
      >
        <AddProductLink />
      </Suspense>
    </header>
  );
}
