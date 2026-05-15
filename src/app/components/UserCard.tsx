// src/components/UserCard.tsx
import React from 'react';
import type { UserCardProps } from '../types/user';

export default function UserCard({ user, onEdit, onDelete }: UserCardProps) {
  const roleConfig = {
    admin: {
      color: 'bg-purple-100 text-purple-700 border-purple-200',
      icon: '👑',
      label: 'Admin'
    },
    editor: {
      color: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: '✏️',
      label: 'Editor'
    },
    viewer: {
      color: 'bg-gray-100 text-gray-700 border-gray-200',
      icon: '👁️',
      label: 'Viewer'
    },
  };

  const statusConfig = {
    active: {
      color: 'bg-green-100 text-green-700 border-green-200',
      icon: '✅',
      label: 'Active',
      dot: 'bg-green-500'
    },
    inactive: {
      color: 'bg-red-100 text-red-700 border-red-200',
      icon: '❌',
      label: 'Inactive',
      dot: 'bg-red-500'
    },
    pending: {
      color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      icon: '⏳',
      label: 'Pending',
      dot: 'bg-yellow-500'
    },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="group bg-white rounded-xl p-5 border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        {/* Left Side - User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-3">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg font-bold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>

            {/* Name and Email */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate text-lg">
                {user.name}
              </h3>
              <a 
                href={`mailto:${user.email}`}
                className="text-sm text-gray-600 hover:text-indigo-600 truncate block transition-colors"
              >
                {user.email}
              </a>
            </div>
          </div>

          {/* Badges Row */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {/* Role Badge */}
            <span className={`inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full border ${roleConfig[user.role].color}`}>
              <span>{roleConfig[user.role].icon}</span>
              {roleConfig[user.role].label}
            </span>

            {/* Status Badge */}
            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full border ${statusConfig[user.status].color}`}>
              <span className={`w-2 h-2 rounded-full ${statusConfig[user.status].dot} animate-pulse`}></span>
              {statusConfig[user.status].label}
            </span>

            {/* ID Badge */}
            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded border border-gray-200">
              ID: {user.id}
            </span>
          </div>

          {/* Timestamps */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>Created: {formatDate(user.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Updated: {formatDate(user.updatedAt)}</span>
            </div>
          </div>
        </div>

        {/* Right Side - Action Buttons */}
        <div className="flex flex-col gap-2">
          <button
            onClick={() => onEdit(user)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors group-hover:shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => onDelete(user)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors group-hover:shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}