import { CheckCircle2, PhoneCall, Sparkles, Users } from 'lucide-react';
import { LEAD_STATUS_OPTIONS, type LeadStats, type LeadStatus } from '../types/crm';

interface StatsCardsProps {
  stats: LeadStats;
  activeStatusFilter: LeadStatus | '';
  onSelectStatusFilter: (status: LeadStatus | '') => void;
}

export function StatsCards({
  stats,
  activeStatusFilter,
  onSelectStatusFilter,
}: StatsCardsProps) {
  const conversionRate =
    stats.totalLeads > 0 ? Math.round((stats.convertedLeads / stats.totalLeads) * 100) : 0;

  const cards: {
    label: string;
    value: number;
    subtitle: string;
    filterValue: LeadStatus | '';
    icon: typeof Users;
    iconBg: string;
    iconColor: string;
    activeRing: string;
  }[] = [
    {
      label: 'Total Leads',
      value: stats.totalLeads,
      subtitle: `${conversionRate}% overall conversion`,
      filterValue: '',
      icon: Users,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-300',
    },
    {
      label: 'New Leads',
      value: stats.newLeads,
      subtitle: 'Awaiting first outreach',
      filterValue: 'NEW',
      icon: Sparkles,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      activeRing: 'ring-2 ring-sky-500 border-sky-300',
    },
    {
      label: 'Contacted Leads',
      value: stats.contactedLeads,
      subtitle: `${stats.interestedLeads} marked interested`,
      filterValue: 'CONTACTED',
      icon: PhoneCall,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      activeRing: 'ring-2 ring-amber-500 border-amber-300',
    },
    {
      label: 'Converted Leads',
      value: stats.convertedLeads,
      subtitle: `${stats.lostLeads} closed-lost`,
      filterValue: 'CONVERTED',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-300',
    },
  ];

  const countByStatus: Record<LeadStatus, number> = {
    NEW: stats.newLeads,
    CONTACTED: stats.contactedLeads,
    INTERESTED: stats.interestedLeads,
    CONVERTED: stats.convertedLeads,
    LOST: stats.lostLeads,
  };

  return (
    <section aria-label="Lead pipeline metrics" className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeStatusFilter === card.filterValue && card.filterValue !== '';
          return (
            <button
              key={card.label}
              type="button"
              onClick={() =>
                onSelectStatusFilter(
                  card.filterValue === ''
                    ? ''
                    : activeStatusFilter === card.filterValue
                    ? ''
                    : card.filterValue
                )
              }
              className={`text-left bg-white rounded-2xl border p-5 shadow-2xs hover:shadow-sm transition cursor-pointer ${
                isSelected ? card.activeRing : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${card.iconBg} ${card.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Interactive 5-Stage Pipeline Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Pipeline Stages
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectStatusFilter('')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
              activeStatusFilter === ''
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({stats.totalLeads})
          </button>
          {LEAD_STATUS_OPTIONS.map((stage) => {
            const active = activeStatusFilter === stage.value;
            return (
              <button
                key={stage.value}
                type="button"
                onClick={() => onSelectStatusFilter(active ? '' : stage.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : `${stage.badgeClass} hover:opacity-85`
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    active ? 'bg-white' : stage.dotClass
                  }`}
                />
                {stage.label} ({countByStatus[stage.value]})
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
