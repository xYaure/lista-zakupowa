"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

function cleanImage(value: FormDataEntryValue | null) {
  const v = String(value ?? "");
  return v.startsWith("data:image/jpeg;base64,") && v.length < 500_000
    ? v
    : null;
}

export async function addItems(formData: FormData) {
  const names = formData.getAll("name").map((v) => String(v).trim());
  const quantities = formData.getAll("quantity").map((v) => Number(v));
  const categories = formData.getAll("categoryId").map((v) => String(v));

  const data = names
    .map((name, i) => ({
      name,
      quantity:
        Number.isInteger(quantities[i]) && quantities[i] > 0
          ? quantities[i]
          : 1,
      categoryId: categories[i] ? Number(categories[i]) : null,
    }))
    .filter((item) => item.name !== "");

  if (data.length === 0) return;

  await prisma.item.createMany({ data });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function addCategory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const imageData = cleanImage(formData.get("imageData"));

  await prisma.category.upsert({
    where: { name },
    update: imageData ? { imageData } : {},
    create: { name, imageData },
  });
  revalidatePath("/", "layout");
}

export async function setCategoryImage(id: number, formData: FormData) {
  await prisma.category.update({
    where: { id },
    data: { imageData: cleanImage(formData.get("imageData")) },
  });
  revalidatePath("/", "layout");
}

export async function toggleItem(id: number, done: boolean) {
  await prisma.item.update({ where: { id }, data: { done } });
  revalidatePath("/", "layout");
}

export async function deleteItem(id: number) {
  await prisma.item.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function addVoiceItems(
  input: { name: string; quantity: number }[],
  categoryId?: number,
) {
  const items = (Array.isArray(input) ? input : [])
    .slice(0, 50)
    .map((i) => ({
      name: String(i?.name ?? "").trim().slice(0, 120),
      quantity:
        Number.isInteger(i?.quantity) && i.quantity > 0 && i.quantity <= 999
          ? i.quantity
          : 1,
    }))
    .filter((i) => i.name !== "");
  if (items.length === 0) return [];

  // Bez wybranej kategorii: weź tę, w której ten produkt był ostatnio.
  const known = new Map<string, number>();
  if (categoryId === undefined) {
    const earlier = await prisma.item.findMany({
      where: {
        categoryId: { not: null },
        OR: items.map((i) => ({
          name: { equals: i.name, mode: "insensitive" as const },
        })),
      },
      orderBy: { createdAt: "asc" },
      select: { name: true, categoryId: true },
    });
    for (const e of earlier) known.set(e.name.toLowerCase(), e.categoryId!);
  }

  const created = await prisma.item.createManyAndReturn({
    data: items.map((i) => ({
      ...i,
      categoryId: categoryId ?? known.get(i.name.toLowerCase()) ?? null,
    })),
    select: {
      id: true,
      name: true,
      quantity: true,
      category: { select: { name: true } },
    },
  });
  revalidatePath("/", "layout");
  return created.map((c) => ({
    id: c.id,
    name: c.name,
    quantity: c.quantity,
    category: c.category?.name ?? null,
  }));
}

export async function deleteItems(ids: number[]) {
  await prisma.item.deleteMany({ where: { id: { in: ids } } });
  revalidatePath("/", "layout");
}
