import { useState, useMemo } from 'react';
import { Hash, Target, BarChart3, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_ESSAY_GOALS } from '../data/platforms';
import { formatDuration, getNGrams } from '../utils/textAnalytics';

export default function InspectorPanel() {
  const {
    t,
    lang,
    activeDoc,
    stats,
    editorSettings,
    platformLimits,
    activeGoal,
    setActiveGoal,
    highlightKeyword,
    selectKeywordForInspect,
  } = useApp();

  const [activeTab, setActiveTab] = useState('keywords');
  const [ngramSize, setNgramSize] = useState(1);
  const [hideStopWords, setHideStopWords] = useState(true);
  const [kwSearch, setKwSearch] = useState('');
  const [customTarget, setCustomTarget] = useState('');
  const [customUnit, setCustomUnit] = useState('words');

  const keywords = useMemo(
    () =>
      getNGrams(activeDoc.content, ngramSize, {
        hideStopWords,
        lang,
        search: kwSearch,
        options: {
          hyphenAsSingleWord: editorSettings.hyphenAsSingleWord,
          countNumbersAsWords: editorSettings.countNumbersAsWords,
        },
      }),
    [activeDoc.content, ngramSize, hideStopWords, lang, kwSearch, editorSettings]
  );

  const maxKwCount = keywords.length > 0 ? keywords[0].count : 1;

  const handleApplyCustomGoal = (e) => {
    e.preventDefault();
    const num = parseInt(customTarget, 10);
    if (!num || num <= 0) return;
    setActiveGoal({
      id: 'custom-goal',
      name: t.inspector.customGoal,
      target: num,
      unit: customUnit,
      mode: customUnit === 'words' ? 'target' : 'max',
    });
  };

  return (
    <aside
      className="theme-transition rounded-xl border lg:sticky lg:top-20"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="grid grid-cols-3 border-b p-1.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {[
          { id: 'keywords', label: t.inspector.keywordsTab, icon: Hash },
          { id: 'limits', label: t.inspector.limitsTab, icon: Target },
          { id: 'analytics', label: t.inspector.analyticsTab, icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--bg-elevated)' : 'transparent',
                color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="max-h-[610px] overflow-y-auto p-4">
        {activeTab === 'keywords' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div
                className="inline-flex rounded-md border p-0.5"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {[
                  { n: 1, label: t.inspector.ngram1 },
                  { n: 2, label: t.inspector.ngram2 },
                  { n: 3, label: t.inspector.ngram3 },
                ].map((item) => (
                  <button
                    key={item.n}
                    type="button"
                    onClick={() => setNgramSize(item.n)}
                    className="rounded px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: ngramSize === item.n ? 'var(--bg-elevated)' : 'transparent',
                      color:
                        ngramSize === item.n ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <label
                className="flex cursor-pointer items-center gap-1.5 text-[11px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <input
                  type="checkbox"
                  checked={hideStopWords}
                  onChange={(e) => setHideStopWords(e.target.checked)}
                  className="accent-[var(--accent-primary)]"
                />
                <span>{t.inspector.hideStopWords}</span>
              </label>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                value={kwSearch}
                onChange={(e) => setKwSearch(e.target.value)}
                placeholder={t.inspector.searchKeyword}
                className="h-8 w-full rounded-md border pl-8 pr-3 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            {keywords.length === 0 ? (
              <p className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                {t.inspector.noKeywords}
              </p>
            ) : (
              <>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.inspector.keywordTip}
                </p>
                <div className="space-y-2">
                  {keywords.map((kw) => {
                    const barWidth = Math.max(6, Math.round((kw.count / maxKwCount) * 100));
                    const isSelected = highlightKeyword === kw.phrase;
                    return (
                      <button
                        key={kw.phrase}
                        type="button"
                        onClick={() => selectKeywordForInspect(kw.phrase)}
                        className="block w-full rounded-md border px-2.5 py-2 text-left transition-colors"
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-elevated)' : 'var(--bg-deep)',
                          borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)',
                        }}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                          <span
                            className="truncate font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {kw.phrase}
                          </span>
                          <span
                            className="tabular-nums shrink-0 text-[11px]"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {kw.count} · {kw.percentage}%
                          </span>
                        </div>
                        <div
                          className="h-1 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: 'var(--border-subtle)' }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${barWidth}%`,
                              backgroundColor: 'var(--accent-primary)',
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'limits' && (
          <div className="space-y-5">
            <div>
              <h3
                className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.essayGoals}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_ESSAY_GOALS.map((goal) => {
                  const active = activeGoal?.id === goal.id;
                  const reached = stats.words >= goal.target;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setActiveGoal(active ? null : goal)}
                      className="rounded-lg border p-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--bg-elevated)' : 'var(--bg-deep)',
                        borderColor: active
                          ? 'var(--accent-primary)'
                          : reached
                            ? 'var(--accent-success)'
                            : 'var(--border-subtle)',
                      }}
                    >
                      <div
                        className="truncate text-xs font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {goal.name}
                      </div>
                      <div
                        className="tabular-nums mt-0.5 text-[11px]"
                        style={{
                          color: reached ? 'var(--accent-success)' : 'var(--text-secondary)',
                        }}
                      >
                        {stats.words} / {goal.target} {t.editor.wordsUnit}
                      </div>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleApplyCustomGoal} className="mt-2.5 flex gap-1.5">
                <input
                  type="number"
                  min="1"
                  value={customTarget}
                  onChange={(e) => setCustomTarget(e.target.value)}
                  placeholder={t.inspector.customGoalPlaceholder}
                  className="h-8 min-w-0 flex-1 rounded-md border px-2.5 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-deep)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  className="h-8 rounded-md border px-2 text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--bg-deep)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="words">{t.editor.wordsUnit}</option>
                  <option value="chars">{t.editor.charsUnit}</option>
                </select>
                <button
                  type="submit"
                  className="h-8 rounded-md px-3 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: '#06141B',
                  }}
                >
                  {t.inspector.applyGoal}
                </button>
              </form>
            </div>

            <div>
              <h3
                className="mb-2.5 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.platformLimits}
              </h3>
              <div className="space-y-2">
                {platformLimits.map((plat) => {
                  const current = plat.unit === 'words' ? stats.words : stats.characters;
                  const pct = Math.min(100, Math.round((current / Math.max(1, plat.limit)) * 100));
                  const over = current > plat.limit;
                  const near = !over && pct >= 85;
                  const barColor = over
                    ? 'var(--accent-danger)'
                    : near
                      ? 'var(--accent-warn)'
                      : 'var(--accent-primary)';
                  const isActive = activeGoal?.id === plat.id;

                  return (
                    <button
                      key={plat.id}
                      type="button"
                      onClick={() =>
                        setActiveGoal(
                          isActive
                            ? null
                            : {
                                id: plat.id,
                                name: plat.name,
                                target: plat.limit,
                                unit: plat.unit || 'chars',
                                mode: 'max',
                              }
                        )
                      }
                      className="block w-full rounded-lg border px-3 py-2 text-left transition-colors"
                      style={{
                        backgroundColor: isActive ? 'var(--bg-elevated)' : 'var(--bg-deep)',
                        borderColor: isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                          {plat.name}
                        </span>
                        <span
                          className="tabular-nums text-[11px]"
                          style={{ color: over ? 'var(--accent-danger)' : 'var(--text-secondary)' }}
                        >
                          {current.toLocaleString()} / {plat.limit.toLocaleString()}
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--border-subtle)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: barColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-5">
            <div>
              <h3
                className="mb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.timeMetrics}
              </h3>
              <div
                className="divide-y rounded-lg border"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {[
                  {
                    label: t.inspector.readingTime,
                    val: formatDuration(stats.readingTimeSeconds, t.timeUnits),
                  },
                  {
                    label: t.inspector.speakingTime,
                    val: formatDuration(stats.speakingTimeSeconds, t.timeUnits),
                  },
                  {
                    label: t.inspector.writingTime,
                    val: formatDuration(stats.writingTimeSeconds, t.timeUnits),
                  },
                  {
                    label: t.inspector.estPages,
                    val: `${stats.estimatedPages} ${t.inspector.pagesUnit}`,
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                    <span
                      className="tabular-nums font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3
                className="mb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.qualityMetrics}
              </h3>
              <div
                className="divide-y rounded-lg border"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {[
                  { label: t.inspector.uniqueWords, val: stats.uniqueWords.toLocaleString() },
                  { label: t.inspector.lexicalDiversity, val: `${stats.lexicalDiversity}%` },
                  {
                    label: t.inspector.avgWordLen,
                    val: `${stats.avgWordLength} ${t.editor.charsUnit}`,
                  },
                  {
                    label: t.inspector.avgSentenceLen,
                    val: `${stats.avgSentenceLength} ${t.editor.wordsUnit}`,
                  },
                  { label: t.inspector.longestWord, val: stats.longestWord || '—' },
                  {
                    label: t.inspector.longestSentence,
                    val:
                      stats.longestSentenceWords > 0
                        ? `${stats.longestSentenceWords} ${t.editor.wordsUnit}`
                        : '—',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {row.label}
                    </span>
                    <span
                      className="tabular-nums truncate font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3
                className="mb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.readability}
              </h3>
              <div
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {stats.readabilityScore === null ? (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {t.inspector.readabilityMin}
                  </p>
                ) : (
                  <>
                    <div className="flex items-baseline justify-between">
                      <span
                        className="tabular-nums text-2xl font-semibold"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        {stats.readabilityApproximate ? `~${stats.readabilityScore}` : stats.readabilityScore}
                        <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                          /100
                        </span>
                      </span>
                      <span
                        className="rounded px-2 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {t.inspector.readabilityLevels[stats.readabilityLevel]}
                      </span>
                    </div>
                    {stats.readabilityApproximate && (
                      <p className="mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {t.inspector.readabilityApprox}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            <div>
              <h3
                className="mb-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.inspector.charBreakdown}
              </h3>
              <div
                className="space-y-2.5 rounded-lg border p-3"
                style={{
                  backgroundColor: 'var(--bg-deep)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {[
                  {
                    label: t.inspector.letters,
                    count: stats.charBreakdown.letters,
                    pct: stats.charBreakdown.lettersPct,
                    color: 'var(--accent-primary)',
                  },
                  {
                    label: t.inspector.digits,
                    count: stats.charBreakdown.digits,
                    pct: stats.charBreakdown.digitsPct,
                    color: 'var(--accent-success)',
                  },
                  {
                    label: t.inspector.spaces,
                    count: stats.charBreakdown.spaces,
                    pct: stats.charBreakdown.spacesPct,
                    color: 'var(--text-muted)',
                  },
                  {
                    label: t.inspector.punctuation,
                    count: stats.charBreakdown.punctuation,
                    pct: stats.charBreakdown.punctuationPct,
                    color: 'var(--accent-warn)',
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                      <span
                        className="tabular-nums font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.count.toLocaleString()} ({item.pct}%)
                      </span>
                    </div>
                    <div
                      className="h-1 w-full overflow-hidden rounded-full"
                      style={{ backgroundColor: 'var(--border-subtle)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
