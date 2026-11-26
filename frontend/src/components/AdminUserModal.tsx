import { useEffect, useState, type FormEvent } from 'react';
import { Shield, X } from 'lucide-react';
import { ApiClientError } from '../services/api';
import type {
  AdminCreateUserPayload,
  AdminUpdateUserPayload,
  AdminUser,
  UserRole,
} from '../types/crm';

interface AdminUserModalProps {
  editingUser: AdminUser | null;
  currentUserId: string;
  onClose: () => void;
  onCreate: (payload: AdminCreateUserPayload) => Promise<void>;
  onUpdate: (userId: string, payload: AdminUpdateUserPayload) => Promise<void>;
}

export function AdminUserModal({
  editingUser,
  currentUserId,
  onClose,
  onCreate,
  onUpdate,
}: AdminUserModalProps) {
  const isEditing = Boolean(editingUser);
  const isSelf = editingUser?.id === currentUserId;

  const [fullName, setFullName] = useState(() => editingUser?.fullName ?? '');
  const [email, setEmail] = useState(() => editingUser?.email ?? '');
  const [role, setRole] = useState<UserRole>(() => editingUser?.role ?? 'USER');
  const [active, setActive] = useState<boolean>(() => editingUser?.active ?? true);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
    if (!isEditing && password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (isEditing && password.trim().length > 0 && password.length < 8) {
      errors.newPassword = 'New password must be at least 8 characters.';
    }
    return errors;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      if (editingUser) {
        await onUpdate(editingUser.id, {
          fullName: fullName.trim(),
          email: email.trim(),
          role,
          active,
          newPassword: password.trim() ? password : undefined,
        });
      } else {
        await onCreate({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
          active,
        });
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        setFieldErrors(err.fieldErrors);
      } else {
        setErrorMessage('Unable to save user changes. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-user-modal-title"
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 id="admin-user-modal-title" className="text-lg font-bold text-slate-900">
              {isEditing ? 'Adjust User Account' : 'Add CRM User'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEditing
                ? 'Update profile details, permissions, active status, or reset password.'
                : 'Provision a new team member or administrator account.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto min-h-0 flex-1 space-y-4" noValidate>
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          {isSelf && (
            <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs text-indigo-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                This is your active administrator account. Role and active status cannot be lowered here.
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-user-fullname"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-user-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            {fieldErrors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-user-email"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@company.com"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-user-role"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Role
              </label>
              <select
                id="admin-user-role"
                value={role}
                disabled={isSelf}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="USER">Standard User (Sales Rep)</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-user-status"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Account Status
              </label>
              <select
                id="admin-user-status"
                value={active ? 'ACTIVE' : 'INACTIVE'}
                disabled={isSelf}
                onChange={(e) => setActive(e.target.value === 'ACTIVE')}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Deactivated</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-user-password"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              {isEditing ? 'Reset Password (optional)' : 'Password'}{' '}
              {!isEditing && <span className="text-rose-500">*</span>}
            </label>
            <input
              id="admin-user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isEditing
                  ? 'Leave blank to keep existing password'
                  : 'Minimum 8 characters'
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            {(fieldErrors.password || fieldErrors.newPassword) && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.password || fieldErrors.newPassword}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                ? 'Save User Changes'
                : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
