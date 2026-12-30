import { useState } from "react";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { questions } from "../data/questions";
import { useData } from "../context/DataContext";

const topics = ["All", "React", "JavaScript", "HTML/CSS", "API & Git", "HR"];

export default function Preparation() {
  const { prepared, togglePrepared, saving } = useData();
  const [topic, setTopic] = useState("All");
  const completed = questions.filter(
    (question) => prepared[question.id],
  ).length;
  const visible = questions.filter(
    (question) => topic === "All" || question.topic === topic,
  );

  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <div>
          <h1>Interview preparation</h1>
          <p className="muted">
            Practice common fresher frontend interview questions.
          </p>
        </div>
      </div>
      <section className="panel progress-panel">
        <div>
          <h2>Your practice progress</h2>
          <p className="muted">
            {completed} of {questions.length} questions reviewed
          </p>
        </div>
        <strong>{Math.round((completed / questions.length) * 100)}%</strong>
        <div className="progress-track">
          <div style={{ width: (completed / questions.length) * 100 + "%" }} />
        </div>
      </section>
      <div className="tabs" aria-label="Interview topics">
        {topics.map((item) => (
          <button
            key={item}
            className={item === topic ? "tab active" : "tab"}
            onClick={() => setTopic(item)}
            aria-pressed={item === topic}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="question-list">
        {visible.map((question) => (
          <article className="panel question" key={question.id}>
            <details>
              <summary>
                <span>
                  <small className="question-topic">{question.topic}</small>
                  <strong>{question.question}</strong>
                </span>
                <ChevronDown size={20} />
              </summary>
              <p className="answer">{question.answer}</p>
            </details>
            <label
              className={`check-label ${prepared[question.id] ? "completed" : ""}`}
            >
              <input
                type="checkbox"
                checked={Boolean(prepared[question.id])}
                disabled={saving}
                onChange={(event) =>
                  togglePrepared(question.id, event.target.checked)
                }
              />
              <span>
                {prepared[question.id] ? "Reviewed" : "Mark as reviewed"}
              </span>
              {prepared[question.id] && <CheckCircle2 size={16} />}
            </label>
          </article>
        ))}
      </div>
    </div>
  );
}
