import Link from "next/link";

const tones = [
  "#FFB4A2",
  "#BDE0A8",
  "#FFE08A",
  "#A9D6E5",
  "#D7B8F3",
  "#F7A8C4",
  "#F4C07A",
  "#9ED9C6",
];

export default function CategoryTile({
  href,
  name,
  count,
  tone,
  imageData,
}: {
  href: string;
  name: string;
  count: number;
  tone?: number;
  imageData?: string | null;
}) {
  const bg = tone === undefined ? undefined : tones[tone % tones.length];

  return (
    <Link
      href={href}
      style={{
        backgroundColor: bg,
        backgroundImage: imageData ? `url("${imageData}")` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      className={`relative flex aspect-square flex-col justify-between overflow-hidden rounded-3xl p-4 transition active:scale-[0.97] ${
        bg ? "" : "border-2 border-dashed border-line"
      } ${imageData ? "text-white" : ""}`}
    >
      {imageData && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/30" />
      )}
      <span className="relative text-5xl font-extrabold leading-none tracking-tight drop-shadow-sm">
        {count}
      </span>
      <span className="relative text-base font-semibold leading-tight drop-shadow-sm">
        {name}
      </span>
    </Link>
  );
}
