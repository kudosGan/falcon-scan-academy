import "./Certificate.css";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { READY, SITE } from "../data/chapters";
import { badgeName, DISCLAIMER, drawCertificate, usePicture } from "../lib/awards";
import { NAME_LIMIT, setName, useProgress } from "../lib/progress";

/** Locked until every badge is earned. The name is typed by the learner and is not checked. */
export default function Certificate() {
  const { badges, name } = useProgress();
  const missing = READY.filter((c) => !badges[c.slug]);
  const shown = name.trim().replace(/\s+/g, " ");
  const ready = missing.length === 0 && shown.length > 0;
  const picture = usePicture(ready ? () => drawCertificate(shown, badges) : null, ready ? `${shown}|${Object.values(badges).join()}` : "");

  useEffect(() => {
    document.title = `Certificate | ${SITE.title}`;
    window.scrollTo(0, 0);
    // Landscape paper for this page only; the lessons keep the normal print setup.
    const page = document.createElement("style");
    page.textContent = "@page { size: A4 landscape; margin: 8mm; }";
    document.head.appendChild(page);
    return () => page.remove();
  }, []);

  if (missing.length > 0) {
    return (
      <div className="certificate">
        <h1>Certificate of completion</h1>
        <p><b>Locked.</b> Earn all {READY.length} badges first. {missing.length} still to go:</p>
        <ul>{missing.map((c) => <li key={c.slug}><Link to={`/${c.slug}`}>Chapter {c.number}: {badgeName(c)}</Link></li>)}</ul>
        <p><Link to="/progress">My progress</Link></p>
      </div>
    );
  }
  return (
    <div className="certificate">
      <div className="certificate-controls">
        <h1>Your certificate</h1>
        <p>You earned all {READY.length} badges. {DISCLAIMER.join(" ")}</p>
        <label htmlFor="learner">Your name, as it should appear</label>
        <input id="learner" value={name} maxLength={NAME_LIMIT} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <p className="certificate-note">The name stays in this browser and is not checked or sent anywhere.</p>
      </div>
      {!shown && <p className="certificate-controls">Type your name to create the certificate.</p>}
      {picture.failed && <p>This browser could not draw the certificate.</p>}
      {ready && picture.url && (
        <>
          <img className="certificate-picture" src={picture.url}
            alt={`Falcon Scan Academy Certificate of Completion for ${shown}. ${DISCLAIMER.join(" ")}`} />
          <div className="certificate-controls certificate-actions">
            <a href={picture.url} download="falcon-academy-certificate.png">Download picture (PNG)</a>
            <button type="button" onClick={() => window.print()}>Print or save as PDF</button>
          </div>
        </>
      )}
      <p className="certificate-controls"><Link to="/progress">My progress</Link></p>
    </div>
  );
}
