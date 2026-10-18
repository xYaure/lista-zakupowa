"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const plusIcon = (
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
);

export default function AddProductLink() {
  const pathname = usePathname();

  // na stronie kategorii jest własny przycisk "+ Dodaj"
  if (pathname.startsWith("/kategoria/")) return null;

  return (
    <Link href="/dodaj-item" className="btn btn-primary">
      {plusIcon}
      Dodaj produkty
    </Link>
  );
}
