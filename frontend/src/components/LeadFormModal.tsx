import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ApiClientError } from '../services/api';
import {
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  type Lead,
  type LeadPayload,
  type LeadSource,
  type LeadStatus,
  type UserOption,
} from '../types/crm';

interface LeadFormModalProps {
  editingLead: Lead | null;
  isAdmin: boolean;
  assignees: UserOption[];
  onClose: () => void;
  onSubmit: (payload: LeadPayload, editingId?: string) => Promise<void>;
}

const EMPTY_FORM: LeadPayload = {
  fullName: '',
  email: '',
  phone: '',
  companyName: '',
  leadSource: 'WEBSITE',
  leadStatus: 'NEW',
  followUpDate: null,
  notes: '',
  assignedToUserId: null,
};

export function LeadFormModal({
  editingLead,
  isAdmin,
  assignees,
  onClose,
  onSubmit,
}: LeadFormModalProps) {
  const [form, setForm] = useState<LeadPayload>(() =>
    editingLead
      ? {
          fullName: editingLead.fullName,
          email: editingLead.email,
          phone: editingLead.phone,
          companyName: editingLead.companyName,
          leadSource: editingLead.leadSource,
          leadStatus: editingLead.leadStatus,
          followUpDate: editingLead.followUpDate,
          notes: editingLead.notes ?? '',
          assignedToUserId: editingLead.assignedToUserId,
        }
      : EMPTY_FORM
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  function validateClient(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }
    if (!/^[+]?[0-9\s().-]{7,20}$/.test(form.phone.trim())) {
      errors.phone = 'Phone number must be 7-20 valid characters.';
    }
    if (!form.companyName.trim()) {
      errors.companyName = 'Company name is required.';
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
      await onSubmit(
        {
          ...form,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          companyName: form.companyName.trim(),
          followUpDate: form.followUpDate ? form.followUpDate : null,
          notes: form.notes.trim(),
          assignedToUserId: form.assignedToUserId || null,
        },
        editingLead?.id
      );
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        setFieldErrors(err.fieldErrors);
      } else {
        setErrorMessage('Failed to save lead. Please try again.');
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
        aria-labelledby="lead-modal-title"
        className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 id="lead-modal-title" className="text-lg font-bold text-slate-900">
              {editingLead ? 'Edit Lead Details' : 'Add New Lead'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingLead
                ? 'Update customer contact information, status, owner, or follow-up plan.'
                : 'Capture a new potential customer into your CRM pipeline.'}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="lead-fullname"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="lead-fullname"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="lead-company"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="lead-company"
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Acme Corporation"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {fieldErrors.companyName && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.companyName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="lead-email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="lead-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@acme.com"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="lead-phone"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 123-4567"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="lead-source"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Lead Source <span className="text-rose-500">*</span>
              </label>
              <select
                id="lead-source"
                value={form.leadSource}
                onChange={(e) =>
                  setForm({ ...form, leadSource: e.target.value as LeadSource })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {LEAD_SOURCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="lead-status"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Lead Status <span className="text-rose-500">*</span>
              </label>
              <select
                id="lead-status"
                value={form.leadStatus}
                onChange={(e) =>
                  setForm({ ...form, leadStatus: e.target.value as LeadStatus })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {LEAD_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={isAdmin ? '' : 'sm:col-span-2'}>
              <label
                htmlFor="lead-followup"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Next Follow-up Date
              </label>
              <input
                id="lead-followup"
                type="date"
                value={form.followUpDate ?? ''}
                onChange={(e) =>
                  setForm({ ...form, followUpDate: e.target.value || null })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {isAdmin && (
              <div>
                <label
                  htmlFor="lead-assignee"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Assigned Owner
                </label>
                <select
                  id="lead-assignee"
                  value={form.assignedToUserId ?? ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      assignedToUserId: e.target.value || null,
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="">Unassigned</option>
                  {assignees.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="lead-notes"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Follow-up Notes &amp; Context
              </label>
              <textarea
                id="lead-notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Key pain points, next call agenda, or decision timeline..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
              />
              {fieldErrors.notes && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.notes}</p>
              )}
            </div>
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
                : editingLead
                ? 'Save Changes'
                : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
