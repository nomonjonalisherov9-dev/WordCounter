import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  DEFAULT_DARK_TOKENS,
  DEFAULT_LIGHT_TOKENS,
  DEFAULT_SLIDER_THEMES,
} from '../data/themes';
import {
  DEFAULT_PLATFORM_LIMITS,
  DEFAULT_ANALYTICS_CONFIG,
} from '../data/platforms';
import { TRANSLATIONS } from '../data/translations';
import { analyzeText } from '../utils/textAnalytics';

const AppContext = createContext(null);

function createInitialDoc() {
  return {
    id: `doc-${Date.now()}`,
    title: 'Qoralama 1',
    content: '',
    updatedAt: Date.now(),
  };
}

export function AppProvider({ children }) {
  const [lang, setLang] = useLocalStorage('lc_lang', 'uz');
  const [themeMode, setThemeMode] = useLocalStorage('lc_theme_mode', 'dark');
  const [darkTokens, setDarkTokens] = useLocalStorage('lc_dark_tokens', DEFAULT_DARK_TOKENS);
  const [lightTokens, setLightTokens] = useLocalStorage('lc_light_tokens', DEFAULT_LIGHT_TOKENS);
  const [sliderThemes, setSliderThemes] = useLocalStorage('lc_slider_themes', DEFAULT_SLIDER_THEMES);
  const [activeSlideIndex, setActiveSlideIndex] = useLocalStorage('lc_active_slide', 0);
  const [autoPlay, setAutoPlay] = useLocalStorage('lc_slider_autoplay', true);
  const [autoPlayInterval, setAutoPlayInterval] = useLocalStorage('lc_slider_interval', 20);

  const [documents, setDocuments] = useLocalStorage('lc_documents', [createInitialDoc()]);
  const [activeDocId, setActiveDocId] = useLocalStorage('lc_active_doc_id', '');

  const [editorSettings, setEditorSettings] = useLocalStorage('lc_editor_settings', {
    fontFamily: 'sans',
    fontSize: 16,
    hyphenAsSingleWord: true,
    countNumbersAsWords: true,
  });

  const [platformLimits, setPlatformLimits] = useLocalStorage(
    'lc_platform_limits',
    DEFAULT_PLATFORM_LIMITS
  );
  const [analyticsConfig, setAnalyticsConfig] = useLocalStorage(
    'lc_analytics_config',
    DEFAULT_ANALYTICS_CONFIG
  );
  const [usageStats, setUsageStats] = useLocalStorage('lc_usage_stats', {
    totalExports: 0,
    totalCleanups: 0,
  });

  const [activeGoal, setActiveGoal] = useState(null);
  const [focusMode, setFocusMode] = useState(false);
  const [editorViewMode, setEditorViewMode] = useState('write');
  const [highlightKeyword, setHighlightKeyword] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.uz, [lang]);

  const safeDocs = documents && documents.length > 0 ? documents : [createInitialDoc()];
  const activeDoc = useMemo(() => {
    return safeDocs.find((d) => d.id === activeDocId) || safeDocs[0];
  }, [safeDocs, activeDocId]);

  useEffect(() => {
    if (!activeDocId || !safeDocs.some((d) => d.id === activeDocId)) {
      setActiveDocId(safeDocs[0].id);
    }
  }, [activeDocId, safeDocs, setActiveDocId]);

  const safeSlideIndex =
    sliderThemes.length > 0 ? Math.min(Math.max(0, activeSlideIndex), sliderThemes.length - 1) : 0;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeMode);
    root.lang = lang;

    const baseTokens = themeMode === 'dark' ? darkTokens : lightTokens;
    Object.entries(baseTokens).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });

    const currentSlide = sliderThemes[safeSlideIndex];
    if (currentSlide) {
      const palette = themeMode === 'dark' ? currentSlide.dark : currentSlide.light;
      if (palette) {
        if (safeSlideIndex !== 0) {
          root.style.setProperty('--bg-app', palette.bgApp);
          root.style.setProperty('--bg-surface', palette.bgSurface);
          root.style.setProperty('--bg-elevated', palette.bgElevated);
          root.style.setProperty('--bg-deep', palette.bgDeep);
          root.style.setProperty('--border-subtle', palette.borderSubtle);
          root.style.setProperty('--accent-primary', palette.accentPrimary);
        }
      }
    }
  }, [themeMode, lang, darkTokens, lightTokens, sliderThemes, safeSlideIndex]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 2600);
  }, []);

  const updateActiveDocContent = useCallback(
    (newContent) => {
      setDocuments((prev) => {
        const list = prev && prev.length > 0 ? prev : [createInitialDoc()];
        const targetId = activeDoc.id;
        return list.map((doc) =>
          doc.id === targetId ? { ...doc, content: newContent, updatedAt: Date.now() } : doc
        );
      });
    },
    [activeDoc.id, setDocuments]
  );

  const createDraft = useCallback(() => {
    const nextNum = safeDocs.length + 1;
    const newDoc = {
      id: `doc-${Date.now()}`,
      title: `${t.editor.defaultDraftTitle} ${nextNum}`,
      content: '',
      updatedAt: Date.now(),
    };
    setDocuments((prev) => [...prev, newDoc]);
    setActiveDocId(newDoc.id);
    showToast(t.toasts.draftCreated, 'success');
  }, [safeDocs.length, t, setDocuments, setActiveDocId, showToast]);

  const renameDraft = useCallback(
    (id, newTitle) => {
      const trimmed = newTitle.trim();
      if (!trimmed) return;
      setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, title: trimmed } : d)));
    },
    [setDocuments]
  );

  const deleteDraft = useCallback(
    (id) => {
      setDocuments((prev) => {
        if (prev.length <= 1) {
          return [{ ...prev[0], content: '', updatedAt: Date.now() }];
        }
        const filtered = prev.filter((d) => d.id !== id);
        if (activeDoc.id === id) {
          setActiveDocId(filtered[0].id);
        }
        return filtered;
      });
      showToast(t.toasts.draftDeleted);
    },
    [activeDoc.id, setDocuments, setActiveDocId, showToast, t]
  );

  const incrementStat = useCallback(
    (key) => {
      setUsageStats((prev) => ({
        ...prev,
        [key]: (prev[key] || 0) + 1,
      }));
    },
    [setUsageStats]
  );

  const selectKeywordForInspect = useCallback((phrase) => {
    setHighlightKeyword(phrase);
    setEditorViewMode('inspect');
  }, []);

  const stats = useMemo(
    () =>
      analyzeText(
        activeDoc.content,
        analyticsConfig,
        {
          hyphenAsSingleWord: editorSettings.hyphenAsSingleWord,
          countNumbersAsWords: editorSettings.countNumbersAsWords,
        },
        lang
      ),
    [
      activeDoc.content,
      analyticsConfig,
      editorSettings.hyphenAsSingleWord,
      editorSettings.countNumbersAsWords,
      lang,
    ]
  );

  const value = {
    lang,
    setLang,
    t,
    themeMode,
    setThemeMode,
    darkTokens,
    setDarkTokens,
    lightTokens,
    setLightTokens,
    sliderThemes,
    setSliderThemes,
    activeSlideIndex: safeSlideIndex,
    setActiveSlideIndex,
    autoPlay,
    setAutoPlay,
    autoPlayInterval,
    setAutoPlayInterval,
    documents: safeDocs,
    activeDoc,
    setActiveDocId,
    updateActiveDocContent,
    createDraft,
    renameDraft,
    deleteDraft,
    editorSettings,
    setEditorSettings,
    platformLimits,
    setPlatformLimits,
    analyticsConfig,
    setAnalyticsConfig,
    usageStats,
    incrementStat,
    activeGoal,
    setActiveGoal,
    focusMode,
    setFocusMode,
    editorViewMode,
    setEditorViewMode,
    highlightKeyword,
    setHighlightKeyword,
    selectKeywordForInspect,
    adminOpen,
    setAdminOpen,
    toast,
    showToast,
    stats,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
