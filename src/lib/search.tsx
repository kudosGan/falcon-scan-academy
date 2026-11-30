import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { READY } from "../data/chapters";
import { LESSONS } from "../lessons";

type Entry = { path: string; title: string; text: string };
let index: Entry[] | null = null;

const textOf = (html: string) =>
  (new DOMParser().parseFromString(html.replace(/</g, " <"), "text/html").body.textContent ?? "").replace(/\s+/g, " ").trim();

/** One entry per section, so that a result opens at the right heading. Built the first time somebody searches. */
function build(): Entry[] {
  return READY.flatMap((c) => {
    const Lesson = LESSONS[c.slug];
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/${c.slug}`]}><Routes><Route path=":slug" element={<Lesson />} /></Routes></MemoryRouter>,
    );
    return html.split(/(?=<h2 id=")/).map((part) => {
      const heading = /^<h2 id="([^"]+)"[^>]*>(.*?)<\/h2>/.exec(part);
      return {
        path: heading ? `/${c.slug}/${heading[1]}` : `/${c.slug}`,
        title: heading ? `${c.title}: ${textOf(heading[2])}` : c.title,
        text: textOf(part),
      };
    });
  });
}

export function searchLessons(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  index ??= build();
  return index.filter((e) => words.every((w) => `${e.title} ${e.text}`.toLowerCase().includes(w))).slice(0, 12).map((e) => {
    const at = Math.max(0, e.text.toLowerCase().indexOf(words[0]) - 30);
    return { path: e.path, title: e.title, snippet: `…${e.text.slice(at, at + 90)}…` };
  });
}
