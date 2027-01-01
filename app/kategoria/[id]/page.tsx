import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma, withRetry } from "@/lib/prisma";
import CategoryView from "../../components/CategoryView";
import CategoryImageButton from "../../components/CategoryImageButton";
import { setCategoryImage } from "../../actions";

async function readCategory(categoryId: number | null) {
  const readAt = Date.now();
  const [items, category, withImage] = await Promise.all([
    prisma.item.findMany({
      where: { categoryId },
      orderBy: [{ done: "asc" }, { id: "desc" }],
      select: { id: true, name: true, quantity: true, done: true },
    }),
    categoryId === null
      ? null
      : prisma.category.findUnique({
          where: { id: categoryId },
          select: { id: true, name: true },
        }),
    categoryId === null
      ? 0
      : prisma.category.count({
          where: { id: categoryId, imageData: { not: null } },
        }),
  ]);
  return { readAt, items, category, hasImage: withImage > 0 };
}

async function CategoryItems({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connection();
  const categoryId = id === "brak" ? null : Number(id);
  if (categoryId !== null && !Number.isInteger(categoryId)) notFound();

  const { readAt, items, category, hasImage } = await withRetry(() =>
    readCategory(categoryId),
  );
  if (categoryId !== null && !category) notFound();

  return (
    <CategoryView
      key={category?.id ?? "brak"}
      title={category?.name ?? "Bez kategorii"}
      categoryId={category?.id}
      items={items}
      readAt={readAt}
    >
      {category && (
        <CategoryImageButton
          action={setCategoryImage.bind(null, category.id)}
          hasImage={hasImage}
        />
      )}
    </CategoryView>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div>
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted transition hover:text-ink"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
        Kategorie
      </Link>
      <Suspense fallback={<p className="text-muted">Ładowanie…</p>}>
        <CategoryItems params={params} />
      </Suspense>
    </div>
  );
}
