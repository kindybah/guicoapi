import React, { useState } from "react";

export default function SettingsTab({ settings, setSettings, onTestApi }) {
  const [apiBaseUrl, setApiBaseUrl] = useState(settings.apiBaseUrl || "");
  const [timezone, setTimezone] = useState(settings.timezone || "America/New_York");
  const [currency, setCurrency] = useState(settings.currency || "USD");

  const save = () => {
    setSettings((s) => ({ ...s, apiBaseUrl: apiBaseUrl.trim(), timezone, currency }));
  };

  return (
    <section className="tab active">
      <div className="grid twoCol">
        <div className="card">
          <div className="cardHead"><div className="cardTitle">API settings</div></div>

          <div className="pad form">
            <label className="label">API Base URL</label>
            <input className="input" value={apiBaseUrl} onChange={(e) => setApiBaseUrl(e.target.value)} placeholder="https://your-api-domain.com" />

            <div className="row">
              <div>
                <label className="label">Timezone</label>
                <select className="select" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                  <option value="America/New_York">America/New_York</option>
                  <option value="UTC">UTC</option>
                  <option value="America/Chicago">America/Chicago</option>
                  <option value="America/Los_Angeles">America/Los_Angeles</option>
                </select>
              </div>
              <div>
                <label className="label">Currency</label>
                <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GNF">GNF</option>
                </select>
              </div>
            </div>

            <div className="row">
              <button className="btn btn-primary" onClick={save}>Save settings</button>
              <button className="btn btn-ghost" onClick={onTestApi}>Test API</button>
            </div>

            <div className="divider" />
            <div className="muted">
              Expected endpoints:
              <div className="codeBlock">
                GET /api/orders<br/>
                GET /api/drivers<br/>
                GET /api/partners<br/>
                POST /api/auth/login
              </div>
              Login stores a JWT and attaches it to all requests.
              <div style={{ marginTop: 10 }}>
                Tip: You can also set <span className="code">VITE_API_BASE_URL</span> in Netlify env vars.
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardHead"><div className="cardTitle">Theme</div></div>
          <div className="pad">
            <div className="themeGrid">
              <div className="themeCard">
                <div className="themeSwatch sw1"></div>
                <div className="themeName">Dark Pro</div>
                <div className="muted">Default dashboard theme</div>
              </div>
              <div className="themeCard">
                <div className="themeSwatch sw2"></div>
                <div className="themeName">Guicopac Accent</div>
                <div className="muted">Gold + Yellow highlights</div>
              </div>
            </div>

            <div className="divider"></div>
            <div className="muted">
              Brand accents are controlled by CSS variables in <span className="code">src/styles.css</span>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
