import "./Quiz.css";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { NumberedChapter } from "../data/chapters";
import { QUIZZES } from "../data/quizzes";
import { badgeName, longDate } from "../lib/awards";
import { earn, useProgress } from "../lib/progress";
import Badge from "./Badge";

/** The short quiz at the end of a chapter. All answers must be right to earn the badge; you can try as often as you like. */
export default function Quiz({ chapter }: { chapter: NumberedChapter }) {
  const questions = QUIZZES[chapter.slug];
  const { badges, saved } = useProgress();
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const earned = badges[chapter.slug];
  const right = questions.filter((x, i) => picked[i] === x.answer).length;
  const passed = checked && right === questions.length;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setChecked(true);
    if (right === questions.length) earn(chapter.slug);
  };
  const retry = () => { setPicked(questions.map(() => null)); setChecked(false); };

  return (
    <section className="quiz" aria-labelledby="quiz-title">
      <h2 id="quiz-title">Quiz: earn your badge</h2>
      <p>Answer all {questions.length} questions correctly to earn the <b>{badgeName(chapter)}</b> badge. You can try as often as you like.</p>
      {earned && <p className="quiz-earned">You earned this badge on {longDate(earned)}.</p>}
      <form onSubmit={submit}>
        {questions.map((x, i) => (
          <fieldset key={x.ask} className={checked ? (picked[i] === x.answer ? "right" : "wrong") : ""}>
            <legend>{i + 1}. {x.ask}</legend>
            {x.options.map((option, j) => (
              <label key={option}>
                <input type="radio" name={`${chapter.slug}-${i}`} checked={picked[i] === j} disabled={checked} required
                  onChange={() => setPicked((all) => all.map((v, k) => (k === i ? j : v)))} />
                <span>{option}</span>
              </label>
            ))}
            {checked && <p className="quiz-why"><b>{picked[i] === x.answer ? "Correct." : "Not quite."}</b> {picked[i] === x.answer ? x.why : "Read the section again, then try once more."}</p>}
          </fieldset>
        ))}
        {!checked && <button type="submit" className="quiz-button">Check my answers</button>}
      </form>
      <div role="status">
        {checked && <p className="quiz-score">{right} of {questions.length} correct. {passed ? "You passed." : "All answers must be correct."}</p>}
      </div>
      {checked && <button type="button" className="quiz-button secondary" onClick={retry}>{passed ? "Take the quiz again" : "Try again"}</button>}
      {earned && <Badge chapter={chapter} earned={earned} />}
      {earned && <p><Link to="/progress">See my progress and certificate</Link></p>}
      <p className="quiz-note">{saved ? "Your progress is kept only in this browser. Nothing is sent anywhere."
        : "Your browser is blocking storage, so your progress lasts only until you close or reload this page. Nothing is sent anywhere."}</p>
    </section>
  );
}
