import { useEffect, useState } from "react";
import API from "../services/api";
import { Search, Trash2, Eye, Download, FileText } from "lucide-react";
import "../styles/documents.css";

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  const role = localStorage.getItem("role");

  const loadDocs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/documents/all");
      setDocs(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const deleteDoc = async (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;

    try {
      await API.delete(`/documents/${id}`);
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  const filtered = docs.filter((d) =>
    d.filename.toLowerCase().includes(search.toLowerCase())
  );

  if (role !== "admin") {
    return <div className="denied">Access Denied</div>;
  }

  return (
    <div className="docs-container">

      {/* HEADER */}
      <div className="docs-header">
        <div>
          <h1>Documents Management</h1>
          <p>Manage all uploaded system documents</p>
        </div>
      </div>

      {/* SEARCH */}
      <div className="search-bar">
        <Search size={18} />
        <input
          placeholder="Search documents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="table-card">

        <table>
          <thead>
            <tr>
              <th>Document</th>
              <th>Type</th>
              <th>Size</th>
              <th>Date</th>
              <th className="right">Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="loading">Loading data...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty">No documents found</td>
              </tr>
            ) : (
              filtered.map((d) => (
                <tr key={d.id}>

                  <td className="file">
                    <FileText size={16} />
                    {d.filename}
                  </td>

                  <td>{d.file_type}</td>
                  <td>{(d.size / 1024).toFixed(1)} KB</td>
                  <td>{d.created_at?.split("T")[0]}</td>

                  <td className="actions">

                    <button
                      className="view"
                      onClick={() =>
                        window.open(`http://127.0.0.1:8000/documents/${d.id}/view`)
                      }
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      className="download"
                      onClick={() =>
                        window.open(`http://127.0.0.1:8000/documents/${d.id}/download`)
                      }
                    >
                      <Download size={16} />
                    </button>

                    <button
                      className="delete"
                      onClick={() => deleteDoc(d.id)}
                    >
                      <Trash2 size={16} />
                    </button>

                  </td>

                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}