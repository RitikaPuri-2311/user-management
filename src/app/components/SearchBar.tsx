"use client";
import type { SearchBarProps, UserRole, UserStatus } from "../types/user";


export default function SearchBar({ filters, onChange }: SearchBarProps) {

  
  const handleQuery = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, query: e.target.value });
  };

  
  const handleRole = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({
      ...filters,
      role: value === "" ? undefined : (value as UserRole),
    });
  };

  const handleStatus = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onChange({
      ...filters,
      status: value === "" ? undefined : (value as UserStatus),
    });
  };

  return (
    <div className="flex gap-3 flex-wrap">
      <input
        type="text"
        placeholder="Search by name or email..."
        value={filters.query}
        onChange={handleQuery}
        className="border rounded px-3 py-2 text-sm flex-1 min-w-48"
        aria-label="Search users"
      />
      <select
        value={filters.role ?? ""}
        onChange={handleRole}
        className="border rounded px-3 py-2 text-sm"
        aria-label="Filter by role"
      >
        <option value="">All roles</option>
        <option value="admin">Admin</option>
        <option value="editor">Editor</option>
        <option value="viewer">Viewer</option>
      </select>
      <select
        value={filters.status ?? ""}
        onChange={handleStatus}
        className="border rounded px-3 py-2 text-sm"
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="pending">Pending</option>
      </select>
    </div>
  );
}