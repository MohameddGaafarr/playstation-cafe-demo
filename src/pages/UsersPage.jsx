import { useEffect, useState } from "react";
import { useDemoData } from "../context/DemoDataContext";
import UiCard from "../components/ui/UiCard";
import UiButton from "../components/ui/UiButton";
import UiAlert from "../components/ui/UiAlert";
import UiBadge from "../components/ui/UiBadge";

export default function UsersPage() {
  const { users, addUser, deleteUser, updateUserRole, updateUserPassword } =
    useDemoData();
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "cashier",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    setError("");
  }, [users]);

  const createUser = () => {
    try {
      if (!form.username || !form.password)
        return setError("Enter username & password");

      addUser(form);
      setForm({ username: "", password: "", role: "cashier" });
      setSuccess("User added");
      setError("");
    } catch (err) {
      setError(err.message || "Error creating user");
    }
  };

  const removeUser = (user) => {
    if (user._id === currentUserId)
      return setError("You cannot delete yourself");

    if (user.role === "admin")
      return setError("Admin users cannot be deleted");

    try {
      deleteUser(user._id);
      setSuccess("User deleted");
      setError("");
    } catch (err) {
      setError(err.message || "Error deleting user");
    }
  };

  const changeRole = (id, role) => {
    try {
      updateUserRole(id, role);
      setSuccess("Role updated");
      setError("");
    } catch (err) {
      setError(err.message || "Error updating role");
    }
  };

  const changePassword = (id) => {
    const newPass = window.prompt("Enter new password");
    if (!newPass) return;

    try {
      updateUserPassword(id, newPass);
      setSuccess("Password updated (demo — stored in session memory only)");
      setError("");
    } catch (err) {
      setError(err.message || "Error updating password");
    }
  };

  return (
    <div className="page-shell">
      <div className="mb-6">
        <h1 className="section-title">Operator Control</h1>
        <p className="section-subtitle">Manage staff accounts, roles and passwords</p>
      </div>
      <UiAlert message={error} />
      <UiAlert message={success} type="success" />

      <UiCard className="p-5 mb-6">
        <h2 className="font-gaming mb-4">Add User</h2>

        <div className="flex flex-wrap gap-3">
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
            className="ui-input max-w-[220px]"
          />

          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            className="ui-input max-w-[220px]"
          />

          <select
            value={form.role}
            onChange={(e) =>
              setForm({ ...form, role: e.target.value })
            }
            className="ui-select max-w-[140px]"
          >
            <option value="cashier">Cashier</option>
            <option value="admin">Admin</option>
          </select>

          <UiButton onClick={createUser}>
            Add
          </UiButton>
        </div>
      </UiCard>

      <UiCard className="p-0 overflow-hidden">
        <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th className="p-3">Username</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users
              .filter((u) => u && u._id)
              .map((u, index) => (
                <tr
                  key={u._id}
                  className={index % 2 === 0 ? "bg-transparent" : "bg-slate-900/20"}
                >
                  <td className="p-3 font-medium">{u.username}</td>

                  <td>
                    <select
                      value={u.role}
                      onChange={(e) =>
                        changeRole(u._id, e.target.value)
                      }
                      className="ui-select max-w-[120px]"
                    >
                      <option value="cashier">Cashier</option>
                      <option value="admin">Admin</option>
                    </select>
                    <div className="mt-2">
                      <UiBadge label={u.role} tone={u.role === "admin" ? "warning" : "info"} />
                    </div>
                  </td>

                  <td className="flex gap-2 p-2">
                    <UiButton onClick={() => changePassword(u._id)}>
                      Change Pass
                    </UiButton>

                    {u.role !== "admin" &&
                      u._id !== currentUserId && (
                        <UiButton onClick={() => removeUser(u)} variant="danger">
                          Delete
                        </UiButton>
                      )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        </div>
      </UiCard>
    </div>
  );
}
