"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { guessCategory } from "@/lib/guessCategory";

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

export async function deleteAllBought() {
  await prisma.item.deleteMany({ where: { done: true } });
  revalidatePath("/", "layout");
}

export async function addVoiceItems(
  input: { name: string; quantity: number }[],
  categoryId?: number,
) {
  const items = (Array.isArray(input) ? input : [])
    .slice(0, 50)
    .map((i) => ({
      name: String(i?.name ?? "")
        .trim()
        .slice(0, 120),
      quantity:
        Number.isInteger(i?.quantity) && i.quantity > 0 && i.quantity <= 999
          ? i.quantity
          : 1,
    }))
    .filter((i) => i.name !== "");
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
  if (items.length === 0) return { items: [], categories };

  // Bez wybranej kategorii: weź tę, w której ten produkt był ostatnio,
  // a nowy produkt dopasuj po nazwie.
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
      categoryId:
        categoryId ??
        known.get(i.name.toLowerCase()) ??
        guessCategory(i.name, categories),
    })),
    select: {
      id: true,
      name: true,
      quantity: true,
      categoryId: true,
    },
  });
  revalidatePath("/", "layout");
  return { items: created, categories };
}

export async function setItemCategory(id: number, categoryId: number | null) {
  await prisma.item.updateMany({ where: { id }, data: { categoryId } });
  revalidatePath("/", "layout");
}

export async function deleteItems(ids: number[]) {
  await prisma.item.deleteMany({ where: { id: { in: ids } } });
  revalidatePath("/", "layout");
}
