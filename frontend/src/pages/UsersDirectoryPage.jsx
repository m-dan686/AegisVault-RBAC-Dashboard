import { useCallback, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { Search, Users, RefreshCw } from 'lucide-react';

export default function UsersDirectoryPage() {
  const { user: me, refreshProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadRoles = useCallback(async () => {
    try {
      const res = await axiosClient.get('/matrix');
      setRoles(res.data.roles || []);
    } catch {
      setRoles([]);
    }
  }, []);

  const loadUsers = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/users', { params: { search: q || undefined, size: 50 } });
      setUsers(res.data.content || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load data from server');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
    loadUsers('');
  }, [loadRoles, loadUsers]);

  const onSearch = (e) => {
    e.preventDefault();
    loadUsers(search.trim());
  };

  const handleRoleChange = async (userId, roleId) => {
    setBusyId(userId);
    try {
      await axiosClient.patch('/users/' + userId + '/role', { roleId: Number(roleId) });
      await loadUsers(search.trim());
      await refreshProfile();
    } catch {
      // toast handled globally
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (u) => {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setBusyId(u.id);
    try {
      await axiosClient.patch('/users/' + u.id + '/status', { status: next });
      await loadUsers(search.trim());
      await refreshProfile();
    } catch {
      // toast handled globally
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#0F172A]">Users Directory</h2>
          <p className="mt-1 text-sm text-[#64748B]">Manage user roles and account status. Changes apply immediately.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#9F1239] bg-[#FAF5FF] px-3 py-2 text-sm text-[#64748B] shadow-md">
          <Users className="h-4 w-4 text-[#5B21B6]" />
          <span><span className="font-semibold text-[#0F172A]">{users.length}</span> users</span>
        </div>
      </div>

      <div className="rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#3B0764] bg-[#FAF5FF] p-4 shadow-md">
        <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[260px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] focus:ring-2 focus:ring-[#EDE9FE]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-in-out hover:bg-[#4C1D95]"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => { setSearch(''); loadUsers(''); loadRoles(); }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors duration-200 ease-in-out hover:bg-[#F8FAFC]"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#9F1239] bg-[#FAF5FF] shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E2E8F0]">
            <thead className="bg-[#3B0764] text-white">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Role</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">Created</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-[#FAF5FF]">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[#64748B]">Loading users...</td></tr>
              ) : error ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[#B91C1C]">{error}</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[#64748B]">No users found.</td></tr>
              ) : (
                users.map((u) => {
                  const isSelf = me?.id === u.id;
                  return (
                    <tr key={u.id} className="transition-colors duration-200 ease-in-out hover:bg-[#EDE9FE]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#0F172A]">{u.email}</span>
                          {isSelf && <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-semibold text-[#475569]">You</span>}
                        </div>
                        <p className="text-xs text-[#64748B]">ID: {u.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#4C1D95]">
                            {u.role?.name}
                          </span>
                        </div>
                        <div className="mt-2">
                          <select
                            value={u.role?.id ?? ''}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            disabled={busyId === u.id || roles.length === 0}
                            className="w-full max-w-[200px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] outline-none transition-colors duration-200 ease-in-out focus:border-[#5B21B6] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
                          >
                            {roles.length === 0 && <option value={u.role?.id ?? ''}>{u.role?.name || '—'}</option>}
                            {roles.map((r) => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ' + (u.status === 'ACTIVE' ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEE2E2] text-[#991B1B]')}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-[#64748B]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleStatusToggle(u)}
                          disabled={busyId === u.id}
                          className="inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ease-in-out disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
