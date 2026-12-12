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

  return (
    <section
      ref={scene}
      className={paused ? "hero paused" : "hero"}
      onPointerMove={(event) => {
        if (paused || event.pointerType !== "mouse") return;
        const area = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - area.left) / area.width - .5;
        const y = (event.clientY - area.top) / area.height - .5;
        event.currentTarget.style.setProperty("--drift-x", x * 32 + "px");
        event.currentTarget.style.setProperty("--drift-y", y * 20 + "px");
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--drift-x");
        event.currentTarget.style.removeProperty("--drift-y");
      }}
    >
      <div className="hero-decoration" aria-hidden="true">
        <div className="landscape" />
        <div className="starlight">
          {Array.from({ length: 32 }, (_, i) => (
            <i key={i} style={{
              left: (i * 41 + 5) % 98 + "%",
              top: (i * 31 + 7) % 58 + "%",
              animationDelay: -i * .47 + "s",
            }} />
          ))}
        </div>
        <div className="meteors"><i /><i /><i /></div>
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
