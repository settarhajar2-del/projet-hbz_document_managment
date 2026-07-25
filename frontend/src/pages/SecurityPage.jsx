import { useEffect, useState } from "react";
import API from "../services/api";
import { AlertTriangle, Globe, Clock, RefreshCw, User, Activity, TrendingUp } from "lucide-react";

export default function SecurityPage() {

 // STATE
 const [logs, setLogs] = useState([]);
 const [alerts, setAlerts] = useState([]);
 const [stats, setStats] = useState(null);
 const [loading, setLoading] = useState(true);
 const [blacklistIp, setBlacklistIp] = useState("");
 const [blacklistedIps, setBlacklistedIps] = useState([]);
 const [behavior, setBehavior] = useState([]);
 const [thresholds, setThresholds] = useState(null);
 const [activeTab, setActiveTab] = useState("ids");
 const [showAllAlerts, setShowAllAlerts] = useState(false);
 const [showAllLogs, setShowAllLogs] = useState(false);

 // LOAD DATA
 const loadData = async () => {
   try {
     setLoading(true);
     const [logsRes, alertsRes, statsRes, behaviorRes, thresholdsRes, blacklistRes] = await Promise.all([
       API.get("/security/logs"),
       API.get("/security/alerts"),
       API.get("/security/stats"),
       API.get("/security/behavior"),
       API.get("/security/thresholds"),
       API.get("/security/blacklist"),
     ]);
     setLogs(logsRes.data);
     setAlerts(alertsRes.data);
     setStats(statsRes.data);
     setBehavior(behaviorRes.data);
     setThresholds(thresholdsRes.data);
     setBlacklistedIps(blacklistRes.data.ips || []);
   } catch (err) {
     console.log(err);
   } finally {
     setLoading(false);
   }
 };

 useEffect(() => { loadData(); }, []);


 // ACTIONS
 const resolveAlert = async (id) => {
   await API.patch(`/security/alerts/${id}/resolve`);
   loadData();
 };

 const resolveAllAlerts = async (alertsList) => {
   for (const a of alertsList) {
     await API.patch(`/security/alerts/${a.id}/resolve`);
   }
   loadData();
 };

 const addToBlacklist = async () => {
   if (!blacklistIp.trim()) return;
   await API.post(`/security/blacklist/${blacklistIp}`);
   setBlacklistIp("");
   loadData();
 };

 const removeFromBlacklist = async (ip) => {
   await API.delete(`/security/blacklist/${ip}`);
   loadData();
 };


 // HELPERS
 const severityColor = (s) => s === "high" ? "#fee2e2" : "#fef9c3";

 const getRiskColor = (score) => {
   if (score >= 80) return { bg: "#fee2e2", color: "#dc2626", label: "Critical" };
   if (score >= 60) return { bg: "#fef9c3", color: "#d97706", label: "Suspicious" };
   if (score >= 30) return { bg: "#fff7ed", color: "#ea580c", label: "Warning" };
   return { bg: "#dcfce7", color: "#16a34a", label: "Normal" };
 };

 const uebaAlerts = alerts.filter(a => !a.resolved && a.type === "UEBA_ANOMALY");
 const idsAlerts  = alerts.filter(a => !a.resolved && a.type !== "UEBA_ANOMALY");

 if (loading) return <div style={styles.center}>Chargement...</div>;

 // RENDER
 return (
   <div style={styles.page}>

     {/* ── HEADER ── */}
     <div style={styles.header}>
       <div>
         <h1 style={styles.title}>🛡️ Security Monitor</h1>
         <p style={styles.sub}>IDS + UEBA + Honeypot — Détection d'intrusions et analyse comportementale</p>
       </div>
       <button onClick={loadData} style={styles.refreshBtn}>
         <RefreshCw size={16} /> Refresh
       </button>
     </div>


     {/* ── STATS ── */}
     {stats && (
       <div style={styles.statsGrid}>
         <StatCard label="Total Requests"     value={stats.total_requests}                                       color="#e0f2fe" />
         <StatCard label="Suspicious"         value={stats.suspicious_requests}                                  color="#fee2e2" />
         <StatCard label="Active Alerts"      value={stats.active_alerts}                                        color="#fef9c3" />
         <StatCard label="High Severity"      value={stats.high_severity}                                        color="#fce7f3" />
         <StatCard label="Blacklisted IPs"    value={stats.blacklisted_ips}                                      color="#f1f5f9" />
         <StatCard label="Honeypot Triggered" value={alerts.filter(a => a.type === "HONEYPOT_TRIGGERED").length} color="#fef3c7" />
         <StatCard label="Users Monitored"    value={behavior.length}                                            color="#dcfce7" />
       </div>
     )}


     {/* ── TABS ── */}
     <div style={styles.tabs}>
       <button
         onClick={() => setActiveTab("ids")}
         style={{ ...styles.tab, ...(activeTab === "ids" ? styles.tabActive : {}) }}
       >
         🛡️ IDS — Réseau
         {idsAlerts.length > 0 && <span style={styles.tabBadge}>{idsAlerts.length}</span>}
       </button>
       <button
         onClick={() => setActiveTab("ueba")}
         style={{ ...styles.tab, ...(activeTab === "ueba" ? styles.tabActive : {}) }}
       >
         👤 UEBA — Comportement
         {uebaAlerts.length > 0 && <span style={styles.tabBadge}>{uebaAlerts.length}</span>}
       </button>
     </div>



     {/* TAB IDS                             */}

     {activeTab === "ids" && (
       <>

         {/* Alertes IDS */}
         <div style={styles.section}>
           <h2 style={styles.sectionTitle}>
             <AlertTriangle size={18} /> Alertes IDS ({idsAlerts.length})
           </h2>

           {idsAlerts.length === 0 ? (
             <p style={styles.empty}>✅ Aucune alerte active</p>
           ) : (
             <>
               {(showAllAlerts ? idsAlerts : idsAlerts.slice(0, 5)).map(alert => (
                 <div key={alert.id} style={{ ...styles.alertRow, background: severityColor(alert.severity) }}>
                   <div>
                     <strong>{alert.type}</strong>
                     <p style={styles.alertMsg}>{alert.message}</p>
                     <small style={styles.time}>{alert.created_at?.split("T")[0]}</small>
                   </div>
                   <button onClick={() => resolveAlert(alert.id)} style={styles.resolveBtn}>
                     ✓ Resolve
                   </button>
                 </div>
               ))}

               {/* Show more */}
               {idsAlerts.length > 5 && (
                 <button
                   onClick={() => setShowAllAlerts(!showAllAlerts)}
                   style={styles.showMoreBtn}
                 >
                   {showAllAlerts ? "▲ Show less" : `▼ Show all (${idsAlerts.length})`}
                 </button>
               )}

               {/* Resolve all */}
               {idsAlerts.length > 1 && (
                 <button
                   onClick={() => resolveAllAlerts(idsAlerts)}
                   style={styles.resolveAllBtn}
                 >
                   ✓ Resolve All ({idsAlerts.length})
                 </button>
               )}
             </>
           )}
         </div>


         {/* IP Blacklist */}
         <div style={styles.section}>
           <h2 style={styles.sectionTitle}>🚫 IP Blacklist</h2>

           {/* Ajouter IP */}
           <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
             <input
               value={blacklistIp}
               onChange={(e) => setBlacklistIp(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && addToBlacklist()}
               placeholder="ex: 192.168.1.1"
               style={styles.input}
             />
             <button onClick={addToBlacklist} style={styles.refreshBtn}>
               + Blacklist IP
             </button>
           </div>

           <div style={styles.infoBox}>
             ⚠️ Blacklist volatile (in-memory) — persistance en base de données requise en production.
           </div>

           {/* Liste IPs avec unblacklist */}
           {blacklistedIps.length === 0 ? (
             <p style={styles.empty}>Aucune IP blacklistée</p>
           ) : (
             blacklistedIps.map(ip => (
               <div key={ip} style={styles.ipRow}>
                 <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                   <span style={styles.ipBadge}>🚫 {ip}</span>
                   <span style={styles.ipStatus}>Blacklistée</span>
                 </div>
                 <button
                   onClick={() => removeFromBlacklist(ip)}
                   style={styles.unblackBtn}
                 >
                   ✓ Unblacklist
                 </button>
               </div>
             ))
           )}
         </div>


         {/* Network Logs */}
         <div style={styles.section}>
           <h2 style={styles.sectionTitle}>
             <Globe size={18} /> Network Logs ({logs.length})
           </h2>

           <table style={styles.table}>
             <thead>
               <tr style={styles.thead}>
                 <th style={styles.th}>IP</th>
                 <th style={styles.th}>Path</th>
                 <th style={styles.th}>Protocol</th>
                 <th style={styles.th}>Threat</th>
                 <th style={styles.th}>Time</th>
               </tr>
             </thead>
             <tbody>
               {logs.length === 0 ? (
                 <tr>
                   <td colSpan="5" style={styles.empty}>Aucun log pour le moment</td>
                 </tr>
               ) : (
                 (showAllLogs ? logs : logs.slice(0, 5)).map(log => (
                   <tr key={log.id} style={log.suspicious ? styles.suspiciousRow : {}}>
                     <td style={styles.td}>{log.source_ip}</td>
                     <td style={styles.td}>{log.path}</td>
                     <td style={styles.td}>{log.protocol}</td>
                     <td style={styles.td}>
                       {log.reason
                         ? <span style={styles.threatBadge}>{log.reason}</span>
                         : "—"}
                     </td>
                     <td style={styles.td}>
                       <Clock size={12} /> {log.created_at?.split("T")[0]}
                     </td>
                   </tr>
                 ))
               )}
             </tbody>
           </table>

           {/* Show more logs */}
           {logs.length > 5 && (
             <button
               onClick={() => setShowAllLogs(!showAllLogs)}
               style={styles.showMoreBtn}
             >
               {showAllLogs ? "▲ Show less" : `▼ Show all logs (${logs.length})`}
             </button>
           )}
         </div>

       </>
     )}

     {/* TAB UEBA                            */}
     {activeTab === "ueba" && (
       <>

         {/* Alertes comportementales */}
         {uebaAlerts.length > 0 && (
           <div style={styles.section}>
             <h2 style={styles.sectionTitle}>
               <AlertTriangle size={18} color="#d97706" /> Alertes Comportementales ({uebaAlerts.length})
             </h2>
             {uebaAlerts.map(alert => (
               <div key={alert.id} style={{ ...styles.alertRow, background: severityColor(alert.severity) }}>
                 <div>
                   <strong>🧠 {alert.type}</strong>
                   <p style={styles.alertMsg}>{alert.message}</p>
                   <small style={styles.time}>{alert.created_at?.split("T")[0]}</small>
                 </div>
                 <button onClick={() => resolveAlert(alert.id)} style={styles.resolveBtn}>
                   ✓ Resolve
                 </button>
               </div>
             ))}

             {uebaAlerts.length > 1 && (
               <button
                 onClick={() => resolveAllAlerts(uebaAlerts)}
                 style={styles.resolveAllBtn}
               >
                 ✓ Resolve All ({uebaAlerts.length})
               </button>
             )}
           </div>
         )}


         {/* Profils de risque */}
         <div style={styles.section}>
           <h2 style={styles.sectionTitle}>
             <Activity size={18} /> Profils de risque utilisateurs
           </h2>

           {behavior.length === 0 ? (
             <p style={styles.empty}>
               Aucune activité enregistrée — les données apparaissent après login / upload / search
             </p>
           ) : (
             <table style={styles.table}>
               <thead>
                 <tr style={styles.thead}>
                   <th style={styles.th}>User ID</th>
                   <th style={styles.th}>Risk Score</th>
                   <th style={styles.th}>Status</th>
                   <th style={styles.th}>Logins</th>
                   <th style={styles.th}>Uploads</th>
                   <th style={styles.th}>Downloads</th>
                   <th style={styles.th}>Searches</th>
                   <th style={styles.th}>Last Seen</th>
                 </tr>
               </thead>
               <tbody>
                 {behavior.map(u => {
                   const risk = getRiskColor(u.risk_score);
                   return (
                     <tr key={u.user_id}>
                       <td style={styles.td}>
                         <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                           <User size={14} /> #{u.user_id}
                         </div>
                       </td>
                       <td style={styles.td}>
                         <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                           <div style={styles.riskBarBg}>
                             <div style={{
                               ...styles.riskBarFill,
                               width: `${u.risk_score}%`,
                               background: risk.color
                             }} />
                           </div>
                           <span style={{ fontWeight: "700", color: risk.color }}>
                             {u.risk_score}
                           </span>
                         </div>
                       </td>
                       <td style={styles.td}>
                         <span style={{
                           background: risk.bg,
                           color: risk.color,
                           padding: "3px 10px",
                           borderRadius: "20px",
                           fontSize: "12px",
                           fontWeight: "600"
                         }}>
                           {risk.label}
                         </span>
                       </td>
                       <td style={styles.td}>{u.logins_today}</td>
                       <td style={styles.td}>{u.uploads_today}</td>
                       <td style={styles.td}>{u.downloads_today}</td>
                       <td style={styles.td}>{u.searches_today}</td>
                       <td style={styles.td}>
                         <Clock size={12} /> {u.last_seen?.split(" ")[0] || "—"}
                       </td>
                     </tr>
                   );
                 })}
               </tbody>
             </table>
           )}
         </div>


         {/* Seuils de détection */}
         <div style={styles.section}>
           <h2 style={styles.sectionTitle}>
             <TrendingUp size={18} /> Seuils de détection
             <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "400", marginLeft: "8px" }}>
               (chargés depuis le backend)
             </span>
           </h2>
           {thresholds ? (
             <div style={styles.seuilsGrid}>
               <SeuilCard label="Uploads/jour"    value={thresholds.uploads_per_day}                                  icon="📤" color="#e0f2fe" />
               <SeuilCard label="Downloads/jour"  value={thresholds.downloads_per_day}                                icon="📥" color="#fce7f3" />
               <SeuilCard label="Recherches/jour" value={thresholds.searches_per_day}                                 icon="🔍" color="#fff7ed" />
               <SeuilCard label="Logins/jour"     value={thresholds.logins_per_day}                                   icon="🔐" color="#dcfce7" />
               <SeuilCard label="Heure suspecte"  value={`${thresholds.night_hours[0]}h–${thresholds.night_hours[1]}h`} icon="🌙" color="#fef9c3" />
               <SeuilCard label="Score alerte"    value={`> ${thresholds.risk_alert_threshold}`}                      icon="🚨" color="#fee2e2" />
             </div>
           ) : (
             <p style={styles.empty}>Chargement des seuils...</p>
           )}
         </div>

       </>
     )}

   </div>
 );
}

