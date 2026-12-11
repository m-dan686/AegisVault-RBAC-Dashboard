import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { ScrollText, RefreshCw, Search, Filter } from 'lucide-react';

const ACTION_OPTIONS = [
  '',
  'USER_VIEW', 'USER_MANAGE', 'ROLE_VIEW', 'ROLE_MANAGE', 'LOG_VIEW',
  'RECORD_CREATE', 'RECORD_UPDATE', 'RECORD_DELETE', 'DATA_EXPORT', 'BATCH_APPROVE',
];

export default function AccessDeniedLogsPage() {
  const [logs, setLogs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const loadRoles = useCallback(async () => {
    try {
      const res = await axiosClient.get('/matrix');
      setRoles(res.data.roles || []);
    } catch {
      // fallback to static list if ROLE_VIEW not granted
      setRoles([
        { name: 'Super Admin' }, { name: 'Admin' }, { name: 'Manager' }, { name: 'Editor' }, { name: 'Viewer' },
      ]);
    }
  }, []);

  const loadLogs = useCallback(async (filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const params = { size: 50 };
      if (filters.user) params.user = filters.user;
      if (filters.roleName) params.roleName = filters.roleName;
      if (filters.attemptedAction) params.attemptedAction = filters.attemptedAction;
      const res = await axiosClient.get('/logs/denied', { params });
      setLogs(res.data.content || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load data from server');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
    loadLogs({});
  }, [loadRoles, loadLogs]);

  const applyFilters = (e) => {
    e.preventDefault();
    loadLogs({ user: userFilter.trim(), roleName: roleFilter, attemptedAction: actionFilter });
  };

  const reset = () => {
    setUserFilter('');
    setRoleFilter('');
    setActionFilter('');
    loadLogs({});
  };

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-lg border-l-8 border-[#3B0764] bg-cover bg-center px-6 py-6 text-white shadow-sm"
        style={{ backgroundImage: "url('/images/audit-architecture.svg')" }}
      >
        <div className="absolute inset-0 bg-[#881337]/42" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Access-Denied Audit Log</h2>
            <p className="mt-1 text-sm text-white/80">Read-only record of denied access attempts. Entries are immutable and captured in real time.</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/20 bg-[#881337]/70 px-3 py-2 text-sm text-white">
            <ScrollText className="h-4 w-4" />
            <span><span className="font-semibold">{logs.length}</span> events</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#3B0764] bg-[#FAF5FF] p-4 shadow-md">
        <form onSubmit={applyFilters} className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-1">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]">User email</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                placeholder="Search email..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]">Role</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
            >
              <option value="">All roles</option>
              {roles.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#64748B]">Attempted action</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
            >
              <option value="">All actions</option>
              {ACTION_OPTIONS.filter(Boolean).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#4C1D95]"
            >
              <Filter className="h-4 w-4" />
              Apply
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors duration-200 ease-in-out hover:bg-[#F8FAFC]"
              title="Reset filters"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#9F1239] bg-[#FAF5FF] shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E2E8F0]">
            <thead className="bg-[#3B0764]">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Timestamp</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">User email</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Role (snapshot)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Attempted action</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Endpoint</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Source IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-[#FAF5FF]">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748B]">Loading audit logs...</td></tr>
              ) : error ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-[#B91C1C]">{error}</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748B]">No denied-access events found.</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="transition-colors duration-200 ease-in-out hover:bg-[#EDE9FE]">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-[#475569]">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{log.userEmail || <span className="text-[#94A3B8]">Unknown</span>}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#475569]">
                        {log.roleName || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-full bg-[#9F1239] px-2.5 py-0.5 text-xs font-semibold text-white">
                        {log.attemptedAction}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-[#475569]">{log.endpoint}</td>
                    <td className="px-4 py-3 text-sm font-mono text-[#64748B]">{log.ipAddress}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
