import { useSyncExternalStore } from "react";

type InstallChoice = { outcome: "accepted" | "dismissed"; platform: string };
type BeforeInstallPromptEvent = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<InstallChoice>;
};

export type PwaState = {
  supported: boolean;
  installed: boolean;
  installAvailable: boolean;
  manualInstallHint: boolean;
  offlineReady: boolean;
  updateReady: boolean;
};

let state: PwaState = {
  supported: false,
  installed: false,
  installAvailable: false,
  manualInstallHint: false,
  offlineReady: false,
  updateReady: false,
};

const listeners = new Set<() => void>();

function updateState(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function getPwaState(): PwaState {
  return state;
}

export function subscribePwaState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePwaState(): PwaState {
  return useSyncExternalStore(subscribePwaState, getPwaState, getPwaState);
}

let installPrompt: BeforeInstallPromptEvent | undefined;
let registration: ServiceWorkerRegistration | undefined;
let initialized = false;
let activatingUpdate = false;

function isStandalone() {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || navigatorWithStandalone.standalone === true;
}

function watchRegistration(candidate: ServiceWorkerRegistration) {
  registration = candidate;
  if (candidate.waiting) updateState({ updateReady: true });
  candidate.addEventListener("updatefound", () => {
    const worker = candidate.installing;
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        updateState({ updateReady: true });
      }
    });
  });
}

export function initializePwa() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const installed = isStandalone();
  updateState({
    installed,
    manualInstallHint: !installed && /iPad|iPhone|iPod/.test(navigator.userAgent),
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event as BeforeInstallPromptEvent;
    updateState({ installAvailable: true });
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = undefined;
    updateState({ installAvailable: false, installed: true });
  });

  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  updateState({ supported: true });
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (activatingUpdate) window.location.reload();
  });
  void navigator.serviceWorker.register("/sw.js", { scope: "/" })
    .then((candidate) => {
      watchRegistration(candidate);
      return navigator.serviceWorker.ready;
    })
    .then(() => { updateState({ offlineReady: true }); })
    .catch(() => { updateState({ offlineReady: false }); });

  const checkForUpdate = () => {
    if (document.visibilityState === "visible") void registration?.update();
  };
  window.addEventListener("focus", checkForUpdate);
  document.addEventListener("visibilitychange", checkForUpdate);
}

export async function installPwa() {
  if (!installPrompt) return;
  await installPrompt.prompt();
  const choice = await installPrompt.userChoice;
  if (choice.outcome === "accepted") updateState({ installAvailable: false });
  installPrompt = undefined;
}

export function activatePwaUpdate() {
  const waiting = registration?.waiting;
  if (!waiting) return;
  activatingUpdate = true;
  waiting.postMessage({ type: "SKIP_WAITING" });
}
