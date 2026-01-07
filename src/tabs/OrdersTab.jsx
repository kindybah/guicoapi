import React, { useMemo, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
ChartJS.register(ArcElement, Tooltip, Legend);

export default function OrdersTab({ data }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    if (!s) return data.orders;
    return data.orders.filter((o) =>
      String(o.id || "").toLowerCase().includes(s) ||
      String(o.partner || "").toLowerCase().includes(s) ||
      String(o.driver || "").toLowerCase().includes(s) ||
      String(o.status || "").toLowerCase().includes(s)
    );
  }, [q, data.orders]);

  const mix = useMemo(() => {
    const m = {};
    for (const o of data.orders) m[o.status] = (m[o.status] || 0) + 1;
    const labels = Object.keys(m).sort((a, b) => m[b] - m[a]).slice(0, 7);
    return { labels, values: labels.map((l) => m[l]), total: data.orders.length };
  }, [data.orders]);

  return (
    <section className="tab active">
      <div className="grid twoCol">
        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Orders</div>
            <div className="cardTools">
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order id, partner, driver…" />
            </div>
          </div>

          <div className="tableWrap">
            <table className="table" style={{ minWidth: 880 }}>
              <thead>
                <tr><th>Order</th><th>Status</th><th>Created</th><th>Partner</th><th>Driver</th><th>Amount</th><th>On‑time</th></tr>
              </thead>
              <tbody>
                {filtered.slice(0, 200).map((o, i) => (
                  <tr key={i}>
                    <td>{o.id || "—"}</td>
                    <td><span className="code">{o.status || "unknown"}</span></td>
                    <td>{o.createdAt ? o.createdAt.toLocaleString() : "—"}</td>
                    <td>{o.partner || "—"}</td>
                    <td>{o.driver || "—"}</td>
                    <td>{o.amount ? `$${Math.round(o.amount).toLocaleString()}` : "—"}</td>
                    <td>{o.onTime === null ? "—" : (o.onTime ? "Yes" : "No")}</td>
                  </tr>
                ))}
                {!filtered.length && <tr><td className="muted" colSpan="7">No orders found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Status mix</div>
            <div className="cardTools"><span className="chip">{mix.total} total orders</span></div>
          </div>

          <div className="chartWrap" style={{ height: 320 }}>
            <Doughnut data={{ labels: mix.labels, datasets: [{ label: "Orders", data: mix.values }] }}
              options={{ plugins: { legend: { position: "bottom", labels: { color: "rgba(231,237,247,.78)" } } } }} />
          </div>

          <div className="divider" />
          <div className="cardHead"><div className="cardTitle">Notes</div></div>
          <div className="pad">
            <ul className="bullets">
              <li>Statuses are auto-mapped from your API fields (status/state).</li>
              <li>On-time is derived from deliveredAt vs eta if provided.</li>
              <li>Use Settings to point to your API Base URL.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
