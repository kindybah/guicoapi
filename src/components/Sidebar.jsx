import React from "react";

export default function Sidebar({ tab, setTab, conn, lastRefresh, isAuthed, onLoginClick, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandMark">G</div>
        <div className="brandText">
          <div className="brandName">GUICOPAC LLC</div>
          <div className="brandSub">Ops KPI Dashboard</div>
        </div>
      </div>

      <nav className="nav">
        <button className={`navItem ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>
          <span className="dot dot-green" /> Overview
        </button>
        <button className={`navItem ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          <span className="dot dot-amber" /> Orders
        </button>
        <button className={`navItem ${tab === "drivers" ? "active" : ""}`} onClick={() => setTab("drivers")}>
          <span className="dot dot-green" /> Drivers
        </button>
        <button className={`navItem ${tab === "partners" ? "active" : ""}`} onClick={() => setTab("partners")}>
          <span className="dot dot-red" /> Partners
        </button>
        <button className={`navItem ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>
          <span className="dot dot-amber" /> Settings
        </button>
      </nav>

      <div className="sidebarFooter">
        <div className="badge">
          <span
            className="badgeDot"
            style={{
              background: conn.ok ? "var(--good)" : "var(--bad)",
              boxShadow: conn.ok ? "0 0 0 4px rgba(31,210,134,.10)" : "0 0 0 4px rgba(255,77,90,.10)"
            }}
          />
          <span>{conn.text}</span>
        </div>

        <div className="mini">
          <div className="miniLabel">Last refresh</div>
          <div className="miniValue">{lastRefresh}</div>
        </div>

        <div className="actions">
          {!isAuthed ? (
            <button className="btn btn-ghost" onClick={onLoginClick}>Login</button>
          ) : (
            <button className="btn btn-ghost" onClick={onLogout}>Logout</button>
          )}
        </div>

        <div className="smallNote">© {new Date().getFullYear()} Guicopac LLC</div>
      </div>
    </aside>
  );
}
