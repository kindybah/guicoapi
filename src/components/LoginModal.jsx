import React, { useState } from "react";

export default function LoginModal({ open, onClose, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  if (!open) return null;

  const submit = async () => {
    setMsg("");
    if (!email || !password) return setMsg("Please enter email and password.");
    try {
      await onLogin({ email, password });
    } catch (e) {
      setMsg(String(e.message || e));
    }
  };

  return (
    <div className="modal" aria-hidden="false" onClick={(e) => e.target.classList.contains("modal") && onClose()}>
      <div className="modalOverlay" />
      <div className="modalCard">
        <div className="modalHead">
          <div className="modalTitle">Login</div>
          <button className="iconBtn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="pad form">
          <label className="label">Email</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@guicopac.com" autoComplete="username" />

          <label className="label">Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && submit()} />

          <div className="row">
            <button className="btn btn-primary" onClick={submit}>Sign in</button>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          </div>

          {msg ? <div className="alert">{msg}</div> : null}
        </div>
      </div>
    </div>
  );
}
