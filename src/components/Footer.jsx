import { ShieldCheck, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t, setAdminOpen } = useApp();

  return (
    <footer
      className="theme-transition mt-8 border-t"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span style={{ color: 'var(--text-secondary)' }}>{t.footer.authorLabel}</span>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Nomonjon Alisherov
              </span>
              <span style={{ color: 'var(--border-strong)' }}>·</span>
              <a
                href="https://t.me/nomonjon_alisherov"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium transition-opacity hover:opacity-80"
                style={{ color: 'var(--accent-primary)' }}
              >
                <svg
                  className="h-3.5 w-3.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
                <span>@nomonjon_alisherov</span>
              </a>
            </div>
            <p
              className="flex items-center gap-1.5 text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-success)' }} />
              <span>{t.footer.privacy}</span>
            </p>
          </div>

          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} LexiCount Studio. {t.footer.rights}
          </div>
        </div>

        <div
          className="mt-5 flex items-center justify-center border-t pt-3.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-100 opacity-75"
            style={{
              backgroundColor: 'var(--bg-deep)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Lock className="h-3 w-3" />
            <span>{t.footer.adminPanel}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
