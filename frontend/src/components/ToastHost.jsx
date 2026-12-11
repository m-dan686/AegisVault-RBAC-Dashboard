import { useEffect, useState } from 'react';
import { subscribeToast } from '../api/axiosClient';
import { X, ShieldAlert } from 'lucide-react';

export default function ToastHost() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const unsub = subscribeToast((t) => {
      setToast({ ...t, id: Date.now() });
      window.clearTimeout(window.__rbacToastTimer);
      window.__rbacToastTimer = window.setTimeout(() => setToast(null), 5000);
    });
    return unsub;
  }, []);

  if (!toast) return null;

  return (
    <div className="fixed top-4 right-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] transition-all duration-200 ease-in-out">
      <div className="flex items-start gap-3 rounded-lg border border-[#881337] bg-[#9F1239] px-4 py-3 text-white shadow-sm">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-white" />
        <div className="flex-1 text-sm leading-5">
          <p className="font-semibold text-white">Security notice</p>
          <p className="mt-0.5 text-[#FFE4E6]">{toast.message}</p>
        </div>
        <button
          onClick={() => setToast(null)}
          className="rounded p-1 text-white transition-colors duration-200 ease-in-out hover:bg-[#881337]"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
