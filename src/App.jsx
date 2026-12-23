import { useEffect, useMemo, useState } from "react";
import "./App.css";

const DASHBOARD_API =
"https://english-cassette-baptist-techrepublic.trycloudflare.com/webhook/ai-lead-dashboard";;
const N8N_FORM =
  "http://localhost:5678/form/25e72b13-4d43-4f1c-88a8-837c3bb19fa7";

const money = (value) => {
  if (value === null || value === undefined || value === "") return "Not specified";
  return `$${value}`;
};

function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [active, setActive] = useState("Overview");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadLeads() {
      setLoading(true);
      setLoadError("");
      try {
        const response = await fetch(DASHBOARD_API, { cache: "no-store" });
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        const data = await response.json();
        const records = Array.isArray(data.leads) ? data.leads : [];

        const normalized = records.map((lead, index) => ({
          ...lead,
          id: lead.id ?? `${lead.company || "lead"}-${index}`,
          category: String(lead.category || "Unknown").trim(),
          company: lead.company || "Unknown Company",
          score: Number(lead.lead_score ?? lead.score ?? 0),
          budget: money(lead.budget),
          name: lead.name || "N/A",
          date: lead.qualified_at
            ? new Date(lead.qualified_at).toLocaleDateString()
            : "N/A",
        }));

        if (!cancelled) setLeads(normalized);
      } catch (error) {
        console.error("Dashboard API:", error);
        if (!cancelled) setLoadError("Could not load CRM data. Check that the n8n tunnel is running.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLeads();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const counts = useMemo(
    () => ({
      total: leads.length,
      hot: leads.filter((lead) => lead.category.toLowerCase() === "hot").length,
      warm: leads.filter((lead) => lead.category.toLowerCase() === "warm").length,
      cold: leads.filter((lead) => lead.category.toLowerCase() === "cold").length,
    }),
    [leads]
  );

  const stats = [
    { label: "Total Leads", value: counts.total, icon: "◈", color: "mint" },
    { label: "Hot Leads", value: counts.hot, icon: "🔥", color: "hot" },
    { label: "Warm Leads", value: counts.warm, icon: "◉", color: "warm" },
    { label: "Cold Leads", value: counts.cold, icon: "❄", color: "cold" },
  ];

  const filteredLeads = useMemo(() => {
    const term = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesFilter =
        filter === "All" || lead.category.toLowerCase() === filter.toLowerCase();
      const haystack =
        `${lead.company} ${lead.name} ${lead.email || ""}`.toLowerCase();
      return matchesFilter && haystack.includes(term);
    });
  }, [leads, filter, search]);

  const handleNavigation = (item) => {
    setActive(item);
    setSearch("");
    setFilter(item === "Hot Leads" ? "Hot" : "All");
  };

  const navItems = [
    { label: "Overview", icon: "▦" },
    { label: "All Leads", icon: "☷" },
    { label: "Hot Leads", icon: "🔥" },
    { label: "Analytics", icon: "◫" },
  ];

  const distributionTotal = counts.hot + counts.warm + counts.cold;
  const hotPct = distributionTotal ? (counts.hot / distributionTotal) * 100 : 0;
  const warmPct = distributionTotal ? (counts.warm / distributionTotal) * 100 : 0;
  const hotEnd = hotPct;
  const warmEnd = hotPct + warmPct;
  const donutBackground = distributionTotal
    ? `conic-gradient(#fb7185 0 ${hotEnd}%, #fbbf24 ${hotEnd}% ${warmEnd}%, #38bdf8 ${warmEnd}% 100%)`
    : "conic-gradient(rgba(92,229,195,.24) 0 100%)";

  const closeLead = () => setSelectedLead(null);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <div className="brand-copy">
            <strong>LeadFlow<span> AI</span></strong>
            <small>QUALIFICATION PRO</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.label}
              className={`nav-item ${active === item.label ? "active" : ""}`}
              onClick={() => handleNavigation(item.label)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <p className="nav-label second-label">SYSTEM</p>
        <button
          type="button"
          className={`nav-item ${active === "Settings" ? "active" : ""}`}
          onClick={() => handleNavigation("Settings")}
        >
          <span aria-hidden="true">⚙</span>
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="ai-status"><span className="status-dot" />AI Engine Active</div>
          <div className="profile">
            <div className="avatar">TM</div>
            <div><strong>Admin User</strong><small>Administrator</small></div>
            <span className="more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="crumbs"><span>Workspace / </span><strong>{active}</strong></div>
          <div className="top-actions">
            <span className="live-status"><i />System Operational</span>
            <button
              type="button"
              className="icon-button"
              aria-label="Refresh dashboard data"
              onClick={() => setRefreshKey((value) => value + 1)}
            >↻</button>
            <div className="top-avatar">TM</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">AI LEAD MANAGEMENT SYSTEM</p>
              <h1>{active === "Overview" ? "Dashboard Overview" : active}</h1>
              <p className="subtitle">Track, qualify and manage your business leads with AI.</p>
            </div>
            <button type="button" className="primary-button" onClick={() => window.open(N8N_FORM, "_blank", "noopener,noreferrer")}>
              ＋ Add New Lead
            </button>
          </div>

          {loadError && (
            <div className="connection-alert" role="status">
              <span>{loadError}</span>
              <button type="button" onClick={() => setRefreshKey((value) => value + 1)}>Retry</button>
            </div>
          )}

          <div className="stats-grid">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <span className={`stat-icon ${stat.color}`}>{stat.icon}</span>
                </div>
                <div className="stat-bottom">
                  <strong>{loading ? "—" : stat.value}</strong>
                  <span className="change">{loading ? "Loading" : "Live"}</span>
                </div>
                <small>Live data from CRM</small>
              </article>
            ))}
          </div>

          <div className="middle-grid">
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div><h3>Lead Activity</h3><p>Lead acquisition overview</p></div>
                <span className="chart-period">Last 7 days</span>
              </div>
              <div className="chart" aria-label="Illustrative weekly lead activity chart">
                <div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
                <div className="chart-area">
                  {[35, 55, 42, 72, 58, 85, 68].map((height, index) => (
                    <div className="chart-column" key={index}>
                      <div style={{ height: `${height}%` }} />
                      <span>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="chart-note">Weekly activity preview</p>
            </section>

            <section className="panel distribution-panel">
              <div className="panel-heading">
                <div><h3>Lead Distribution</h3><p>Qualification breakdown</p></div>
                <span className="dots" aria-hidden="true">···</span>
              </div>
              <div className="donut-wrap">
                <div className="donut" style={{ "--donut-background": donutBackground }}>
                  <div className="donut-center">
                    <strong>{loading ? "—" : counts.total}</strong>
                    <small>Total Leads</small>
                  </div>
                </div>
              </div>
              <div className="legend">
                <span><i className="hot-dot" />Hot <b>{counts.hot}</b></span>
                <span><i className="warm-dot" />Warm <b>{counts.warm}</b></span>
                <span><i className="cold-dot" />Cold <b>{counts.cold}</b></span>
              </div>
            </section>
          </div>

          <section className="panel leads-panel">
            <div className="panel-heading leads-heading">
              <div><h3>Recent Leads</h3><p>Manage and monitor your latest prospects</p></div>
              <button type="button" className="outline-button" onClick={() => handleNavigation("All Leads")}>View All Leads →</button>
            </div>

            <div className="table-controls">
              <input
                type="search"
                placeholder="⌕  Search company or contact..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search leads"
              />
              <div className="filters" aria-label="Filter leads">
                {["All", "Hot", "Warm", "Cold"].map((item) => (
                  <button type="button" key={item} onClick={() => setFilter(item)} className={filter === item ? "selected" : ""}>{item}</button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead><tr><th>COMPANY</th><th>LEAD SCORE</th><th>CATEGORY</th><th>BUDGET</th><th>DATE ADDED</th><th aria-label="Actions" /></tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="empty">Loading leads…</td></tr>
                  ) : filteredLeads.length === 0 ? (
                    <tr><td colSpan="6" className="empty">{loadError ? "CRM data unavailable." : "No leads found."}</td></tr>
                  ) : (
                    filteredLeads.map((lead) => (
                      <tr key={lead.id} onClick={() => setSelectedLead(lead)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && setSelectedLead(lead)}>
                        <td><strong>{lead.company}</strong><small>{lead.name}</small></td>
                        <td><div className="score-cell"><strong>{lead.score}</strong><div className="score-track"><i style={{ width: `${Math.max(0, Math.min(lead.score, 100))}%` }} /></div></div></td>
                        <td><span className={`category ${lead.category.toLowerCase()}`}>{lead.category}</span></td>
                        <td>{lead.budget}</td>
                        <td>{lead.date}</td>
                        <td className="row-more">···</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mobile-lead-list">
              {loading ? <p className="mobile-empty">Loading leads…</p> : filteredLeads.length === 0 ? (
                <p className="mobile-empty">{loadError ? "CRM data unavailable." : "No leads found."}</p>
              ) : filteredLeads.map((lead) => (
                <button type="button" className="mobile-lead-card" key={lead.id} onClick={() => setSelectedLead(lead)}>
                  <span className="mobile-lead-main"><strong>{lead.company}</strong><small>{lead.name}</small></span>
                  <span className={`category ${lead.category.toLowerCase()}`}>{lead.category}</span>
                  <span className="mobile-lead-meta"><b>Score</b> {lead.score}<b>Budget</b> {lead.budget}</span>
                  <span className="mobile-lead-date">{lead.date}</span>
                </button>
              ))}
            </div>

            <div className="table-footer">
              <span>Showing {filteredLeads.length} of {leads.length} leads</span>
              <span>Updated just now</span>
            </div>
          </section>

          <footer><span>© 2026 LeadFlow AI · AI Lead Qualification Pro</span><span>Built for smarter business growth.</span></footer>
        </section>
      </main>

      {selectedLead && (
        <div className="modal-backdrop" onClick={closeLead}>
          <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-detail-title" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <p className="modal-eyebrow">LEAD PROFILE</p>
                <h2 id="lead-detail-title">{selectedLead.company}</h2>
                <p className="modal-contact">{selectedLead.name}</p>
              </div>
              <button type="button" className="modal-close" onClick={closeLead} aria-label="Close lead details">×</button>
            </div>

            <div className="modal-stats">
              {[["Lead score", selectedLead.score], ["Category", selectedLead.category], ["Budget", selectedLead.budget], ["Timeline", selectedLead.timeline || "Not specified"]].map(([label, value]) => (
                <div className="modal-stat" key={label}><small>{label}</small><strong>{value}</strong></div>
              ))}
            </div>

            <div className="modal-details">
              <div><small>Email</small><p>{selectedLead.email || "N/A"}</p></div>
              <div><small>Date added</small><p>{selectedLead.date}</p></div>
              <div><small>Next action</small><p>{selectedLead.next_action || "Not specified"}</p></div>
            </div>

            <div className="modal-section"><h3>Requirement</h3><p>{selectedLead.requirement || selectedLead.reason || "No requirement provided."}</p></div>
            <div className="modal-section ai-summary"><h3>AI Summary</h3><p>{selectedLead.ai_summary || "AI summary not available for this lead."}</p></div>
            <div className="modal-section ai-recommendation"><h3>AI Recommendation</h3><p>{selectedLead.ai_recommendation || "AI recommendation not available for this lead."}</p></div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
