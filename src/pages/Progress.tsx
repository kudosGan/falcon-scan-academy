import "./Progress.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Badge from "../components/Badge";
import Callout from "../components/Callout";
import { READY, SITE } from "../data/chapters";
import { badgeName, DISCLAIMER } from "../lib/awards";
import { reset, useProgress } from "../lib/progress";

export default function Progress() {
  const { badges, saved } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const count = READY.filter((c) => badges[c.slug]).length;
  const complete = count === READY.length;
  useEffect(() => { document.title = `My progress | ${SITE.title}`; window.scrollTo(0, 0); }, []);

  return (
    <div className="progress-page">
      <h1>My progress</h1>
      <p>You have earned <b>{count} of {READY.length}</b> badges. Pass the quiz at the end of a chapter to earn its badge.</p>
      <progress value={count} max={READY.length} aria-label={`${count} of ${READY.length} badges earned`} />
      <Callout kind="warn" title="What badges and the certificate mean">{DISCLAIMER.join(" ")}</Callout>
      <p className="progress-note">Your badges and name stay in this browser. Nothing is sent anywhere. Another browser or device starts empty, and clearing site data removes them. On a shared computer, reset when you finish.</p>
      {!saved && <Callout kind="warn" title="Your browser is blocking storage">Progress lasts only until you close or reload this page.</Callout>}

      <p><Link className="progress-certificate" to="/certificate">{complete ? "Get your certificate" : `Certificate: locked until all ${READY.length} badges are earned`}</Link></p>

      <h2>Earned badges</h2>
      {count === 0 ? <p>None yet.</p> : (
        <ul className="badge-grid">{READY.filter((c) => badges[c.slug]).map((c) => <li key={c.slug}><Badge chapter={c} earned={badges[c.slug]} /></li>)}</ul>
      )}
      <h2>Still to earn</h2>
      {complete ? <p>Nothing: you have every badge.</p> : (
        <ul>{READY.filter((c) => !badges[c.slug]).map((c) => <li key={c.slug}><Link to={`/${c.slug}`}>Chapter {c.number}: {badgeName(c)}</Link></li>)}</ul>
      )}

      <h2>Reset</h2>
      {!confirming
        ? <button type="button" className="progress-reset" onClick={() => setConfirming(true)}>Reset my progress…</button>
        : (
          <div role="alertdialog" aria-label="Confirm reset" className="progress-confirm">
            <p>This removes every badge and your certificate name from this browser. It cannot be undone.</p>
            <button type="button" className="progress-reset danger" onClick={() => { reset(); setConfirming(false); }}>Yes, remove them</button>
            <button type="button" className="progress-reset" onClick={() => setConfirming(false)} autoFocus>Cancel</button>
          </div>
        )}
    </div>
  );
}
