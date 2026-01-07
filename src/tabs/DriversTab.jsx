import React, { useMemo, useState } from "react";
import { computeDriverStats, isToday } from "../lib/metrics.js";

function fmtNum(n) {
  const x = Number(n ?? 0);
  return Number.isFinite(x) ? x.toLocaleString() : "0";
}

export default function DriversTab({ data, selectedDriverId, setSelectedDriverId, settings, api, onCreated }) {
  const [q, setQ] = useState("");
const [creating, setCreating] = useState(false);
const [newDriver, setNewDriver] = useState({ name: "", email: "", phone: "", vehicle: "", base: "", photoUrl: "" });

const createDriver = async () => {
  if (!api) return;
  const name = (newDriver.name || "").trim();
  if (!name) return;
  setCreating(true);
  try {
    // Send a flexible payload; your API can ignore extra fields.
    await api.post("/api/drivers", {
      name,
      email: (newDriver.email || "").trim() || undefined,
      phone: (newDriver.phone || "").trim() || undefined,
      vehicle: (newDriver.vehicle || "").trim() || undefined,
      base: (newDriver.base || "").trim() || undefined,
      photoUrl: (newDriver.photoUrl || "").trim() || undefined,
      status: "active",
      active: true
    });
    setNewDriver({ name: "", email: "", phone: "", vehicle: "", base: "", photoUrl: "" });
    onCreated?.();
  } catch (e) {
    // Let App toast handle in onCreated/loadAll, but we still console log for debugging.
    console.error(e);
    alert(String(e.message || e));
  } finally {
    setCreating(false);
  }
};

  const statsByDriver = useMemo(() => computeDriverStats(data.orders, data.drivers), [data.orders, data.drivers]);

  const filteredDrivers = useMemo(() => {
    const s = q.toLowerCase().trim();
    if (!s) return data.drivers;
    return data.drivers.filter((d) =>
      String(d.name || "").toLowerCase().includes(s) ||
      String(d.email || "").toLowerCase().includes(s) ||
      String(d.phone || "").toLowerCase().includes(s)
    );
  }, [q, data.drivers]);

  const selected = useMemo(
    () => data.drivers.find((d) => String(d.id) === String(selectedDriverId)),
    [data.drivers, selectedDriverId]
  );

  const selectedStats = selected ? (statsByDriver[selected.id] || { orders: 0, onTimeKnown: 0, onTimeYes: 0, revenue: 0, recent: [] }) : null;

  const ordersToday = useMemo(() => {
    if (!selectedStats) return 0;
    return (selectedStats.recent || []).filter((o) => isToday(o.createdAt || o.deliveredAt || o.eta)).length;
  }, [selectedStats]);

  const onTimePct = useMemo(() => {
    if (!selectedStats) return 0;
    return selectedStats.onTimeKnown ? Math.round((selectedStats.onTimeYes / selectedStats.onTimeKnown) * 100) : 0;
  }, [selectedStats]);

  return (
    <section className="tab active">
      <div className="grid twoCol">
        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Drivers</div>
            <div className="cardTools">
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search drivers…" />
            
<div className="pad form" style={{ paddingTop: 0 }}>
  <div className="row">
    <input className="input" value={newDriver.name} onChange={(e)=>setNewDriver(s=>({ ...s, name: e.target.value }))} placeholder="Driver name" />
    <input className="input" value={newDriver.phone} onChange={(e)=>setNewDriver(s=>({ ...s, phone: e.target.value }))} placeholder="Phone" />
  </div>
  <div className="row">
    <input className="input" value={newDriver.email} onChange={(e)=>setNewDriver(s=>({ ...s, email: e.target.value }))} placeholder="Email" />
    <input className="input" value={newDriver.vehicle} onChange={(e)=>setNewDriver(s=>({ ...s, vehicle: e.target.value }))} placeholder="Vehicle (e.g., Sprinter)" />
  </div>
  <div className="row">
    <input className="input" value={newDriver.base} onChange={(e)=>setNewDriver(s=>({ ...s, base: e.target.value }))} placeholder="Base / Hub (e.g., EWR)" />
    <input className="input" value={newDriver.photoUrl} onChange={(e)=>setNewDriver(s=>({ ...s, photoUrl: e.target.value }))} placeholder="Photo URL (optional)" />
  </div>
  <div className="row">
    <button className="btn btn-primary" onClick={createDriver} disabled={creating}>
      {creating ? "Adding…" : "Add driver"}
    </button>
    <button className="btn btn-ghost" onClick={() => setNewDriver({ name: "", email: "", phone: "", vehicle: "", base: "", photoUrl: "" })} disabled={creating}>
      Clear
    </button>
  </div>
  <div className="muted" style={{ marginTop: 8 }}>
    Note: Requires API endpoint <span className="code">POST /api/drivers</span> (JWT attached automatically).
  </div>
</div>

</div>
          </div>

          <div className="driverGrid">
            {!filteredDrivers.length && <div className="muted" style={{ padding: 14 }}>No drivers returned by API.</div>}

            {filteredDrivers.map((d) => {
              const st = statsByDriver[d.id] || { orders: 0, revenue: 0 };
              const initials = d.name.split(" ").slice(0, 2).map((x) => x[0]).join("").toUpperCase();
              return (
                <div key={d.id} className={`driverCard ${String(selectedDriverId) === String(d.id) ? "active" : ""}`} onClick={() => setSelectedDriverId(d.id)}>
                  <div className="avatar">
                    {d.photo ? <img src={d.photo} alt="" /> : <span style={{ fontWeight: 900, color: "rgba(231,237,247,.75)" }}>{initials}</span>}
                  </div>
                  <div className="driverInfo">
                    <div className="driverName">{d.name}</div>
                    <div className="driverSub">{d.vehicle || "Vehicle —"} · {d.base || "Base —"}</div>
                  </div>
                  <div className="driverNums">
                    <div className="big">{new Intl.NumberFormat("en-US", { style: "currency", currency: settings.currency, maximumFractionDigits: 0 }).format(st.revenue || 0)}</div>
                    <div className="small">{fmtNum(st.orders)} orders</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="cardHead">
            <div className="cardTitle">Driver profile</div>
            <div className="cardTools"><span className="chip">{selected ? "Profile loaded" : "Select a driver"}</span></div>
          </div>

          <div className="profile">
            <div className="profileHero">
              <img src={selected?.photo || "/avatar.svg"} alt="Driver" onError={(e) => { e.currentTarget.src = "/avatar.svg"; }} />
              <div>
                <div className="profileName">{selected?.name || "—"}</div>
                <div className="profileSub">{selected ? [selected.email, selected.phone].filter(Boolean).join(" · ") : "—"}</div>
                <div className="profileBadges">
                  {selected && (
                    <>
                      <span className="badgeMini">{selected.isActive ? "Active" : "Offline"}</span>
                      {selected.vehicle ? <span className="badgeMini">{selected.vehicle}</span> : null}
                      {selected.base ? <span className="badgeMini">{selected.base}</span> : null}
                      {selected.rating != null ? <span className="badgeMini">Rating: {selected.rating}</span> : null}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="profileStats">
              <div className="miniCard">
                <div className="miniLabel">Orders today</div>
                <div className="miniValue">{fmtNum(ordersToday)}</div>
              </div>
              <div className="miniCard">
                <div className="miniLabel">On‑time %</div>
                <div className="miniValue">{fmtNum(onTimePct)}</div>
              </div>
              <div className="miniCard">
                <div className="miniLabel">Revenue</div>
                <div className="miniValue">
                  {new Intl.NumberFormat("en-US", { style: "currency", currency: settings.currency, maximumFractionDigits: 0 }).format(Math.round(selectedStats?.revenue || 0))}
                </div>
              </div>
            </div>

            <div className="divider" />
            <div className="cardHead"><div className="cardTitle">Recent deliveries</div></div>

            <div className="tableWrap">
              <table className="table" style={{ minWidth: 700 }}>
                <thead>
                  <tr><th>Order</th><th>Status</th><th>Created</th><th>Amount</th><th>On‑time</th></tr>
                </thead>
                <tbody>
                  {selectedStats?.recent?.slice(0, 12).map((o, i) => (
                    <tr key={i}>
                      <td>{o.id || "—"}</td>
                      <td><span className="code">{o.status || "unknown"}</span></td>
                      <td>{o.createdAt ? o.createdAt.toLocaleString() : "—"}</td>
                      <td>{o.amount ? new Intl.NumberFormat("en-US", { style: "currency", currency: settings.currency, maximumFractionDigits: 0 }).format(o.amount) : "—"}</td>
                      <td>{o.onTime === null ? "—" : (o.onTime ? "Yes" : "No")}</td>
                    </tr>
                  ))}
                  {!selected && <tr><td className="muted" colSpan="5">Select a driver to view details.</td></tr>}
                  {selected && !(selectedStats?.recent?.length) && <tr><td className="muted" colSpan="5">No recent orders found for this driver.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
