import { useEffect, useState } from "react";
import API from "../services/api";
import "../styles/Users.css";

import {
  Search,
  Trash2,
  Shield,
  UserCog,
  Ban,
  CheckCircle,
} from "lucide-react";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const role = localStorage.getItem("role");

 
  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/users");
      setUsers(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  //ACTIONS 
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    await API.delete(`/users/${id}`);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const blockUser = async (id) => {
    await API.patch(`/users/${id}/block`);
    loadUsers();
  };

  const unblockUser = async (id) => {
    await API.patch(`/users/${id}/unblock`);
    loadUsers();
  };

  const changeRole = async (id, newRole) => {
    await API.patch(`/users/${id}/role`, { role: newRole });
    loadUsers();
  };

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  if (role !== "admin") {
    return (
      <div className="access-denied">
        Access Denied - Admin Only
      </div>
    );
  }

  return (
    <div className="users-page">

      {/* HEADER */}
      <div className="header">
        <h1>Users Management</h1>
        <p>Control users, roles and access</p>
      </div>

      {/* SEARCH */}
      <div className="search-box">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search user..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="table-card">

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="center">
                  Loading...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="center">
                  No users found
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id}>

                  <td>#{u.id}</td>
                  <td>{u.username}</td>

                  {/* ROLE */}
                  <td>
                    <span className={`badge ${u.role}`}>
                      {u.role}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td>
                    {u.is_blocked ? (
                      <span className="status blocked">
                        <Ban size={14} /> Blocked
                      </span>
                    ) : (
                      <span className="status active">
                        <CheckCircle size={14} /> Active
                      </span>
                    )}
                  </td>

                  {/* ACTIONS */}
                  <td>
                    <div className="actions">

                      {/* ROLE */}
                      {u.role === "user" ? (
                        <button
                          onClick={() => changeRole(u.id, "admin")}
                          className="btn purple"
                        >
                          <Shield size={16} />
                        </button>
                      ) : (
                        <button
                          onClick={() => changeRole(u.id, "user")}
                          className="btn gray"
                        >
                          <UserCog size={16} />
                        </button>
                      )}

                      {/* BLOCK */}
                      {u.is_blocked ? (
                        <button
                          onClick={() => unblockUser(u.id)}
                          className="btn green"
                        >
                          <CheckCircle size={16} />
                        </button>
                      ) : (
                        <button
                          onClick={() => blockUser(u.id)}
                          className="btn yellow"
                        >
                          <Ban size={16} />
                        </button>
                      )}

                      {/* DELETE */}
                      <button
                        onClick={() => deleteUser(u.id)}
                        className="btn red"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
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