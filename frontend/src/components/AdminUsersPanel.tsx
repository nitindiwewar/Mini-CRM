import { useMemo, useState } from 'react';
import {
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import type {
  AdminCreateUserPayload,
  AdminUpdateUserPayload,
  AdminUser,
  UserRole,
} from '../types/crm';
import { formatCreatedDate, getInitials } from '../utils/formatters';
import { AdminUserModal } from './AdminUserModal';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

interface AdminUsersPanelProps {
  users: AdminUser[];
  loading: boolean;
  currentUserId: string;
  onCreateUser: (payload: AdminCreateUserPayload) => Promise<void>;
  onUpdateUser: (userId: string, payload: AdminUpdateUserPayload) => Promise<void>;
  onDeleteUser: (user: AdminUser) => Promise<void>;
  onFilterLeadsByUser: (userId: string) => void;
}

export function AdminUsersPanel({
  users,
  loading,
  currentUserId,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onFilterLeadsByUser,
}: AdminUsersPanelProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'INACTIVE' | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter === 'ACTIVE' && !u.active) return false;
      if (statusFilter === 'INACTIVE' && u.active) return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const summary = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => u.role === 'ADMIN').length;
    const active = users.filter((u) => u.active).length;
    const assignedLeads = users.reduce((sum, u) => sum + u.assignedLeadCount, 0);
    return { total, admins, active, assignedLeads };
  }, [users]);

  const summaryCards = [
    {
      label: 'Total Users',
      value: summary.total,
      icon: Users,
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Active Accounts',
      value: summary.active,
      icon: UserCheck,
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Administrators',
      value: summary.admins,
      icon: ShieldCheck,
      iconClass: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Assigned Leads',
      value: summary.assignedLeads,
      icon: UserX,
      iconClass: 'bg-sky-50 text-sky-600',
    },
  ];

  async function confirmDelete() {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await onDeleteUser(userToDelete);
      setUserToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            User &amp; Access Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create accounts, adjust roles or status, reset passwords, and review lead ownership.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* User KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
              </div>
              <div className={`p-2.5 rounded-xl ${card.iconClass}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search users"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <select
          aria-label="Filter users by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as UserRole | '')}
          className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Administrators</option>
          <option value="USER">Standard Users</option>
        </select>

        <select
          aria-label="Filter users by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ACTIVE' | 'INACTIVE' | '')
          }
          className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        >
          <option value="">All Account Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Deactivated</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading && users.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No users match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assigned Leads</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.map((account) => {
                  const isSelf = account.id === currentUserId;
                  return (
                    <tr key={account.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                            {getInitials(account.fullName)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {account.fullName}
                              {isSelf && (
                                <span className="ml-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{account.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            account.role === 'ADMIN'
                              ? 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {account.role}
                        </span>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            account.active
                              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                              : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              account.active ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {account.active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onFilterLeadsByUser(account.id)}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                        >
                          {account.assignedLeadCount}{' '}
                          {account.assignedLeadCount === 1 ? 'lead' : 'leads'}
                        </button>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-500">
                        {formatCreatedDate(account.createdAt)}
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(account);
                              setModalOpen(true);
                            }}
                            aria-label={`Adjust ${account.fullName}`}
                            title="Adjust user"
                            className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setUserToDelete(account)}
                            aria-label={`Delete ${account.fullName}`}
                            title={
                              isSelf
                                ? 'Cannot delete your own active admin account'
                                : 'Delete user'
                            }
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <AdminUserModal
          key={editingUser?.id ?? 'new-user'}
          editingUser={editingUser}
          currentUserId={currentUserId}
          onClose={() => {
            setModalOpen(false);
            setEditingUser(null);
          }}
          onCreate={onCreateUser}
          onUpdate={onUpdateUser}
        />
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(userToDelete)}
        title="Delete User Account"
        description={
          userToDelete ? (
            <>
              Remove{' '}
              <span className="font-semibold text-slate-900">{userToDelete.fullName}</span>{' '}
              ({userToDelete.email})? Any leads currently assigned to this user will become unassigned.
            </>
          ) : null
        }
        confirmLabel="Delete User"
        deleting={deleting}
        onCancel={() => setUserToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
