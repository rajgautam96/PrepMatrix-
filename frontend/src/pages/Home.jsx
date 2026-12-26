import React from "react";
import {
  ArrowRight,
  Sparkles,
  Video,
  Code2,
  BarChart3,
  Calendar,
  Mic,
  Terminal,
  CheckCircle2,
} from "lucide-react";
export default function Home({ navigate }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="pill">
            <Sparkles size={14} /> A smarter way to prepare
          </div>
          <h1>
            Make every interview
            <br />
            your <em>best one.</em>
          </h1>
          <p>
            Practice real interview scenarios, solve coding problems together,
            and build confidence with personalized feedback.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => navigate("Practice")}>
              Start practicing <ArrowRight size={18} />
            </button>
            <button className="secondary" onClick={() => navigate("Schedule")}>
              <Calendar size={17} /> Schedule a mock
            </button>
          </div>
          <div className="proof">
            <CheckCircle2 size={15} /> Technical practice{" "}
            <CheckCircle2 size={15} /> Behavioral prep{" "}
            <CheckCircle2 size={15} /> Live interview rooms
          </div>
        </div>
        <div className="stage">
          <div className="stage-title">
            <span className="window-dots">
              <i />
              <i />
              <i />
            </span>
            <span>Interview workspace</span>
            <span className="mini-pill">
              <i /> Practice session
            </span>
          </div>
          <div className="stage-grid">
            <div className="stage-left">
              <div className="editor-title">
                <Code2 size={17} /> solution.java <span>Java</span>
              </div>
              <pre>
                <span className="purple">public class</span> Solution {"{"}
                {"\n"} <span className="purple">public int</span> search(int[]
                nums, int target) {"{"}
                {"\n"} int left = 0, right = nums.length - 1;{"\n"}{" "}
                <span className="purple">while</span> (left &lt;= right) {"{"}
                {"\n"} int mid = left + (right - left) / 2;{"\n"} // Evaluate
                the middle element{"\n"} {"}"}
                {"\n"} {"}"}
                {"\n"}
                {"}"}
              </pre>
              <div className="stage-bottom">
                <Terminal size={15} /> Coding practice <span>01:24</span>
              </div>
            </div>
            <div className="stage-right">
              <div className="video-preview">
                <div className="avatar-orb">PM</div>
                <span>
                  <Video size={14} /> Interview room
                </span>
              </div>
              <div className="feedback">
                <Sparkles size={19} />
                <b>Practice with purpose.</b>
                <p>
                  Review your approach, communicate clearly, and improve with
                  each session.
                </p>
              </div>
            </div>
          </div>
          <div className="stage-controls">
            <div>
              <Mic size={17} />
              <Video size={17} />
            </div>
            <button onClick={() => navigate("Room")}>
              Open interview room <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
      <section className="features">
        <div className="section-heading">
          <span className="eyebrow">BUILD YOUR CONFIDENCE</span>
          <h2>
            Prepare for the interview
            <br />
            that matters.
          </h2>
        </div>
        <div className="feature-grid">
          {[
            [
              Video,
              "Live interview rooms",
              "Meet with a practice partner, share your camera and collaborate in real time.",
              "Room",
            ],
            [
              Code2,
              "Coding workspace",
              "Work through technical problems in a focused coding environment.",
              "Practice",
            ],
            [
              Sparkles,
              "AI feedback",
              "Get structured suggestions on clarity, reasoning and areas to improve.",
              "Practice",
            ],
            [
              BarChart3,
              "Progress reports",
              "Review your practice history and identify skills to work on next.",
              "Reports",
            ],
          ].map(([Icon, title, desc, page]) => (
            <button
              className="feature"
              key={title}
              onClick={() => navigate(page)}
            >
              <span>
                <Icon size={24} />
              </span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
