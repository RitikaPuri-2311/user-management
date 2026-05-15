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

// Simple Toast types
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

  // Toast helper
  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch users on mount
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/users");
        const json = await res.json();
        if (json.success) {
          setUsers(json.data as User[]);
        } else {
          addToast("error", "Failed to load users");
        }
      } catch (error) {
        addToast("error", "Network error: Unable to fetch users");
      }
    }
    load();
  }, [addToast]);

  // Filter users in memory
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
    setLoading(true);

    try {
      const isUpdate = "id" in input;

      if (isUpdate) {
        const updateInput = input as UpdateUserInput;

        const res = await fetch(`/api/users/${updateInput.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateInput),
        });

        const json = await res.json();

        if (json.success) {
          setUsers((prev) =>
            prev.map((u) => (u.id === json.data.id ? json.data : u))
          );
          addToast("success", `User "${json.data.name}" updated successfully!`);
          setShowForm(false);
          setEditing(null);
        } else {
          addToast("error", json.error || "Failed to update user");
        }
      } else {
        const createInput = input as CreateUserInput;

        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createInput),
        });

        const json = await res.json();

        if (json.success) {
          setUsers((prev) => [...prev, json.data]);
          addToast("success", `User "${json.data.name}" created successfully!`);
          setShowForm(false);
          setEditing(null);
        } else {
          addToast("error", json.error || "Failed to create user");
        }
      }
    } catch (error) {
      addToast("error", "Network error: Unable to save user");
    } finally {
      setLoading(false);
    }
  }

  // Delete user
  function handleDelete(user: User) {
    setDeleteTarget(user);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();

      if (json.success) {
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
        addToast("success", `User "${deleteTarget.name}" deleted successfully`);
        setDeleteTarget(null);
      } else {
        addToast("error", json.error || "Failed to delete user");
      }
    } catch (error) {
      addToast("error", "Network error: Unable to delete user");
    } finally {
      setDeleteLoading(false);
    }
  }

  // Stats
  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === "active").length,
    inactive: users.filter((u) => u.status === "inactive").length,
    pending: users.filter((u) => u.status === "pending").length,
  };

  // Toast icon and color config
  const toastConfig: Record<ToastType, { icon: string; bg: string; border: string }> = {
    success: { icon: "✅", bg: "bg-green-50", border: "border-green-200" },
    error: { icon: "❌", bg: "bg-red-50", border: "border-red-200" },
    warning: { icon: "⚠️", bg: "bg-yellow-50", border: "border-yellow-200" },
    info: { icon: "ℹ️", bg: "bg-blue-50", border: "border-blue-200" },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />

      {/* ===== TOAST NOTIFICATIONS (Inline) ===== */}
      {toasts.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center gap-3 p-4 rounded-lg border shadow-lg ${toastConfig[toast.type].bg} ${toastConfig[toast.type].border} animate-slide-in`}
            >
              <span className="text-lg">{toastConfig[toast.type].icon}</span>
              <p className="flex-1 text-sm font-medium text-gray-800">
                {toast.message}
              </p>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ===== STATS CARDS ===== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {stats.total}
                </p>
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
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {stats.active}
                </p>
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
                <p className="text-3xl font-bold text-yellow-600 mt-1">
                  {stats.pending}
                </p>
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
                <p className="text-3xl font-bold text-red-600 mt-1">
                  {stats.inactive}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">❌</span>
              </div>
            </div>
          </div>
        </div>

        {/* ===== HEADER ===== */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Users Directory
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {filtered.length} {filtered.length === 1 ? "user" : "users"} found
            </p>
          </div>
          <button
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-md hover:shadow-lg"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            Add New User
          </button>
        </div>

        {/* ===== SEARCH BAR ===== */}
        <div className="mb-6">
          <SearchBar filters={filters} onChange={setFilters} />
        </div>

        {/* ===== USER FORM ===== */}
        {showForm && (
          <div className="mb-6 animate-fade-in">
            <UserForm
              initial={editing ?? undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setShowForm(false);
                setEditing(null);
              }}
              loading={loading}
            />
          </div>
        )}

        {/* ===== USER LIST ===== */}
        <UserList
          users={filtered}
          onEdit={(u) => {
            setEditing(u);
            setShowForm(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onDelete={handleDelete}
        />

        {/* ===== DELETE MODAL ===== */}
        <DeleteModal
          isOpen={deleteTarget !== null}
          userName={deleteTarget?.name || ""}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      </main>
    </div>
  );
}