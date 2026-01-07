export function isToday(d) {
  if (!d) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

export function computeKPIs(orders, drivers) {
  const todayOrders = orders.filter((o) => isToday(o.createdAt || o.deliveredAt || o.eta));
  const completedToday = todayOrders.filter((o) => o.isCompleted);
  const openToday = todayOrders.filter((o) => o.isOpen);

  const onTimeKnown = todayOrders.filter((o) => o.onTime !== null);
  const onTimeCount = onTimeKnown.filter((o) => o.onTime === true).length;
  const lateCount = onTimeKnown.filter((o) => o.onTime === false).length;
  const onTimeRate = onTimeKnown.length ? Math.round((onTimeCount / onTimeKnown.length) * 100) : 0;

  const revenueToday = todayOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  const avgPerOrder = todayOrders.length ? Math.round(revenueToday / todayOrders.length) : 0;

  const activeDrivers = drivers.filter((d) => d.isActive).length;
  const totalDrivers = drivers.length;
  const util = totalDrivers ? Math.round((activeDrivers / totalDrivers) * 100) : 0;

  const revPerDriver = activeDrivers ? Math.round(revenueToday / activeDrivers) : 0;

  return {
    todayOrdersCount: todayOrders.length,
    completedToday: completedToday.length,
    openToday: openToday.length,
    onTimeRate,
    lateCount,
    onTimeCount,
    revenueToday,
    avgPerOrder,
    activeDrivers,
    totalDrivers,
    util,
    revPerDriver
  };
}

export function computeTrend7d(orders) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    days.push({ d, key, count: 0 });
  }
  for (const o of orders) {
    const dt = o.createdAt || o.deliveredAt || o.eta;
    if (!dt) continue;
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
    const slot = days.find((x) => x.key === key);
    if (slot) slot.count += 1;
  }
  return days;
}

export function computeRevPerDriver(orders, drivers, topN = 8) {
  const per = {};
  for (const o of orders) {
    const id = o.driverId || o.driver || "Unassigned";
    per[id] = (per[id] || 0) + (Number(o.amount) || 0);
  }
  const nameById = {};
  for (const d of drivers) nameById[d.id] = d.name;

  return Object.entries(per)
    .map(([id, rev]) => ({ id, name: nameById[id] || String(id), rev: Math.round(rev) }))
    .sort((a, b) => b.rev - a.rev)
    .slice(0, topN);
}

export function computeDriverStats(orders, drivers) {
  const by = {};
  for (const d of drivers) by[d.id] = { orders: 0, onTimeKnown: 0, onTimeYes: 0, revenue: 0, recent: [] };

  for (const o of orders) {
    const id = o.driverId;
    if (!id || !by[id]) continue;
    by[id].orders += 1;
    by[id].revenue += (Number(o.amount) || 0);
    if (o.onTime !== null) {
      by[id].onTimeKnown += 1;
      if (o.onTime) by[id].onTimeYes += 1;
    }
    by[id].recent.push(o);
  }

  for (const id in by) {
    by[id].recent.sort((a, b) => (b.createdAt?.getTime?.() || 0) - (a.createdAt?.getTime?.() || 0));
    by[id].recent = by[id].recent.slice(0, 15);
  }
  return by;
}

export function computePartnerAgg(orders, partners) {
  const agg = {};
  for (const o of orders) {
    const name = (o.partner || "Unknown").trim() || "Unknown";
    if (!agg[name]) agg[name] = { orders: 0, rev: 0, onTimeKnown: 0, onTimeYes: 0 };
    agg[name].orders += 1;
    agg[name].rev += (Number(o.amount) || 0);
    if (o.onTime !== null) {
      agg[name].onTimeKnown += 1;
      if (o.onTime) agg[name].onTimeYes += 1;
    }
  }

  return Object.entries(agg).map(([name, a]) => {
    const p = partners.find((x) => (x.name || "").toLowerCase() === name.toLowerCase());
    const onTime = a.onTimeKnown ? Math.round((a.onTimeYes / a.onTimeKnown) * 100) : 0;
    return { name, type: p?.type || "—", status: p?.status || "—", orders: a.orders, rev: Math.round(a.rev), onTime };
  });
}
