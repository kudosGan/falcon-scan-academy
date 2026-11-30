/** Draws badges and the certificate on a canvas, so that what is shown, printed and downloaded is the same picture. */
import { useEffect, useState } from "react";
import { READY, SITE, type NumberedChapter } from "../data/chapters";

/** Platform chapters are named after the platform on their badge. */
const BADGE_NAMES: Record<string, string> = {
  "model-driven-apps": "Model-driven apps",
  "power-automate": "Power Automate",
  "rpa": "UiPath and RPA",
  "n8n-and-make": "n8n and Make",
  "mcp-and-ai-agents": "MCP and AI agents",
};
export const badgeName = (c: NumberedChapter) => BADGE_NAMES[c.slug] ?? c.title;

export const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export const DISCLAIMER = [
  "This records self-paced completion only. Identity and quiz results are not independently verified.",
  "It is not an accredited or professional certification.",
];

let logo: Promise<HTMLImageElement | null> | null = null;
const loadLogo = () => (logo ??= new Promise((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = "./img/logo.png";
}));

const FONT = '"Segoe UI", system-ui, Arial, sans-serif';

function canvas(width: number, height: number) {
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  const ctx = el.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw pictures.");
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  return { el, ctx };
}

/** Breaks text into lines no wider than `max`. */
function lines(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > max) { out.push(line); line = word; } else line = next;
  }
  return line ? [...out, line] : out;
}

/** One line, made smaller until it fits. */
function fitted(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, size: number, weight = 700) {
  let s = size;
  do ctx.font = `${weight} ${s}px ${FONT}`; while (ctx.measureText(text).width > max && --s > 12);
  ctx.fillText(text, x, y, max);
}

export async function drawBadge(chapter: NumberedChapter, earned: string): Promise<string> {
  const { el, ctx } = canvas(800, 800);
  const mark = await loadLogo();
  ctx.beginPath(); ctx.arc(400, 400, 390, 0, Math.PI * 2); ctx.fillStyle = "#06142a"; ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = "#19b8f2"; ctx.stroke();
  ctx.beginPath(); ctx.arc(400, 400, 362, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = "#c8d1de"; ctx.stroke();
  if (mark) ctx.drawImage(mark, 290, 84, 220, 220);
  ctx.fillStyle = "#7fe0ff";
  fitted(ctx, SITE.title, 400, 358, 560, 36);
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 52px ${FONT}`;
  const name = lines(ctx, badgeName(chapter), 560).slice(0, 3);
  const [size, step] = name.length > 2 ? [44, 52] : [52, 60];          // three lines need smaller type to clear the heading
  name.forEach((text, i) => fitted(ctx, text, 400, (name.length > 2 ? 482 : 470) - ((name.length - 1) * step) / 2 + i * step, 580, size));
  ctx.fillStyle = "#c8d1de";
  fitted(ctx, `Chapter ${chapter.number} completed`, 400, 602, 500, 30, 400);
  fitted(ctx, longDate(earned), 400, 646, 460, 30, 600);
  fitted(ctx, "Self-paced, not verified", 400, 700, 360, 22, 400);
  return el.toDataURL("image/png");
}

export async function drawCertificate(name: string, badges: Record<string, string>): Promise<string> {
  const { el, ctx } = canvas(1754, 1240);                    // A4 landscape at 150 dots per inch
  const mark = await loadLogo();
  const done = Object.values(badges).sort();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 1754, 1240);
  ctx.strokeStyle = "#06142a"; ctx.lineWidth = 16; ctx.strokeRect(34, 34, 1686, 1172);
  ctx.strokeStyle = "#19b8f2"; ctx.lineWidth = 4; ctx.strokeRect(62, 62, 1630, 1116);
  if (mark) ctx.drawImage(mark, 802, 92, 150, 150);
  ctx.fillStyle = "#06142a";
  fitted(ctx, "Falcon Scan Academy Certificate of Completion", 877, 320, 1500, 62);
  ctx.fillStyle = "#5b6578";
  fitted(ctx, "This records that", 877, 392, 1200, 30, 400);
  ctx.fillStyle = "#0b6fb8";
  fitted(ctx, name, 877, 478, 1400, 70);
  ctx.strokeStyle = "#d7dbe5"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(377, 506); ctx.lineTo(1377, 506); ctx.stroke();
  ctx.fillStyle = "#1b2333";
  fitted(ctx, `completed all ${READY.length} self-paced chapters of ${SITE.title}`, 877, 566, 1400, 32, 400);
  ctx.textAlign = "left";
  const half = Math.ceil(READY.length / 2);
  READY.forEach((c, i) => {
    const x = i < half ? 250 : 940;
    const y = 640 + (i < half ? i : i - half) * 46;
    fitted(ctx, `✓  ${c.number}. ${badgeName(c)}`, x, y, 600, 26, 400);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#06142a";
  fitted(ctx, `Completed on ${longDate(done[done.length - 1] ?? new Date().toISOString())}`, 877, 1010, 900, 32, 600);
  ctx.fillStyle = "#5b6578";
  DISCLAIMER.forEach((text, i) => fitted(ctx, text, 877, 1080 + i * 38, 1450, 25, 400));
  return el.toDataURL("image/png");
}

/** The picture as a data address, or "" while it is being drawn. */
export function usePicture(draw: (() => Promise<string>) | null, key: string) {
  const [picture, setPicture] = useState({ url: "", key: "", failed: false });
  useEffect(() => {
    if (!draw) return;
    let current = true;
    draw().then((url) => { if (current) setPicture({ url, key, failed: false }); },
                () => { if (current) setPicture({ url: "", key, failed: true }); });
    return () => { current = false; };
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  return picture.key === key ? picture : { url: "", key, failed: false };
}
