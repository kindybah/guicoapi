import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import OverviewTab from "./tabs/OverviewTab.jsx";
import OrdersTab from "./tabs/OrdersTab.jsx";
import DriversTab from "./tabs/DriversTab.jsx";
import PartnersTab from "./tabs/PartnersTab.jsx";
import SettingsTab from "./tabs/SettingsTab.jsx";
import LoginModal from "./components/LoginModal.jsx";
import Toast from "./components/Toast.jsx";

import { createApiClient } from "./lib/apiClient.js";
import { normalizeOrder, normalizeDriver, normalizePartner } from "./lib/normalize.js";

const SETTINGS_KEY = "guicopac_kpi_settings";
const AUTH_KEY = "guicopac_kpi_auth";

const defaultSettings = {
  apiBaseUrl: "",
  timezone: "America/New_York",
  currency: "USD",
  pollMs: 10000
};

export default function App() {
  const [tab, setTab] = useState("overview");
  const [toast, setToast] = useState({ show: false, msg: "" });

  const [settings, setSettings] = useState(() => {
    try {
      return { ...defaultSettings, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}) };
    } catch {
      return { ...defaultSettings };
    }
  });

  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_KEY)) || { token: null, email: null };
    } catch {
      return { token: null, email: null };
    }
  });

  const api = useMemo(() => createApiClient(() => settings, () => auth), [settings, auth]);

  const [conn, setConn] = useState({ ok: false, text: "Connecting…" });
  const [lastRefresh, setLastRefresh] = useState("—");

  const [data, setData] = useState({ orders: [], drivers: [], partners: [] });
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const showToast = (msg) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: "" }), 2400);
  };

  const pageMeta = useMemo(() => {
    const map = {
      overview: ["Overview", "Live performance, utilization, volume and revenue KPIs."],
      orders: ["Orders", "Order volume, status mix, and service performance."],
      drivers: ["Drivers", "Driver utilization, revenue per driver, and drill-down profiles."],
      partners: ["Partners", "Partner performance and operational contribution."],
      settings: ["Settings", "Configure API, polling, and dashboard options."]
    };
    return map[tab] || map.overview;
  }, [tab]);

  async function loadAll() {
    try {
      const [ordersRes, driversRes, partnersRes] = await Promise.all([
        api.get("/api/orders"),
        api.get("/api/drivers"),
        api.get("/api/partners")
      ]);

      const ordersArr = Array.isArray(ordersRes) ? ordersRes : (ordersRes.data || ordersRes.orders || []);
      const driversArr = Array.isArray(driversRes) ? driversRes : (driversRes.data || driversRes.drivers || []);
      const partnersArr = Array.isArray(partnersRes) ? partnersRes : (partnersRes.data || partnersRes.partners || []);

      const orders = (ordersArr || []).map(normalizeOrder);
      const drivers = (driversArr || []).map(normalizeDriver);
      const partners = (partnersArr || []).map(normalizePartner);

      setData({ orders, drivers, partners });
      setConn({ ok: true, text: "Connected" });
      setLastRefresh(new Date().toLocaleTimeString());

      if (!selectedDriverId && drivers?.[0]?.id) setSelectedDriverId(drivers[0].id);
    } catch (e) {
      setConn({ ok: false, text: "Disconnected" });
      showToast(`API error: ${String(e.message || e)}`);
    }
  }

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, Number(settings.pollMs || 10000));
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.pollMs, settings.apiBaseUrl, auth.token]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
  }, [auth]);

  const onLogin = async ({ email, password }) => {
    const res = await api.post("/api/auth/login", { email, password });
    const token = res?.token || res?.accessToken || res?.data?.token || null;
    if (!token) throw new Error("Login ok but no token returned (expected token/accessToken).");
    setAuth({ token, email });
    setLoginOpen(false);
    showToast("Logged in.");
    loadAll();
  };

  const onLogout = () => {
    setAuth({ token: null, email: null });
    showToast("Logged out.");
    loadAll();
  };

  return (
    <div className="app">
      <Sidebar
        tab={tab}
        setTab={setTab}
        conn={conn}
        lastRefresh={lastRefresh}
        isAuthed={!!auth.token}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={onLogout}
      />

      <main className="main">
        <Topbar
          title={pageMeta[0]}
          subtitle={pageMeta[1]}
          pollMs={settings.pollMs}
          setPollMs={(ms) => setSettings((s) => ({ ...s, pollMs: ms }))}
          onRefresh={loadAll}
        />

        {tab === "overview" && <OverviewTab data={data} settings={settings} />}
        {tab === "orders" && <OrdersTab data={data} />}
        {tab === "drivers" && (
          <DriversTab
            data={data}
            selectedDriverId={selectedDriverId}
            setSelectedDriverId={setSelectedDriverId}
            settings={settings}
            api={api}
            onCreated={loadAll}
          />
        )}
        {tab === "partners" && <PartnersTab data={data} settings={settings} api={api} onCreated={loadAll} />}
        {tab === "settings" && (
          <SettingsTab
            settings={settings}
            setSettings={setSettings}
            onTestApi={async () => {
              try {
                await api.get("/api/orders");
                showToast("API test OK.");
                setConn({ ok: true, text: "Connected" });
              } catch (e) {
                showToast(`API test failed: ${String(e.message || e)}`);
                setConn({ ok: false, text: "Disconnected" });
              }
            }}
          />
        )}

        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={onLogin} />
        <Toast show={toast.show} msg={toast.msg} />
      </main>
    </div>
  );
}
