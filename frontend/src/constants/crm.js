export const LEAD_STATUS_OPTIONS = [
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

export const LEAD_SOURCE_OPTIONS = [
  { value: 'WEBSITE', label: 'Website' },
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'SOCIAL_MEDIA', label: 'Social Media' },
  { value: 'COLD_OUTREACH', label: 'Cold Outreach' },
  { value: 'EVENT', label: 'Event' },
  { value: 'PARTNER', label: 'Partner' },
  { value: 'OTHER', label: 'Other' },
];

export function getStatusMeta(status) {
  return (
    LEAD_STATUS_OPTIONS.find((item) => item.value === status) ?? LEAD_STATUS_OPTIONS[0]
  );
}

export function getSourceLabel(source) {
  return LEAD_SOURCE_OPTIONS.find((item) => item.value === source)?.label ?? source;
}
