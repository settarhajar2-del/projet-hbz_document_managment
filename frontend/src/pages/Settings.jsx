import { useState, useEffect } from "react";
import API from "../services/api";
import "../styles/settings.css";

function Settings() {
  const [model, setModel] = useState("llama3");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [customModel, setCustomModel] = useState("");
  const [expiry, setExpiry] = useState(30);
  const [rateLimit, setRateLimit] = useState(5);
  const [blockLimit, setBlockLimit] = useState(3);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [ollamaStatus, setOllamaStatus] = useState("En ligne");
  const [toast, setToast] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await API.get("/settings");

      setModel(res.data.model);
      setOllamaUrl(res.data.ollama_url);
      setExpiry(res.data.token_expiry);
      setRateLimit(res.data.rate_limit);
      setBlockLimit(res.data.block_limit);
    } catch (err) {
      console.log(err);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const testOllama = async () => {
    setOllamaStatus("Test...");
    try {
      await API.get("/settings/test-ollama");
      setOllamaStatus("En ligne");
      showToast("Ollama connecté ✅");
    } catch {
      setOllamaStatus("Hors ligne");
      showToast("Ollama inaccessible ❌");
    }
  };

  const saveSettings = async (section) => {
    try {
      await API.post("/settings", {
        model: model === "custom" ? customModel : model,
        ollama_url: ollamaUrl,
        token_expiry: expiry,
        rate_limit: rateLimit,
        block_limit: blockLimit,
      });

      showToast(`${section} sauvegardé ✅`);
    } catch {
      showToast("Erreur sauvegarde ❌");
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Configuration du système HBZ</p>
      </div>

      {/* Modèle IA */}
      <div className="settings-card">
        <h3>Modèle IA</h3>

        <div className="settings-row">
          <div>
            <span>Modèle actif</span>
            <small>Ollama — local inference</small>
          </div>

          <select value={model} onChange={(e) => setModel(e.target.value)}>
            <option value="llama3">llama3</option>
            <option value="mistral">mistral</option>
            <option value="gemma">gemma</option>
            <option value="phi3">phi3</option>
            <option value="custom">custom...</option>
          </select>
        </div>

        {model === "custom" && (
          <div className="settings-row">
            <span>Nom du modèle</span>
            <input
              value={customModel}
              onChange={(e) => setCustomModel(e.target.value)}
              placeholder="ex: llama3:8b"
            />
          </div>
        )}

        <div className="settings-row">
          <div>
            <span>Ollama URL</span>
            <small>Endpoint local</small>
          </div>

          <input
            value={ollamaUrl}
            onChange={(e) => setOllamaUrl(e.target.value)}
          />
        </div>

        <div className="settings-row">
          <span>Statut</span>
          <span
            className={`badge ${
              ollamaStatus === "En ligne" ? "badge-ok" : "badge-off"
            }`}
          >
            {ollamaStatus}
          </span>
        </div>

        <div className="settings-actions">
          <button onClick={testOllama}>Tester</button>
          <button onClick={() => saveSettings("Modèle")}>
            Sauvegarder
          </button>
        </div>
      </div>

      {/* Sécurité */}
      <div className="settings-card">
        <h3>Sécurité & API</h3>

        <div className="settings-row">
          <div>
            <span>Expiration token</span>
            <small>Durée access token</small>
          </div>

          <div className="slider-wrap">
            <input
              type="range"
              min="15"
              max="120"
              step="15"
              value={expiry}
              onChange={(e) => setExpiry(+e.target.value)}
            />
            <span>{expiry}min</span>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <span>Rate limiting</span>
            <small>Tentatives login / minute</small>
          </div>

          <div className="slider-wrap">
            <input
              type="range"
              min="3"
              max="10"
              step="1"
              value={rateLimit}
              onChange={(e) => setRateLimit(+e.target.value)}
            />
            <span>{rateLimit}</span>
          </div>
        </div>

        <div className="settings-row">
          <div>
            <span>Blocage compte</span>
            <small>Après N tentatives échouées</small>
          </div>

          <div className="slider-wrap">
            <input
              type="range"
              min="3"
              max="10"
              step="1"
              value={blockLimit}
              onChange={(e) => setBlockLimit(+e.target.value)}
            />
            <span>{blockLimit}</span>
          </div>
        </div>

        <div className="settings-actions">
          <button onClick={() => saveSettings("Sécurité")}>
            Sauvegarder
          </button>
        </div>
      </div>

      {/* Interface */}
      <div className="settings-card">
        <h3>Interface</h3>

        <div className="settings-row">
          <div>
            <span>Thème sombre</span>
            <small>Dark / Light mode</small>
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
            />
            <span className="slider-t" />
          </label>
        </div>

        <div className="settings-row">
          <div>
            <span>Notifications</span>
            <small>Alertes système</small>
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
            />
            <span className="slider-t" />
          </label>
        </div>
      </div>

      {/* Zone dangereuse */}
      <div className="settings-card danger-zone">
        <h3>Zone dangereuse</h3>

        <div className="settings-row">
          <div>
            <span>Vider les logs</span>
            <small>Supprimer tous les audit logs</small>
          </div>

          <button
            className="btn-danger"
            onClick={() => showToast("Logs supprimés")}
          >
            Vider
          </button>
        </div>

        <div className="settings-row">
          <div>
            <span>Réinitialiser système</span>
            <small>Remettre à zéro les paramètres</small>
          </div>

          <button
            className="btn-danger"
            onClick={() => showToast("Système réinitialisé")}
          >
            Reset
          </button>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default Settings;