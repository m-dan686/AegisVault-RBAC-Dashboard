import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { PlusCircle, Pencil, Trash2, Download, CheckCircle2, ShieldCheck, Play } from 'lucide-react';

const ACTIONS = [
  {
    id: 'create',
    title: 'Create Standard Record',
    description: 'Create Business Record',
    permission: 'RECORD_CREATE',
    method: 'post',
    url: '/sandbox/create-record',
    icon: PlusCircle,
    tone: 'neutral',
  },
  {
    id: 'update',
    title: 'Update Record',
    description: 'Modify Existing Record',
    permission: 'RECORD_UPDATE',
    method: 'put',
    url: '/sandbox/update-record',
    icon: Pencil,
    tone: 'neutral',
  },
  {
    id: 'delete',
    title: 'Delete System Record',
    description: 'Purge System Record',
    permission: 'RECORD_DELETE',
    method: 'delete',
    url: '/sandbox/delete-record',
    icon: Trash2,
    tone: 'danger',
  },
  {
    id: 'export',
    title: 'Export Sensitive CSV',
    description: 'Export Financial Dataset',
    permission: 'DATA_EXPORT',
    method: 'get',
    url: '/sandbox/export-csv',
    icon: Download,
    tone: 'neutral',
  },
  {
    id: 'approve',
    title: 'Approve Financial Batch',
    description: 'Authorize Payment Batch',
    permission: 'BATCH_APPROVE',
    method: 'post',
    url: '/sandbox/approve-batch',
    icon: CheckCircle2,
    tone: 'danger',
  },
];

export default function DashboardSandboxPage() {
  const { user } = useAuth();
  const [results, setResults] = useState({});
  const [running, setRunning] = useState({});

  const runAction = async (action) => {
    setRunning((r) => ({ ...r, [action.id]: true }));
    try {
      const res = await axiosClient[action.method](action.url);
      setResults((prev) => ({
        ...prev,
        [action.id]: { ok: true, data: res.data, at: new Date().toLocaleTimeString() },
      }));
    } catch (err) {
      const msg = err?.response?.data?.message || 'Request failed.';
      setResults((prev) => ({
        ...prev,
        [action.id]: { ok: false, message: msg, at: new Date().toLocaleTimeString() },
      }));
    } finally {
      setRunning((r) => ({ ...r, [action.id]: false }));
    }
  };

  const permissions = user?.permissions || [];

  return (
    <div className="space-y-6">
      <div
        className="relative overflow-hidden rounded-lg border-l-8 border-[#9F1239] bg-cover bg-center px-6 py-6 text-white shadow-sm"
        style={{ backgroundImage: "url('/images/security-network.svg')" }}
      >
        <div className="absolute inset-0 bg-[#2E1065]/42" aria-hidden="true" />
        <div className="relative z-10">
          <h2 className="text-2xl font-semibold">Policy Sandbox</h2>
          <p className="mt-1 text-sm text-white/85">
            Live role enforcement and security activity for the signed-in identity.
          </p>
        </div>
      </div>

      <div className="rounded-xl border-2 border-[#DDD6FE] border-t-4 border-t-[#3B0764] bg-[#FAF5FF] p-5 shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDE9FE] text-[#5B21B6]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-[#64748B]">Active session</p>
              <p className="text-base font-semibold text-[#0F172A]">
                {user?.email}{' '}
                <span className="ml-2 inline-flex items-center rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#4C1D95]">
                  {user?.role?.name}
                </span>
              </p>
            </div>
          </div>
          <div className="text-sm text-[#64748B]">
            <span className="font-medium text-[#0F172A]">{permissions.length}</span> permissions granted
          </div>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">Live granted permissions</p>
          <div className="flex flex-wrap gap-2">
            {permissions.length === 0 ? (
              <span className="text-sm text-[#64748B]">No permissions granted.</span>
            ) : (
              permissions.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center rounded-full bg-[#EDE9FE] px-2.5 py-1 text-xs font-medium text-[#4C1D95]"
                >
                  {p}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          const result = results[action.id];
          const isRunning = running[action.id];
          const isDanger = action.tone === 'danger';
          return (
            <div key={action.id} className={'flex flex-col rounded-xl border-2 border-[#DDD6FE] border-t-4 bg-[#FAF5FF] p-5 shadow-md ' + (isDanger ? 'border-t-[#9F1239]' : 'border-t-[#3B0764]')}>
              <div className="flex items-start justify-between gap-3">
                <div className={'flex h-10 w-10 items-center justify-center rounded-lg ' + (isDanger ? 'bg-[#FFE4E6] text-[#9F1239]' : 'bg-[#F3E8FF] text-[#4C1D95]')}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className={'inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ' + (isDanger ? 'bg-[#FFE4E6] text-[#9F1239]' : 'bg-[#F3E8FF] text-[#4C1D95]')}>
                  Requires: {action.permission}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#0F172A]">{action.title}</h3>
              <p className="mt-1 flex-1 text-sm text-[#64748B]">{action.description}</p>

              {result && (
                <div className={'mt-4 rounded-lg border px-3 py-2 text-sm ' + (result.ok ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#166534]' : 'border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]')}>
                  <p className="font-medium">{result.ok ? '200 OK - Executed' : 'Request denied'}</p>
                  <p className="mt-0.5 text-xs opacity-90">{result.ok ? result.data?.message : result.message}</p>
                  <p className="mt-1 text-[11px] opacity-75">{result.at}</p>
                </div>
              )}

              <button
                onClick={() => runAction(action)}
                disabled={isRunning}
                className={'mt-4 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 ease-in-out disabled:cursor-not-allowed disabled:opacity-70 ' + (isDanger ? 'bg-[#9F1239] hover:bg-[#881337]' : 'bg-[#4C1D95] hover:bg-[#3B0764]')}
              >
                <Play className="h-4 w-4" />
                {isRunning ? 'Running...' : 'Run action'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
