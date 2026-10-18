import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#FFD84D"/>
  <g transform="translate(0 -14)">
    <path d="M176 196C176 120 336 120 336 196" fill="none" stroke="#2F6B3F" stroke-width="28" stroke-linecap="round"/>
    <path d="M128 240H384L360 400Q357 416 341 416H171Q155 416 152 400Z" fill="#2F6B3F"/>
    <rect x="100" y="196" width="312" height="44" rx="22" fill="#2F6B3F"/>
    <path d="M206 312L242 348L310 272" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

export default function AppleIcon() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`data:image/svg+xml,${encodeURIComponent(svg)}`}
      width={180}
      height={180}
      alt=""
    />,
    size,
  );
}
