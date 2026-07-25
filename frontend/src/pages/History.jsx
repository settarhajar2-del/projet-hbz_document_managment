import { useEffect, useState } from "react";
import API from "../services/api";
import { History, FileText, Calendar, Clock } from "lucide-react";
import "../styles/History.css";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const res = await API.get("/history");
      setHistory(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="history-container">

      <div className="history-header">
        <History />
        <div>
          <h2>Activity History</h2>
          <p>All your searches and actions</p>
        </div>
      </div>

      <div className="history-card">

        {loading ? (
          <div className="loading">Loading...</div>
        ) : history.length === 0 ? (
          <div className="empty">No history found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>File</th>
                <th>Date</th>
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td><FileText size={16}/> {item.name}</td>
                  <td><Calendar size={16}/> {item.date}</td>
                  <td><Clock size={16}/> {item.time}</td>
                </tr>
              ))}
            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}