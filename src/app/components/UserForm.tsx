/// src/components/UserForm.tsx
import React, { useState, useEffect } from "react";
import type { UserFormProps, UserRole, UserStatus } from "../types/user";

export default function UserForm({
  initial,
  onSubmit,
  onCancel,
  loading,
}: UserFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("viewer");
  const [status, setStatus] = useState<UserStatus>("pending");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    console.log("\n📝 UserForm useEffect triggered");
    console.log("initial prop:", initial);
    
    if (initial) {
      console.log("Setting form values from initial user:");
      console.log("  - name:", initial.name);
      console.log("  - email:", initial.email);
      console.log("  - role:", initial.role);
      console.log("  - status:", initial.status);
      
      setName(initial.name);
      setEmail(initial.email);
      setRole(initial.role);
      setStatus(initial.status);
    } else {
      console.log("Clearing form (create mode)");
      setName("");
      setEmail("");
      setRole("viewer");
      setStatus("pending");
    }
    setErrors({});
  }, [initial]);

  const validateEmail = (value: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("\n🚀 Form submitted");
    console.log("Current form state:");
    console.log("  - name:", name);
    console.log("  - email:", email);
    console.log("  - role:", role);
    console.log("  - status:", status);
    console.log("  - initial:", initial);

    // Validation
    const newErrors: { name?: string; email?: string } = {};

    if (!name.trim()) {
      newErrors.name = "Name is required";
    } else if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (Object.keys(newErrors).length > 0) {
      console.log("❌ Validation errors:", newErrors);
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const formData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      status,
    };

    console.log("✅ Validation passed, submitting:", formData);

    if (initial) {
      const updatePayload = {
        ...formData,
        id: initial.id,
      };
      console.log("📤 Sending UPDATE with payload:", updatePayload);
      await onSubmit(updatePayload);
    } else {
      console.log("📤 Sending CREATE with payload:", formData);
      await onSubmit(formData);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 bg-white p-6 rounded-xl border border-gray-200 shadow-sm"
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {initial ? "Edit User" : "Create New User"}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {initial ? "Update user information below" : "Add a new team member"}
          </p>
        </div>
        {initial && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            ID: {initial.id}
          </span>
        )}
      </div>

      {/* Name Field */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => {
            console.log("Name changed to:", e.target.value);
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          disabled={loading}
          className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
            errors.name ? "border-red-300 bg-red-50" : "border-gray-300"
          }`}
          placeholder="e.g. John Doe"
        />
        {errors.name && (
          <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {errors.name}
          </p>
        )}
      </div>

      {/* Email Field */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => {
            console.log("Email changed to:", e.target.value);
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          disabled={loading}
          className={`w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
            errors.email ? "border-red-300 bg-red-50" : "border-gray-300"
          }`}
          placeholder="e.g. john@company.com"
        />
        {errors.email && (
          <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {errors.email}
          </p>
        )}
      </div>

      {/* Role & Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1.5">
            Role <span className="text-red-500">*</span>
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => {
              console.log("Role changed to:", e.target.value);
              setRole(e.target.value as UserRole);
            }}
            disabled={loading}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="viewer">👁️ Viewer</option>
            <option value="editor">✏️ Editor</option>
            <option value="admin">👑 Admin</option>
          </select>
        </div>

        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1.5">
            Status <span className="text-red-500">*</span>
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => {
              console.log("Status changed to:", e.target.value);
              setStatus(e.target.value as UserStatus);
            }}
            disabled={loading}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="pending">⏳ Pending</option>
            <option value="active">✅ Active</option>
            <option value="inactive">❌ Inactive</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4 border-t border-gray-200">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </span>
          ) : initial ? (
            "💾 Update User"
          ) : (
            "➕ Create User"
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}