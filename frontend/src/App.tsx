import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Layers,
  LayoutGrid,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Table2,
  UserCheck,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { LeadCardGrid } from './components/LeadCardGrid';
import { LeadFormModal } from './components/LeadFormModal';
import { LeadTable } from './components/LeadTable';
import { StatsCards } from './components/StatsCards';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import {
  ApiClientError,
  createLead,
  deleteLead,
  fetchCurrentUser,
  fetchLeadStats,
  fetchLeads,
  getStoredToken,
  logoutApi,
  setStoredToken,
  updateLead,
  updateLeadStatus,
} from './services/api';
import {
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  type AuthResponse,
  type Lead,
  type LeadPayload,
  type LeadSource,
  type LeadStats,
  type LeadStatus,
  type UserSummary,
} from './types/crm';

const EMPTY_STATS: LeadStats = {
  totalLeads: 0,
  newLeads: 0,
  contactedLeads: 0,
  interestedLeads: 0,
  convertedLeads: 0,
  lostLeads: 0,
};

export function App() {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<LeadStats>(EMPTY_STATS);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | ''>('');
  const [sourceFilter, setSourceFilter] = useState<LeadSource | ''>('');
  const [sortOption, setSortOption] = useState<string>('createdDate:desc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        if (active) setCheckingSession(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser();
        if (active) setUser(currentUser);
      } catch {
        setStoredToken(null);
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const handleUnauthorized = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setLeads([]);
    setStats(EMPTY_STATS);
    showToast('error', 'Your session expired. Please sign in again.');
  }, [showToast]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoadingLeads(true);
    setLoadError(null);
    const [sortBy, sortDir] = sortOption.split(':') as [string, 'asc' | 'desc'];
    try {
      const [leadsData, statsData] = await Promise.all([
        fetchLeads({
          search: debouncedSearch,
          status: statusFilter,
          source: sourceFilter,
          sortBy,
          sortDir,
        }),
        fetchLeadStats(),
      ]);
      setLeads(leadsData);
      setStats(statsData);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load leads from the server.'
      );
    } finally {
      setLoadingLeads(false);
    }
  }, [user, debouncedSearch, statusFilter, sourceFilter, sortOption, handleUnauthorized]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  function handleAuthenticated(auth: AuthResponse) {
    setStoredToken(auth.token);
    setUser(auth.user);
    showToast('success', `Signed in as ${auth.user.fullName}`);
  }

  async function handleLogout() {
    await logoutApi();
    setStoredToken(null);
    setUser(null);
    setLeads([]);
    setStats(EMPTY_STATS);
  }

  async function handleSaveLead(payload: LeadPayload, editingId?: string) {
    try {
      if (editingId) {
        await updateLead(editingId, payload);
        showToast('success', `Updated ${payload.fullName}`);
      } else {
        await createLead(payload);
        showToast('success', `Added ${payload.fullName} to leads`);
      }
      await loadDashboardData();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
      }
      throw err;
    }
  }

  async function handleQuickStatusChange(leadId: string, nextStatus: LeadStatus) {
    setUpdatingStatusId(leadId);
    try {
      const updated = await updateLeadStatus(leadId, nextStatus);
      setLeads((prev) => prev.map((item) => (item.id === leadId ? updated : item)));
      const latestStats = await fetchLeadStats();
      setStats(latestStats);
      showToast('success', `Moved ${updated.fullName} to ${nextStatus}`);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      showToast(
        'error',
        err instanceof Error ? err.message : 'Could not update lead status.'
      );
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!leadToDelete) return;
    setDeleting(true);
    try {
      await deleteLead(leadToDelete.id);
      showToast('success', `Removed ${leadToDelete.fullName}`);
      setLeadToDelete(null);
      await loadDashboardData();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to delete lead.'
      );
    } finally {
      setDeleting(false);
    }
  }

  function clearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setSourceFilter('');
  }

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || sourceFilter
  );

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
          Loading PulseCRM workspace...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen onAuthenticated={handleAuthenticated} />
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                PulseCRM
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                Lead Management
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-xs text-slate-700">
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span className="font-semibold">{user.fullName}</span>
              <span className="text-slate-400">&bull;</span>
              <span className="text-slate-500">{user.email}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingLead(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Lead</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Sign out"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Sales Lead Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Monitor lead acquisition, track stage progress, and schedule timely follow-ups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboardData()}
            disabled={loadingLeads}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLeads ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* KPI Cards & Pipeline Bar */}
        <StatsCards
          stats={stats}
          activeStatusFilter={statusFilter}
          onSelectStatusFilter={setStatusFilter}
        />

        {/* Search, Filter & View Controls */}
        <section
          aria-label="Search and filter leads"
          className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
        >
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search leads"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, company, email, or phone..."
                className="w-full pl-10 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as LeadStatus | '')}
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as LeadSource | '')}
              className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="">All Sources</option>
              {LEAD_SOURCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}

            <div className="inline-flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Sort leads"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="createdDate:desc">Newest First</option>
                <option value="createdDate:asc">Oldest First</option>
                <option value="fullName:asc">Name (A–Z)</option>
                <option value="companyName:asc">Company (A–Z)</option>
                <option value="followUpDate:asc">Next Follow-Up</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="Lead view layout"
              className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Table2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-label="Card view"
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-indigo-600 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Leads Error Banner */}
        {loadError && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center justify-between gap-4 text-sm text-rose-700"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void loadDashboardData()}
              className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Leads Listing */}
        {loadingLeads && leads.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading leads...
          </div>
        ) : leads.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              {hasActiveFilters ? 'No matching leads found' : 'No leads in your pipeline yet'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {hasActiveFilters
                ? 'Try adjusting your search keywords or clearing active filters.'
                : 'Add your first prospective customer to start tracking follow-ups.'}
            </p>
            <div className="mt-5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 cursor-pointer"
                >
                  Clear All Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLead(null);
                    setIsFormOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add First Lead
                </button>
              )}
            </div>
          </div>
        ) : viewMode === 'table' ? (
          <LeadTable
            leads={leads}
            updatingStatusId={updatingStatusId}
            onStatusChange={handleQuickStatusChange}
            onEdit={(lead) => {
              setEditingLead(lead);
              setIsFormOpen(true);
            }}
            onDelete={setLeadToDelete}
          />
        ) : (
          <LeadCardGrid
            leads={leads}
            updatingStatusId={updatingStatusId}
            onStatusChange={handleQuickStatusChange}
            onEdit={(lead) => {
              setEditingLead(lead);
              setIsFormOpen(true);
            }}
            onDelete={setLeadToDelete}
          />
        )}
      </main>

      {isFormOpen && (
        <LeadFormModal
          key={editingLead?.id ?? 'new'}
          editingLead={editingLead}
          onClose={() => {
            setIsFormOpen(false);
            setEditingLead(null);
          }}
          onSubmit={handleSaveLead}
        />
      )}

      <ConfirmDeleteModal
        lead={leadToDelete}
        deleting={deleting}
        onCancel={() => setLeadToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
