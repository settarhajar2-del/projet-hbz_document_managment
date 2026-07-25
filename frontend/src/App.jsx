import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";

import AppLayout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Chat from "./pages/Chat";
import Search from "./pages/Search";
import History from "./pages/History";
import Users from "./pages/Users";
import MyDocuments from "./pages/MyDocuments";
import AuditPage from "./pages/AuditPage";
import Documents from "./pages/Documents";
import SettingsPage from "./pages/Settings";
import SecurityPage from "./pages/SecurityPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public route */}
        <Route path="/" element={<Login />} />

        {/* Protected Layout */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >

          {/* nested pages */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/search" element={<Search />} />
          <Route path="/history" element={<History />} />
          <Route path="/users" element={<Users />} />
          <Route path="/my-documents" element={<MyDocuments />} />
          <Route path="/logs" element={<AuditPage />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/security" element={<SecurityPage />} />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;