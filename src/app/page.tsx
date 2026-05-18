// src/app/page.tsx
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import type {
  User,
  UserFilters,
  CreateUserInput,
  UpdateUserInput,
} from "./types/user";
import Navbar from "./components/Navbar";
import UserList from "./components/UserList";
import UserForm from "./components/UserForm";
import SearchBar from "./components/SearchBar";
import DeleteModal from "./components/DeleteModal";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

export default function HomePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState<UserFilters>({ query: "" });
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch users
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/users");
        const json = await res.json();
        if (json.success) {
          setUsers(json.data as User[]);
          console.log("✅ Users loaded:", json.data.length);
        } else {
          addToast("error", "Failed to load users");
        }
      } catch (error) {
        console.error("❌ Fetch error:", error);
        addToast("error", "Network error: Unable to fetch users");
      }
    }
    load();
  }, [addToast]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = filters.query.toLowerCase();
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = !filters.role || u.role === filters.role;
      const matchesStatus = !filters.status || u.status === filters.status;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, filters]);

  // Create or Update user
  async function handleSubmit(input: CreateUserInput | UpdateUserInput) {
    console.log("\n🔄 handleSubmit called");
    console.log("Input received:", JSON.stringify(input, null, 2));
    
    setLoading(true);

    try {
      const isUpdate = "id" in input;
      console.log("Is update operation?", isUpdate);

      if (isUpdate) {
        // UPDATE EXISTING USER
        const updateData = input as UpdateUserInput;
        console.log("📝 UPDATE MODE");
        console.log("User ID:", updateData.id);
        console.log("Update data:", JSON.stringify(updateData, null, 2));

        const url = `/api/users/${updateData.id}`;
        console.log("PUT URL:", url);

        const requestBody = {
          name: updateData.name,
          email: updateData.email,
          role: updateData.role,
          status: updateData.status,
        };
        console.log("Request body:", JSON.stringify(requestBody, null, 2));

        const res = await fetch(url, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        console.log("Response status:", res.status);
        const json = await res.json();
        console.log("Response data:", JSON.stringify(json, null, 2));

        if (json.success) {
          console.log("✅ Update successful");
          console.log("Updated user:", json.data);
          
          // Update state with new user data
          setUsers((prev) => {
            const newUsers = prev.map((u) => 
              u.id === json.data.id ? json.data : u
            );
            console.log("Users after update:", newUsers);
            return newUsers;
          });
          
          addToast("success", `User "${json.data.name}" updated successfully!`);
          setShowForm(false);
          setEditing(null);
        } else {
          console.error("❌ Update failed:", json.error);
          addToast("error", json.error || "Failed to update user");
        }
      } else {
        // CREATE NEW USER
        const createData = input as CreateUserInput;
        console.log("➕ CREATE MODE");
        console.log("Create data:", JSON.stringify(createData, null, 2));

        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        });

        console.log("Response status:", res.status);
        const json = await res.json();
        console.log("Response data:", JSON.stringify(json, null, 2));

        if (json.success) {
          console.log("✅ Create successful");
          setUsers((prev) => [...prev, json.data]);
          addToast("success", `User "${json.data.name}" created successfully!`);
          setShowForm(false);
          setEditing(null);
        } else {
          console.error("❌ Create failed:", json.error);
          addToast("error", json.error || "Failed to create user");
        }
      }
    } catch (error) {
      console.error("❌ Submit error:", error);
      addToast("error", "Network error: Unable to save user");
    } finally {
      setLoading(false);
    }
  }

  // Edit user
  function handleEdit(user: User) {
    console.log("\n✏️ Edit clicked for user:", user);
    setEditing(user);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete user
  function handleDelete(user: User) {
    console.log("\n🗑️ Delete clicked for user:", user);
    setDeleteTarget(user);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    console.log("\n🗑️ Confirming delete for:", deleteTarget);
    setDeleteLoading(true);
    
    try {
      const res = await fetch(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (json.success) {
        console.log("✅ Delete successful");
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
        addToast("success", `User "${deleteTarget.name}" deleted successfully`);
        setDeleteTarget(null);
      } else {
        console.error("❌ Delete failed:", json.error);
        addToast("error", json.error || "Failed to delete user");
      }
    } catch (error) {
      console.error("❌ Delete error:", error);
      addToast("error", "Network error: Unable to delete user");
    } finally {
      setDeleteLoading(false);
    }
  }

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    inactive: users.filter((u) => u.status === "inactive").length,
    pending: users.filter((u) => u.status === "pending").length,
  };

  const toastConfig: Record<ToastType, { icon: string; bg: string; border: string; text: string }> = {
    success: { icon: "✅", bg: "bg-green-50", border: "border-green-200", text: "text-green-800" },
    error: { icon: "❌", bg: "bg-red-50", border: "border-red-200", text: "text-red-800" },
    warning: { icon: "⚠️", bg: "bg-yellow-50", border: "border-yellow-200", text: "text-yellow-800" },
    info: { icon: "ℹ️", bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800" },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center gap-3 p-4 rounded-lg border shadow-lg ${toastConfig[toast.type].bg} ${toastConfig[toast.type].border} animate-slide-in`}
            >
              <span className="text-lg">{toastConfig[toast.type].icon}</span>
              <p className={`flex-1 text-sm font-medium ${toastConfig[toast.type].text}`}>
                {toast.message}
              </p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600 mt-1">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">⏳</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Inactive</p>
                <p className="text-3xl font-bold text-red-600 mt-1">{stats.inactive}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">❌</span>
              </div>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Users Directory</h2>
            <p className="text-sm text-gray-500 mt-1">
              {filtered.length} {filtered.length === 1 ? "user" : "users"} found
            </p>
          </div>
          <button
            onClick={() => {
              console.log("\n➕ Add new user clicked");
              setEditing(null);
              setShowForm(true);
            }}
            className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add New User
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <SearchBar filters={filters} onChange={setFilters} />
        </div>

        {/* User Form */}
        {showForm && (
          <div className="mb-6 animate-fade-in">
            <UserForm
              initial={editing ?? undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                console.log("\n❌ Form cancelled");
                setShowForm(false);
                setEditing(null);
              }}
              loading={loading}
            />
          </div>
        )}

        {/* User List */}
        <UserList
          users={filtered}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Delete Modal */}
        <DeleteModal
          isOpen={deleteTarget !== null}
          userName={deleteTarget?.name || ""}
          onConfirm={confirmDelete}
          onCancel={() => {
            console.log("\n❌ Delete cancelled");
            setDeleteTarget(null);
          }}
          loading={deleteLoading}
        />
      </main>
    </div>
  );
}