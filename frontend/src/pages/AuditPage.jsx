import { useEffect, useState } from "react";
import API from "../services/api";
import { Activity, User, Globe, Clock, ArrowDownUp } from "lucide-react";
import "../styles/Audit.css";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("desc"); // desc = newest first

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/audit");
      setLogs(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // SORT LOGS
  const sortedLogs = [...logs].sort((a, b) => {
    return sort === "desc"
      ? new Date(b.created_at) - new Date(a.created_at)
      : new Date(a.created_at) - new Date(b.created_at);
  });

  return (
    <div className="audit-page">

      {/* HEADER */}
      <div className="audit-header">
        <div>
          <h1>Audit Logs</h1>
          <p>System activity tracking</p>
        </div>

        <div className="audit-icon">
          <Activity />
        </div>
      </div>

      {/* TOOLBAR */}
      <div className="audit-toolbar">
        <button
          onClick={() => setSort(sort === "desc" ? "asc" : "desc")}
          className="sort-btn"
        >
          <ArrowDownUp size={16} />
          {sort === "desc" ? "Newest → Oldest" : "Oldest → Newest"}
        </button>
      </div>

      {/* TABLE */}
      <div className="audit-card">

        {loading ? (
          <div className="state">Loading logs...</div>
        ) : sortedLogs.length === 0 ? (
          <div className="state">No logs found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Action</th>
                <th>User</th>
                <th>IP</th>
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {sortedLogs.map((log) => (
                <tr key={log.id}>
                  <td>#{log.id}</td>

                  <td>
                    <span className="badge">
                      {log.action}
                    </span>
                  </td>

                  <td>
                    <User size={14} /> {log.user_id}
                  </td>

                  <td>
                    <Globe size={14} /> {log.ip_address}
                  </td>

                  <td>
                    <Clock size={14} />{" "}
                    {log.created_at?.split("T")[0]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}