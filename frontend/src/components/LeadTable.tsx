import { Building2, Mail, Phone, User } from 'lucide-react';
import {
  getSourceLabel,
  type Lead,
  type LeadStatus,
  type UserOption,
} from '../types/crm';
import { formatCreatedDate, getInitials } from '../utils/formatters';
import {
  LeadActionButtons,
  LeadFollowUpBadge,
  LeadOwnerSelect,
  LeadStatusSelect,
} from './LeadControls';

interface LeadTableProps {
  leads: Lead[];
  isAdmin: boolean;
  assignees: UserOption[];
  selectedLeadIds: string[];
  updatingStatusId: string | null;
  updatingOwnerId: string | null;
  onToggleSelect: (leadId: string) => void;
  onToggleSelectAll: () => void;
  onStatusChange: (leadId: string, nextStatus: LeadStatus) => Promise<void>;
  onOwnerChange: (leadId: string, nextOwnerId: string | null) => Promise<void>;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function LeadTable({
  leads,
  isAdmin,
  assignees,
  selectedLeadIds,
  updatingStatusId,
  updatingOwnerId,
  onToggleSelect,
  onToggleSelectAll,
  onStatusChange,
  onOwnerChange,
  onEdit,
  onDelete,
}: LeadTableProps) {
  const allSelected =
    leads.length > 0 && leads.every((lead) => selectedLeadIds.includes(lead.id));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {isAdmin && (
                <th className="py-3.5 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all leads"
                    checked={allSelected}
                    onChange={onToggleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
              )}
              <th className="py-3.5 px-5">Lead &amp; Company</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Owner</th>
              <th className="py-3.5 px-4">Follow-Up</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {leads.map((lead) => {
              const isSelected = selectedLeadIds.includes(lead.id);

              return (
                <tr
                  key={lead.id}
                  className={`transition-colors group ${
                    isSelected ? 'bg-indigo-50/40' : 'hover:bg-slate-50/70'
                  }`}
                >
                  {isAdmin && (
                    <td className="py-4 pl-4 pr-2">
                      <input
                        type="checkbox"
                        aria-label={`Select ${lead.fullName}`}
                        checked={isSelected}
                        onChange={() => onToggleSelect(lead.id)}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>
                  )}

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
                        <span className="truncate max-w-[180px]">{lead.email}</span>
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
                    <LeadStatusSelect
                      lead={lead}
                      disabled={updatingStatusId === lead.id}
                      onChange={onStatusChange}
                    />
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    {isAdmin ? (
                      <LeadOwnerSelect
                        lead={lead}
                        assignees={assignees}
                        disabled={updatingOwnerId === lead.id}
                        onChange={onOwnerChange}
                      />
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {lead.assignedToName || 'Unassigned'}
                      </span>
                    )}
                  </td>

                  <td className="py-4 px-4">
                    {lead.followUpDate ? (
                      <LeadFollowUpBadge followUpDate={lead.followUpDate} />
                    ) : (
                      <span className="text-xs text-slate-400">No date set</span>
                    )}
                    {lead.notes && (
                      <p
                        title={lead.notes}
                        className="text-xs text-slate-500 mt-1 max-w-[190px] truncate"
                      >
                        {lead.notes}
                      </p>
                    )}
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-500">
                    {formatCreatedDate(lead.createdDate)}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap text-right">
                    <LeadActionButtons
                      lead={lead}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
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
