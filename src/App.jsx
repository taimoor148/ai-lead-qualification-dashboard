
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("Overview");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5678/webhook/ai-lead-dashboard")
      .then((response) => {
        if (!response.ok) throw new Error("API request failed");
        return response.json();
      })
      .then((data) => {
        const realLeads = (data.leads || []).map((lead) => ({
          ...lead,
          category: String(lead.category || "Unknown"),
          company: lead.company || "Unknown Company",
          score: Number(lead.lead_score || 0),
          budget: lead.budget
            ? `$${lead.budget}`
            : "Not specified",
          name: lead.name || "N/A",
          date: lead.qualified_at
            ? new Date(lead.qualified_at).toLocaleDateString()
            : "N/A",
        }));

        setLeads(realLeads);
      })
      .catch((error) => console.error("Dashboard API:", error))
      .finally(() => setLoading(false));
  }, []);

  const filteredLeads = leads.filter((lead) => {
    const matchesFilter =
      filter === "All" || lead.category === filter;

    const searchText =
      `${lead.company} ${lead.name} ${lead.email || ""}`.toLowerCase();

    return matchesFilter && searchText.includes(search.toLowerCase());
  });

  const stats = [
    {
      label: "Total Leads",
      value: leads.length,
      change: "Live",
      icon: "◈",
      color: "blue",
    },
    {
      label: "Hot Leads",
      value: leads.filter((lead) => lead.category === "Hot").length,
      change: "Live",
      icon: "🔥",
      color: "red",
    },
    {
      label: "Warm Leads",
      value: leads.filter((lead) => lead.category === "Warm").length,
      change: "Live",
      icon: "◉",
      color: "orange",
    },
    {
      label: "Cold Leads",
      value: leads.filter((lead) => lead.category === "Cold").length,
      change: "Live",
      icon: "❄",
      color: "cyan",
    },
  ];

  const handleNavigation = (item) => {
    setActive(item);
    setSearch("");
    setFilter(item === "Hot Leads" ? "Hot" : "All");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✳</div>
          <div>
            <strong>LeadFlow<span> AI</span></strong>
            <small>QUALIFICATION PRO</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        {["Overview", "All Leads", "Hot Leads", "Analytics"].map((item) => (
          <button
            type="button"
            key={item}
            className={`nav-item ${active === item ? "active" : ""}`}
            onClick={() => handleNavigation(item)}
          >
            <span>
              {({
                Overview: "▦",
                "All Leads": "☷",
                "Hot Leads": "🔥",
                Analytics: "◫",
              })[item]}
            </span>
            {item}
          </button>
        ))}

        <p className="nav-label second-label">SYSTEM</p>

        <button
          type="button"
          className={`nav-item ${active === "Settings" ? "active" : ""}`}
          onClick={() => handleNavigation("Settings")}
        >
          <span>⚙</span>
          Settings
        </button>

        <div className="sidebar-bottom">
          <div className="ai-status">
            <span className="status-dot" />
            AI Engine Active
          </div>

          <div className="profile">
            <div className="avatar">TM</div>
            <div>
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
            <span className="more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <span className="live-status">
              <i />
              System Operational
            </span>
            <button type="button" className="icon-button">⌕</button>
            <div className="top-avatar">TM</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">AI LEAD MANAGEMENT SYSTEM</p>
              <h1>
                {active === "Overview" ? "Dashboard Overview" : active}
              </h1>
              <p className="subtitle">
                Track, qualify and manage your business leads with AI.
              </p>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={() =>
                window.open(
                  "http://localhost:5678/form/25e72b13-4d43-4f1c-88a8-837c3bb19fa7",
                  "_blank"
                )
              }
            >
              ＋ Add New Lead
            </button>
          </div>

          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <span className={`stat-icon ${stat.color}`}>
                    {stat.icon}
                  </span>
                </div>

                <div className="stat-bottom">
                  <strong>{stat.value}</strong>
                  <span className="change">{stat.change}</span>
                </div>

                <small>Live data from CRM</small>
              </div>
            ))}
          </div>

          <div className="middle-grid">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Lead Activity</h3>
                  <p>Lead acquisition overview</p>
                </div>
                <select defaultValue="7 days">
                  <option>7 days</option>
                  <option>30 days</option>
                </select>
              </div>

              <div className="chart">
                <div className="chart-y">
                  <span>100</span>
                  <span>75</span>
                  <span>50</span>
                  <span>25</span>
                  <span>0</span>
                </div>

                <div className="chart-area">
                  {[35, 55, 42, 72, 58, 85, 68].map((height, i) => (
                    <div className="chart-column" key={i}>
                      <div style={{ height: `${height}%` }} />
                      <span>
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel distribution-panel">
              <div className="panel-heading">
                <div>
                  <h3>Lead Distribution</h3>
                  <p>Qualification breakdown</p>
                </div>
                <span className="dots">···</span>
              </div>

              <div className="donut">
                <div>
                  <strong>{leads.length}</strong>
                  <small>Total Leads</small>
                </div>
              </div>

              <div className="legend">
                <span>
                  <i className="hot-dot" />
                  Hot
                  <b>{stats[1].value}</b>
                </span>
                <span>
                  <i className="warm-dot" />
                  Warm
                  <b>{stats[2].value}</b>
                </span>
                <span>
                  <i className="cold-dot" />
                  Cold
                  <b>{stats[3].value}</b>
                </span>
              </div>
            </div>
          </div>

          <div className="panel leads-panel">
            <div className="panel-heading leads-heading">
              <div>
                <h3>Recent Leads</h3>
                <p>Manage and monitor your latest prospects</p>
              </div>

              <button
                type="button"
                className="outline-button"
                onClick={() => handleNavigation("All Leads")}
              >
                View All Leads →
              </button>
            </div>

            <div className="table-controls">
              <input
                type="text"
                placeholder="⌕  Search company or contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <div className="filters">
                {["All", "Hot", "Warm", "Cold"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setFilter(item)}
                    className={filter === item ? "selected" : ""}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>LEAD SCORE</th>
                    <th>CATEGORY</th>
                    <th>BUDGET</th>
                    <th>DATE ADDED</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="empty">
                        Loading leads...
                      </td>
                    </tr>
                  ) : (
                    <>
                      {filteredLeads.map((lead, index) => (
                        <tr
                          key={lead.id || `${lead.company}-${index}`}
                          onClick={() => setSelectedLead(lead)}
                          style={{ cursor: "pointer" }}
                          title="Click to view lead details"
                        >
                          <td>
                            <strong>{lead.company}</strong>
                            <small>{lead.name}</small>
                          </td>

                          <td>
                            <div className="score-cell">
                              <strong>{lead.score}</strong>
                              <div className="score-track">
                                <i
                                  style={{
                                    width: `${Math.min(lead.score, 100)}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`category ${lead.category.toLowerCase()}`}
                            >
                              {lead.category}
                            </span>
                          </td>

                          <td>{lead.budget}</td>
                          <td>{lead.date}</td>
                          <td>···</td>
                        </tr>
                      ))}

                      {filteredLeads.length === 0 && (
                        <tr>
                          <td colSpan="6" className="empty">
                            No leads found.
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing {filteredLeads.length} of {leads.length} leads
              <span>Updated just now</span>
            </div>
          </div>

          <footer>
            © 2026 LeadFlow AI · AI Lead Qualification Pro
            <span>Built for smarter business growth.</span>
          </footer>
        </section>
      </main>

      {selectedLead && (
        <div
          onClick={() => setSelectedLead(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(3, 8, 20, 0.78)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="lead-detail-title"
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "min(680px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#111b2e",
              color: "#e7edf8",
              border: "1px solid rgba(148, 163, 184, 0.22)",
              borderRadius: "18px",
              padding: "26px",
              boxShadow: "0 24px 80px rgba(0, 0, 0, 0.45)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "flex-start" }}>
              <div>
                <p style={{ color: "#60a5fa", fontSize: "11px", fontWeight: 700, letterSpacing: "1.5px", margin: "0 0 8px" }}>
                  LEAD PROFILE
                </p>
                <h2 id="lead-detail-title" style={{ margin: 0, fontSize: "24px" }}>
                  {selectedLead.company}
                </h2>
                <p style={{ color: "#94a3b8", margin: "6px 0 0" }}>
                  {selectedLead.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                aria-label="Close lead details"
                style={{
                  background: "#1e293b",
                  color: "#e7edf8",
                  border: 0,
                  borderRadius: "9px",
                  width: "36px",
                  height: "36px",
                  fontSize: "22px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "12px", margin: "22px 0" }}>
              {[
                ["Lead score", selectedLead.score],
                ["Category", selectedLead.category],
                ["Budget", selectedLead.budget],
                ["Timeline", selectedLead.timeline || "Not specified"],
              ].map(([label, value]) => (
                <div key={label} style={{ background: "#1a2740", borderRadius: "12px", padding: "14px" }}>
                  <small style={{ display: "block", color: "#94a3b8", marginBottom: "7px" }}>
                    {label}
                  </small>
                  <strong style={{ fontSize: "17px" }}>{value}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px", marginBottom: "18px" }}>
              <div>
                <small style={{ color: "#94a3b8" }}>Email</small>
                <p style={{ margin: "5px 0 0", overflowWrap: "anywhere" }}>
                  {selectedLead.email || "N/A"}
                </p>
              </div>

              <div>
                <small style={{ color: "#94a3b8" }}>Date added</small>
                <p style={{ margin: "5px 0 0" }}>{selectedLead.date}</p>
              </div>

              <div>
                <small style={{ color: "#94a3b8" }}>Next action</small>
                <p style={{ margin: "5px 0 0" }}>
                  {selectedLead.next_action || "Not specified"}
                </p>
              </div>
            </div>

            <div style={{ background: "#1a2740", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "15px" }}>
                Requirement
              </h3>
              <p style={{ margin: 0, color: "#cbd5e1", lineHeight: 1.6 }}>
                {selectedLead.requirement || selectedLead.reason || "No requirement provided."}
              </p>
            </div>

            <div style={{ background: "rgba(37, 99, 235, 0.12)", border: "1px solid rgba(96, 165, 250, 0.25)", borderRadius: "12px", padding: "16px", marginBottom: "14px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "15px", color: "#93c5fd" }}>
                AI Summary
              </h3>
              <p style={{ margin: 0, color: "#dbeafe", lineHeight: 1.6 }}>
                {selectedLead.ai_summary || "AI summary not available for this lead."}
              </p>
            </div>

            <div style={{ background: "rgba(16, 185, 129, 0.10)", border: "1px solid rgba(52, 211, 153, 0.22)", borderRadius: "12px", padding: "16px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "15px", color: "#6ee7b7" }}>
                AI Recommendation
              </h3>
              <p style={{ margin: 0, color: "#d1fae5", lineHeight: 1.6 }}>
                {selectedLead.ai_recommendation || "AI recommendation not available for this lead."}
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
