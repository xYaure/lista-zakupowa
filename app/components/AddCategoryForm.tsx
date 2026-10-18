import { addCategory } from "../actions";

export default function AddCategoryForm() {
  return (
    <form action={addCategory} className="flex gap-2">
      <input
        name="name"
        placeholder="Np. Nabiał"
        className="field flex-1"
        autoComplete="off"
      />
      <button className="btn btn-ghost">Dodaj kategorię</button>
    </form>
  );
}
