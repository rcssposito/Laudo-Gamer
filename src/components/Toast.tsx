import { CheckCircle2, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 z-50 max-w-sm pointer-events-none"
    >
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-sm border shadow-lg font-mono text-xs font-semibold ${
          isError
            ? 'bg-[#FEF2F2] border-[#A81C1C] text-[#A81C1C]'
            : 'bg-[#1E1B18] border-[#1E1B18] text-[#FAF6EE]'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
