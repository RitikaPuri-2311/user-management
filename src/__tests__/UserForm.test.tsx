// src/__tests__/UserForm.test.tsx
import { render, screen, waitFor, RenderResult } from '@testing-library/react';
import userEvent, { UserEvent } from '@testing-library/user-event';
import UserForm from '../app/components/UserForm';
import type { User, UserFormProps, CreateUserInput, UpdateUserInput } from '../app/types/user';

const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  role: 'admin',
  status: 'active',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

// ✅ Fully typed helper
interface RenderFormResult extends RenderResult {
  onSubmit: jest.Mock<Promise<void>, [CreateUserInput | UpdateUserInput]>;
  onCancel: jest.Mock<void, []>;
}

const renderUserForm = (
  props: Partial<UserFormProps> = {}
): RenderFormResult => {
  const onSubmit = jest.fn<Promise<void>, [CreateUserInput | UpdateUserInput]>()
    .mockResolvedValue(undefined);
  const onCancel = jest.fn<void, []>();

  const result = render(
    <UserForm
      onSubmit={onSubmit}
      onCancel={onCancel}
      loading={false}
      {...props}
    />
  );

  return { ...result, onSubmit, onCancel };
};

describe('UserForm Component', () => {
  // ─── CREATE MODE ───
  describe('Create Mode', () => {
    it('should render Create New User title', () => {
      renderUserForm();
      
      const title: HTMLElement = screen.getByRole('heading', {
        name: /create new user/i,
      });
      expect(title).toBeInTheDocument();
    });

    it('should have empty form fields initially', () => {
      renderUserForm();
      
      const nameInput = screen.getByLabelText(/full name/i) as HTMLInputElement;
      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      
      expect(nameInput.value).toBe('');
      expect(emailInput.value).toBe('');
    });

    it('should have default role as viewer', () => {
      renderUserForm();
      
      const roleSelect = screen.getByLabelText(/role/i) as HTMLSelectElement;
      expect(roleSelect.value).toBe('viewer');
    });

    it('should have default status as pending', () => {
      renderUserForm();
      
      const statusSelect = screen.getByLabelText(/status/i) as HTMLSelectElement;
      expect(statusSelect.value).toBe('pending');
    });

    it('should submit form with correct data', async () => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm();

      // Type into fields
      await user.type(screen.getByLabelText(/full name/i), 'Alice Smith');
      await user.type(screen.getByLabelText(/email address/i), 'alice@test.com');
      await user.selectOptions(screen.getByLabelText(/role/i), 'admin');
      await user.selectOptions(screen.getByLabelText(/status/i), 'active');

      // Submit form
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith({
          name: 'Alice Smith',
          email: 'alice@test.com',
          role: 'admin',
          status: 'active',
        });
      });
    });
  });

  // ─── EDIT MODE ───
  describe('Edit Mode', () => {
    it('should render Edit User title', () => {
      renderUserForm({ initial: mockUser });
      
      expect(screen.getByRole('heading', { name: /edit user/i })).toBeInTheDocument();
    });

    it('should pre-fill all fields with user data', () => {
      renderUserForm({ initial: mockUser });
      
      const nameInput = screen.getByLabelText(/full name/i) as HTMLInputElement;
      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      const roleSelect = screen.getByLabelText(/role/i) as HTMLSelectElement;
      const statusSelect = screen.getByLabelText(/status/i) as HTMLSelectElement;
      
      expect(nameInput.value).toBe('John Doe');
      expect(emailInput.value).toBe('john@example.com');
      expect(roleSelect.value).toBe('admin');
      expect(statusSelect.value).toBe('active');
    });

    it('should display user ID', () => {
      renderUserForm({ initial: mockUser });
      
      expect(screen.getByText(/ID: 1/i)).toBeInTheDocument();
    });

    it('should submit update with id included', async () => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm({ initial: mockUser });

      const emailInput = screen.getByLabelText(/email address/i);
      await user.clear(emailInput);
      await user.type(emailInput, 'newemail@test.com');

      await user.click(screen.getByRole('button', { name: /update user/i }));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            id: '1',
            email: 'newemail@test.com',
          })
        );
      });
    });
  });

  // ─── VALIDATION ───
  describe('Form Validation', () => {
    it('should show error when name is empty', async () => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm();

      await user.type(screen.getByLabelText(/email address/i), 'test@test.com');
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(screen.getByText(/name is required/i)).toBeInTheDocument();
      });
      
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('should show error when name is too short', async () => {
      const user: UserEvent = userEvent.setup();
      renderUserForm();

      await user.type(screen.getByLabelText(/full name/i), 'A');
      await user.type(screen.getByLabelText(/email address/i), 'test@test.com');
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(screen.getByText(/at least 2 characters/i)).toBeInTheDocument();
      });
    });

    it('should show error for invalid email format', async () => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm();

      await user.type(screen.getByLabelText(/full name/i), 'John');
      await user.type(screen.getByLabelText(/email address/i), 'invalid-email');
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(screen.getByText(/valid email address/i)).toBeInTheDocument();
      });
      
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it.each<string>([
      'test@test.com',
      'user.name@domain.co.uk',
      'first+last@company.io',
    ])('should accept valid email: %s', async (email) => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm();

      await user.type(screen.getByLabelText(/full name/i), 'Test User');
      await user.type(screen.getByLabelText(/email address/i), email);
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled();
      });
    });

    it('should clear error when user starts typing', async () => {
      const user: UserEvent = userEvent.setup();
      renderUserForm();

      // Trigger error
      await user.click(screen.getByRole('button', { name: /create user/i }));

      await waitFor(() => {
        expect(screen.getByText(/name is required/i)).toBeInTheDocument();
      });

      // Type to clear error
      await user.type(screen.getByLabelText(/full name/i), 'J');

      await waitFor(() => {
        expect(screen.queryByText(/name is required/i)).not.toBeInTheDocument();
      });
    });
  });

  // ─── LOADING STATE ───
  describe('Loading State', () => {
    it('should show Saving text when loading', () => {
      renderUserForm({ loading: true });
      
      expect(screen.getByText(/saving/i)).toBeInTheDocument();
    });

    it('should disable all form fields when loading', () => {
      renderUserForm({ loading: true });
      
      expect(screen.getByLabelText(/full name/i)).toBeDisabled();
      expect(screen.getByLabelText(/email address/i)).toBeDisabled();
      expect(screen.getByLabelText(/role/i)).toBeDisabled();
      expect(screen.getByLabelText(/status/i)).toBeDisabled();
    });

    it('should disable submit and cancel buttons when loading', () => {
      renderUserForm({ loading: true });
      
      const buttons = screen.getAllByRole('button');
      buttons.forEach((btn) => {
        expect(btn).toBeDisabled();
      });
    });
  });

  // ─── CANCEL ACTION ───
  describe('Cancel Action', () => {
    it('should call onCancel when Cancel button is clicked', async () => {
      const user: UserEvent = userEvent.setup();
      const { onCancel } = renderUserForm();
      
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      
      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  // ─── KEYBOARD INTERACTION ───
  describe('Keyboard Interactions', () => {
    it('should submit form on Enter key', async () => {
      const user: UserEvent = userEvent.setup();
      const { onSubmit } = renderUserForm();

      await user.type(screen.getByLabelText(/full name/i), 'Test User');
      await user.type(screen.getByLabelText(/email address/i), 'test@test.com{Enter}');

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled();
      });
    });

    it('should allow tabbing through fields', async () => {
      const user: UserEvent = userEvent.setup();
      renderUserForm();

      const nameInput = screen.getByLabelText(/full name/i);
      nameInput.focus();
      expect(nameInput).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/email address/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/role/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/status/i)).toHaveFocus();
    });
  });
});