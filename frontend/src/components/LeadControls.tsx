import { CalendarClock, Pencil, Trash2 } from 'lucide-react';
import {
  LEAD_STATUS_OPTIONS,
  getStatusMeta,
  type Lead,
  type LeadStatus,
  type UserOption,
} from '../types/crm';
import { getFollowUpDisplay } from '../utils/formatters';

interface LeadStatusSelectProps {
  lead: Lead;
  disabled: boolean;
  compact?: boolean;
  onChange: (leadId: string, nextStatus: LeadStatus) => Promise<void>;
}

export function LeadStatusSelect({
  lead,
  disabled,
  compact = false,
  onChange,
}: LeadStatusSelectProps) {
  const statusMeta = getStatusMeta(lead.leadStatus);
  return (
    <select
      aria-label={`Change status for ${lead.fullName}`}
      value={lead.leadStatus}
      disabled={disabled}
      onChange={(e) => void onChange(lead.id, e.target.value as LeadStatus)}
      className={`text-xs font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer disabled:opacity-50 shrink-0 ${
        compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
      } ${statusMeta.badgeClass}`}
    >
      {LEAD_STATUS_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
          {opt.label}
        </option>
      ))}
    </select>
  );
}

interface LeadOwnerSelectProps {
  lead: Lead;
  assignees: UserOption[];
  disabled: boolean;
  compact?: boolean;
  onChange: (leadId: string, nextOwnerId: string | null) => Promise<void>;
}

export function LeadOwnerSelect({
  lead,
  assignees,
  disabled,
  compact = false,
  onChange,
}: LeadOwnerSelectProps) {
  return (
    <select
      aria-label={`Assign owner for ${lead.fullName}`}
      value={lead.assignedToUserId ?? ''}
      disabled={disabled}
      onChange={(e) => void onChange(lead.id, e.target.value || null)}
      className={`text-xs rounded-lg border border-slate-200 bg-white px-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer disabled:opacity-50 ${
        compact ? 'py-1' : 'py-1.5 max-w-[150px]'
      }`}
    >
      <option value="">Unassigned</option>
      {assignees.map((u) => (
        <option key={u.id} value={u.id}>
          {u.fullName}
        </option>
      ))}
    </select>
  );
}

export function LeadFollowUpBadge({ followUpDate }: { followUpDate: string | null }) {
  const followUp = getFollowUpDisplay(followUpDate);
  if (!followUp) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${followUp.badgeClass}`}
    >
      <CalendarClock className="w-3.5 h-3.5 shrink-0" />
      {followUp.label}
    </span>
  );
}

interface LeadActionButtonsProps {
  lead: Lead;
  showLabels?: boolean;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadActionButtons({
  lead,
  showLabels = false,
  onEdit,
  onDelete,
}: LeadActionButtonsProps) {
  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={() => onEdit(lead)}
        aria-label={`Edit ${lead.fullName}`}
        title="Edit lead"
        className={`inline-flex items-center gap-1 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer ${
          showLabels ? 'px-2.5 py-1.5 text-xs font-medium' : 'p-2 text-slate-500'
        }`}
      >
        <Pencil className={showLabels ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {showLabels && 'Edit'}
      </button>
      <button
        type="button"
        onClick={() => onDelete(lead)}
        aria-label={`Delete ${lead.fullName}`}
        title="Delete lead"
        className={`inline-flex items-center gap-1 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer ${
          showLabels ? 'px-2.5 py-1.5 text-xs font-medium' : 'p-2 text-slate-500'
        }`}
      >
        <Trash2 className={showLabels ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {showLabels && 'Delete'}
      </button>
    </div>
  );
}
