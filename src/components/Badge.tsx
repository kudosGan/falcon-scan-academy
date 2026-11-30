import "./Badge.css";
import type { NumberedChapter } from "../data/chapters";
import { badgeName, drawBadge, longDate, usePicture } from "../lib/awards";

/** An earned badge, with a button that saves it as a PNG picture. */
export default function Badge({ chapter, earned }: { chapter: NumberedChapter; earned: string }) {
  const picture = usePicture(() => drawBadge(chapter, earned), `${chapter.slug}|${earned}`);
  const label = `Falcon Scan Academy badge: ${badgeName(chapter)}, earned ${longDate(earned)}`;
  return (
    <div className="badge">
      {picture.url ? <img src={picture.url} alt={label} width="200" height="200" />
        : <p className="badge-wait">{picture.failed ? `${label}. This browser could not draw the picture.` : "Drawing your badge…"}</p>}
      {picture.url && <a href={picture.url} download={`falcon-academy-badge-${chapter.slug}.png`} aria-label={`Download the ${badgeName(chapter)} badge`}>Download badge</a>}
    </div>
  );
}
