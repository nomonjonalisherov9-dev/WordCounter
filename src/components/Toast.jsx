import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'danger'
        ? AlertCircle
        : Info;

  const accent =
    toast.type === 'success'
      ? 'var(--accent-success)'
      : toast.type === 'danger'
        ? 'var(--accent-danger)'
        : 'var(--accent-primary)';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg"
      style={{
        backgroundColor: 'var(--bg-elevated)',
        borderColor: 'var(--border-strong)',
        color: 'var(--text-primary)',
      }}
    >
      <Icon className="h-4 w-4 shrink-0" style={{ color: accent }} />
      <span>{toast.message}</span>
    </div>
  );
}
