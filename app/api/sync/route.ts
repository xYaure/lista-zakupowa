import { prisma } from "@/lib/prisma";

type Change = { id: number; done?: boolean; deleted?: boolean };

// Zapis kupionych i usuniętych produktów. Odpowiedź ma kilkanaście bajtów
// i można ją bezpiecznie powtórzyć, gdy internet przerwie.
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });

  const body: unknown = await request.json().catch(() => null);
  if (!Array.isArray(body) || body.length > 500)
    return new Response(null, { status: 400 });

  const changes = (body as Change[]).filter((c) => Number.isInteger(c?.id));
  const ids = (test: (c: Change) => boolean) => ({
    id: { in: changes.filter(test).map((c) => c.id) },
  });

  await prisma.$transaction([
    prisma.item.deleteMany({ where: ids((c) => c.deleted === true) }),
    prisma.item.updateMany({
      where: ids((c) => !c.deleted && c.done === true),
      data: { done: true },
    }),
    prisma.item.updateMany({
      where: ids((c) => !c.deleted && c.done === false),
      data: { done: false },
    }),
  ]);
  return Response.json({ now: Date.now() });
}
