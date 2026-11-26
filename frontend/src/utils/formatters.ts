const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[0-9\s().-]{7,20}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  return PHONE_REGEX.test(value.trim());
}

export function formatCreatedDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getFollowUpDisplay(followUpDate: string | null): {
  label: string;
  badgeClass: string;
} | null {
  if (!followUpDate) return null;

  const [year, month, day] = followUpDate.split('-').map(Number);
  if (!year || !month || !day) return null;

  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const formatted = target.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  if (diffDays < 0) {
    return {
      label: `Overdue (${formatted})`,
      badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200',
    };
  }
  if (diffDays === 0) {
    return {
      label: 'Due Today',
      badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
    };
  }
  return {
    label: formatted,
    badgeClass: 'bg-slate-100 text-slate-700',
  };
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
