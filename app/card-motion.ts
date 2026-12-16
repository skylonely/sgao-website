import type { PointerEvent as ReactPointerEvent } from "react";

const leaveTimers = new WeakMap<HTMLElement, number>();

export function handleCardPointerEnter(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const existing = leaveTimers.get(card);
  if (existing !== undefined) {
    window.clearTimeout(existing);
    leaveTimers.delete(card);
  }
  card.classList.remove("is-leaving");
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--glow-x", `${event.clientX - rect.left}px`);
  card.style.setProperty("--glow-y", `${event.clientY - rect.top}px`);
}

export function handleCardPointerMove(
  event: ReactPointerEvent<HTMLElement>,
  maxTilt = 5.5,
) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;
  const nx = Math.max(-1, Math.min(1, (px / rect.width) * 2 - 1));
  const ny = Math.max(-1, Math.min(1, (py / rect.height) * 2 - 1));

  card.style.setProperty("--glow-x", `${px}px`);
  card.style.setProperty("--glow-y", `${py}px`);
  card.style.setProperty("--tilt-x", `${(-ny * maxTilt).toFixed(2)}deg`);
  card.style.setProperty("--tilt-y", `${(nx * maxTilt).toFixed(2)}deg`);
}

export function handleCardPointerLeave(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  card.style.setProperty("--tilt-x", "0deg");
  card.style.setProperty("--tilt-y", "0deg");
  card.classList.add("is-leaving");
  const existing = leaveTimers.get(card);
  if (existing !== undefined) {
    window.clearTimeout(existing);
  }
  const timer = window.setTimeout(() => {
    card.classList.remove("is-leaving");
    leaveTimers.delete(card);
  }, 440);
  leaveTimers.set(card, timer);
}
