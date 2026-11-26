import { useCallback, useEffect, useState } from 'react';
import {
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowUpDown,
  CheckSquare,
  Layers,
  LayoutGrid,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Table2,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminUsersPanel } from './components/AdminUsersPanel.jsx';
import { AuthScreen } from './components/AuthScreen.jsx';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal.jsx';
import { LeadCardGrid } from './components/LeadCardGrid.jsx';
import { LeadFormModal } from './components/LeadFormModal.jsx';
import { LeadTable } from './components/LeadTable.jsx';
import { StatsCards } from './components/StatsCards.jsx';
import { ToastBanner } from './components/ToastBanner.jsx';
import { LEAD_SOURCE_OPTIONS, LEAD_STATUS_OPTIONS } from './constants/crm.js';
import {
  ApiClientError,
  assignLeadOwner,
  bulkDeleteLeads,
  bulkUpdateLeads,
  createAdminUser,
  createLead,
  deleteAdminUser,
  deleteLead,
  fetchAdminUsers,
  fetchAssignees,
  fetchCurrentUser,
  fetchLeadStats,
  fetchLeads,
  getStoredToken,
  logoutApi,
  setStoredToken,
  updateAdminUser,
  updateLead,
  updateLeadStatus,
} from './services/api.js';

const EMPTY_STATS = {
  totalLeads: 0,
  newLeads: 0,
  contactedLeads: 0,
  interestedLeads: 0,
  convertedLeads: 0,
  lostLeads: 0,
};

