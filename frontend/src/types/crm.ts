export type LeadStatus = 'NEW' | 'CONTACTED' | 'INTERESTED' | 'CONVERTED' | 'LOST';

export type LeadSource =
  | 'WEBSITE'
  | 'REFERRAL'
  | 'SOCIAL_MEDIA'
  | 'COLD_OUTREACH'
  | 'EVENT'
  | 'PARTNER'
  | 'OTHER';

export type UserRole = 'ADMIN' | 'USER';

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  leadSource: LeadSource;
  leadStatus: LeadStatus;
  followUpDate: string | null;
  notes: string | null;
  assignedToUserId: string | null;
  assignedToName: string | null;
  createdDate: string;
  updatedAt: string;
}

export interface LeadPayload {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  leadSource: LeadSource;
  leadStatus: LeadStatus;
  followUpDate: string | null;
  notes: string;
  assignedToUserId: string | null;
}

export interface LeadStats {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  interestedLeads: number;
  convertedLeads: number;
  lostLeads: number;
}

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export interface UserOption {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  assignedLeadCount: number;
  createdAt: string;
}

export interface AdminCreateUserPayload {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  active: boolean;
}

export interface AdminUpdateUserPayload {
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  newPassword?: string;
}

export interface BulkLeadUpdatePayload {
  leadIds: string[];
  applyStatus: boolean;
  leadStatus?: LeadStatus;
  applyAssignee: boolean;
  assignedToUserId: string | null;
}

export interface AuthResponse {
  token: string;
  user: UserSummary;
}

export interface ApiErrorPayload {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export const LEAD_STATUS_OPTIONS: {
  value: LeadStatus;
  label: string;
  badgeClass: string;
  dotClass: string;
}[] = [
  {
    value: 'NEW',
    label: 'New',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
    dotClass: 'bg-sky-500',
  },
  {
    value: 'CONTACTED',
    label: 'Contacted',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    dotClass: 'bg-amber-500',
  },
  {
    value: 'INTERESTED',
    label: 'Interested',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200',
    dotClass: 'bg-indigo-500',
  },
  {
    value: 'CONVERTED',
    label: 'Converted',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  {
    value: 'LOST',
    label: 'Lost',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    dotClass: 'bg-rose-500',
  },
];

export const LEAD_SOURCE_OPTIONS: { value: LeadSource; label: string }[] = [
  { value: 'WEBSITE', label: 'Website' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'SOCIAL_MEDIA', label: 'Social Media' },
  { value: 'COLD_OUTREACH', label: 'Cold Outreach' },
  { value: 'EVENT', label: 'Event' },
  { value: 'PARTNER', label: 'Partner' },
  { value: 'OTHER', label: 'Other' },
];

export function getStatusMeta(status: LeadStatus) {
  return (
    LEAD_STATUS_OPTIONS.find((item) => item.value === status) ?? LEAD_STATUS_OPTIONS[0]
  );
}

export function getSourceLabel(source: LeadSource): string {
  return LEAD_SOURCE_OPTIONS.find((item) => item.value === source)?.label ?? source;
}
