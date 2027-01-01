import { Suspense } from "react";
import { connection } from "next/server";
import { prisma, withRetry } from "@/lib/prisma";
import CategoryTile from "./components/CategoryTitle";
import DeleteAllBought from "./components/DeleteAllBought";
import VoiceAdd from "./components/VoiceAdd";

async function readTiles() {
  const readAt = Date.now();
  const [categories, uncategorized, bought, images] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ items: { _count: "desc" } }, { name: "asc" }],
      select: { id: true, name: true, _count: { select: { items: true } } },
    }),
    prisma.item.count({ where: { categoryId: null } }),
    prisma.item.count({ where: { done: true } }),
    // tylko skrót zdjęcia; samo zdjęcie pobiera się osobno i raz
    prisma.$queryRaw<{ id: number; version: string }[]>`
      SELECT id, md5("imageData") AS version
      FROM "Category" WHERE "imageData" IS NOT NULL`,
  ]);
  const versions = new Map(images.map((i) => [i.id, i.version]));
  return { readAt, categories, uncategorized, bought, versions };
}

async function Tiles() {
  await connection();
  const { readAt, categories, uncategorized, bought, versions } =
    await withRetry(readTiles);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map((c) => (
          <CategoryTile
            key={c.id}
            href={`/kategoria/${c.id}`}
            name={c.name}
            count={c._count.items}
            tone={c.id}
            imageUrl={
              versions.has(c.id)
                ? `/zdjecie/${c.id}?v=${versions.get(c.id)}`
                : undefined
            }
          />
        ))}
        <CategoryTile
          href="/kategoria/brak"
          name="Bez kategorii"
          count={uncategorized}
        />
      </div>
      <DeleteAllBought count={bought} readAt={readAt} />
    </>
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
