import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useChronoStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-4 bottom-4 z-[60] flex max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#17171C] px-4 py-3 text-sm text-[#F5F2EB] shadow-xl"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C9A84C]" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          )}
          {toast.type === 'info' && (
            <Info className="h-4 w-4 shrink-0 text-[#A19B90]" />
          )}
          <span className="flex-1 text-xs leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#A19B90] transition-colors hover:text-[#F5F2EB]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
