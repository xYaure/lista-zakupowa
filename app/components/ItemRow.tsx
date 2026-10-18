import { toggleItem, deleteItem } from "../actions";

export default function ItemRow({
  item,
}: {
  item: { id: number; name: string; quantity: number; done: boolean };
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2.5 transition ${
        item.done ? "opacity-60" : ""
      }`}
    >
      <form action={toggleItem.bind(null, item.id, !item.done)}>
        <button
          aria-label={
            item.done ? "Oznacz jako niekupione" : "Oznacz jako kupione"
          }
          className={`grid size-7 place-items-center rounded-full border-2 transition ${
            item.done
              ? "border-leaf bg-leaf text-white"
              : "border-line hover:border-leaf"
          }`}
        >
          {item.done && (
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </button>
      </form>

      <span
        className={`min-w-0 flex-1 truncate text-base font-medium ${
          item.done ? "line-through" : ""
        }`}
      >
        {item.name}
      </span>

      <span className="rounded-full bg-sticker/60 px-2.5 py-0.5 text-sm font-semibold">
        ×{item.quantity}
      </span>

      <form action={deleteItem.bind(null, item.id)}>
        <button
          aria-label="Usuń produkt"
          className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </form>
    </li>
  );
}
