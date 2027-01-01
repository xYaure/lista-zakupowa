import { Suspense } from "react";
import { prisma, withRetry } from "@/lib/prisma";
import AddItemsForm from "../components/AddItemsForm";
import AddCategoryForm from "../components/AddCategoryForm";

async function Forms({
  searchParams,
}: {
  searchParams: Promise<{ kategoria?: string }>;
}) {
  const { kategoria } = await searchParams;
  const categories = await withRetry(() =>
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true }, // bez zdjęć, formularz ich nie używa
    }),
  );

  const requested = Number(kategoria);
  const defaultCategoryId = categories.some((c) => c.id === requested)
    ? requested
    : undefined;

  return (
    <div className="space-y-10">
      <AddItemsForm
        key={defaultCategoryId ?? "brak"}
        categories={categories}
        defaultCategoryId={defaultCategoryId}
      />
      <section className="border-t border-line pt-6">
        <h2 className="mb-3 text-lg font-semibold">Nowa kategoria</h2>
        <AddCategoryForm />
      </section>
    </div>
  );
}

export default function AddItemPage({
  searchParams,
}: {
  searchParams: Promise<{ kategoria?: string }>;
}) {
  return (
    <div>
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Dodaj produkty</h1>
      <Suspense fallback={<p className="text-muted">Ładowanie…</p>}>
        <Forms searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
