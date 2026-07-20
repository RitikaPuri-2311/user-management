// src/__tests__/UserCard.test.tsx
import { render, screen, RenderResult } from '@testing-library/react';
import userEvent, { UserEvent } from '@testing-library/user-event';
import UserCard from "../app/components/UserCard";
import type { User, UserCardProps } from "../app/types/user";

// ✅ Typed mock data
const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'admin',
  status: 'active',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

// ✅ Typed helper function
const renderUserCard = (
  props: Partial<UserCardProps> = {}
): RenderResult & {
  onEdit: jest.Mock;
  onDelete: jest.Mock;
} => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();

  const result = render(
    <UserCard
      user={mockUser}
      onEdit={onEdit}
      onDelete={onDelete}
      {...props}
    />
  );

  return { ...result, onEdit, onDelete };
};

describe('UserCard Component', () => {
  // ─── RENDERING TESTS ───
  describe('Rendering', () => {
    it('should display user name', () => {
      renderUserCard();
      
      const name: HTMLElement = screen.getByText('John Doe');
      expect(name).toBeInTheDocument();
    });

    it('should display user email as mailto link', () => {
      renderUserCard();
      
      const emailLink = screen.getByText('john@example.com');
      expect(emailLink.closest('a')).toHaveAttribute(
        'href',
        'mailto:john@example.com'
      );
    });

    it('should display user avatar with first letter', () => {
      renderUserCard();
      
      const avatar: HTMLElement = screen.getByText('J');
      expect(avatar).toBeInTheDocument();
    });

    it('should display correct role badge', () => {
      renderUserCard();
      
      expect(screen.getByText('Admin')).toBeInTheDocument();
    });

    it('should display correct status badge', () => {
      renderUserCard();
      
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('should render Edit and Delete buttons', () => {
      renderUserCard();
      
      const editBtn: HTMLElement = screen.getByRole('button', { name: /edit/i });
      const deleteBtn: HTMLElement = screen.getByRole('button', { name: /delete/i });
      
      expect(editBtn).toBeInTheDocument();
      expect(deleteBtn).toBeInTheDocument();
    });
  });

  // ─── INTERACTION TESTS ───
  describe('User Interactions', () => {
    it('should call onEdit when Edit button is clicked', async () => {
      const user: UserEvent = userEvent.setup();
      const { onEdit } = renderUserCard();
      
      const editBtn = screen.getByRole('button', { name: /edit/i });
      await user.click(editBtn);
      
      expect(onEdit).toHaveBeenCalledTimes(1);
      expect(onEdit).toHaveBeenCalledWith(mockUser);
    });

    it('should call onDelete when Delete button is clicked', async () => {
      const user: UserEvent = userEvent.setup();
      const { onDelete } = renderUserCard();
      
      const deleteBtn = screen.getByRole('button', { name: /delete/i });
      await user.click(deleteBtn);
      
      expect(onDelete).toHaveBeenCalledTimes(1);
      expect(onDelete).toHaveBeenCalledWith(mockUser);
    });

    it('should not call onDelete when Edit is clicked', async () => {
      const user: UserEvent = userEvent.setup();
      const { onEdit, onDelete } = renderUserCard();
      
      await user.click(screen.getByRole('button', { name: /edit/i }));
      
      expect(onEdit).toHaveBeenCalled();
      expect(onDelete).not.toHaveBeenCalled();
    });
  });

  // ─── VARIATIONS TESTS ───
  describe('Different User Variations', () => {
    it.each<User['role']>(['admin', 'editor', 'viewer'])(
      'should render %s role correctly',
      (role) => {
        const user: User = { ...mockUser, role };
        renderUserCard({ user });
        
        const expectedText = role.charAt(0).toUpperCase() + role.slice(1);
        expect(screen.getByText(expectedText)).toBeInTheDocument();
      }
    );

    it.each<User['status']>(['active', 'inactive', 'pending'])(
      'should render %s status correctly',
      (status) => {
        const user: User = { ...mockUser, status };
        renderUserCard({ user });
        
        const expectedText = status.charAt(0).toUpperCase() + status.slice(1);
        expect(screen.getByText(expectedText)).toBeInTheDocument();
      }
    );
  });
});