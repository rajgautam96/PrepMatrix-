import React, { useState, useEffect } from "react";
import {
  Hexagon,
  Menu,
  ArrowRight,
  Calendar,
  Video,
  BarChart3,
  LogOut,
  Clock,
  X,
} from "lucide-react";
import Home from "./pages/Home";
import Practice from "./pages/Practice";
import Room from "./pages/Room";
import Account from "./components/Account";
import { api, connected, readLocal, writeLocal } from "./services/api";
import {
  listSessions,
  schedule,
  cancel,
  listReports,
} from "./services/interviews";
const pages = ["Home", "Practice", "Schedule", "Room", "Reports"];
export default function App() {
  const [page, setPage] = useState(
      new URLSearchParams(location.search).has("room") ? "Room" : "Home",
    ),
    [profile, setProfile] = useState(() =>
      connected && !sessionStorage.getItem("session")
        ? null
        : readLocal("prep-profile", null),
    ),
    [modal, setModal] = useState(false),
    [menu, setMenu] = useState(false),
    [sessions, setSessions] = useState([]),
    [notice, setNotice] = useState(""),
    [room, setRoom] = useState("");
  const [reports, setReports] = useState([]);
  async function refresh() {
    try {
      setSessions(await listSessions());
    } catch (e) {
      setNotice(e.message);
    }
  }
  useEffect(() => {
    if (!connected || sessionStorage.getItem("session")) {
      refresh();
      listReports()
        .then(setReports)
        .catch((e) => setNotice(e.message));
    } else {
      setSessions([]);
      setReports([]);
    }
  }, [profile, page]);
  function navigate(p) {
    setPage(p);
    setMenu(false);
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function book(e) {
    e.preventDefault();
    let data = Object.fromEntries(new FormData(e.currentTarget));
    data.startsAt = new Date(data.startsAt).toISOString();
    data.duration = Number(data.duration);
    try {
      if (new Date(data.startsAt) <= new Date())
        throw Error("Choose a future date and time.");
      await schedule(data);
      e.target.reset();
      await refresh();
      setNotice("Mock interview scheduled.");
    } catch (e) {
      setNotice(e.message);
    }
  }
  return (
    <>
      <header>
        <button className="brand" onClick={() => navigate("Home")}>
          <div className="logo">
            <Hexagon size={25} fill="#a681ff" strokeWidth={1} />
            <span>P</span>
          </div>
          prep<span>matrix</span>
          <i>.</i>
        </button>
        <button className="mobile-toggle" onClick={() => setMenu(!menu)}>
          <Menu />
        </button>
        <nav className={menu ? "open" : ""}>
          {pages.map((p) => (
            <button
              className={p === page ? "active" : ""}
              key={p}
              onClick={() => navigate(p)}
            >
              {p === "Room" ? "Live room" : p}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          {profile ? (
            <button
              className="text-button"
              onClick={async () => {
                if (connected)
                  await api("/auth/logout", { method: "POST" }).catch(() => {});
                sessionStorage.removeItem("session");
                writeLocal("prep-profile", null);
                setProfile(null);
              }}
            >
              {profile.name}
              <LogOut size={15} />
            </button>
          ) : (
            <button className="text-button" onClick={() => setModal(true)}>
              Sign in
            </button>
          )}
          <button className="primary" onClick={() => navigate("Practice")}>
            Get started <ArrowRight size={15} />
          </button>
        </div>
      </header>
      {notice && (
        <div className="notification" role="status">
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {page === "Home" ? (
        <Home navigate={navigate} />
      ) : page === "Practice" ? (
        <Practice />
      ) : page === "Room" ? (
        <Room key={room} initialRoom={room} />
      ) : page === "Schedule" ? (
        <section className="workspace">
          <p className="eyebrow">MOCK INTERVIEWS</p>
          <h1>Make time to improve.</h1>
          <p>
            {connected
              ? "Book a slot and share the room invite."
              : "Personal schedule • appointments saved on this device."}
          </p>
          <div className="practice-grid">
            <form className="panel" onSubmit={book}>
              <h2>Schedule an interview</h2>
              <label>
                Interview topic
                <input
                  name="topic"
                  required
                  maxLength="100"
                  placeholder="Java developer technical interview"
                />
              </label>
              <label>
                Date and time
                <input name="startsAt" required type="datetime-local" />
              </label>
              <label>
                Duration
                <select name="duration">
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
              </label>
              <label>
                Format
                <select name="format">
                  <option>Technical</option>
                  <option>Behavioral</option>
                  <option>Full mock</option>
                </select>
              </label>
              <button className="primary">
                Create session <Calendar size={17} />
              </button>
            </form>
            <div className="panel">
              <h2>Scheduled sessions</h2>
              {sessions.length === 0 ? (
                <p className="muted">You have no scheduled interviews yet.</p>
              ) : (
                sessions.map((s) => (
                  <article className="session" key={s.id}>
                    <div className="row">
                      <span className="mini-pill">{s.status}</span>
                      <span className="muted">{s.format}</span>
                    </div>
                    <h3>{s.topic}</h3>
                    <p>
                      <Clock size={14} />{" "}
                      {new Date(s.startsAt).toLocaleString()} · {s.duration} min
                    </p>
                    {s.status === "SCHEDULED" && (
                      <div className="actions">
                        <button
                          className="primary"
                          onClick={() => {
                            setRoom(s.room);
                            navigate("Room");
                          }}
                        >
                          <Video size={16} /> Join room
                        </button>
                        <button
                          className="secondary"
                          onClick={async () => {
                            try {
                              await cancel(s.id);
                              refresh();
                            } catch (e) {
                              setNotice(e.message);
                            }
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="workspace">
          <p className="eyebrow">
            <BarChart3 size={16} /> PERSONAL PROGRESS
          </p>
          <h1>See your improvement.</h1>
          <p>
            {connected
              ? "Review your account’s saved answers and feedback."
              : "Review previously submitted answers and feedback saved on this device."}
          </p>
          <div className="metrics">
            <div>
              <b>{reports.length}</b>Answers reviewed
            </div>
            <div>
              <b>{new Set(reports.map((r) => r.topic)).size}</b>Topics practiced
            </div>
            <div>
              <b>{sessions.filter((s) => s.status === "SCHEDULED").length}</b>
              Upcoming sessions
            </div>
          </div>
          {!reports.length ? (
            <div className="panel empty">
              <BarChart3 size={38} />
              <h2>No practice reports yet</h2>
              <button className="primary" onClick={() => navigate("Practice")}>
                Start practice
              </button>
            </div>
          ) : (
            <div className="reports">
              {reports.map((r, i) => (
                <article className="panel" key={i}>
                  <div className="row">
                    <span className="mini-pill">{r.topic}</span>
                    <span className="muted">
                      {new Date(r.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h3>{r.question}</h3>
                  <p className="muted">{r.source}</p>
                  <p className="feedback-text">{r.answer}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
      <footer>
        <div className="brand">
          <Hexagon />
          prepmatrix.
        </div>
        <p>Practice today. Perform tomorrow.</p>
        <small>
          {connected
            ? "Connected workspace"
            : "Personal workspace · local data"}
        </small>
      </footer>
      {modal && (
        <Account
          roles={["CANDIDATE", "INTERVIEWER"]}
          onClose={() => setModal(false)}
          onSuccess={(a) => {
            writeLocal("prep-profile", { name: a.name, role: a.role });
            setProfile(a);
            setModal(false);
          }}
        />
      )}
    </>
  );
}
