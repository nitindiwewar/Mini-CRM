import { CheckCircle2, PhoneCall, UserPlus, Users } from 'lucide-react';

export function StatsCards({
  stats,
  activeStatusFilter,
  onSelectStatusFilter,
}) {
  const conversionRate =
    stats.totalLeads > 0 ? Math.round((stats.convertedLeads / stats.totalLeads) * 100) : 0;

  const cards = [
    {
      label: 'Total Leads',
      value: stats.totalLeads,
      subtitle: `${conversionRate}% conversion`,
      filterValue: '',
      icon: Users,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-300',
    },
    {
      label: 'New Leads',
      value: stats.newLeads,
      subtitle: 'Pending contact',
      filterValue: 'NEW',
      icon: UserPlus,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      activeRing: 'ring-2 ring-sky-500 border-sky-300',
    },
    {
      label: 'Contacted',
      value: stats.contactedLeads,
      subtitle: `${stats.interestedLeads} interested`,
      filterValue: 'CONTACTED',
      icon: PhoneCall,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      activeRing: 'ring-2 ring-amber-500 border-amber-300',
    },
    {
      label: 'Converted',
      value: stats.convertedLeads,
      subtitle: `${stats.lostLeads} lost`,
      filterValue: 'CONVERTED',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-300',
    },
  ];

  return (
    <section aria-label="Lead pipeline metrics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4">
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
              className={`text-left bg-white rounded-xl sm:rounded-2xl border p-3 sm:p-4 lg:p-5 shadow-2xs hover:shadow-sm transition cursor-pointer min-w-0 ${
                isSelected ? card.activeRing : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
                    {card.label}
                  </p>
                  <p className="mt-1 sm:mt-1.5 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl shrink-0 ${card.iconBg} ${card.iconColor}`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>
              <p className="mt-1.5 sm:mt-2.5 text-[11px] sm:text-xs text-slate-500 truncate">
                {card.subtitle}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
