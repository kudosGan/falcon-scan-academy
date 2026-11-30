/** Which badges were earned, and the name for the certificate. Kept only in this browser (localStorage); nothing is sent anywhere. */
import { useSyncExternalStore } from "react";
import { READY } from "../data/chapters";

export type Progress = {
  /** chapter slug -> ISO time the quiz was first passed */
  badges: Record<string, string>;
  name: string;
};
type State = Progress & { /** false when the browser will not keep the data */ saved: boolean };

const KEY = "falcon-academy.progress.v1";
export const NAME_LIMIT = 60;

/** Anything unexpected in storage is ignored, so a damaged or edited value can never break the site. */
function parse(text: string | null): Progress {
  const empty: Progress = { badges: {}, name: "" };
  if (!text) return empty;
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== "object" || data === null) return empty;
    const { badges, name } = data as { badges?: unknown; name?: unknown };
    const clean: Record<string, string> = {};
    if (typeof badges === "object" && badges !== null) {
      for (const c of READY) {
        const when = (badges as Record<string, unknown>)[c.slug];
        if (typeof when === "string" && !Number.isNaN(Date.parse(when))) clean[c.slug] = when;
      }
    }
    return { badges: clean, name: typeof name === "string" ? name.slice(0, NAME_LIMIT) : "" };
  } catch {
    return empty;
  }
}

function load(): State {
  try {
    const stored = window.localStorage.getItem(KEY);
    window.localStorage.setItem(`${KEY}.test`, "1");     // some browsers allow reading but not writing
    window.localStorage.removeItem(`${KEY}.test`);
    return { ...parse(stored), saved: true };
  } catch {
    return { badges: {}, name: "", saved: false };
  }
}

let state: State = load();
const listeners = new Set<() => void>();
const publish = (next: State) => { state = next; listeners.forEach((fn) => fn()); };

function save(next: Progress) {
  let saved = true;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { saved = false; }
  publish({ ...next, saved });
}

window.addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) publish(load()); });   // changed in another tab

export function earn(slug: string) {
  if (state.badges[slug]) return;                        // the first pass keeps its date
  save({ name: state.name, badges: { ...state.badges, [slug]: new Date().toISOString() } });
}

export const setName = (name: string) => save({ badges: state.badges, name: name.slice(0, NAME_LIMIT) });

export function reset() {
  try { window.localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
  publish({ badges: {}, name: "", saved: state.saved });
}

export function useProgress(): State {
  return useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => state);
}
