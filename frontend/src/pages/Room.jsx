import React, { useEffect, useRef, useState } from "react";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Copy,
  Send,
  Code2,
} from "lucide-react";
const wsBase = (import.meta.env.VITE_API_URL || "")
  .replace(/^http/, "ws")
  .replace(/\/$/, "");
export default function Room({ initialRoom }) {
  const [room, setRoom] = useState(
      initialRoom ||
        new URLSearchParams(location.search).get("room") ||
        crypto.randomUUID(),
    ),
    [status, setStatus] = useState("Not joined"),
    [joined, setJoined] = useState(false),
    [mic, setMic] = useState(true),
    [cam, setCam] = useState(true),
    [code, setCode] = useState("// Write your solution here\n"),
    [messages, setMessages] = useState([]),
    [message, setMessage] = useState("");
  const local = useRef(),
    remote = useRef(),
    stream = useRef(),
    pc = useRef(),
    socket = useRef(),
    pending = useRef([]);
  function send(data) {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify(data));
  }
  async function join() {
    if (!/^[A-Za-z0-9_-]{20,80}$/.test(room)) {
      setStatus(
        "Use a room invite code with 20–80 letters, numbers, hyphens or underscores.",
      );
      return;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      local.current.srcObject = stream.current;
      setJoined(true);
      setStatus(
        wsBase ? "Connecting…" : "Camera preview · server not connected",
      );
      if (!wsBase) return;
      const peer = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });
      pc.current = peer;
      stream.current
        .getTracks()
        .forEach((t) => peer.addTrack(t, stream.current));
      peer.ontrack = (e) => {
        if (remote.current) remote.current.srcObject = e.streams[0];
      };
      peer.onicecandidate = (e) => {
        if (e.candidate) send({ type: "ice", candidate: e.candidate });
      };
      peer.onconnectionstatechange = () =>
        setStatus("Peer " + peer.connectionState);
      const ws = new WebSocket(
        wsBase + "/ws/room?room=" + encodeURIComponent(room),
      );
      socket.current = ws;
      ws.onopen = () => {
        setStatus("Waiting for partner");
        send({ type: "join" });
      };
      ws.onclose = () => setStatus("Signaling connection closed");
      ws.onerror = () => setStatus("Signaling connection failed");
      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "join") {
            const offer = await peer.createOffer();
            await peer.setLocalDescription(offer);
            send({ type: "offer", sdp: offer });
          }
          if (data.type === "offer") {
            await peer.setRemoteDescription(data.sdp);
            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);
            send({ type: "answer", sdp: answer });
          }
          if (data.type === "answer") await peer.setRemoteDescription(data.sdp);
          if (data.type === "ice") {
            if (peer.remoteDescription)
              await peer.addIceCandidate(data.candidate);
            else pending.current.push(data.candidate);
          }
          if (peer.remoteDescription && pending.current.length) {
            for (const c of pending.current.splice(0))
              await peer.addIceCandidate(c);
          }
          if (data.type === "code") setCode(data.code);
          if (data.type === "chat")
            setMessages((prev) => [
              ...prev,
              { from: "Partner", text: data.text },
            ]);
          if (data.type === "full") {
            leave();
            setStatus("Room is full");
          }
        } catch (e) {
          setStatus(e.message);
        }
      };
    } catch (e) {
      setStatus("Camera/microphone unavailable: " + e.message);
    }
  }
  function leave() {
    socket.current?.close();
    pc.current?.close();
    stream.current?.getTracks().forEach((t) => t.stop());
    if (local.current) local.current.srcObject = null;
    if (remote.current) remote.current.srcObject = null;
    socket.current = null;
    pc.current = null;
    stream.current = null;
    setJoined(false);
    setStatus("Not joined");
    setMic(true);
    setCam(true);
  }
  useEffect(
    () => () => {
      socket.current?.close();
      pc.current?.close();
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  function toggle(kind) {
    const track = stream.current?.getTracks().find((t) => t.kind === kind);
    if (track) {
      track.enabled = !track.enabled;
      kind === "audio" ? setMic(track.enabled) : setCam(track.enabled);
    }
  }
  return (
    <section className="workspace">
      <div className="page-top">
        <div>
          <p className="eyebrow">LIVE COLLABORATION</p>
          <h1>Interview room</h1>
          <p>{status}</p>
        </div>
        <button
          className="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                location.origin + "/?room=" + encodeURIComponent(room),
              );
              setStatus("Room link copied");
            } catch {
              setStatus("Could not copy link");
            }
          }}
        >
          <Copy size={16} /> Copy invite
        </button>
      </div>
      <div className="panel room-key">
        <label>
          Room code
          <input
            value={room}
            disabled={joined}
            onChange={(e) => setRoom(e.target.value)}
            maxLength={80}
          />
        </label>
        {!joined ? (
          <button className="primary" onClick={join} disabled={!room.trim()}>
            Join room <Video size={17} />
          </button>
        ) : (
          <button className="danger" onClick={leave}>
            <PhoneOff size={17} /> Leave
          </button>
        )}
      </div>
      {!wsBase && (
        <p className="notice">
          Camera preview works locally. Connecting with a partner requires a
          deployed signaling server.
        </p>
      )}
      <div className="video-grid">
        <div className="video">
          <video ref={local} autoPlay muted playsInline />
          <span>You</span>
        </div>
        <div className="video">
          <video ref={remote} autoPlay playsInline />
          <span>Partner</span>
        </div>
      </div>
      <div className="controls">
        <button
          disabled={!joined}
          className="secondary"
          onClick={() => toggle("audio")}
        >
          {mic ? <Mic /> : <MicOff />}
        </button>
        <button
          disabled={!joined}
          className="secondary"
          onClick={() => toggle("video")}
        >
          {cam ? <Video /> : <VideoOff />}
        </button>
      </div>
      <div className="room-content">
        <div className="panel">
          <h3>
            <Code2 size={20} /> Shared editor
          </h3>
          <textarea
            className="code"
            spellCheck="false"
            rows="13"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              send({ type: "code", code: e.target.value });
            }}
          />
        </div>
        <div className="panel">
          <h3>Interview chat</h3>
          <div className="chat">
            {messages.map((m, i) => (
              <p key={i}>
                <b>{m.from}:</b> {m.text}
              </p>
            ))}
          </div>
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!message.trim()) return;
              send({ type: "chat", text: message });
              setMessages((prev) => [...prev, { from: "You", text: message }]);
              setMessage("");
            }}
          >
            <input
              placeholder="Message partner"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength="1000"
            />
            <button className="primary" disabled={!joined || !wsBase}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
