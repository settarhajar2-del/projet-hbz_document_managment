import React, { useState } from "react";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import "../styles/upload.css";

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus("idle");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setStatus("error");
      return;
    }

    setStatus("uploading");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://127.0.0.1:8000/documents", {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error();

      setStatus("success");
      setFile(null);
    } catch (err) {
      setStatus("error");
    }
  };

  return (
    <div className="upload-page">

      <div className="upload-card">

        {/* HEADER */}
        <div className="upload-header">
          <Upload className="icon" />
          <div>
            <h2>Upload Document</h2>
            <p>PDF, DOCX, TXT supported</p>
          </div>
        </div>

        {/* DROPZONE */}
        <label className={`dropzone ${file ? "active" : ""}`}>
          <input type="file" onChange={handleFileChange} />

          <Upload size={30} className="drop-icon" />

          <p>Click or drag file here</p>
        </label>

        {/* FILE INFO */}
        {file && (
          <div className="file-box">
            <FileText size={18} />
            <span>{file.name}</span>

            <button onClick={() => setFile(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATUS */}
        {status === "error" && (
          <div className="msg error">
            <AlertCircle size={16} /> Error uploading file
          </div>
        )}

        {status === "success" && (
          <div className="msg success">
            <CheckCircle2 size={16} /> Uploaded successfully
          </div>
        )}

        {/* BUTTON */}
        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={status === "uploading"}
        >
          {status === "uploading" ? "Uploading..." : "Upload"}
        </button>

      </div>

    </div>
  );
};

export default UploadPage;