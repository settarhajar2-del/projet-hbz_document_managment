import React, { useState } from "react";
import "../styles/Search.css";
import { Search, FileText, Loader2, BookOpen, X } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ================= SEARCH =================
  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://127.0.0.1:8000/search?q=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("error");

      const data = await res.json();
      setResults(data);
    } catch (err) {
      setError("❌ Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // ================= VIEW DOC =================
  const viewDoc = async (id) => {
    const token = localStorage.getItem("token");

    const res = await fetch(
      `http://127.0.0.1:8000/documents/${id}/view`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();
    alert(data.content); // later we upgrade to modal
  };

  // ================= DOWNLOAD DOC =================
  const downloadDoc = (id) => {
    const token = localStorage.getItem("token");

    window.open(
      `http://127.0.0.1:8000/documents/${id}/download`,
      "_blank"
    );
  };

  const clearSearch = () => {
    setQuery("");
    setResults([]);
    setError("");
  };

  return (
    <div className="search-container">

      {/* HEADER */}
      <div className="search-header">
        <Search size={18} />
        <h2>Document Search</h2>
      </div>

      {/* INPUT */}
      <div className="search-box">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search documents..."
        />

        {query && (
          <button className="clear-btn" onClick={clearSearch}>
            <X size={16} />
          </button>
        )}

        <button className="search-btn" onClick={handleSearch}>
          {loading ? <Loader2 className="spin" size={16} /> : "Search"}
        </button>
      </div>

      {/* ERROR */}
      {error && <div className="error">{error}</div>}

      {/* RESULTS */}
      <div className="results">
        {results.length > 0 ? (
          results.map((doc, i) => (
            <div key={i} className="card">

              <div className="card-title">
                <FileText size={16} />
                {doc.filename}
              </div>

              <p className="card-text">
                {doc.content?.slice(0, 200)}
              </p>

              {/* ACTIONS */}
              <div className="actions">
                <button onClick={() => viewDoc(doc.id)}>
                  👁 View
                </button>

                <button onClick={() => downloadDoc(doc.id)}>
                  ⬇ Download
                </button>
              </div>

            </div>
          ))
        ) : (
          !loading && (
            <div className="empty">
              <BookOpen size={40} />
              <p>No results yet</p>
            </div>
          )
        )}

        {loading && <div className="loading">Searching...</div>}
      </div>
    </div>
  );
}