// COMPOSANTS
function StatCard({ label, value, color }) {
 return (
   <div style={{ ...styles.statCard, background: color }}>
     <h3 style={styles.statValue}>{value}</h3>
     <p style={styles.statLabel}>{label}</p>
   </div>
 );
}

function SeuilCard({ label, value, icon, color }) {
 return (
   <div style={{ ...styles.seuilCard, background: color }}>
     <span style={{ fontSize: "22px" }}>{icon}</span>
     <p style={{ margin: "8px 0 4px", fontWeight: "700", fontSize: "20px" }}>{value}</p>
     <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{label}</p>
   </div>
 );
}

// STYLES
const styles = {
 page:          { padding: "25px", background: "#f8fafc", minHeight: "100vh" },
 center:        { display: "flex", justifyContent: "center", alignItems: "center", padding: "50px", fontSize: "16px", color: "#64748b" },
 header:        { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" },
 title:         { fontSize: "26px", fontWeight: "700", margin: 0 },
 sub:           { color: "#64748b", marginTop: "4px", fontSize: "14px" },
 refreshBtn:    { display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", background: "#6a5af9", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px" },

 statsGrid:     { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "12px", marginBottom: "20px" },
 statCard:      { padding: "16px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
 statValue:     { fontSize: "24px", fontWeight: "700", margin: 0 },
 statLabel:     { color: "#64748b", margin: "4px 0 0", fontSize: "11px" },

 tabs:          { display: "flex", gap: "8px", marginBottom: "20px" },
 tab:           { padding: "10px 20px", borderRadius: "8px", border: "2px solid #e2e8f0", background: "white", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#64748b", display: "flex", alignItems: "center", gap: "8px" },
 tabActive:     { background: "#6a5af9", color: "white", border: "2px solid #6a5af9" },
 tabBadge:      { background: "#dc2626", color: "white", borderRadius: "50%", padding: "0 6px", fontSize: "11px", fontWeight: "700" },

 section:       { background: "white", borderRadius: "12px", padding: "20px", marginBottom: "20px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" },
 sectionTitle:  { display: "flex", alignItems: "center", gap: "8px", fontSize: "16px", fontWeight: "600", margin: "0 0 15px 0" },

 alertRow:      { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", borderRadius: "8px", marginBottom: "8px" },
 alertMsg:      { margin: "4px 0", fontSize: "13px", color: "#475569" },
 time:          { color: "#94a3b8", fontSize: "12px" },
 resolveBtn:    { padding: "6px 14px", background: "#22c55e", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", whiteSpace: "nowrap" },
 resolveAllBtn: { width: "100%", padding: "8px", marginTop: "8px", background: "#dcfce7", border: "none", borderRadius: "6px", cursor: "pointer", color: "#16a34a", fontWeight: "600", fontSize: "13px" },
 showMoreBtn:   { width: "100%", padding: "8px", marginTop: "8px", background: "#f1f5f9", border: "none", borderRadius: "6px", cursor: "pointer", color: "#64748b", fontSize: "13px" },

 input:         { flex: 1, padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "14px" },
 infoBox:       { background: "#fef9c3", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", color: "#92400e", marginBottom: "12px" },
 empty:         { textAlign: "center", color: "#94a3b8", padding: "20px" },

 ipRow:         { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "#fff5f5", borderRadius: "8px", marginBottom: "8px" },
 ipBadge:       { color: "#dc2626", fontWeight: "600", fontSize: "14px" },
 ipStatus:      { background: "#fee2e2", color: "#dc2626", padding: "2px 8px", borderRadius: "20px", fontSize: "12px" },
 unblackBtn:    { padding: "6px 14px", background: "#22c55e", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "13px" },

 table:         { width: "100%", borderCollapse: "collapse" },
 thead:         { background: "#f1f5f9" },
 th:            { padding: "10px 12px", textAlign: "left", fontSize: "13px", fontWeight: "600", color: "#475569" },
 td:            { padding: "10px 12px", borderBottom: "1px solid #f1f5f9", fontSize: "13px" },
 suspiciousRow: { background: "#fff5f5" },
 threatBadge:   { background: "#fee2e2", color: "#dc2626", padding: "2px 8px", borderRadius: "4px", fontSize: "12px", fontWeight: "600" },

 riskBarBg:     { width: "80px", height: "8px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" },
 riskBarFill:   { height: "100%", borderRadius: "4px", transition: "width 0.3s" },

 seuilsGrid:    { display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "12px" },
 seuilCard:     { padding: "16px", borderRadius: "12px", textAlign: "center" },
};