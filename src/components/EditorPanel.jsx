import { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Undo2,
  Redo2,
  Type,
  Sparkles,
  Search,
  Upload,
  Copy,
  ClipboardList,
  Download,
  Trash2,
  Plus,
  X,
  Check,
  Pencil,
  SlidersHorizontal,
  ChevronDown,
  Eye,
  Edit3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useHistory } from '../hooks/useHistory';
import {
  analyzeText,
  buildInspectData,
  formatDuration,
  getNGrams,
} from '../utils/textAnalytics';
import {
  toUpperCaseText,
  toLowerCaseText,
  toTitleCaseText,
  toSentenceCaseText,
  cleanExtraSpaces,
  removeEmptyLines,
  removeDuplicateLines,
  sortLines,
  standardizeUzbekApostrophes,
  countMatches,
  replaceMatches,
  downloadFile,
  keywordsToCsv,
} from '../utils/textTransform';

export default function EditorPanel() {
  const {
    t,
    lang,
    documents,
    activeDoc,
    setActiveDocId,
    updateActiveDocContent,
    createDraft,
    renameDraft,
    deleteDraft,
    editorSettings,
    setEditorSettings,
    analyticsConfig,
    activeGoal,
    setActiveGoal,
    editorViewMode,
    setEditorViewMode,
    highlightKeyword,
    setHighlightKeyword,
    showToast,
    incrementStat,
    stats,
  } = useApp();

  const text = activeDoc.content;
  const { canUndo, canRedo, pushState, undo, redo, resetHistory } = useHistory(text, 40);

  const [openMenu, setOpenMenu] = useState(null);
  const [showFindBar, setShowFindBar] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [selectionText, setSelectionText] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [showLongSentences, setShowLongSentences] = useState(true);
  const [showRepeats, setShowRepeats] = useState(true);

  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const toolbarRef = useRef(null);
  const exportMenuRef = useRef(null);
  const typingTimerRef = useRef(null);
  const snapshotBeforeTypingRef = useRef(text);

  useEffect(() => {
    resetHistory(activeDoc.content);
    snapshotBeforeTypingRef.current = activeDoc.content;
    setSelectionText('');
  }, [activeDoc.id, resetHistory]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const inToolbar = toolbarRef.current && toolbarRef.current.contains(e.target);
      const inExport = exportMenuRef.current && exportMenuRef.current.contains(e.target);
      if (!inToolbar && !inExport) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const commitChange = useCallback(
    (nextText, toastMsg) => {
      if (nextText === text) return;
      pushState(text, nextText);
      snapshotBeforeTypingRef.current = nextText;
      updateActiveDocContent(nextText);
      if (toastMsg) showToast(toastMsg, 'success');
    },
    [text, pushState, updateActiveDocContent, showToast]
  );

  const handleTextareaChange = (e) => {
    const next = e.target.value;
    updateActiveDocContent(next);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (snapshotBeforeTypingRef.current !== next) {
        pushState(snapshotBeforeTypingRef.current, next);
        snapshotBeforeTypingRef.current = next;
      }
    }, 550);
  };

  const handleUndo = useCallback(() => {
    const prev = undo(text);
    if (prev !== null) {
      snapshotBeforeTypingRef.current = prev;
      updateActiveDocContent(prev);
    }
  }, [undo, text, updateActiveDocContent]);

  const handleRedo = useCallback(() => {
    const next = redo(text);
    if (next !== null) {
      snapshotBeforeTypingRef.current = next;
      updateActiveDocContent(next);
    }
  }, [redo, text, updateActiveDocContent]);

  const updateCursorAndSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = el.selectionStart || 0;
    const before = el.value.slice(0, pos);
    const lines = before.split('\n');
    setCursorPos({ line: lines.length, col: lines[lines.length - 1].length + 1 });

    if (el.selectionEnd > el.selectionStart) {
      setSelectionText(el.value.slice(el.selectionStart, el.selectionEnd));
    } else {
      setSelectionText('');
    }
  };

  const selectionStats = useMemo(() => {
    if (!selectionText) return null;
    return analyzeText(
      selectionText,
      analyticsConfig,
      {
        hyphenAsSingleWord: editorSettings.hyphenAsSingleWord,
        countNumbersAsWords: editorSettings.countNumbersAsWords,
      },
      lang
    );
  }, [selectionText, analyticsConfig, editorSettings, lang]);

  const findMatchCount = useMemo(
    () => (showFindBar && findQuery ? countMatches(text, findQuery, caseSensitive) : 0),
    [showFindBar, findQuery, text, caseSensitive]
  );

  const inspectData = useMemo(() => {
    if (editorViewMode !== 'inspect') return null;
    return buildInspectData(text, {
      longSentenceThreshold: analyticsConfig.longSentenceThreshold || 25,
      showLongSentences,
      showRepeats,
      highlightKeyword,
      options: {
        hyphenAsSingleWord: editorSettings.hyphenAsSingleWord,
        countNumbersAsWords: editorSettings.countNumbersAsWords,
      },
    });
  }, [
    editorViewMode,
    text,
    analyticsConfig.longSentenceThreshold,
    showLongSentences,
    showRepeats,
    highlightKeyword,
    editorSettings,
  ]);

  const applyTransform = (fn, isClean = false) => {
    const result = fn(text);
    commitChange(result, isClean ? t.toasts.cleaned : t.toasts.transformed);
    if (isClean) incrementStat('totalCleanups');
    setOpenMenu(null);
  };

  const handleReplace = (all) => {
    if (!findQuery) return;
    const result = replaceMatches(text, findQuery, replaceText, {
      caseSensitive,
      replaceAll: all,
    });
    if (result !== text) {
      commitChange(result, t.toasts.replaced);
    }
  };

  const handleFileRead = (file) => {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith('.txt') && !name.endsWith('.md')) {
      showToast(t.toasts.invalidFile, 'danger');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      commitChange(content, t.toasts.fileImported);
    };
    reader.readAsText(file);
  };

  const handleCopyText = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.toasts.copied, 'success');
    } catch {
      showToast(t.toasts.copied, 'success');
    }
  };

  const handleCopyReport = async () => {
    const report = [
      `LexiCount Studio — ${activeDoc.title}`,
      `${t.kpi.words}: ${stats.words}`,
      `${t.kpi.characters}: ${stats.characters}`,
      `${t.kpi.noSpaces}: ${stats.charactersNoSpaces}`,
      `${t.kpi.sentences}: ${stats.sentences}`,
      `${t.kpi.paragraphs}: ${stats.paragraphs}`,
      `${t.kpi.readingTime}: ${formatDuration(stats.readingTimeSeconds, t.timeUnits)}`,
      `${t.inspector.speakingTime}: ${formatDuration(stats.speakingTimeSeconds, t.timeUnits)}`,
      `${t.inspector.uniqueWords}: ${stats.uniqueWords} (${stats.lexicalDiversity}%)`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(report);
      showToast(t.toasts.reportCopied, 'success');
    } catch {
      showToast(t.toasts.reportCopied, 'success');
    }
  };

  const handleDownload = (format) => {
    const safeTitle = activeDoc.title.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'lexicount';
    if (format === 'txt') {
      downloadFile(text, `${safeTitle}.txt`, 'text/plain;charset=utf-8');
    } else if (format === 'md') {
      downloadFile(text, `${safeTitle}.md`, 'text/markdown;charset=utf-8');
    } else if (format === 'csv') {
      const kws = getNGrams(text, 1, {
        hideStopWords: true,
        lang,
        options: {
          hyphenAsSingleWord: editorSettings.hyphenAsSingleWord,
          countNumbersAsWords: editorSettings.countNumbersAsWords,
        },
      });
      const csv = keywordsToCsv(kws, t.inspector.csvHeaders);
      downloadFile(csv, `${safeTitle}_keywords.csv`, 'text/csv;charset=utf-8');
    }
    incrementStat('totalExports');
    showToast(t.toasts.downloaded, 'success');
    setOpenMenu(null);
  };

  const fontClass =
    editorSettings.fontFamily === 'mono'
      ? 'font-editor-mono'
      : editorSettings.fontFamily === 'serif'
        ? 'font-editor-serif'
        : 'font-editor-sans';

  const goalStatus = useMemo(() => {
    if (!activeGoal) return null;
    const current = activeGoal.unit === 'words' ? stats.words : stats.characters;
    const pct = Math.min(100, Math.round((current / Math.max(1, activeGoal.target)) * 100));
    let color = 'var(--accent-primary)';
    if (activeGoal.mode === 'max') {
      if (current > activeGoal.target) color = 'var(--accent-danger)';
      else if (pct >= 85) color = 'var(--accent-warn)';
      else if (current > 0) color = 'var(--accent-primary)';
    } else {
      if (current >= activeGoal.target) color = 'var(--accent-success)';
      else if (pct >= 75) color = 'var(--accent-primary)';
    }
    return { current, pct, color };
  }, [activeGoal, stats.words, stats.characters]);

  const startRename = (doc) => {
    setRenamingId(doc.id);
    setRenameValue(doc.title);
  };

  const finishRename = () => {
    if (renamingId && renameValue.trim()) {
      renameDraft(renamingId, renameValue);
    }
    setRenamingId(null);
  };

  return (
    <div
      className="theme-transition flex flex-col rounded-xl border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2.5 sm:px-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
          {documents.map((doc) => {
            const isActive = doc.id === activeDoc.id;
            return (
              <div
                key={doc.id}
                className="group flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: isActive ? 'var(--border-strong)' : 'var(--border-subtle)',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {renamingId === doc.id ? (
                  <input
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={finishRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') finishRename();
                      if (e.key === 'Escape') setRenamingId(null);
                    }}
                    autoFocus
                    className="w-24 bg-transparent text-xs outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveDocId(doc.id)}
                    onDoubleClick={() => startRename(doc)}
                    className="max-w-[120px] truncate text-left"
                  >
                    {doc.title}
                  </button>
                )}

                {isActive && renamingId !== doc.id && (
                  <button
                    type="button"
                    onClick={() => startRename(doc)}
                    title={t.editor.renameDraft}
                    className="opacity-60 hover:opacity-100"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}

                {documents.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteDraft(doc.id)}
                    title={t.editor.deleteDraft}
                    className="opacity-50 hover:opacity-100"
                    style={{ color: 'var(--accent-danger)' }}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={createDraft}
            title={t.editor.newDraft}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-deep)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          className="inline-flex shrink-0 items-center rounded-md border p-0.5"
          style={{
            backgroundColor: 'var(--bg-deep)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setEditorViewMode('write')}
            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: editorViewMode === 'write' ? 'var(--bg-elevated)' : 'transparent',
              color:
                editorViewMode === 'write' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{t.editor.writeTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setEditorViewMode('inspect')}
            className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor: editorViewMode === 'inspect' ? 'var(--bg-elevated)' : 'transparent',
              color:
                editorViewMode === 'inspect' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.editor.inspectTab}</span>
          </button>
        </div>
      </div>

      <div
        ref={toolbarRef}
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 sm:px-4"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            title={t.editor.undo}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-opacity disabled:opacity-35"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            title={t.editor.redo}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-opacity disabled:opacity-35"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'case' ? null : 'case')}
              title={t.editor.caseMenu}
              className="inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: openMenu === 'case' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Type className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.editor.caseMenu}</span>
              <ChevronDown className="h-3 w-3 opacity-70" />
            </button>
            {openMenu === 'case' && (
              <div
                className="absolute left-0 top-9 z-20 w-52 rounded-lg border p-1 shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                {[
                  { label: t.editor.caseUpper, fn: toUpperCaseText },
                  { label: t.editor.caseLower, fn: toLowerCaseText },
                  { label: t.editor.caseTitle, fn: toTitleCaseText },
                  { label: t.editor.caseSentence, fn: toSentenceCaseText },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => applyTransform(item.fn, false)}
                    className="block w-full rounded px-2.5 py-1.5 text-left text-xs transition-colors hover:opacity-90"
                    style={{ color: 'var(--text-primary)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-elevated)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'clean' ? null : 'clean')}
              title={t.editor.cleanMenu}
              className="inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: openMenu === 'clean' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              <span className="hidden sm:inline">{t.editor.cleanMenu}</span>
              <ChevronDown className="h-3 w-3 opacity-70" />
            </button>
            {openMenu === 'clean' && (
              <div
                className="absolute left-0 top-9 z-20 w-60 rounded-lg border p-1 shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                {[
                  { label: t.editor.cleanSpaces, fn: cleanExtraSpaces },
                  { label: t.editor.cleanEmptyLines, fn: removeEmptyLines },
                  { label: t.editor.cleanDuplicateLines, fn: removeDuplicateLines },
                  { label: t.editor.sortAZ, fn: (v) => sortLines(v, 'asc') },
                  { label: t.editor.sortZA, fn: (v) => sortLines(v, 'desc') },
                  {
                    label: t.editor.uzApostropheCurly,
                    fn: (v) => standardizeUzbekApostrophes(v, 'curly'),
                  },
                  {
                    label: t.editor.uzApostropheStraight,
                    fn: (v) => standardizeUzbekApostrophes(v, 'straight'),
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => applyTransform(item.fn, true)}
                    className="block w-full rounded px-2.5 py-1.5 text-left text-xs transition-colors"
                    style={{ color: 'var(--text-primary)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-elevated)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFindBar((v) => !v)}
            title={t.editor.findReplace}
            className="inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium"
            style={{
              backgroundColor: showFindBar ? 'var(--bg-deep)' : 'var(--bg-surface)',
              borderColor: showFindBar ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: showFindBar ? 'var(--accent-primary)' : 'var(--text-primary)',
            }}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.editor.findReplace}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'options' ? null : 'options')}
              title={t.editor.settingsToggle}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor:
                  openMenu === 'options' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
            {openMenu === 'options' && (
              <div
                className="absolute left-0 top-9 z-20 w-60 rounded-lg border p-3 shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                <label className="flex cursor-pointer items-center justify-between gap-2 py-1 text-xs">
                  <span style={{ color: 'var(--text-primary)' }}>{t.editor.hyphenToggle}</span>
                  <input
                    type="checkbox"
                    checked={editorSettings.hyphenAsSingleWord}
                    onChange={(e) =>
                      setEditorSettings((s) => ({ ...s, hyphenAsSingleWord: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 py-1 text-xs">
                  <span style={{ color: 'var(--text-primary)' }}>{t.editor.numbersToggle}</span>
                  <input
                    type="checkbox"
                    checked={editorSettings.countNumbersAsWords}
                    onChange={(e) =>
                      setEditorSettings((s) => ({ ...s, countNumbersAsWords: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex h-8 items-center rounded-md border p-0.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {[
              { id: 'sans', label: t.editor.fontSans },
              { id: 'mono', label: t.editor.fontMono },
              { id: 'serif', label: t.editor.fontSerif },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEditorSettings((s) => ({ ...s, fontFamily: f.id }))}
                className="rounded px-2 py-1 text-[11px] font-medium"
                style={{
                  backgroundColor:
                    editorSettings.fontFamily === f.id ? 'var(--bg-elevated)' : 'transparent',
                  color:
                    editorSettings.fontFamily === f.id
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Font size"
            value={editorSettings.fontSize}
            onChange={(e) =>
              setEditorSettings((s) => ({ ...s, fontSize: Number(e.target.value) }))
            }
            className="h-8 rounded-md border px-2 text-xs font-medium outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {[14, 15, 16, 17, 18, 20].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title={t.editor.importFile}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Upload className="h-3.5 w-3.5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            className="hidden"
            onChange={(e) => {
              handleFileRead(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {showFindBar && (
        <div
          className="flex flex-wrap items-center gap-2 border-b px-3 py-2 sm:px-4"
          style={{
            backgroundColor: 'var(--bg-deep)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-[160px] flex-1 items-center gap-1.5">
            <input
              type="text"
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              placeholder={t.editor.findPlaceholder}
              className="h-8 w-full rounded-md border px-2.5 text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <span
              className="tabular-nums shrink-0 text-[11px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {findMatchCount} {t.editor.matches}
            </span>
          </div>
          <input
            type="text"
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            placeholder={t.editor.replacePlaceholder}
            className="h-8 min-w-[140px] flex-1 rounded-md border px-2.5 text-xs outline-none"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          <label className="flex cursor-pointer items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="accent-[var(--accent-primary)]"
            />
            <span>Aa</span>
          </label>
          <button
            type="button"
            onClick={() => handleReplace(false)}
            className="h-8 rounded-md border px-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {t.editor.replaceOne}
          </button>
          <button
            type="button"
            onClick={() => handleReplace(true)}
            className="h-8 rounded-md px-2.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: '#06141B',
            }}
          >
            {t.editor.replaceAll}
          </button>
          <button
            type="button"
            onClick={() => setShowFindBar(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {activeGoal && goalStatus && (
        <div
          className="border-b px-4 py-2"
          style={{
            backgroundColor: 'var(--bg-deep)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                {activeGoal.name}
              </span>
              <span className="tabular-nums" style={{ color: goalStatus.color }}>
                {goalStatus.current.toLocaleString()} / {activeGoal.target.toLocaleString()}{' '}
                {activeGoal.unit === 'words' ? t.editor.wordsUnit : t.editor.charsUnit}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveGoal(null)}
              className="text-[11px] hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.editor.clearGoal}
            </button>
          </div>
          <div
            className="h-[3px] w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--border-subtle)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${goalStatus.pct}%`,
                backgroundColor: goalStatus.color,
              }}
            />
          </div>
        </div>
      )}

      <div
        className="relative"
        style={{ backgroundColor: 'var(--bg-deep)' }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFileRead(file);
        }}
      >
        {isDragging && (
          <div
            className="pointer-events-none absolute inset-2 z-20 flex items-center justify-center rounded-lg border-2 border-dashed text-sm font-medium"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-deep) 92%, transparent)',
              borderColor: 'var(--accent-primary)',
              color: 'var(--accent-primary)',
            }}
          >
            {t.editor.dropHint}
          </div>
        )}

        {editorViewMode === 'write' ? (
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextareaChange}
            onClick={updateCursorAndSelection}
            onKeyUp={updateCursorAndSelection}
            onSelect={updateCursorAndSelection}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
                if (canUndo) {
                  e.preventDefault();
                  handleUndo();
                }
              } else if (
                (e.ctrlKey || e.metaKey) &&
                (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
              ) {
                if (canRedo) {
                  e.preventDefault();
                  handleRedo();
                }
              }
            }}
            placeholder={t.editor.placeholder}
            spellCheck={false}
            className={`${fontClass} min-h-[430px] w-full resize-y bg-transparent p-4 leading-relaxed outline-none sm:min-h-[480px] sm:p-5`}
            style={{
              fontSize: `${editorSettings.fontSize}px`,
              color: 'var(--text-primary)',
            }}
          />
        ) : (
          <div className="min-h-[430px] p-4 sm:min-h-[480px] sm:p-5">
            <div
              className="mb-4 flex flex-wrap items-center gap-2 border-b pb-3 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                onClick={() => setShowLongSentences((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: showLongSentences ? 'var(--highlight-long)' : 'transparent',
                  borderColor: showLongSentences ? 'var(--accent-warn)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-warn)' }}
                />
                <span>
                  {t.editor.inspectLong} (&gt;{analyticsConfig.longSentenceThreshold})
                </span>
                <span className="tabular-nums opacity-75">
                  ({inspectData?.longSentenceCount || 0})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowRepeats((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium"
                style={{
                  backgroundColor: showRepeats ? 'var(--highlight-repeat)' : 'transparent',
                  borderColor: showRepeats ? 'var(--accent-danger)' : 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-danger)' }}
                />
                <span>{t.editor.inspectRepeat}</span>
                <span className="tabular-nums opacity-75">({inspectData?.repeatCount || 0})</span>
              </button>

              {highlightKeyword && (
                <div
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium"
                  style={{
                    backgroundColor: 'var(--highlight-keyword)',
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>
                    {t.editor.inspectKeyword}: “{highlightKeyword}” ({inspectData?.keywordMatches || 0})
                  </span>
                  <button
                    type="button"
                    onClick={() => setHighlightKeyword('')}
                    title={t.editor.clearKeyword}
                    className="opacity-75 hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {!text.trim() ? (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.editor.inspectEmpty}
              </p>
            ) : (
              <div
                className={`${fontClass} whitespace-pre-wrap break-words leading-relaxed`}
                style={{
                  fontSize: `${editorSettings.fontSize}px`,
                  color: 'var(--text-primary)',
                }}
              >
                {inspectData?.paragraphs.map((para, pIdx) =>
                  para.empty ? (
                    <div key={pIdx} className="h-4" />
                  ) : (
                    <p key={pIdx} className="mb-2">
                      {para.tokens.map((tok, tIdx) => {
                        const classes = [];
                        if (tok.inLong) classes.push('hl-long');
                        if (tok.isRepeat) classes.push('hl-repeat');
                        if (tok.isKeyword) classes.push('hl-keyword');
                        return classes.length > 0 ? (
                          <span key={tIdx} className={classes.join(' ')}>
                            {tok.text}
                          </span>
                        ) : (
                          <span key={tIdx}>{tok.text}</span>
                        );
                      })}
                    </p>
                  )
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2.5 sm:px-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex flex-wrap items-center gap-3 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span className="tabular-nums">
            {t.editor.lineCol} {cursorPos.line}, {t.editor.col} {cursorPos.col}
          </span>

          {selectionStats && (
            <span
              className="tabular-nums rounded px-2 py-0.5 font-medium"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-primary)',
              }}
            >
              {t.editor.selected}: {selectionStats.words} {t.editor.wordsUnit} ·{' '}
              {selectionStats.characters} {t.editor.charsUnit}
            </span>
          )}

          <span className="inline-flex items-center gap-1">
            <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-success)' }} />
            <span>{t.editor.saved}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Copy className="h-3.5 w-3.5" />
            <span>{t.editor.copyText}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.editor.copyReport}</span>
          </button>

          <div ref={exportMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'export' ? null : 'export')}
              className="inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor:
                  openMenu === 'export' ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.editor.download}</span>
              <ChevronDown className="h-3 w-3 opacity-70" />
            </button>
            {openMenu === 'export' && (
              <div
                className="absolute bottom-9 right-0 z-20 w-44 rounded-lg border p-1 shadow-lg"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                }}
              >
                {[
                  { id: 'txt', label: t.editor.downloadTxt },
                  { id: 'md', label: t.editor.downloadMd },
                  { id: 'csv', label: t.editor.downloadCsv },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleDownload(opt.id)}
                    className="block w-full rounded px-2.5 py-1.5 text-left text-xs"
                    style={{ color: 'var(--text-primary)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-elevated)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => commitChange('', t.toasts.cleared)}
            disabled={!text}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-opacity disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--accent-danger)',
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.editor.clear}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
