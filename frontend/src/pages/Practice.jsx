import React, { useState } from "react";
import { Sparkles, Code2, Clock, CheckCircle2 } from "lucide-react";
import { review, saveReport } from "../services/interviews";
const questions = {
  Java: [
    "Explain the difference between an interface and an abstract class.",
    "How does a HashMap work in Java?",
    "Implement binary search in a sorted integer array. Discuss complexity.",
  ],
  React: [
    "Explain how useEffect cleanup works.",
    "How can you avoid unnecessary re-renders?",
    "Design a controlled form with validation.",
  ],
  Behavioral: [
    "Tell me about a difficult bug you solved.",
    "Describe a time you received constructive feedback.",
    "Tell me about a project you are proud of.",
  ],
  SQL: [
    "Explain INNER JOIN versus LEFT JOIN.",
    "How would you find the second-highest salary?",
    "When would you create an index?",
  ],
};
export default function Practice() {
  const [topic, setTopic] = useState("Java"),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState(""),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const question = questions[topic][index];
  function reset() {
    setAnswer("");
    setResult(null);
    setError("");
  }
  return (
    <section className="workspace">
      <p className="eyebrow">INTERVIEW PRACTICE</p>
      <h1>Practice with purpose.</h1>
      <p>Choose a topic, answer the question, and review your reasoning.</p>
      <div className="tabs">
        {Object.keys(questions).map((t) => (
          <button
            className={topic === t ? "selected" : ""}
            key={t}
            onClick={() => {
              setTopic(t);
              setIndex(0);
              reset();
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="practice-grid">
        <div className="panel">
          <div className="row">
            <span className="mini-pill">
              <Code2 size={15} /> {topic} question
            </span>
            <span className="muted">
              <Clock size={15} /> {index + 1} of {questions[topic].length}
            </span>
          </div>
          <h2>{question}</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              try {
                const r = await review({ question, answer, topic });
                setResult(r);
                saveReport({ topic, question, ...r });
              } catch (e) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Your answer or code
              <textarea
                rows={11}
                required
                className={topic === "Java" ? "code" : ""}
                maxLength={12000}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Explain your approach, provide examples, or write code…"
              />
            </label>
            <div className="actions">
              <button className="primary" disabled={busy}>
                {busy ? "Reviewing…" : "Review answer"} <Sparkles size={17} />
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setIndex((index + 1) % questions[topic].length);
                  reset();
                }}
              >
                Next question
              </button>
            </div>
          </form>
          {error && <p className="error">{error}</p>}
        </div>
        <div className="panel review">
          <Sparkles size={26} />
          <h3>Feedback</h3>
          {result ? (
            <>
              <p className="mini-pill">
                <CheckCircle2 size={14} />
                {result.source}
              </p>
              <p className="feedback-text">{result.answer}</p>
            </>
          ) : (
            <p>
              Your review will appear here. Include reasoning, edge cases, and
              examples before submitting.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
