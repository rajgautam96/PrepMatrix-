import React, { useState } from "react";
import { api, connected } from "../services/api";
export default function Account({ roles, onClose, onSuccess }) {
  const [register, setRegister] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (!connected) {
        onSuccess({
          name: form.name || form.email.split("@")[0],
          role: form.role || roles[0],
        });
        return;
      }
      const data = await api("/auth/" + (register ? "register" : "login"), {
        method: "POST",
        body: JSON.stringify(form),
      });
      sessionStorage.setItem("session", data.token);
      onSuccess(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="overlay" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <button type="button" className="close" onClick={onClose}>
          ×
        </button>
        <h2>{register ? "Create your account" : "Welcome back"}</h2>
        {!connected && (
          <p className="notice">
            Local workspace — profile saved on this device only.
          </p>
        )}
        {register && (
          <label>
            Name
            <input required name="name" maxLength="80" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        {connected && (
          <label>
            Password
            <input name="password" type="password" minLength="8" required />
          </label>
        )}
        {(register || !connected) && (
          <label>
            Role
            <select name="role">
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Continue"}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => setRegister(!register)}
        >
          {register
            ? "Already registered? Sign in"
            : "New here? Create an account"}
        </button>
      </form>
    </div>
  );
}
