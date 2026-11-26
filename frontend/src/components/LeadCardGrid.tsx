import { Building2, CalendarClock, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import {
  LEAD_STATUS_OPTIONS,
  getSourceLabel,
  getStatusMeta,
  type Lead,
  type LeadStatus,
} from '../types/crm';
import { formatCreatedDate, getFollowUpDisplay, getInitials } from '../utils/formatters';

interface LeadCardGridProps {
  leads: Lead[];
  updatingStatusId: string | null;
  onStatusChange: (leadId: string, nextStatus: LeadStatus) => Promise<void>;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadCardGrid({
  leads,
  updatingStatusId,
  onStatusChange,
  onEdit,
  onDelete,
}: LeadCardGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {leads.map((lead) => {
        const statusMeta = getStatusMeta(lead.leadStatus);
        const followUp = getFollowUpDisplay(lead.followUpDate);
        const isUpdating = updatingStatusId === lead.id;

        return (
          <article
            key={lead.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-sm transition flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                    {getInitials(lead.fullName)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {lead.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{lead.companyName}</span>
                    </p>
                  </div>
                </div>

                <select
                  aria-label={`Change status for ${lead.fullName}`}
                  value={lead.leadStatus}
                  disabled={isUpdating}
                  onChange={(e) =>
                    void onStatusChange(lead.id, e.target.value as LeadStatus)
                  }
                  className={`text-xs font-semibold rounded-full px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer disabled:opacity-50 shrink-0 ${statusMeta.badgeClass}`}
                >
                  {LEAD_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <a
                  href={`mailto:${lead.email}`}
                  className="flex items-center gap-2 hover:text-indigo-600 transition truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{lead.email}</span>
                </a>
                <a
                  href={`tel:${lead.phone}`}
                  className="flex items-center gap-2 hover:text-indigo-600 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{lead.phone}</span>
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                  {getSourceLabel(lead.leadSource)}
                </span>
                {followUp && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium ${followUp.badgeClass}`}
                  >
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    {followUp.label}
                  </span>
                )}
              </div>

              {lead.notes && (
                <p className="mt-3 text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100 line-clamp-2">
                  {lead.notes}
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
              <span>Added {formatCreatedDate(lead.createdDate)}</span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(lead)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 font-medium transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(lead)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-slate-600 hover:text-rose-600 hover:bg-rose-50 font-medium transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
