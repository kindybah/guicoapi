function pick(obj, keys, fallback = null) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null && obj[k] !== "") return obj[k];
  }
  return fallback;
}
function toDate(x) {
  if (!x) return null;
  const d = x instanceof Date ? x : new Date(x);
  return isNaN(d.getTime()) ? null : d;
}

export function normalizeOrder(o) {
  const id = pick(o, ["id","_id","orderId","order_id","reference","ref"]);
  const status = String(pick(o, ["status","state","orderStatus"], "unknown")).toLowerCase();
  const createdAt = toDate(pick(o, ["createdAt","created_at","pickupAt","pickup_at","ts"]));
  const deliveredAt = toDate(pick(o, ["deliveredAt","delivered_at","completedAt","completed_at"]));
  const eta = toDate(pick(o, ["eta","ETA","estimatedDelivery","estimated_delivery"]));
  const partner = pick(o, ["partnerName","partner","customer","client","account"], "");
  const partnerId = pick(o, ["partnerId","partner_id","customerId","clientId"], null);
  const driver = pick(o, ["driverName","driver","courier","assignedTo"], "");
  const driverId = pick(o, ["driverId","driver_id","courierId","assignedToId"], null);
  const amount = Number(pick(o, ["amount","price","revenue","total","payout"], 0)) || 0;

  let onTime = null;
  if (deliveredAt && eta) onTime = deliveredAt.getTime() <= eta.getTime();
  else if (pick(o, ["onTime","on_time"], null) !== null) onTime = !!pick(o, ["onTime","on_time"]);
  else if (pick(o, ["late","isLate"], null) !== null) onTime = !pick(o, ["late","isLate"]);

  const isCompleted = ["delivered","completed","complete","done"].includes(status);
  const isOpen = !isCompleted;

  return { raw:o, id, status, createdAt, deliveredAt, eta, partner, partnerId, driver, driverId, amount, onTime, isCompleted, isOpen };
}

export function normalizeDriver(d) {
  const id = pick(d, ["id","_id","driverId","driver_id","userId"]);
  const name = pick(d, ["name","fullName","driverName"], "Unknown Driver");
  const email = pick(d, ["email"], "");
  const phone = pick(d, ["phone","phoneNumber"], "");
  const status = String(pick(d, ["status","state"], "unknown")).toLowerCase();
  const active = pick(d, ["active","isActive"], null);
  const photo = pick(d, ["photoUrl","photo","avatar","imageUrl","picture"], null);
  const vehicle = pick(d, ["vehicle","vehicleType","car"], "");
  const base = pick(d, ["base","hub","location"], "");
  const rating = pick(d, ["rating","score"], null);

  const isActive = active !== null ? !!active : ["active","online","available"].includes(status);
  return { raw:d, id, name, email, phone, status, isActive, photo, vehicle, base, rating };
}

export function normalizePartner(p) {
  const id = pick(p, ["id","_id","partnerId","partner_id","clientId"]);
  const name = pick(p, ["name","partnerName","clientName","account"], "Unknown Partner");
  const type = pick(p, ["type","tier","category"], "—");
  const status = String(pick(p, ["status","state"], "unknown")).toLowerCase();
  return { raw:p, id, name, type, status };
}
