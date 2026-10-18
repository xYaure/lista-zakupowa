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
