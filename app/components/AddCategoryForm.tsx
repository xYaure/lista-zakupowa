import { addCategory } from "../actions";
import ImageField from "./ImageField";

export default function AddCategoryForm() {
  return (
    <form action={addCategory} className="space-y-3">
      <div className="flex gap-2">
        <input
          name="name"
          placeholder="Np. Nabiał"
          className="field flex-1"
          autoComplete="off"
        />
        <button className="btn btn-ghost">Dodaj kategorię</button>
      </div>
      <ImageField />
    </form>
  );
}
