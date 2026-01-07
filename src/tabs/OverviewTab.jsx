import React, { useMemo } from "react";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  Tooltip, Legend
} from "chart.js";
import { computeKPIs, computeTrend7d, computeRevPerDriver } from "../lib/metrics.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend);

function fmtMoney(n, currency = "USD") {
  const x = Number(n ?? 0);
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(x); }
  catch { return "$" + Math.round(x).toLocaleString(); }
}
function fmtNum(n){ const x=Number(n??0); return Number.isFinite(x)?x.toLocaleString():"0"; }
function statusDot(val, good, warn) {
  if (val >= good) return "dot-green";
  if (val >= warn) return "dot-amber";
  return "dot-red";
}

export default function OverviewTab({ data, settings }) {
  const k = useMemo(() => computeKPIs(data.orders, data.drivers), [data.orders, data.drivers]);
  const trend = useMemo(() => computeTrend7d(data.orders), [data.orders]);
  const topDrivers = useMemo(() => computeRevPerDriver(data.orders, data.drivers, 8), [data.orders, data.drivers]);

  const lineData = {
    labels: trend.map((x) => x.d.toLocaleDateString("en-US", { weekday: "short" })),
    datasets: [{ label: "Orders", data: trend.map((x) => x.count), tension: 0.35, borderWidth: 2, pointRadius: 3 }]
  };

  const barData = {
    labels: topDrivers.map((x) => (x.name.length > 14 ? x.name.slice(0, 14) + "…" : x.name)),
    datasets: [{ label: "Revenue", data: topDrivers.map((x) => x.rev), borderWidth: 1 }]
  };

  return (
    <section className="tab active">
      <div className="grid kpiGrid">
        <div className="card kpi">
          <div className="kpiTop">
            <div className="kpiLabel">Orders Today</div>
            <div className="status"><span className={`dot ${k.todayOrdersCount ? "dot-green" : "dot-amber"}`} /><span>{k.todayOrdersCount ? "Tracking" : "No data"}</span></div>
          </div>
          <div className="kpiValue">{fmtNum(k.todayOrdersCount)}</div>
          <div className="kpiFoot">
            <div className="muted">Completed: <span>{fmtNum(k.completedToday)}</span></div>
            <div className="muted">Open: <span>{fmtNum(k.openToday)}</span></div>
          </div>
        </div>

        <div className="card kpi">
          <div className="kpiTop">
            <div className="kpiLabel">On‑Time Rate</div>
            <div className="status"><span className={`dot ${statusDot(k.onTimeRate, 92, 85)}`} /><span>{k.onTimeRate}%</span></div>
          </div>
          <div className="kpiValue">{fmtNum(k.onTimeRate)}<span className="kpiUnit">%</span></div>
          <div className="kpiFoot">
            <div className="muted">Late: <span>{fmtNum(k.lateCount)}</span></div>
            <div className="muted">On‑time: <span>{fmtNum(k.onTimeCount)}</span></div>
          </div>
        </div>

        <div className="card kpi">
          <div className="kpiTop">
            <div className="kpiLabel">Active Drivers</div>
            <div className="status"><span className={`dot ${statusDot(k.util, 80, 60)}`} /><span>{k.util}% util</span></div>
          </div>
          <div className="kpiValue">{fmtNum(k.activeDrivers)}</div>
          <div className="kpiFoot">
            <div className="muted">Total: <span>{fmtNum(k.totalDrivers)}</span></div>
            <div className="muted">Utilization: <span>{fmtNum(k.util)}</span>%</div>
          </div>
        </div>

        <div className="card kpi">
          <div className="kpiTop">
            <div className="kpiLabel">Revenue Today</div>
            <div className="status"><span className={`dot ${k.revenueToday > 0 ? "dot-green" : "dot-amber"}`} /><span>{fmtMoney(k.revenueToday, settings.currency)}</span></div>
          </div>
          <div className="kpiValue">{fmtMoney(k.revenueToday, settings.currency)}</div>
          <div className="kpiFoot">
            <div className="muted">Avg / order: <span>{fmtMoney(k.avgPerOrder, settings.currency)}</span></div>
            <div className="muted">Revenue / driver: <span>{fmtMoney(k.revPerDriver, settings.currency)}</span></div>
          </div>
        </div>
      </div>

      <div className="grid chartsGrid">
        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Orders trend (last 7 days)</div>
            <div className="cardTools"><span className="chip">{trend.reduce((s, x) => s + x.count, 0)} orders / 7d</span></div>
          </div>
          <div className="chartWrap" style={{ height: 240 }}>
            <Line data={lineData} options={{ responsive: true, plugins: { legend: { labels: { color: "rgba(231,237,247,.78)" } } } }} />
          </div>
        </div>

        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Revenue per driver (top 8)</div>
            <div className="cardTools"><span className="chip">{topDrivers.length ? `Top ${topDrivers.length} drivers` : "No data"}</span></div>
          </div>
          <div className="chartWrap" style={{ height: 240 }}>
            <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      <div className="grid wideGrid">
        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Live operations feed</div>
            <div className="cardTools"><span className="chip">Latest 10</span></div>
          </div>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr><th>Time</th><th>Order</th><th>Status</th><th>Partner</th><th>Driver</th><th>Amount</th><th>ETA</th></tr>
              </thead>
              <tbody>
                {[...data.orders].sort((a,b)=>(b.createdAt?.getTime?.()||0)-(a.createdAt?.getTime?.()||0)).slice(0,10).map((o,i)=>(
                  <tr key={i}>
                    <td>{(o.createdAt||o.deliveredAt||o.eta)?.toLocaleTimeString?.()||"—"}</td>
                    <td>{o.id||"—"}</td>
                    <td><span className="code">{o.status||"unknown"}</span></td>
                    <td>{o.partner||"—"}</td>
                    <td>{o.driver||"—"}</td>
                    <td>{o.amount ? fmtMoney(o.amount, settings.currency) : "—"}</td>
                    <td>{o.eta ? o.eta.toLocaleTimeString() : "—"}</td>
                  </tr>
                ))}
                {!data.orders.length && <tr><td className="muted" colSpan="7">No orders returned by API.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
