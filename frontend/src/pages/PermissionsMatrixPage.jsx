import { useCallback, useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { Grid3X3, RefreshCw, Lock, Plus, Trash2, X } from 'lucide-react';

export default function PermissionsMatrixPage() {
  const { user, refreshProfile } = useAuth();
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pending, setPending] = useState({});
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [roleError, setRoleError] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/matrix');
      setMatrix(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load data from server');
      setMatrix(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const grantedSet = useMemo(() => {
    const s = new Set();
    (matrix?.mappings || []).forEach((m) => s.add(`${m.roleId}:${m.permissionId}`));
    return s;
  }, [matrix]);

  const groupedPermissions = useMemo(() => {
    const groups = {};
    (matrix?.permissions || []).forEach((p) => {
      const mod = p.module || 'Other';
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push(p);
    });
    return Object.entries(groups).map(([module, perms]) => ({ module, perms }));
  }, [matrix]);

  const toggle = async (roleId, permissionId) => {
    const key = `${roleId}:${permissionId}`;
    setPending((p) => ({ ...p, [key]: true }));
    try {
      await axiosClient.put('/matrix/toggle', { roleId, permissionId });
      await load();
      await refreshProfile();
    } catch {
      // global toast shows reason
    } finally {
      setPending((p) => { const n = { ...p }; delete n[key]; return n; });
    }
  };

  const roles = matrix?.roles || [];
  const callerRoleId = user?.role?.id;
  const canManageRoles = user?.permissions?.includes('ROLE_MANAGE');

  const createRole = async (event) => {
    event.preventDefault();
    setRoleError('');
    setCreatingRole(true);
    try {
      await axiosClient.post('/roles', {
        name: roleName.trim(),
        description: roleDescription.trim(),
      });
      setRoleModalOpen(false);
      setRoleName('');
      setRoleDescription('');
      await load();
    } catch (err) {
      setRoleError(err?.response?.data?.message || 'Unable to create role.');
    } finally {
      setCreatingRole(false);
    }
  };

  const deleteRole = async (role) => {
    if (!window.confirm(`Delete the custom role "${role.name}"? Users assigned to it will be moved to Viewer.`)) {
      return;
    }

    setRoleError('');
    setDeletingRoleId(role.id);
    try {
      await axiosClient.delete('/roles/' + role.id);
      await load();
      await refreshProfile();
    } catch (err) {
      setRoleError(err?.response?.data?.message || 'Unable to delete role.');
    } finally {
      setDeletingRoleId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[#1E1B4B]">Permissions Matrix</h2>
          <p className="mt-1 text-sm text-[#64748B]">Manage role access across protected capabilities.</p>
        </div>
        <div className="flex items-center gap-2">
          {canManageRoles && (
            <button
              onClick={() => { setRoleError(''); setRoleModalOpen(true); }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4C1D95] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#3B0764]"
            >
              <Plus className="h-4 w-4" />
              Create Role
            </button>
          )}
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E9D5FF] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition-colors duration-200 ease-in-out hover:bg-[#F3E8FF]"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {roleError && !roleModalOpen && (
        <p role="alert" className="rounded-lg border border-[#FECDD3] bg-[#FFE4E6] px-4 py-3 text-sm text-[#9F1239]">{roleError}</p>
      )}

      <div className="overflow-hidden rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#3B0764] bg-[#FAF5FF] shadow-md">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-[#64748B]">Loading matrix...</div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-[#B91C1C]">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-[#3B0764]">
                  <th className="sticky left-0 z-10 border-b border-r border-[#4C1D95] bg-[#3B0764] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white">
                    Permission
                  </th>
                  {roles.map((r) => {
                    const isSystemRole = r.isSystem ?? r.system ?? true;
                    return (
                    <th key={r.id} className="border-b border-[#4C1D95] px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-white">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-white">{r.name}</span>
                        {isSystemRole && (
                          <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-medium normal-case text-[#3B0764]">System</span>
                        )}
                        {canManageRoles && !isSystemRole && (
                          <button
                            type="button"
                            onClick={() => deleteRole(r)}
                            disabled={deletingRoleId === r.id}
                            aria-label={'Delete ' + r.name + ' role'}
                            title="Delete custom role"
                            className="mt-1 inline-flex items-center gap-1 rounded bg-[#9F1239] px-2 py-1 text-[10px] font-semibold normal-case text-white transition-colors hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Trash2 className="h-3 w-3" />
                            {deletingRoleId === r.id ? 'Deleting' : 'Delete'}
                          </button>
                        )}
                      </div>
                    </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {groupedPermissions.map((group) => (
                  <FragmentGroup
                    key={group.module}
                    group={group}
                    roles={roles}
                    grantedSet={grantedSet}
                    pending={pending}
                    callerRoleId={callerRoleId}
                    onToggle={toggle}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded border border-[#4C1D95] bg-[#4C1D95]"></span> Granted</span>
        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded border border-[#CBD5E1] bg-white"></span> Revoked</span>
        <span className="inline-flex items-center gap-2"><Lock className="h-3 w-3" /> Locked (immutable / self-lockout guard)</span>
      </div>

      {roleModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1E0B36]/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-role-title"
            className="w-full max-w-md rounded-xl border border-[#E9D5FF] bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 id="create-role-title" className="text-xl font-semibold text-[#1E1B4B]">Create custom role</h3>
                <p className="mt-1 text-sm text-[#64748B]">Add a role to the access matrix.</p>
              </div>
              <button
                type="button"
                onClick={() => setRoleModalOpen(false)}
                aria-label="Close dialog"
                className="rounded p-1 text-[#64748B] hover:bg-[#F3E8FF] hover:text-[#3B0764]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={createRole} className="space-y-4">
              <label className="block text-sm font-medium text-[#1E1B4B]">
                Role name
                <input
                  autoFocus
                  required
                  maxLength={64}
                  value={roleName}
                  onChange={(event) => setRoleName(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#E9D5FF] bg-white px-3 py-2.5 text-sm text-[#1E1B4B] outline-none focus:border-[#4C1D95] focus:ring-2 focus:ring-[#F3E8FF]"
                  placeholder="e.g. Auditor"
                />
              </label>
              <label className="block text-sm font-medium text-[#1E1B4B]">
                Description
                <textarea
                  maxLength={255}
                  rows={3}
                  value={roleDescription}
                  onChange={(event) => setRoleDescription(event.target.value)}
                  className="mt-1.5 w-full resize-y rounded-lg border border-[#E9D5FF] bg-white px-3 py-2.5 text-sm text-[#1E1B4B] outline-none focus:border-[#4C1D95] focus:ring-2 focus:ring-[#F3E8FF]"
                  placeholder="Optional role description"
                />
              </label>
              {roleError && <p role="alert" className="rounded-lg bg-[#FFE4E6] px-3 py-2 text-sm text-[#9F1239]">{roleError}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRoleModalOpen(false)}
                  className="rounded-lg border border-[#E9D5FF] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#FAF8FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingRole || !roleName.trim()}
                  className="rounded-lg bg-[#4C1D95] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3B0764] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingRole ? 'Creating...' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function FragmentGroup({ group, roles, grantedSet, pending, callerRoleId, onToggle }) {
  return (
    <>
      <tr>
        <td
          colSpan={1 + roles.length}
          className="border-b border-t border-[#DDD6FE] bg-[#EDE9FE] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#4C1D95]"
        >
          <div className="flex items-center gap-2">
            <Grid3X3 className="h-3.5 w-3.5 text-[#5B21B6]" />
            {group.module}
          </div>
        </td>
      </tr>
      {group.perms.map((perm) => (
        <tr key={perm.id} className="transition-colors duration-200 ease-in-out hover:bg-[#EDE9FE]">
          <td className="sticky left-0 z-10 border-b border-r border-[#E2E8F0] bg-[#FAF5FF] px-4 py-3">
            <p className="text-sm font-medium text-[#0F172A]">{perm.permKey}</p>
            <p className="text-xs text-[#64748B]">{perm.description}</p>
          </td>
          {roles.map((role) => {
            const checked = grantedSet.has(`${role.id}:${perm.id}`);
            const isSuperAdminCol = role.name === 'Super Admin' || role.id === 1;
            const isSelfRoleManage = role.id === callerRoleId && perm.permKey === 'ROLE_MANAGE';
            const locked = isSuperAdminCol || isSelfRoleManage;
            const key = `${role.id}:${perm.id}`;
            const isPending = !!pending[key];
            return (
              <td key={role.id} className="border-b border-[#E2E8F0] px-4 py-3 text-center">
                <div className="flex items-center justify-center">
                  <label className="relative inline-flex items-center" title={locked ? (isSuperAdminCol ? 'Super Admin is immutable' : 'Cannot revoke ROLE_MANAGE from your own role') : (checked ? 'Click to revoke' : 'Click to grant')}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={locked || isPending}
                      onChange={() => onToggle(role.id, perm.id)}
                      className="peer sr-only"
                    />
                    <span
                      className={'flex h-5 w-5 items-center justify-center rounded border transition-colors duration-200 ease-in-out ' + (checked ? 'border-[#4C1D95] bg-[#4C1D95]' : 'border-[#CBD5E1] bg-white')}
                    >
                      {checked && (
                        <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3.5-3.5a1 1 0 111.42-1.42l2.79 2.79 6.79-6.79a1 1 0 011.42 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </span>
                    {locked && <Lock className="ml-1.5 h-3 w-3 text-[#B91C1C]" />}
                  </label>
                </div>
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
