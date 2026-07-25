import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      //  form-data format
      const formData = new URLSearchParams();

      formData.append("username", username);
      formData.append("password", password);

      const res = await API.post("/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      console.log("SUCCESS:", res.data);

      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("role", res.data.role);
      setMsg("Login success ✅");

      navigate("/dashboard");

    } catch (err) {
      console.log("ERROR:", err.response?.data);
      setMsg("Login failed ❌");
    }
  };

  return (
    <div className="container">
      <form onSubmit={handleLogin} className="box">

        <h2>Login</h2>

        <input
          type="email"
          autoComplete="off"
          name="fake-email"
          placeholder="email"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
       />

        <input
          type="password"
          autoComplete="new-password"
          placeholder="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
       />

        <button>Login</button>

        <p>{msg}</p>

      </form>
    </div>
  );
}

export default Login;