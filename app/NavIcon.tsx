const paths = {
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM17 7l-3 7-7 3 3-7Z",
  heart: "M20.5 5.5C18 3 14 3.6 12 6.5 10 3.6 6 3 3.5 5.5c-2.4 2.4-2 6.3.5 9L12 22l8-7.5c2.5-2.7 2.9-6.6.5-9Z",
  history: "M3 4v5h5M3 9a9.5 9.5 0 1 1 0 7M12 7v6l4 2",
  workbench: "M3 4h18v13H3zM8 21h8M12 17v4",
  settings: "m10 2-.7 2.2-2.1 1.2L5 5 2.5 9l1.6 1.7v2.6L2.5 15 5 19l2.2-.4 2.1 1.2L10 22h4l.7-2.2 2.1-1.2 2.2.4 2.5-4-1.6-1.7v-2.6L21.5 9 19 5l-2.2.4-2.1-1.2L14 2zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0Z",
  user: "M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0",
  moon: "M20.5 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 10.5 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2.5M12 20.5V23M1 12h2.5m17 0H23M4 4l1.8 1.8M18.2 18.2 20 20M4 20l1.8-1.8M18.2 5.8 20 4",
  plus: "M5 12h14M12 5v14",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19 19 5",
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
  down: "m6 9 6 6 6-6",
  next: "m9 6 6 6-6 6",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  trending: "m2 17 7-7 4 4 9-9m-7 0h7v7",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l14-8Z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5",
  spark: "M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 1v6m-3-3h6",
  dev: "M7 6 1.5 12 7 18M17 6l5.5 6-5.5 6M14 3l-4 18",
  design: "M2 9 7 3h10l5 6-10 12ZM2 9h20M12 3 8 9l4 12 4-12Z",
  tools: "m4 3 6 6-2 2-6-6ZM9 10l4 4M15 12l6 6a2 2 0 0 1-3 3l-6-6ZM11 16l-5 5a2 2 0 0 1-3-3l5-5M11 8l1-1a5 5 0 0 1 6-5l-3 4 3 3 4-3a5 5 0 0 1-5 6l-1 1",
  book: "M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15",
  copy: "M8 8h13v13H8zM16 5V3H3v13h2",
  edit: "M4 15 17 2l5 5L9 20l-6 1zM14 5l5 5M14 21h7",
  plane: "M2 11 22 2l-8 20-3-8Z M11 14 22 2",
  image: "M3 3h18v18H3zM3 17l6-5 4 3 4-5 4 4M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z",
  check: "m4 12 5 5L20 6",
  backup: "M3 4h18v5H3zM5 9v12h14V9M10 13h4",
  upload: "M4 15v6h16v-6M12 16V3m-6 6 6-6 6 6",
  refresh: "M21 3v6h-6m6 0a9.5 9.5 0 1 0 .1 6",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === "pause" ? 3 : 1.85} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

export function BrandMark() {
  return (
    <svg className="brand-mark" aria-hidden="true" viewBox="0 0 40 40">
      <path fill="#ffab78" d="M1 17 39 2 15 24Z" />
      <path fill="#ff593b" d="M15 24 39 2 18 36Z" />
      <path fill="#ff8165" d="M18 36 20 24 29 27Z" />
      <path fill="#ff744d" d="M18 24 39 2 30 36Z" />
    </svg>
  );
}
