import { createHash } from "node:crypto";
import { prisma, withRetry } from "@/lib/prisma";

// Zdjęcie kategorii jako zwykły plik: telefon pobiera je raz i zapamiętuje.
// Nowe zdjęcie ma inne ?v=, więc od razu się podmienia.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response(null, { status: 404 });

  const category = await withRetry(() =>
    prisma.category.findUnique({
      where: { id },
      select: { imageData: true },
    }),
  );
  if (!category?.imageData) return new Response(null, { status: 404 });

  const version = createHash("md5").update(category.imageData).digest("hex");
  const current = new URL(request.url).searchParams.get("v") === version;
  const base64 = category.imageData.slice(category.imageData.indexOf(",") + 1);

  return new Response(Buffer.from(base64, "base64"), {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": current
        ? // s-maxage: Vercel też zapamięta, więc baza nie jest pytana co raz
          "public, max-age=31536000, s-maxage=31536000, immutable"
        : "no-store",
    },
  });
}
