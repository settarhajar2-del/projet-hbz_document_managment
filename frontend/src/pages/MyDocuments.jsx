import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/MyDocuments.css";

import { Search, Trash2, Eye, Download } from "lucide-react";

export default function MyDocuments() {
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  //  LOAD DOCS 
  const loadDocs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/my-documents");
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

  //  DELETE 
  const deleteDoc = async (id) => {
    if (!window.confirm("Delete this document?")) return;

    try {
      await API.delete(`/documents/${id}`);
      setDocs((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  //  FILTER 
  const filtered = docs.filter((d) =>
    d.filename.toLowerCase().includes(search.toLowerCase())
  );

  //  STATUS UI 
  const getStatus = (type) => {
    if (type?.includes("pdf")) return "valid";
    if (type?.includes("word")) return "progress";
    return "valid";
  };

  return (
    <div className="docs-page">

      {/* HEADER */}
      <div className="docs-header">
        <div>
          <h1>My Documents</h1>
          <p>Manage and view your uploaded files</p>
        </div>

        <button className="btn-primary">+ Upload File</button>
      </div>

      {/* SEARCH */}
      <div className="search-box">
        <Search size={18} />
        <input
          placeholder="Search document..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="table-card">

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Size</th>
              <th>Date</th>
              <th>Status</th>
              <th className="right">Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="6" className="center">Loading...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="6" className="center">No documents found</td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id}>

                  <td className="file-name">
                    📄 {doc.filename}
                  </td>

                  <td>{doc.file_type}</td>

                  <td>{(doc.size / 1024).toFixed(1)} KB</td>

                  <td>
                    {doc.created_at?.split("T")[0] || "—"}
                  </td>

                  <td>
                    <span className={`status ${getStatus(doc.file_type)}`}>
                      {getStatus(doc.file_type)}
                    </span>
                  </td>

                  <td className="actions">

                    <button
                      onClick={() =>
                        window.open(
                          `http://127.0.0.1:8000/documents/${doc.id}/view`
                        )
                      }
                      className="icon view"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      onClick={() =>
                        window.open(
                          `http://127.0.0.1:8000/documents/${doc.id}/download`
                        )
                      }
                      className="icon download"
                    >
                      <Download size={16} />
                    </button>

                    <button
                      onClick={() => deleteDoc(doc.id)}
                      className="icon delete"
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