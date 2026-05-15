// src/components/UserList.tsx
import React from 'react';
import UserCard from './UserCard';
import type { UserListProps } from '../types/user';

export default function UserList({ users, onEdit, onDelete }: UserListProps) {
  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12">
        <div className="text-center">
          <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No users found
          </h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
            {users.length === 0 
              ? "Get started by creating your first user. Click the 'Add New User' button above."
              : "No users match your current filters. Try adjusting your search criteria."}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Use the search bar and filters to find specific users</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* List Header */}
      <div className="flex items-center justify-between px-2">
        <p className="text-sm font-medium text-gray-700">
          Showing <span className="font-semibold text-indigo-600">{users.length}</span> {users.length === 1 ? 'user' : 'users'}
        </p>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
          </svg>
          <span>Sorted by creation date</span>
        </div>
      </div>

      {/* User Cards */}
      <div className="space-y-3">
        {users.map((user, index) => (
          <div 
            key={user.id}
            className="animate-slide-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <UserCard
              user={user}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>

      {/* List Footer */}
      <div className="pt-4 border-t border-gray-200">
        <p className="text-center text-xs text-gray-500">
          End of user list • {users.length} total {users.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>
    </div>
  );
}