function ProtectedShell({
  user,
  isAdmin,
  onOpenNewLead,
  onLogout,
}) {
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const isLeadsRoute = location.pathname === '/leads';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-0 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <NavLink to="/leads" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900">
                  Mini CRM
                </span>
                <span className="hidden lg:inline-block ml-2 text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  Lead Management
                </span>
              </div>
            </NavLink>

            {isAdmin && (
              <nav
                aria-label="Workspace sections"
                className="hidden md:flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200"
              >
                <NavLink
                  to="/leads"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`
                  }
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  Leads
                </NavLink>
                <NavLink
                  to="/admin/users"
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`
                  }
                >
                  <Users className="w-3.5 h-3.5" />
                  Users
                </NavLink>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-xs text-slate-700">
              {isAdmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span className="font-semibold">{user.fullName}</span>
              <span className="px-1.5 py-0.5 rounded bg-white text-[10px] font-bold uppercase tracking-wide text-slate-600 border border-slate-200">
                {user.role}
              </span>
            </div>

            {isLeadsRoute && (
              <button
                type="button"
                onClick={onOpenNewLead}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="sm:hidden">Add</span>
                <span className="hidden sm:inline">Add Lead</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void onLogout()}
              title="Sign out"
              aria-label="Logout"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Admin Navigation Row */}
        {isAdmin && (
          <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/70">
            <nav
              aria-label="Mobile workspace sections"
              className="grid grid-cols-2 flex-1 p-0.5 rounded-xl bg-slate-200/70"
            >
              <NavLink
                to="/leads"
                className={({ isActive }) =>
                  `inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                <CheckSquare className="w-3.5 h-3.5" />
                Leads
              </NavLink>
              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  `inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                <Users className="w-3.5 h-3.5" />
                Users
              </NavLink>
            </nav>
            <span className="text-[11px] font-semibold text-slate-600 px-2 py-1 rounded-lg bg-white border border-slate-200 truncate max-w-[120px]">
              {user.fullName}
            </span>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-6">
        <Outlet />
      </main>
    </div>
  );
}

export function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [assignees, setAssignees] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [sortOption, setSortOption] = useState('createdDate:desc');
  const [viewMode, setViewMode] = useState('table');

  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState('');
  const [bulkOwner, setBulkOwner] = useState('__UNCHANGED__');
  const [applyingBulk, setApplyingBulk] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [updatingOwnerId, setUpdatingOwnerId] = useState(null);
  const [toast, setToast] = useState(null);

  const isAdmin = user?.role === 'ADMIN';

  const showToast = useCallback((type, text) => {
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
    setAdminUsers([]);
    setAssignees([]);
    setSelectedLeadIds([]);
    navigate('/login', { replace: true });
    showToast('error', 'Your session expired. Please sign in again.');
  }, [navigate, showToast]);

  const handleApiError = useCallback(
    (err, fallbackMessage) => {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      showToast('error', err instanceof Error ? err.message : fallbackMessage);
    },
    [handleUnauthorized, showToast]
  );

  const fetchLeadsAndStats = useCallback(async () => {
    const [sortBy, sortDir] = sortOption.split(':');
    return Promise.all([
      fetchLeads({
        search: debouncedSearch,
        status: statusFilter,
        source: sourceFilter,
        assignedTo: ownerFilter,
        sortBy,
        sortDir,
      }),
      fetchLeadStats(),
    ]);
  }, [debouncedSearch, statusFilter, sourceFilter, ownerFilter, sortOption]);

  const refreshDashboard = useCallback(async () => {
    if (!user) return;
    setLoadingLeads(true);
    setLoadError(null);
    try {
      const [leadsData, statsData] = await fetchLeadsAndStats();
      setLeads(leadsData);
      setStats(statsData);
      setSelectedLeadIds((prev) =>
        prev.filter((id) => leadsData.some((lead) => lead.id === id))
      );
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
  }, [user, fetchLeadsAndStats, handleUnauthorized]);

  const refreshAssignees = useCallback(async () => {
    if (!user) return;
    try {
      setAssignees(await fetchAssignees());
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
      }
    }
  }, [user, handleUnauthorized]);

  const refreshAdminUsers = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoadingUsers(true);
    try {
      setAdminUsers(await fetchAdminUsers());
    } catch (err) {
      handleApiError(err, 'Unable to load user accounts.');
    } finally {
      setLoadingUsers(false);
    }
  }, [user, handleApiError]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function syncDashboard() {
      await Promise.resolve();
      if (!active) return;
      await refreshDashboard();
    }
    void syncDashboard();
    return () => {
      active = false;
    };
  }, [user, refreshDashboard]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function syncAssignees() {
      await Promise.resolve();
      if (!active) return;
      await refreshAssignees();
    }
    void syncAssignees();
    return () => {
      active = false;
    };
  }, [user, refreshAssignees]);

  useEffect(() => {
    if (!isAdmin || location.pathname !== '/admin/users') return;
    let active = true;
    async function syncUsers() {
      await Promise.resolve();
      if (!active) return;
      await refreshAdminUsers();
    }
    void syncUsers();
    return () => {
      active = false;
    };
  }, [isAdmin, location.pathname, refreshAdminUsers]);

  function handleAuthenticated(auth) {
    setStoredToken(auth.token);
    setUser(auth.user);
    const targetPath = location.state?.from?.pathname;
    const destination =
      targetPath && targetPath !== '/login' ? targetPath : '/leads';
    navigate(destination, { replace: true });
    showToast('success', `Signed in as ${auth.user.fullName}`);
  }

  async function handleLogout() {
    await logoutApi();
    setStoredToken(null);
    setUser(null);
    setLeads([]);
    setStats(EMPTY_STATS);
    setAdminUsers([]);
    setAssignees([]);
    setSelectedLeadIds([]);
    navigate('/login', { replace: true });
  }

  async function handleSaveLead(payload, editingId) {
    try {
      if (editingId) {
        await updateLead(editingId, payload);
        showToast('success', `Updated ${payload.fullName}`);
      } else {
        await createLead(payload);
        showToast('success', `Added ${payload.fullName} to leads`);
      }
      await refreshDashboard();
      if (isAdmin) void refreshAdminUsers();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
      }
      throw err;
    }
  }

  async function handleQuickStatusChange(leadId, nextStatus) {
    setUpdatingStatusId(leadId);
    try {
      const updated = await updateLeadStatus(leadId, nextStatus);
      setLeads((prev) => prev.map((item) => (item.id === leadId ? updated : item)));
      setStats(await fetchLeadStats());
      showToast('success', `Moved ${updated.fullName} to ${nextStatus}`);
    } catch (err) {
      handleApiError(err, 'Could not update lead status.');
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleQuickOwnerChange(leadId, nextOwnerId) {
    setUpdatingOwnerId(leadId);
    try {
      const updated = await assignLeadOwner(leadId, nextOwnerId);
      setLeads((prev) => prev.map((item) => (item.id === leadId ? updated : item)));
      showToast(
        'success',
        updated.assignedToName
          ? `Assigned ${updated.fullName} to ${updated.assignedToName}`
          : `Unassigned ${updated.fullName}`
      );
      if (ownerFilter) {
        await refreshDashboard();
      }
    } catch (err) {
      handleApiError(err, 'Could not reassign lead owner.');
    } finally {
      setUpdatingOwnerId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!leadToDelete) return;
    setDeleting(true);
    try {
      await deleteLead(leadToDelete.id);
      showToast('success', `Removed ${leadToDelete.fullName}`);
      setLeadToDelete(null);
      await refreshDashboard();
      if (isAdmin) void refreshAdminUsers();
    } catch (err) {
      handleApiError(err, 'Failed to delete lead.');
    } finally {
      setDeleting(false);
    }
  }

  function toggleSelectLead(leadId) {
    setSelectedLeadIds((prev) =>
      prev.includes(leadId) ? prev.filter((id) => id !== leadId) : [...prev, leadId]
    );
  }

  function toggleSelectAllLeads() {
    if (leads.length > 0 && leads.every((l) => selectedLeadIds.includes(l.id))) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  }

  async function handleApplyBulkUpdate() {
    if (selectedLeadIds.length === 0) return;
    const applyStatus = bulkStatus !== '';
    const applyAssignee = bulkOwner !== '__UNCHANGED__';
    if (!applyStatus && !applyAssignee) {
      showToast('error', 'Select a new status or owner to apply in bulk.');
      return;
    }

    setApplyingBulk(true);
    try {
      const res = await bulkUpdateLeads({
        leadIds: selectedLeadIds,
        applyStatus,
        leadStatus: applyStatus ? bulkStatus : undefined,
        applyAssignee,
        assignedToUserId:
          applyAssignee && bulkOwner !== '__UNASSIGNED__' ? bulkOwner : null,
      });
      showToast('success', `Updated ${res.updatedCount} selected lead(s).`);
      setSelectedLeadIds([]);
      setBulkStatus('');
      setBulkOwner('__UNCHANGED__');
      await refreshDashboard();
    } catch (err) {
      handleApiError(err, 'Bulk lead update failed.');
    } finally {
      setApplyingBulk(false);
    }
  }

  async function handleConfirmBulkDelete() {
    if (selectedLeadIds.length === 0) return;
    setApplyingBulk(true);
    try {
      const res = await bulkDeleteLeads(selectedLeadIds);
      showToast('success', `Deleted ${res.deletedCount} selected lead(s).`);
      setSelectedLeadIds([]);
      setConfirmBulkDelete(false);
      await refreshDashboard();
    } catch (err) {
      handleApiError(err, 'Bulk delete failed.');
    } finally {
      setApplyingBulk(false);
    }
  }

  async function handleCreateAdminUser(payload) {
    const created = await createAdminUser(payload);
    showToast('success', `Created user ${created.fullName}`);
    await Promise.all([refreshAdminUsers(), refreshAssignees()]);
  }

  async function handleUpdateAdminUser(userId, payload) {
    const updated = await updateAdminUser(userId, payload);
    showToast('success', `Updated ${updated.fullName}`);
    if (userId === user?.id) {
      setUser(await fetchCurrentUser());
    }
    await Promise.all([refreshAdminUsers(), refreshAssignees(), refreshDashboard()]);
  }

  async function handleDeleteAdminUser(target) {
    try {
      await deleteAdminUser(target.id);
      showToast('success', `Removed user ${target.fullName}`);
      if (ownerFilter === target.id) {
        setOwnerFilter('');
      }
      await Promise.all([refreshAdminUsers(), refreshAssignees(), refreshDashboard()]);
    } catch (err) {
      handleApiError(err, 'Failed to delete user.');
    }
  }

  function clearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setSourceFilter('');
    setOwnerFilter('');
  }

  const hasActiveFilters = Boolean(
    searchInput.trim() || statusFilter || sourceFilter || ownerFilter
  );

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
          Loading Mini CRM...
        </div>
      </div>
    );
  }

  const leadsDashboardView = (
    <>
      <div className="flex items-end justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Lead Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage potential customers, track lead status, and organize follow-ups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshDashboard()}
          disabled={loadingLeads}
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingLeads ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      <StatsCards
        stats={stats}
        activeStatusFilter={statusFilter}
        onSelectStatusFilter={setStatusFilter}
      />

      {/* Search, Filter & View Controls */}
      <section
        aria-label="Search and filter leads"
        className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-3 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 sm:gap-3"
      >
        <div className="flex-1 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative col-span-2 sm:flex-1 sm:min-w-[200px]">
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
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
            onChange={(e) => setSourceFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="">All Sources</option>
            {LEAD_SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by owner"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="col-span-2 sm:col-span-1 w-full sm:w-auto px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="">All Owners</option>
            <option value="unassigned">Unassigned</option>
            {assignees.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2">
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

          <div className="inline-flex items-center gap-1.5 flex-1 sm:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              aria-label="Sort leads"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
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
            className="hidden md:inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200"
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

      {/* Admin Bulk Adjustment Bar */}
      {isAdmin && selectedLeadIds.length > 0 && (
        <section
          aria-label="Bulk adjust selected leads"
          className="bg-indigo-950 text-white rounded-2xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-md"
        >
          <div className="flex items-center gap-2.5 text-sm">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/40 font-semibold text-xs">
              {selectedLeadIds.length} selected
            </span>
            <span className="text-indigo-100 text-xs sm:text-sm">
              Bulk adjust status, reassign owner, or remove leads:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Bulk status"
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg bg-white text-slate-900 font-medium focus:outline-none"
            >
              <option value="">Keep Status</option>
              {LEAD_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Set: {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Bulk owner"
              value={bulkOwner}
              onChange={(e) => setBulkOwner(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg bg-white text-slate-900 font-medium focus:outline-none"
            >
              <option value="__UNCHANGED__">Keep Owner</option>
              <option value="__UNASSIGNED__">Unassign</option>
              {assignees.map((u) => (
                <option key={u.id} value={u.id}>
                  Assign: {u.fullName}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={applyingBulk}
              onClick={() => void handleApplyBulkUpdate()}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
            >
              {applyingBulk ? 'Applying...' : 'Apply Changes'}
            </button>

            <button
              type="button"
              disabled={applyingBulk}
              onClick={() => setConfirmBulkDelete(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected
            </button>

            <button
              type="button"
              onClick={() => setSelectedLeadIds([])}
              className="px-2.5 py-1.5 rounded-lg text-xs text-indigo-200 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </section>
      )}

      {/* Leads Error Banner */}
      {loadError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center justify-between gap-4 text-sm text-rose-700"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void refreshDashboard()}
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
        <>
          {/* Mobile & Small Tablet always get responsive cards; md+ uses table */}
          <div className="md:hidden">
            <LeadCardGrid
              leads={leads}
              isAdmin={isAdmin}
              assignees={assignees}
              selectedLeadIds={selectedLeadIds}
              updatingStatusId={updatingStatusId}
              updatingOwnerId={updatingOwnerId}
              onToggleSelect={toggleSelectLead}
              onStatusChange={handleQuickStatusChange}
              onOwnerChange={handleQuickOwnerChange}
              onEdit={(lead) => {
                setEditingLead(lead);
                setIsFormOpen(true);
              }}
              onDelete={setLeadToDelete}
            />
          </div>
          <div className="hidden md:block">
            <LeadTable
              leads={leads}
              isAdmin={isAdmin}
              assignees={assignees}
              selectedLeadIds={selectedLeadIds}
              updatingStatusId={updatingStatusId}
              updatingOwnerId={updatingOwnerId}
              onToggleSelect={toggleSelectLead}
              onToggleSelectAll={toggleSelectAllLeads}
              onStatusChange={handleQuickStatusChange}
              onOwnerChange={handleQuickOwnerChange}
              onEdit={(lead) => {
                setEditingLead(lead);
                setIsFormOpen(true);
              }}
              onDelete={setLeadToDelete}
            />
          </div>
        </>
      ) : (
        <LeadCardGrid
          leads={leads}
          isAdmin={isAdmin}
          assignees={assignees}
          selectedLeadIds={selectedLeadIds}
          updatingStatusId={updatingStatusId}
          updatingOwnerId={updatingOwnerId}
          onToggleSelect={toggleSelectLead}
          onStatusChange={handleQuickStatusChange}
          onOwnerChange={handleQuickOwnerChange}
          onEdit={(lead) => {
            setEditingLead(lead);
            setIsFormOpen(true);
          }}
          onDelete={setLeadToDelete}
        />
      )}
    </>
  );

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/leads" replace />
            ) : (
              <AuthScreen onAuthenticated={handleAuthenticated} />
            )
          }
        />

        <Route
          element={
            <ProtectedShell
              user={user}
              isAdmin={isAdmin}
              onOpenNewLead={() => {
                setEditingLead(null);
                setIsFormOpen(true);
              }}
              onLogout={handleLogout}
            />
          }
        >
          <Route path="/leads" element={leadsDashboardView} />
          <Route
            path="/admin/users"
            element={
              isAdmin ? (
                <AdminUsersPanel
                  users={adminUsers}
                  loading={loadingUsers}
                  currentUserId={user.id}
                  onCreateUser={handleCreateAdminUser}
                  onUpdateUser={handleUpdateAdminUser}
                  onDeleteUser={handleDeleteAdminUser}
                  onFilterLeadsByUser={(targetUserId) => {
                    setOwnerFilter(targetUserId);
                    navigate('/leads');
                  }}
                />
              ) : (
                <Navigate to="/leads" replace />
              )
            }
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to={user ? '/leads' : '/login'} replace />}
        />
      </Routes>

      {isFormOpen && (
        <LeadFormModal
          key={editingLead?.id ?? 'new'}
          editingLead={editingLead}
          isAdmin={isAdmin}
          assignees={assignees}
          onClose={() => {
            setIsFormOpen(false);
            setEditingLead(null);
          }}
          onSubmit={handleSaveLead}
        />
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(leadToDelete)}
        title="Delete Lead"
        description={
          leadToDelete ? (
            <>
              Are you sure you want to permanently remove{' '}
              <span className="font-semibold text-slate-900">{leadToDelete.fullName}</span> from{' '}
              <span className="font-semibold text-slate-900">{leadToDelete.companyName}</span>?
              This action cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete Lead"
        deleting={deleting}
        onCancel={() => setLeadToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDeleteModal
        isOpen={confirmBulkDelete}
        title="Delete Selected Leads"
        description={
          <>
            Permanently delete{' '}
            <span className="font-semibold text-slate-900">{selectedLeadIds.length}</span>{' '}
            selected lead(s)? This action cannot be undone.
          </>
        }
        confirmLabel="Delete Selected"
        deleting={applyingBulk}
        onCancel={() => setConfirmBulkDelete(false)}
        onConfirm={handleConfirmBulkDelete}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default App;
