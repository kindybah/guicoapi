import React from "react";

export default function Topbar({ title, subtitle, pollMs, setPollMs, onRefresh }) {
  return (
    <header className="topbar">
      <div className="topLeft">
        <h1>{title}</h1>
        <div className="subtitle">{subtitle}</div>
      </div>

      <div className="topRight">
        <div className="pill">
          <div className="pillLabel">Poll</div>
          <select className="select" value={String(pollMs || 10000)} onChange={(e) => setPollMs(Number(e.target.value))}>
            <option value="5000">5s</option>
            <option value="10000">10s</option>
            <option value="30000">30s</option>
            <option value="60000">60s</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={onRefresh}>Refresh</button>
      </div>
    </header>
  );
}
