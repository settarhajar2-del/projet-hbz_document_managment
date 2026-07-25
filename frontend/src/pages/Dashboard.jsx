import React, { useState, useEffect } from "react";
import {
  Upload,
  FileText,
  History,
  Activity,
  RefreshCw,
  ShieldAlert,
  Users,
  FolderOpen,
  MessageSquare,
  Search
} from "lucide-react";

const Navbar = () => <nav style={styles.nav}></nav>;

function Dashboard() {
  const [data, setData] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token") || "";

      const meResponse = await fetch("http://localhost:8000/me", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!meResponse.ok) throw new Error("Unable to fetch user");
      const meData = await meResponse.json();
      setRole(meData.role);

      const endpoint =
        meData.role === "admin"
          ? "http://localhost:8000/dashboard/admin"
          : "http://localhost:8000/dashboard/user";

      const response = await fetch(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("Connection error:", err);

      setError(
        "Unable to reach backend. Make sure your FastAPI server is running on port 8000."
      );

      setData({
        uploads: 0,
        documents: 0,
        history: 0,
        ai_status: "Offline",
        threats: 0,
        users_count: 0,
        activity: ["Server disconnected"],
        analytics: {
          labels: ["M", "T", "W", "T", "F"],
          uploads: [0, 0, 0, 0, 0],
          history: [0, 0, 0, 0, 0]
        }
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading)
    return (
      <div style={styles.container}>
        <p style={{ padding: 25 }}>Loading...</p>
      </div>
    );

  return (
    <div style={styles.container}>
      <div style={styles.main}>
        <Navbar />

        <div style={styles.content}>
          {error && <div style={styles.errorBanner}>{error}</div>}

          <div style={styles.header}>
            <h1 style={styles.title}>
              {role === "admin" ? "Admin Overview" : "My Space"}
            </h1>

            <button onClick={fetchData} style={styles.refreshBtn}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {data && role === "admin" && <AdminOverview data={data} />}
          {data && role !== "admin" && <UserView data={data} />}
        </div>
      </div>
    </div>
  );
}

// ---------- ADMIN VIEW ----------
function AdminOverview({ data }) {
  return (
    <>
      <div style={styles.grid}>
        <Card icon={<Users />} title="Users" value={data.users_count} color="#e0f2fe" />
        <Card icon={<FileText />} title="Total Documents" value={data.documents} color="#f1f5f9" />
        <Card icon={<ShieldAlert />} title="Detected Threats" value={data.threats} color="#fee2e2" />
        <Card icon={<Activity />} title="AI Status" value={data.ai_status} color="#ecfdf5" />
      </div>

      <div style={styles.bottom}>
        <div style={styles.panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3>System Activity Overview</h3>

            <div
              style={{
                ...styles.badge,
                background: (data.threats || 0) > 0 ? "#fee2e2" : "#dcfce7",
                color: (data.threats || 0) > 0 ? "#991b1b" : "#166534"
              }}
            >
              <ShieldAlert size={14} /> {data.threats || 0} threats
            </div>
          </div>

          <div style={styles.chartContainer}>
            {data.analytics.labels.map((label, index) => (
              <div key={index} style={styles.metricRow}>
                <span style={styles.metricLabel}>{label}</span>
                <div style={styles.barWrapper}>
                  <div
                    style={{
                      ...styles.bar,
                      width: `${(data.analytics.uploads[index] / 10) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.panel}>
          <h3>Recent Logs (All Users)</h3>
          <div style={styles.activity}>
            {data.activity.map((act, i) => (
              <p key={i}>• {act}</p>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ---------- USER VIEW ----------
function UserView({ data }) {
  return (
    <>
      <div style={styles.gridUser}>
        <Card icon={<Upload />} title="My Uploads" value={data.uploads} color="#e0f2fe" />
        <Card icon={<FolderOpen />} title="My Documents" value={data.documents} color="#f1f5f9" />
        <Card icon={<History />} title="History" value={data.history} color="#fff7ed" />
      </div>

      <div style={styles.bottomUser}>
        <div style={styles.panel}>
          <h3>
            <MessageSquare size={16} style={{ verticalAlign: "middle" }} /> My Recent Activity
          </h3>

          <div style={styles.activity}>
            {data.activity.map((act, i) => (
              <p key={i}>• {act}</p>
            ))}
          </div>
        </div>

        <div style={styles.panelAction}>
          <Search size={28} color="#3b82f6" />
          <h4 style={{ margin: "10px 0 5px" }}>AI Search</h4>
          <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
            Query your documents using the intelligent assistant.
          </p>
        </div>
      </div>
    </>
  );
}

function Card({ icon, title, value, color }) {
  return (
    <div style={{ ...styles.card, background: color }}>
      <div style={styles.icon}>{icon}</div>
      <h4 style={{ margin: 0, color: "#475569" }}>{title}</h4>
      <h2 style={{ margin: "5px 0", fontSize: "22px" }}>{value}</h2>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "#f8fafc",
    fontFamily: "sans-serif"
  },
  main: { flex: 1, display: "flex", flexDirection: "column" },
  nav: {
    padding: "15px 25px",
    background: "white",
    borderBottom: "1px solid #e2e8f0",
    fontWeight: "bold"
  },
  content: { padding: "25px", overflowY: "auto" },
  header: {
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: { fontSize: "28px", margin: 0 },
  refreshBtn: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    cursor: "pointer",
    background: "white",
    display: "flex",
    alignItems: "center",
    gap: "5px"
  },
  errorBanner: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "14px"
  },
  grid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "15px" },
  gridUser: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px" },
  card: {
    padding: "18px",
    borderRadius: "14px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
  },
  icon: { marginBottom: "10px" },
  bottom: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "20px",
    marginTop: "25px"
  },
  bottomUser: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "20px",
    marginTop: "25px"
  },
  panel: {
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    border: "1px solid #e2e8f0"
  },
  panelAction: {
    background: "white",
    padding: "20px",
    borderRadius: "14px",
    border: "1px solid #e2e8f0",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  },
  chartContainer: { marginTop: "20px" },
  metricRow: {
    display: "flex",
    alignItems: "center",
    marginBottom: "10px"
  },
  metricLabel: { width: "50px", fontSize: "12px" },
  barWrapper: {
    flex: 1,
    height: "12px",
    background: "#f1f5f9",
    borderRadius: "6px"
  },
  bar: {
    height: "100%",
    background: "#3b82f6",
    borderRadius: "6px"
  },
  badge: {
    padding: "4px 8px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    gap: "4px"
  },
  activity: {
    marginTop: "10px",
    fontSize: "14px",
    color: "#475569",
    lineHeight: "2"
  }
};

export default Dashboard;