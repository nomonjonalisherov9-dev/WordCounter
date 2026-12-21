import { FileText, Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header() {
  const {
    lang,
    setLang,
    t,
    themeMode,
    setThemeMode,
    focusMode,
    setFocusMode,
    updateActiveDocContent,
    showToast,
  } = useApp();

  const handleLoadSample = () => {
    updateActiveDocContent(t.sampleText);
    showToast(t.toasts.sampleLoaded, 'success');
  };

  return (
    <header
      className="theme-transition sticky top-0 z-30 h-16 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-app) 88%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-full max-w-[1380px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/saviconn.svg"
            alt="LexiCount"
            className="h-8 w-8 shrink-0 rounded-lg"
          />
          <div className="flex items-baseline gap-2 truncate">
            <span
              className="text-base font-semibold tracking-tight sm:text-[17px]"
              style={{ color: 'var(--text-primary)' }}
            >
              LexiCount
            </span>
            <span
              className="hidden rounded px-1.5 py-0.5 text-[11px] font-medium sm:inline-block"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {t.brandSubtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            title={t.sampleBtn}
            className="theme-transition inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <FileText className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <span className="hidden md:inline">{t.sampleBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            title={focusMode ? t.exitFocus : t.focusMode}
            className="theme-transition inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium"
            style={{
              backgroundColor: focusMode ? 'var(--bg-elevated)' : 'var(--bg-surface)',
              borderColor: focusMode ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: focusMode ? 'var(--accent-primary)' : 'var(--text-primary)',
            }}
          >
            {focusMode ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden lg:inline">
              {focusMode ? t.exitFocus : t.focusMode}
            </span>
          </button>

          <div
            className="theme-transition inline-flex h-8 items-center rounded-md border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
            role="group"
            aria-label="Language switch"
          >
            {['uz', 'en', 'ru'].map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className="rounded px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            title={themeMode === 'dark' ? t.themeLight : t.themeDark}
            aria-label={themeMode === 'dark' ? t.themeLight : t.themeDark}
            className="theme-transition inline-flex h-8 w-8 items-center justify-center rounded-md border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            ) : (
              <Moon className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
