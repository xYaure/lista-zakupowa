"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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

  await prisma.category.upsert({
    where: { name },
    update: {},
    create: { name },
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
