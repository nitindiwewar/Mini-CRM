import { Building2, CalendarClock, Mail, Pencil, Phone, Trash2 } from 'lucide-react';
import {
  LEAD_STATUS_OPTIONS,
  getSourceLabel,
  getStatusMeta,
  type Lead,
  type LeadStatus,
} from '../types/crm';
import { formatCreatedDate, getFollowUpDisplay, getInitials } from '../utils/formatters';

interface LeadTableProps {
  leads: Lead[];
  updatingStatusId: string | null;
  onStatusChange: (leadId: string, nextStatus: LeadStatus) => Promise<void>;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadTable({
  leads,
  updatingStatusId,
  onStatusChange,
  onEdit,
  onDelete,
}: LeadTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-5">Lead &amp; Company</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Follow-Up</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {leads.map((lead) => {
              const statusMeta = getStatusMeta(lead.leadStatus);
              const followUp = getFollowUpDisplay(lead.followUpDate);
              const isUpdating = updatingStatusId === lead.id;

              return (
                <tr
                  key={lead.id}
                  className="hover:bg-slate-50/70 transition-colors group"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                        {getInitials(lead.fullName)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {lead.fullName}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{lead.companyName}</span>
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <a
                        href={`mailto:${lead.email}`}
                        className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-indigo-600 transition"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]">{lead.email}</span>
                      </a>
                      <a
                        href={`tel:${lead.phone}`}
                        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-600 transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{lead.phone}</span>
                      </a>
                    </div>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                      {getSourceLabel(lead.leadSource)}
                    </span>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    <select
                      aria-label={`Change status for ${lead.fullName}`}
                      value={lead.leadStatus}
                      disabled={isUpdating}
                      onChange={(e) =>
                        void onStatusChange(lead.id, e.target.value as LeadStatus)
                      }
                      className={`text-xs font-semibold rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer disabled:opacity-50 ${statusMeta.badgeClass}`}
                    >
                      {LEAD_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-4 px-4">
                    {followUp ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap ${followUp.badgeClass}`}
                      >
                        <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                        {followUp.label}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">No date set</span>
                    )}
                    {lead.notes && (
                      <p
                        title={lead.notes}
                        className="text-xs text-slate-500 mt-1 max-w-[220px] truncate"
                      >
                        {lead.notes}
                      </p>
                    )}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-500">
                    {formatCreatedDate(lead.createdDate)}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(lead)}
                        aria-label={`Edit ${lead.fullName}`}
                        title="Edit lead"
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(lead)}
                        aria-label={`Delete ${lead.fullName}`}
                        title="Delete lead"
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
    </div>
  );
}
