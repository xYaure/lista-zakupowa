import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import CategoryTile from "./components/CategoryTitle";
import VoiceAdd from "./components/VoiceAdd";

async function Tiles() {
  const [categories, uncategorized] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ items: { _count: "desc" } }, { name: "asc" }],
      include: { _count: { select: { items: true } } },
    }),
    prisma.item.count({ where: { categoryId: null } }),
  ]);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {categories.map((c) => (
        <CategoryTile
          key={c.id}
          href={`/kategoria/${c.id}`}
          name={c.name}
          count={c._count.items}
          tone={c.id}
          imageData={c.imageData}
        />
      ))}
      <CategoryTile
        href="/kategoria/brak"
        name="Bez kategorii"
        count={uncategorized}
      />
    </div>
  );
}

export default function Home() {
  return (
    <div>
      <VoiceAdd />
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Kategorie</h1>
      <Suspense fallback={<p className="text-muted">Ładowanie…</p>}>
        <Tiles />
      </Suspense>
    </div>
  );
}
