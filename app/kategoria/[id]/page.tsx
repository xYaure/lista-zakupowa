import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ItemRow from "../../components/ItemRow";
import CategoryImageButton from "../../components/CategoryImageButton";
import VoiceAdd from "../../components/VoiceAdd";
import { setCategoryImage } from "../../actions";

async function CategoryItems({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let title = "Bez kategorii";
  let where: { categoryId: number | null } = { categoryId: null };
  let category: { id: number; imageData: string | null } | null = null;

  if (id !== "brak") {
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId)) notFound();

    const found = await prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!found) notFound();

    title = found.name;
    where = { categoryId };
    category = found;
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: [{ done: "asc" }, { createdAt: "desc" }],
  });
  const left = items.filter((i) => !i.done).length;

  const addHref = category
    ? `/dodaj-item?kategoria=${category.id}`
    : "/dodaj-item";

  return (
    <>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-muted">
            {items.length === 0
              ? "Nic tu jeszcze nie ma."
              : `Do kupienia: ${left} z ${items.length}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link href={addHref} className="btn btn-primary">
            + Dodaj
          </Link>
          {category && (
            <CategoryImageButton
              action={setCategoryImage.bind(null, category.id)}
              hasImage={!!category.imageData}
            />
          )}
        </div>
      </div>

      <VoiceAdd key={category?.id ?? "brak"} categoryId={category?.id} />

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </>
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
