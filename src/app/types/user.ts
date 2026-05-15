// src/types/user.ts

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = "admin" | "editor" | "viewer";
export type UserStatus = "active" | "inactive" | "pending";

export type CreateUserInput = Omit<User, "id" | "createdAt" | "updatedAt">;

export type UpdateUserInput = Partial<CreateUserInput> & { id: string };

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export interface Database {
  users: User[];
  nextId: number;
}

export interface UserFilters {
  query: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

export interface UserFormProps {
  initial?: User;
  onSubmit: (input: CreateUserInput | UpdateUserInput) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

export interface SearchBarProps {
  filters: UserFilters;
  onChange: (filters: UserFilters) => void;
}

export interface DeleteModalProps {
  isOpen: boolean;
  userName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

export interface UserListProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}