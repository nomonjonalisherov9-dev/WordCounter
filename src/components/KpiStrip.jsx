import { useApp } from '../context/AppContext';
import { formatDuration } from '../utils/textAnalytics';

export default function KpiStrip() {
  const { stats, t } = useApp();

  const items = [
    { key: 'words', label: t.kpi.words, value: stats.words.toLocaleString() },
    { key: 'characters', label: t.kpi.characters, value: stats.characters.toLocaleString() },
    { key: 'noSpaces', label: t.kpi.noSpaces, value: stats.charactersNoSpaces.toLocaleString() },
    { key: 'sentences', label: t.kpi.sentences, value: stats.sentences.toLocaleString() },
    { key: 'paragraphs', label: t.kpi.paragraphs, value: stats.paragraphs.toLocaleString() },
    {
      key: 'readingTime',
      label: t.kpi.readingTime,
      value: formatDuration(stats.readingTimeSeconds, t.timeUnits),
    },
  ];

  return (
    <section
      aria-label="Key metrics"
      className="mx-auto grid max-w-[1380px] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {items.map((item) => (
        <div
          key={item.key}
          className="theme-transition rounded-lg border px-4 py-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="tabular-nums truncate text-xl font-semibold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {item.value}
          </div>
          <div
            className="mt-1 truncate text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {item.label}
          </div>
        </div>
      ))}
    </section>
  );
}
