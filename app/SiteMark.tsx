import type { ReactNode } from "react";
import type { NavSite } from "./data";

function lettering(text: string, size = 21, family = "inherit", weight = 700) {
  return (
    <text x="12" y="12.5" dy=".35em" textAnchor="middle" fontFamily={family}
      fontWeight={weight} fontSize={size} letterSpacing="0">{text}</text>
  );
}

// Keep marks local so visiting the directory never requests third-party favicons.
function mark(background: string, icon: ReactNode) {
  return { background, icon };
}

const marks = new Map([
  ["knowledge-base", mark("linear-gradient(140deg,#a78aff,#6354f0 85%)",
    <path d="M2 4.2c3.2-.9 6.4-.6 9 1.2v15c-2.6-1.7-5.8-2.2-9-1.3a1 1 0 0 1-1-1V5.3c0-.6.4-1 1-1.1Zm20 0c-3.2-.9-6.4-.6-9 1.2v15c2.6-1.7 5.8-2.2 9-1.3a1 1 0 0 0 1-1V5.3c0-.6-.4-1-1-1.1Z" />)],
  ["image-management", mark("linear-gradient(145deg,#37d7be,#059e8c 90%)",
    <>
      <rect x="2" y="3" width="20" height="18" rx="3.7" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="8" cy="9" r="2.1" />
      <path d="m2.5 17 4.1-3.1a1.4 1.4 0 0 1 1.8 0l2.1 1.6 4.8-5a1.5 1.5 0 0 1 2.1 0L22 15v2a4 4 0 0 1-4 4H6a4 4 0 0 1-3.5-4Z" />
    </>)],
  ["github", mark("#f4f6fc",
    <path fill="#151820" d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58l-.02-2.23c-3.34.72-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.3 3.5 1 .11-.78.42-1.3.76-1.61-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.1-3.18 0 0 1.01-.32 3.3 1.23A11.6 11.6 0 0 1 12 6.1c1.02.01 2.04.14 3 .4 2.3-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22l-.01 3.3c0 .32.21.7.82.58A12 12 0 0 0 12 .3Z" />)],
  ["bilibili", mark("linear-gradient(145deg,#ff94b5,#f6568f)",
    <g fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
      <path d="m6 2.5 3.5 3.7m8.5-3.7-3.5 3.7" />
      <rect x="1.6" y="6.6" width="20.8" height="14.6" rx="3.8" />
      <path d="M8 12.3v3.2m8-3.2v3.2" />
    </g>)],
  ["zhihu", mark("#1678ff", lettering("知", 22, "inherit", 500))],
  ["stackoverflow", mark("#fff7ee",
    <g fill="none" strokeWidth="2.3">
      <path stroke="#8c9398" d="M3 15.6V22h17v-6.4" />
      <path stroke="#f48024" d="M6 18.2h11M6.3 14l10.9 1.1M7.6 9.5l10.3 2.8M10 5.2l9.1 4.8M13.6 1.3l7.2 6.6" />
    </g>)],
  ["mdn", mark("#191b21",
    <>
      <path fill="#90c7ff" d="M1 19 5 5h2l-4 14Z" />
      <path d="M5.2 19 9.1 5H12v8.8L17.2 5H20l-3.8 14h-2.4l2.3-8.1-4.8 8.1H9.7v-8.1L7.5 19Z" />
      <path fill="#90c7ff" d="M18 19v-2h6v2Z" />
    </>)],
  ["vercel", mark("#09090b", <path d="M12 2 24 22H0Z" />)],
  ["npm", mark("#cb3837", <path fillRule="evenodd" d="M2 2h20v20H2Zm4 4v16h6V9h4v13h2V6Z" />)],
  ["can-i-use", mark("#ce592e", lettering("?", 23, "Arial"))],
  ["figma", mark("#222226",
    <>
      <path fill="#f24e1e" d="M12 0H8a4 4 0 0 0 0 8h4Z" />
      <path fill="#ff7262" d="M12 0h4a4 4 0 0 1 0 8h-4Z" />
      <path fill="#a259ff" d="M12 8H8a4 4 0 0 0 0 8h4Z" />
      <circle fill="#1abcfe" cx="16" cy="12" r="4" />
      <path fill="#0acf83" d="M12 16H8a4 4 0 1 0 4 4Z" />
    </>)],
  ["behance", mark("#1769ff",
    <path fillRule="evenodd" d="M0 5h7c5 0 5.8 5 2.8 6.4C14 13 12.5 19 7 19H0Zm3 2.6v2.9h3.5c2.4 0 2.4-2.9 0-2.9Zm0 5.2v3.6h3.7c2.9 0 2.9-3.6 0-3.6ZM15.4 5h6.9v1.8h-6.9ZM24 14.6h-7.8c.2 2.8 4.1 3.4 5 1.4h2.6c-1.1 4.8-10.5 4.8-10.5-2.4 0-7.1 11.2-7.9 10.7 1Zm-7.8-1.9H21c-.1-3-4.4-3.1-4.8 0Z" />)],
  ["dribbble", mark("#f45e9c",
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10.4" />
      <path d="M7.3 2.6q7 8.2 9.2 18.7M1.8 10q13 .2 17.3-5.3M5.5 20c3.1-6.7 9.6-9.1 16.6-7.4" />
    </g>)],
  ["awwwards", mark("#121216", lettering("W.", 17, "Arial", 900))],
  ["unsplash", mark("#101011", <path d="M8 1h8v6H8Zm-7 9h7v6h8v-6h7v13H1Z" />)],
  ["speedtest", mark("#242543",
    <g fill="none" stroke="#71efd9" strokeWidth="2.4" strokeLinecap="round">
      <path d="M4.6 20a10 10 0 1 1 14.8 0M11 14l5.5-6" />
      <circle cx="11" cy="14" r="1.2" />
    </g>)],
  ["translate", mark("#f7faff",
    <>
      <rect x="8" y="5" width="16" height="18" rx="2" fill="#c8d2e0" />
      <path fill="#4184f4" d="M2 1h12l5 19H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Z" />
      <path fill="none" stroke="#fff" strokeWidth="2" d="M11 7.4a4.55 4.55 0 1 0 1.2 3.1H8" />
      <path fill="none" stroke="#425974" strokeWidth="1.35" d="M16 10h7m-4 0V8m2.4 2q-.9 4.5-4.5 6.6M17 11q1.4 3.8 5.5 5.5" />
    </>)],
  ["tinypng", mark("#83c87b",
    <g fill="#26333f">
      <circle cx="4.5" cy="6" r="4.3" /><circle cx="19.5" cy="6" r="4.3" />
      <ellipse cx="12" cy="13" rx="11" ry="9.5" fill="white" />
      <ellipse cx="6.8" cy="13" rx="2.9" ry="3.7" transform="rotate(31 6.8 13)" />
      <ellipse cx="17.2" cy="13" rx="2.9" ry="3.7" transform="rotate(-31 17.2 13)" />
      <circle cx="7.5" cy="12.4" r="1" fill="white" /><circle cx="16.5" cy="12.4" r="1" fill="white" />
      <path d="M9.8 16q2.2-1.4 4.4 0-2.2 4.4-4.4 0" />
    </g>)],
  ["convertio", mark("#fb5242",
    <path fill="none" stroke="currentColor" strokeWidth="2.5" d="M21 4v6h-6M3 20v-6h6M20.5 10a8.7 8.7 0 0 0-16-2M3.5 14a8.7 8.7 0 0 0 16 2" />)],
  ["removebg", mark("#505869",
    <>
      <path fill="#adb9ca" d="m0 16 12-7 12 7-12 7Z" />
      <path d="m0 9 12-7 12 7-12 7Z" />
    </>)],
  ["excalidraw", mark("#eeecff",
    <path stroke="#6352ca" strokeWidth="1.6" strokeLinejoin="round" fill="none" d="m4.5 14 9-10 6.5 6.5-9.5 9L1.8 22ZM14 4l2-2a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3l-2 2M5 14l5 5M8 16l9-9" />)],
  ["qidian", mark("#e23642", lettering("起"))],
  ["fanqie", mark("#fff1e7",
    <>
      <path fill="#fa5128" d="M12 6C-2 1-3 22 12 22 27 22 26 1 12 6Z" />
      <path fill="#4aaa57" d="M11 6Q5 6 4 3q4-.3 7 1L12 0h2l-1 4q3-2 7-1-2 3-6 3l3 3-5-2-5 2Z" />
    </>)],
  ["douban-read", mark("#008652", lettering("豆"))],
  ["gutenberg", mark("#375883", lettering("G", 22, "Georgia,serif"))],
  ["jjwxc", mark("#72a347", lettering("晋"))],
  ["goodreads", mark("#f4ecd9", <g fill="#4f3629">{lettering("g", 22, "Georgia,serif", 400)}</g>)],
]);

const swatches = ["#6854da", "#2189c4", "#c94e68", "#1c947e", "#d16527", "#5763bf"];

export default function SiteMark({ site }: { site: NavSite }) {
  const mark = !site.isCustom && marks.get(site.id);
  return (
    <span className="site-mark" aria-hidden="true" style={{ background: mark ? mark.background : swatches[site.id.charCodeAt(site.id.length - 1) % swatches.length] }}>
      <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
        {mark ? mark.icon : lettering(Array.from(site.mark || site.name)[0], 19)}
      </svg>
    </span>
  );
}
