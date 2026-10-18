import Link from "next/link";

const tones = [
  "#FFB4A2", // brzoskwinia
  "#BDE0A8", // sałata
  "#FFE08A", // cytryna
  "#A9D6E5", // mleko
  "#D7B8F3", // winogrono
  "#F7A8C4", // rzodkiewka
  "#F4C07A", // marchewka
  "#9ED9C6", // mięta
];

export default function CategoryTile({
  href,
  name,
  count,
  tone,
}: {
  href: string;
  name: string;
  count: number;
  tone?: number;
}) {
  const bg = tone === undefined ? undefined : tones[tone % tones.length];

  return (
    <Link
      href={href}
      style={{ backgroundColor: bg }}
      className={`flex aspect-square flex-col justify-between rounded-3xl p-4 transition active:scale-[0.97] ${
        bg ? "" : "border-2 border-dashed border-line"
      }`}
    >
      <span className="text-5xl font-extrabold leading-none tracking-tight">
        {count}
      </span>
      <span className="text-base font-semibold leading-tight">{name}</span>
    </Link>
  );
}
