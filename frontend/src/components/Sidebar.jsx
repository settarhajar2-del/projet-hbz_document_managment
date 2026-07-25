import { useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    navigate("/", { replace: true });
  };

  return (
    <div
      style={{
        width: "260px",
        background: "white",
        padding: "20px",
        borderRight: "1px solid #eee",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <h2 style={{ color: "#6a5af9" }}>HBZ System</h2>

      {/* MENU */}
      <div style={{ marginTop: "30px", flex: 1 }}>
        
        <p onClick={() => navigate("/dashboard")} style={itemStyle}>
          Dashboard
        </p>

        {role === "user" && (
          <>
            <p onClick={() => navigate("/upload")} style={itemStyle}>
              Upload Documents
            </p>

            <p onClick={() => navigate("/search")} style={itemStyle}>
              Search AI
            </p>

            <p onClick={() => navigate("/chat")} style={itemStyle}>
              AI Chat
            </p>

            <p onClick={() => navigate("/history")} style={itemStyle}>
              History
            </p>

            <p onClick={() => navigate("/my-documents")} style={itemStyle}>
              My Documents
            </p>
          </>
        )}

        {role === "admin" && (
          <>
            <p onClick={() => navigate("/users")} style={itemStyle}>
              Users Management
            </p>

            <p onClick={() => navigate("/documents")} style={itemStyle}>
              Documents Management
            </p>

            <p onClick={() => navigate("/logs")} style={itemStyle}>
              Audit Logs
            </p>

            <p onClick={() => navigate("/security")} style={itemStyle}>
              Security Monitor
            </p>

            <p onClick={() => navigate("/settings")} style={itemStyle}>
              Settings
            </p>
          </>
        )}
      </div>

      {/* LOGOUT */}
      <div>
        <p onClick={handleLogout} style={logoutStyle}>
           Logout
        </p>
      </div>
    </div>
  );
}

const itemStyle = {
  padding: "12px",
  cursor: "pointer",
  borderRadius: "10px",
  marginBottom: "8px",
  transition: "0.3s",
};

const logoutStyle = {
  padding: "12px",
  cursor: "pointer",
  borderRadius: "10px",
  marginTop: "10px",
  background: "#fee2e2",
  color: "#dc2626",
  fontWeight: "600",
  textAlign: "center",
};

export default Sidebar;