import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sidebar } from "../components/Sidebar";
import { UserCard, Modal, LoadingSpinner, StatCard } from "../components/UI";
import {
  getAllUsers,
  updateUserRole,
  deleteUser,
  registerUser,
  getAllRoles,
  logoutUser,
} from "../services/authService";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const { userRole, currentUser } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    password: "",
    role: "viewer",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Check authorization
  useEffect(() => {
    if (userRole !== "admin") {
      navigate("/dashboard");
    }
  }, [userRole, navigate]);

  // Load data
  useEffect(() => {
    loadUsers();
    setRoles(getAllRoles());
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersData = await getAllUsers();
      setUsers(usersData);
    } catch (error) {
      console.error("Error loading users:", error);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newUserData.name || !newUserData.email || !newUserData.password) {
      setError("All fields are required");
      return;
    }

    // Store admin info before creating user (to restore session after)
    const adminEmail = currentUser?.email;

    try {
      // Create the new user (Firebase auto-logs in as new user)
      await registerUser(
        newUserData.email,
        newUserData.password,
        newUserData.name,
        newUserData.role
      );

      setSuccess("✅ User created successfully!");
      setIsCreateModalOpen(false);
      setNewUserData({ name: "", email: "", password: "", role: "viewer" });
      
      // Sign out the newly created user to prevent logout
      // Then reload to restore admin from local persistence
      await logoutUser();
      
      setTimeout(() => {
        window.location.reload();
      }, 500);
      
    } catch (err) {
      setError(err.message || "Failed to create user");
    }
  };

  const handleChangeRole = async (uid, newRole) => {
    try {
      await updateUserRole(uid, newRole);
      setSuccess("User role updated!");
      loadUsers();
    } catch (error) {
      console.error("Error updating role:", error);
      setError("Failed to update user role");
    }
  };

  const handleDeleteUser = async (uid) => {
    // Prevent admin from deleting their own account
    if (uid === currentUser?.uid) {
      setError("You cannot delete your own account. Ask another admin to delete it if needed.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await deleteUser(uid);
      setSuccess("User deleted successfully!");
      loadUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("Failed to delete user");
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-40 border-b border-nude-200 bg-white shadow-sm">
          <div className="flex items-center justify-between px-8 py-6">
            <div>
              <h1 className="text-3xl font-semibold text-nude-950">User Management</h1>
              <p className="mt-1 text-sm text-nude-600">Create and manage user accounts and roles</p>
            </div>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="rounded-xl bg-nude-700 px-6 py-2.5 font-semibold text-white transition-all duration-200 hover:bg-nude-900"
            >
              + Create User
            </button>
          </div>
        </div>

        <div className="p-8">
          {/* Info Box */}
          <div className="mb-6 rounded-xl border p-4" style={{ borderColor: "#D1C7BD", backgroundColor: "#EBE3DB" }}>
            <p className="text-sm" style={{ color: "#3A2D28" }}>
              <span className="font-semibold">ℹ️ Note:</span> Your own admin account is not shown below. You can only manage other users. To change your own role or details, ask another admin.
            </p>
          </div>

          {/* Messages */}
          {error && (
            <div className="mb-4 rounded-xl border p-3 text-sm font-medium" style={{ borderColor: "#CBAD8D", backgroundColor: "#F1EDE6", color: "#3A2D28" }}>
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-xl border p-3 text-sm font-medium" style={{ borderColor: "#D1C7BD", backgroundColor: "#EBE3DB", color: "#3A2D28" }}>
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Users" value={users.length} />
            <StatCard
              title="Admins"
              value={users.filter((u) => u.role === "admin").length}
            />
            <StatCard
              title="Operators"
              value={users.filter((u) => u.role === "operator").length}
            />
            <StatCard
              title="Viewers"
              value={users.filter((u) => u.role === "viewer").length}
            />
          </div>

          {/* Users Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {users
              .filter((user) => user.uid !== currentUser?.uid) // Exclude current user
              .map((user) => (
              <UserCard
                key={user.uid}
                user={user}
                roles={roles}
                onChangeRole={handleChangeRole}
                onDelete={handleDeleteUser}
              />
            ))}
          </div>

          {users.filter((user) => user.uid !== currentUser?.uid).length === 0 && (
            <div className="rounded-xl border border-nude-300 bg-nude-50 p-8 text-center">
              <p className="text-nude-700">No other users found. Create one to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        title="Create New User"
        onClose={() => {
          setIsCreateModalOpen(false);
          setError("");
        }}
      >
        <form onSubmit={handleCreateUser} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-nude-700">
              Full Name
            </label>
            <input
              type="text"
              value={newUserData.name}
              onChange={(e) =>
                setNewUserData({ ...newUserData, name: e.target.value })
              }
              placeholder="John Doe"
              className="mt-2 w-full rounded-xl border-2 border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-nude-700">
              Email
            </label>
            <input
              type="email"
              value={newUserData.email}
              onChange={(e) =>
                setNewUserData({ ...newUserData, email: e.target.value })
              }
              placeholder="john@example.com"
              className="mt-2 w-full rounded-xl border-2 border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-nude-700">
              Password
            </label>
            <input
              type="password"
              value={newUserData.password}
              onChange={(e) =>
                setNewUserData({ ...newUserData, password: e.target.value })
              }
              placeholder="••••••••"
              className="mt-2 w-full rounded-xl border-2 border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-nude-700">
              Role
            </label>
            <select
              value={newUserData.role}
              onChange={(e) =>
                setNewUserData({ ...newUserData, role: e.target.value })
              }
              className="mt-2 w-full rounded-xl border-2 border-nude-300 bg-white px-4 py-2.5 text-nude-950 focus:outline-none"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="flex-1 rounded-xl border-2 border-nude-300 bg-white px-4 py-2.5 font-semibold text-nude-950 transition-all duration-200 hover:bg-nude-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-nude-700 px-4 py-2.5 font-semibold text-white transition-all duration-200 hover:bg-nude-900"
            >
              Create User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
