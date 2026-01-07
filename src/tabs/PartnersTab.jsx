import React, { useMemo, useState } from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { computePartnerAgg } from "../lib/metrics.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function statusDot(val, good, warn) {
  if (val >= good) return "dot-green";
  if (val >= warn) return "dot-amber";
  return "dot-red";
}

export default function PartnersTab({ data, settings, api, onCreated }) {
  const [q, setQ] = useState("");
const [creating, setCreating] = useState(false);
const [newPartner, setNewPartner] = useState({ name: "", type: "", status: "active" });

const createPartner = async () => {
  if (!api) return;
  const name = (newPartner.name || "").trim();
  if (!name) return;
  setCreating(true);
  try {
    await api.post("/api/partners", {
      name,
      type: (newPartner.type || "").trim() || undefined,
      status: (newPartner.status || "active").trim()
    });
    setNewPartner({ name: "", type: "", status: "active" });
    onCreated?.();
  } catch (e) {
    console.error(e);
    alert(String(e.message || e));
  } finally {
    setCreating(false);
  }
};

  const rows = useMemo(() => computePartnerAgg(data.orders, data.partners).sort((a, b) => b.orders - a.orders), [data.orders, data.partners]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    if (!s) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(s) || String(r.type).toLowerCase().includes(s));
  }, [q, rows]);

  const top = useMemo(() => [...rows].sort((a, b) => b.rev - a.rev).slice(0, 8), [rows]);

  return (
    <section className="tab active">
      <div className="grid twoCol">
        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Partners</div>
            <div className="cardTools">
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search partners…" />
            <div className="pad form" style={{ paddingTop: 0 }}>
  <div className="row">
    <input className="input" value={newPartner.name} onChange={(e)=>setNewPartner(s=>({ ...s, name: e.target.value }))} placeholder="Partner name" />
    <input className="input" value={newPartner.type} onChange={(e)=>setNewPartner(s=>({ ...s, type: e.target.value }))} placeholder="Type (e.g., Medical, Auto Parts)" />
  </div>
  <div className="row">
    <select className="select" value={newPartner.status} onChange={(e)=>setNewPartner(s=>({ ...s, status: e.target.value }))}>
      <option value="active">active</option>
      <option value="paused">paused</option>
      <option value="inactive">inactive</option>
    </select>
    <button className="btn btn-primary" onClick={createPartner} disabled={creating}>
      {creating ? "Adding…" : "Add partner"}
    </button>
  </div>
  <div className="muted" style={{ marginTop: 8 }}>
    Note: Requires API endpoint <span className="code">POST /api/partners</span> (JWT attached automatically).
  </div>
</div>

</div>
          </div>

          <div className="tableWrap">
            <table className="table" style={{ minWidth: 860 }}>
              <thead>
                <tr><th>Partner</th><th>Type</th><th>Orders today</th><th>Revenue</th><th>On‑time</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.slice(0, 200).map((r, i) => (
                  <tr key={i}>
                    <td>{r.name}</td>
                    <td>{r.type}</td>
                    <td>{r.orders.toLocaleString()}</td>
                    <td>{new Intl.NumberFormat("en-US", { style: "currency", currency: settings.currency, maximumFractionDigits: 0 }).format(r.rev)}</td>
                    <td>{r.onTime.toLocaleString()}%</td>
                    <td><span className={`dot ${statusDot(r.onTime, 92, 85)}`} /> <span className="muted" style={{ marginLeft: 6 }}>{r.onTime ? "OK" : "—"}</span></td>
                  </tr>
                ))}
                {!filtered.length && <tr><td className="muted" colSpan="6">No partners found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Partner performance</div>
            <div className="cardTools"><span className="chip">{top.length ? `Top ${top.length} by revenue` : "No data"}</span></div>
          </div>

          <div className="chartWrap" style={{ height: 320 }}>
            <Bar data={{ labels: top.map((x) => (x.name.length > 14 ? x.name.slice(0, 14) + "…" : x.name)), datasets: [{ label: "Revenue", data: top.map((x) => x.rev) }] }}
              options={{ plugins: { legend: { display: false } }, responsive: true }} />
          </div>

          <div className="divider" />
          <div className="pad">
            <div className="muted">
              Tip: If your Partners API returns fields like <span className="code">status</span>, <span className="code">tier</span>, <span className="code">type</span> or <span className="code">rate</span>, this UI will display them automatically.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
