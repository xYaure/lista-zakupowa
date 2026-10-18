"use client";

import { useState } from "react";
import { addCategory } from "../actions";
import ImageField from "./ImageField";

export default function AddCategoryForm() {
  const [imageKey, setImageKey] = useState(0);

  async function submit(formData: FormData) {
    await addCategory(formData);
    setImageKey((k) => k + 1); // nowy klucz = świeży, pusty ImageField
  }

  return (
    <form action={submit} className="space-y-3">
      <div className="flex gap-2">
        <input
          name="name"
          placeholder="Np. Nabiał"
          className="field flex-1"
          autoComplete="off"
        />
        <button className="btn btn-ghost">Dodaj kategorię</button>
      </div>
      <ImageField key={imageKey} />
    </form>
  );
}
