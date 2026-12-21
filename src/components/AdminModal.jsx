import { useState, useMemo } from 'react';
import {
  X,
  Lock,
  Palette,
  Sliders,
  Gauge,
  Activity,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_DARK_TOKENS,
  DEFAULT_LIGHT_TOKENS,
  DEFAULT_SLIDER_THEMES,
  EDITABLE_TOKEN_KEYS,
} from '../data/themes';
import { DEFAULT_PLATFORM_LIMITS, DEFAULT_ANALYTICS_CONFIG } from '../data/platforms';
import { downloadFile } from '../utils/textTransform';

const ADMIN_KEY = 'nomonjon_alisherov';

export default function AdminModal() {
  const {
    t,
    adminOpen,
    setAdminOpen,
    darkTokens,
    setDarkTokens,
    lightTokens,
    setLightTokens,
    sliderThemes,
    setSliderThemes,
    activeSlideIndex,
    setActiveSlideIndex,
    autoPlay,
    setAutoPlay,
    autoPlayInterval,
    setAutoPlayInterval,
    platformLimits,
    setPlatformLimits,
    analyticsConfig,
    setAnalyticsConfig,
    documents,
    usageStats,
    showToast,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState('theme');
  const [tokenMode, setTokenMode] = useState('dark');

  const [draftDarkTokens, setDraftDarkTokens] = useState(darkTokens);
  const [draftLightTokens, setDraftLightTokens] = useState(lightTokens);

  const [newPlatformName, setNewPlatformName] = useState('');
  const [newPlatformLimit, setNewPlatformLimit] = useState('');

  const storageSizeKb = useMemo(() => {
    if (!adminOpen) return '0.0';
    try {
      let total = 0;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        const val = window.localStorage.getItem(key) || '';
        total += (key.length + val.length) * 2;
      }
      return (total / 1024).toFixed(1);
    } catch {
      return '0.0';
    }
  }, [adminOpen, documents, sliderThemes, platformLimits]);

  if (!adminOpen) return null;

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_KEY) {
      setUnlocked(true);
      setAuthError(false);
      setPasswordInput('');
      setDraftDarkTokens(darkTokens);
      setDraftLightTokens(lightTokens);
    } else {
      setAuthError(true);
    }
  };

  const handleClose = () => {
    setAdminOpen(false);
    setPasswordInput('');
    setAuthError(false);
  };

  const handleTokenChange = (key, value) => {
    if (tokenMode === 'dark') {
      const updated = { ...draftDarkTokens, [key]: value };
      setDraftDarkTokens(updated);
      setDarkTokens(updated);
    } else {
      const updated = { ...draftLightTokens, [key]: value };
      setDraftLightTokens(updated);
      setLightTokens(updated);
    }
  };

  const handleResetTokens = () => {
    if (tokenMode === 'dark') {
      setDraftDarkTokens(DEFAULT_DARK_TOKENS);
      setDarkTokens(DEFAULT_DARK_TOKENS);
    } else {
      setDraftLightTokens(DEFAULT_LIGHT_TOKENS);
      setLightTokens(DEFAULT_LIGHT_TOKENS);
    }
    showToast(t.toasts.resetDone, 'success');
  };

  const handleUpdateSlide = (idx, field, val, mode = null) => {
    setSliderThemes((prev) =>
      prev.map((slide, i) => {
        if (i !== idx) return slide;
        if (!mode) return { ...slide, [field]: val };
        return {
          ...slide,
          [mode]: {
            ...slide[mode],
            [field]: val,
          },
        };
      })
    );
  };

  const handleAddSlide = () => {
    const next = {
      id: `custom-${Date.now()}`,
      name: `Custom ${sliderThemes.length + 1}`,
      dark: {
        bgApp: '#0B131A',
        bgSurface: '#13202B',
        bgElevated: '#1C2D3B',
        bgDeep: '#091016',
        borderSubtle: '#263847',
        accentPrimary: '#5EA3B8',
      },
      light: {
        bgApp: '#EEF2F5',
        bgSurface: '#FFFFFF',
        bgElevated: '#E3E9EE',
        bgDeep: '#F7FAFC',
        borderSubtle: '#C8D3DC',
        accentPrimary: '#1F6E87',
      },
    };
    setSliderThemes((prev) => [...prev, next]);
    showToast(t.toasts.saved, 'success');
  };

  const handleDeleteSlide = (idx) => {
    if (sliderThemes.length <= 1) return;
    setSliderThemes((prev) => prev.filter((_, i) => i !== idx));
    if (activeSlideIndex >= idx && activeSlideIndex > 0) {
      setActiveSlideIndex(activeSlideIndex - 1);
    }
  };

  const handleAddPlatform = (e) => {
    e.preventDefault();
    const limitNum = parseInt(newPlatformLimit, 10);
    if (!newPlatformName.trim() || !limitNum || limitNum <= 0) return;
    setPlatformLimits((prev) => [
      ...prev,
      {
        id: `plat-${Date.now()}`,
        name: newPlatformName.trim(),
        limit: limitNum,
        unit: 'chars',
      },
    ]);
    setNewPlatformName('');
    setNewPlatformLimit('');
    showToast(t.toasts.saved, 'success');
  };

  const handleExportConfig = () => {
    const config = {
      darkTokens,
      lightTokens,
      sliderThemes,
      autoPlay,
      autoPlayInterval,
      platformLimits,
      analyticsConfig,
    };
    downloadFile(
      JSON.stringify(config, null, 2),
      'lexicount-settings.json',
      'application/json;charset=utf-8'
    );
    showToast(t.toasts.downloaded, 'success');
  };

  const handleResetAllConfig = () => {
    setDarkTokens(DEFAULT_DARK_TOKENS);
    setLightTokens(DEFAULT_LIGHT_TOKENS);
    setDraftDarkTokens(DEFAULT_DARK_TOKENS);
    setDraftLightTokens(DEFAULT_LIGHT_TOKENS);
    setSliderThemes(DEFAULT_SLIDER_THEMES);
    setActiveSlideIndex(0);
    setAutoPlay(true);
    setAutoPlayInterval(20);
    setPlatformLimits(DEFAULT_PLATFORM_LIMITS);
    setAnalyticsConfig(DEFAULT_ANALYTICS_CONFIG);
    showToast(t.toasts.resetDone, 'success');
  };

  const activeTokenSet = tokenMode === 'dark' ? draftDarkTokens : draftLightTokens;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {t.admin.title}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {t.admin.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unlocked && (
              <button
                type="button"
                onClick={() => setUnlocked(false)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t.admin.logout}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
              style={{
                backgroundColor: 'var(--bg-deep)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handleLogin} className="space-y-4 p-6">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.admin.passwordLabel}
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setAuthError(false);
                }}
                placeholder={t.admin.passwordPlaceholder}
                autoFocus
                className="h-10 w-full rounded-lg border px-3 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: authError ? 'var(--accent-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              {authError && (
                <p className="mt-1.5 text-xs" style={{ color: 'var(--accent-danger)' }}>
                  {t.admin.wrongPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="h-10 w-full rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#06141B',
              }}
            >
              {t.admin.loginBtn}
            </button>
          </form>
        ) : (
          <>
            <div
              className="flex items-center gap-2 border-b px-5 py-2 text-[11px]"
              style={{
                backgroundColor: 'var(--bg-deep)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span>{t.admin.privacyNotice}</span>
            </div>

            <div
              className="flex flex-wrap gap-1 border-b px-4 py-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {[
                { id: 'theme', label: t.admin.tabs.theme, icon: Palette },
                { id: 'slider', label: t.admin.tabs.slider, icon: Sliders },
                { id: 'limits', label: t.admin.tabs.limits, icon: Gauge },
                { id: 'stats', label: t.admin.tabs.stats, icon: Activity },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
                    style={{
                      backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {activeTab === 'theme' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div
                      className="inline-flex rounded-md border p-0.5"
                      style={{
                        backgroundColor: 'var(--bg-deep)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {['dark', 'light'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setTokenMode(m)}
                          className="rounded px-3 py-1 text-xs font-medium"
                          style={{
                            backgroundColor: tokenMode === m ? 'var(--bg-elevated)' : 'transparent',
                            color:
                              tokenMode === m ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {m === 'dark' ? t.admin.darkTokens : t.admin.lightTokens}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetTokens}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--bg-deep)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t.admin.resetDefault}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast(t.toasts.saved, 'success')}
                        className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: '#06141B',
                        }}
                      >
                        {t.admin.saveTokens}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {EDITABLE_TOKEN_KEYS.map((key) => {
                      const val = activeTokenSet[key] || '#000000';
                      return (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                          style={{
                            backgroundColor: 'var(--bg-deep)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <span
                            className="font-editor-mono text-xs"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {key}
                          </span>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={val}
                              onChange={(e) => handleTokenChange(key, e.target.value)}
                              className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                            />
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => handleTokenChange(key, e.target.value)}
                              className="font-editor-mono h-7 w-20 rounded border px-1.5 text-xs outline-none"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'slider' && (
                <div className="space-y-4">
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                    style={{
                      backgroundColor: 'var(--bg-deep)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <label className="flex cursor-pointer items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={autoPlay}
                        onChange={(e) => setAutoPlay(e.target.checked)}
                        className="accent-[var(--accent-primary)]"
                      />
                      <span style={{ color: 'var(--text-primary)' }}>
                        {t.admin.autoPlayDefault}
                      </span>
                    </label>

                    <div className="flex items-center gap-2 text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>{t.admin.intervalSec}:</span>
                      <input
                        type="number"
                        min="5"
                        max="120"
                        value={autoPlayInterval}
                        onChange={(e) => setAutoPlayInterval(Number(e.target.value) || 20)}
                        className="h-8 w-20 rounded-md border px-2 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {sliderThemes.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="rounded-lg border p-3"
                        style={{
                          backgroundColor: 'var(--bg-deep)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={slide.name}
                            onChange={(e) => handleUpdateSlide(idx, 'name', e.target.value)}
                            className="h-8 flex-1 rounded-md border px-2.5 text-xs font-medium outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }}
                          />
                          {sliderThemes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSlide(idx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--accent-danger)',
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                          {[
                            { mode: 'dark', field: 'bgApp', label: 'Dark BG' },
                            { mode: 'dark', field: 'accentPrimary', label: 'Dark Accent' },
                            { mode: 'light', field: 'bgApp', label: 'Light BG' },
                            { mode: 'light', field: 'accentPrimary', label: 'Light Accent' },
                          ].map((c) => (
                            <label
                              key={`${c.mode}-${c.field}`}
                              className="flex items-center justify-between rounded border px-2 py-1"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <span>{c.label}</span>
                              <input
                                type="color"
                                value={slide[c.mode][c.field]}
                                onChange={(e) =>
                                  handleUpdateSlide(idx, c.field, e.target.value, c.mode)
                                }
                                className="h-5 w-5 cursor-pointer border-0 bg-transparent"
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSlide}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.admin.addSlide}</span>
                  </button>
                </div>
              )}

              {activeTab === 'limits' && (
                <div className="space-y-5">
                  <div>
                    <h3
                      className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.admin.wpmSettings}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {[
                        { key: 'readingWpm', label: t.admin.readingWpm },
                        { key: 'speakingWpm', label: t.admin.speakingWpm },
                        { key: 'writingWpm', label: t.admin.writingWpm },
                        { key: 'longSentenceThreshold', label: t.admin.longSentenceLimit },
                      ].map((item) => (
                        <div
                          key={item.key}
                          className="rounded-lg border p-2.5"
                          style={{
                            backgroundColor: 'var(--bg-deep)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <label
                            className="mb-1 block text-[11px]"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {item.label}
                          </label>
                          <input
                            type="number"
                            min="5"
                            value={analyticsConfig[item.key]}
                            onChange={(e) =>
                              setAnalyticsConfig((prev) => ({
                                ...prev,
                                [item.key]: Math.max(5, Number(e.target.value) || 5),
                              }))
                            }
                            className="h-8 w-full rounded border px-2 text-xs outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-subtle)',
                              color: 'var(--text-primary)',
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3
                      className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.admin.addPlatform}
                    </h3>
                    <form onSubmit={handleAddPlatform} className="mb-3 flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={newPlatformName}
                        onChange={(e) => setNewPlatformName(e.target.value)}
                        placeholder={t.admin.platformNamePlaceholder}
                        className="h-8 min-w-[160px] flex-1 rounded-md border px-2.5 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-deep)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <input
                        type="number"
                        min="1"
                        value={newPlatformLimit}
                        onChange={(e) => setNewPlatformLimit(e.target.value)}
                        placeholder={t.admin.platformLimitPlaceholder}
                        className="h-8 w-28 rounded-md border px-2.5 text-xs outline-none"
                        style={{
                          backgroundColor: 'var(--bg-deep)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <button
                        type="submit"
                        className="h-8 rounded-md px-3 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: '#06141B',
                        }}
                      >
                        {t.admin.addBtn}
                      </button>
                    </form>

                    <div className="space-y-1.5">
                      {platformLimits.map((plat) => (
                        <div
                          key={plat.id}
                          className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-deep)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          <span style={{ color: 'var(--text-primary)' }}>{plat.name}</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="1"
                              value={plat.limit}
                              onChange={(e) =>
                                setPlatformLimits((prev) =>
                                  prev.map((p) =>
                                    p.id === plat.id
                                      ? { ...p, limit: Math.max(1, Number(e.target.value) || 1) }
                                      : p
                                  )
                                )
                              }
                              className="h-7 w-20 rounded border px-2 text-xs outline-none"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--text-primary)',
                              }}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setPlatformLimits((prev) => prev.filter((p) => p.id !== plat.id))
                              }
                              className="inline-flex h-7 w-7 items-center justify-center rounded border"
                              style={{
                                borderColor: 'var(--border-subtle)',
                                color: 'var(--accent-danger)',
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { label: t.admin.statsDrafts, val: documents.length },
                      { label: t.admin.statsExports, val: usageStats.totalExports || 0 },
                      { label: t.admin.statsCleanups, val: usageStats.totalCleanups || 0 },
                      { label: t.admin.statsStorage, val: `${storageSizeKb} KB` },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="rounded-lg border p-3"
                        style={{
                          backgroundColor: 'var(--bg-deep)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div
                          className="tabular-nums text-xl font-semibold"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {s.val}
                        </div>
                        <div
                          className="mt-1 text-[11px]"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleExportConfig}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.admin.exportConfig}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetAllConfig}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-deep)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--accent-danger)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.admin.resetAllConfig}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
