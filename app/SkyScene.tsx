import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./NavIcon";

function PaperPlane() {
  return (
    <svg viewBox="0 0 134 93" aria-hidden="true">
      <defs>
        <linearGradient id="paper" x2=".36" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#ffdccb" />
        </linearGradient>
        <linearGradient id="fold" x2="1" y2=".3">
          <stop stopColor="#a5a6e3" />
          <stop offset="1" stopColor="#e1e3ff" />
        </linearGradient>
        <linearGradient id="wing" x2=".8" y2=".9">
          <stop stopColor="#fff" />
          <stop offset=".65" stopColor="#fff3f2" />
          <stop offset="1" stopColor="#d3c9ff" />
        </linearGradient>
      </defs>
      <path fill="url(#paper)" d="M1 30 132 2 46 53Z" />
      <path fill="url(#fold)" d="M46 53 132 2 56 91Z" />
      <path fill="#777ab3" d="m56 91 9-34 20 12Z" />
      <path fill="url(#wing)" d="M60 57 132 2 98 81Z" />
      <path stroke="#fff" strokeWidth="1.4" d="M60 57 132 2 2 30" fill="none" />
    </svg>
  );
}

function spawnClickSparks(x: number, y: number) {
  if (
    typeof document === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  const host = document.createElement("span");
  host.className = "click-spark-burst";
  host.setAttribute("aria-hidden", "true");
  host.style.left = `${x}px`;
  host.style.top = `${y}px`;
  for (let i = 0; i < 8; i += 1) {
    const ray = document.createElement("i");
    ray.style.setProperty("--angle", `${i * 45 + (i % 2 ? 12 : -6)}deg`);
    ray.style.setProperty("--dist", `${24 + (i % 3) * 10}px`);
    host.append(ray);
  }
  document.body.append(host);
  window.setTimeout(() => host.remove(), 620);
}

export default function SkyScene({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const node = scene.current!;
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle("out-of-view", !entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType !== "mouse") return;
      spawnClickSparks(event.clientX, event.clientY);
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [paused]);

  return (
    <section
      ref={scene}
      className={paused ? "hero paused" : "hero"}
      onPointerEnter={(event) => {
        if (paused || event.pointerType !== "mouse") return;
        const area = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--cursor-x", `${event.clientX - area.left}px`);
        event.currentTarget.style.setProperty("--cursor-y", `${event.clientY - area.top}px`);
        event.currentTarget.classList.add("cursor-active");
      }}
      onPointerMove={(event) => {
        if (paused || event.pointerType !== "mouse") return;
        const area = event.currentTarget.getBoundingClientRect();
        const px = event.clientX - area.left;
        const py = event.clientY - area.top;
        const x = px / area.width - 0.5;
        const y = py / area.height - 0.5;
        event.currentTarget.style.setProperty("--drift-x", `${(x * 38).toFixed(1)}px`);
        event.currentTarget.style.setProperty("--drift-y", `${(y * 24).toFixed(1)}px`);
        event.currentTarget.style.setProperty("--plane-bank", `${(x * 14).toFixed(1)}deg`);
        event.currentTarget.style.setProperty("--cursor-x", `${px.toFixed(1)}px`);
        event.currentTarget.style.setProperty("--cursor-y", `${py.toFixed(1)}px`);
      }}
      onPointerLeave={(event) => {
        event.currentTarget.classList.remove("cursor-active");
        event.currentTarget.style.removeProperty("--drift-x");
        event.currentTarget.style.removeProperty("--drift-y");
        event.currentTarget.style.removeProperty("--plane-bank");
      }}
    >
      <div className="hero-decoration" aria-hidden="true">
        <div className="landscape" />
        <div className="aurora" />
        <div className="hero-cursor-glow" />
        <div className="starlight">
          {Array.from({ length: 36 }, (_, i) => (
            <i key={i} style={{
              left: (i * 41 + 5) % 98 + "%",
              top: (i * 31 + 7) % 60 + "%",
              animationDelay: -i * 0.47 + "s",
            }} />
          ))}
        </div>
        <div className="fireflies">
          {Array.from({ length: 16 }, (_, i) => (
            <i key={i} style={{
              left: (i * 29 + 8) % 94 + "%",
              top: (i * 23 + 38) % 88 + "%",
              animationDelay: `${-(i * 0.73).toFixed(2)}s`,
              animationDuration: `${6.2 + (i % 5) * 1.4}s`,
            }} />
          ))}
        </div>
        <div className="meteors"><i /><i /><i /><i /><i /></div>
        <div className="flight">
          <svg className="vapor" viewBox="0 0 230 110" fill="none">
            <path d="M1 105C60 95 145 30 103 23 65 17 83 125 228 8"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 8" />
          </svg>
          <span className="paper-plane"><PaperPlane /></span>
        </div>
      </div>
      <div className="hero-content">{children}</div>
      <button className="motion-toggle" aria-label={paused ? "播放背景动画" : "暂停背景动画"}
        title={paused ? "播放背景动画" : "暂停背景动画"} onClick={() => setPaused(!paused)}>
        <Icon name={paused ? "play" : "pause"} size={15} />
      </button>
    </section>
  );
}
