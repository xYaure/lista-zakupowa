import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import AddItemsForm from "../components/AddItemsForm";
import AddCategoryForm from "../components/AddCategoryForm";

async function Forms() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-10">
      <AddItemsForm categories={categories} />
      <section className="border-t border-line pt-6">
        <h2 className="mb-3 text-lg font-semibold">Nowa kategoria</h2>
        <AddCategoryForm />
      </section>
    </div>
  );
}

export default function AddItemPage() {
  return (
    <div>
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Dodaj produkty</h1>
      <Suspense fallback={<p className="text-muted">Ładowanie…</p>}>
        <Forms />
      </Suspense>
    </div>
  );
}