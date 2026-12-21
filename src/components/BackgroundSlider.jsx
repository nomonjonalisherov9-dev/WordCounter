import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BackgroundSlider() {
  const {
    t,
    themeMode,
    sliderThemes,
    activeSlideIndex,
    setActiveSlideIndex,
    autoPlay,
    setAutoPlay,
    autoPlayInterval,
  } = useApp();

  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);

  const total = sliderThemes.length;
  const intervalMs = Math.max(5, Number(autoPlayInterval) || 20) * 1000;

  useEffect(() => {
    setProgress(0);
  }, [activeSlideIndex, autoPlay, intervalMs]);

  useEffect(() => {
    if (!autoPlay || isHovered || total <= 1) return undefined;
    const tickMs = 200;
    const step = (tickMs / intervalMs) * 100;
    const id = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveSlideIndex((idx) => (idx + 1) % total);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);
    return () => clearInterval(id);
  }, [autoPlay, isHovered, total, intervalMs, setActiveSlideIndex]);

  if (total === 0) return null;

  const current = sliderThemes[activeSlideIndex] || sliderThemes[0];

  const handlePrev = () => {
    setActiveSlideIndex((activeSlideIndex - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveSlideIndex((activeSlideIndex + 1) % total);
  };

  return (
    <section
      aria-label={t.slider.label}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="theme-transition mx-auto max-w-[1380px] overflow-hidden rounded-xl border"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <Palette className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span style={{ color: 'var(--text-secondary)' }}>{t.slider.label}:</span>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {current.name}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            {sliderThemes.map((slide, idx) => {
              const active = idx === activeSlideIndex;
              const pal = themeMode === 'dark' ? slide.dark : slide.light;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlideIndex(idx)}
                  title={slide.name}
                  aria-label={slide.name}
                  className="flex h-6 w-6 items-center justify-center rounded-full border transition-transform hover:scale-110"
                  style={{
                    backgroundColor: pal.bgApp,
                    borderColor: active ? 'var(--accent-primary)' : pal.borderSubtle,
                    boxShadow: active ? '0 0 0 2px var(--accent-primary)' : 'none',
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: pal.accentPrimary }}
                  />
                </button>
              );
            })}
          </div>

          <div
            className="mx-1 hidden h-4 w-px sm:block"
            style={{ backgroundColor: 'var(--border-subtle)' }}
          />

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              title={t.slider.prev}
              aria-label={t.slider.prev}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border"
              style={{
                backgroundColor: 'var(--bg-deep)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              title={t.slider.next}
              aria-label={t.slider.next}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border"
              style={{
                backgroundColor: 'var(--bg-deep)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium"
              style={{
                backgroundColor: autoPlay ? 'var(--bg-elevated)' : 'var(--bg-deep)',
                borderColor: autoPlay ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: autoPlay ? 'var(--accent-primary)' : 'var(--text-secondary)',
              }}
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{autoPlay ? t.slider.autoPlay : t.slider.paused}</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className="h-[2px] w-full"
        style={{ backgroundColor: 'var(--border-subtle)' }}
      >
        <div
          className="h-full transition-[width] duration-200 ease-linear"
          style={{
            width: `${autoPlay ? progress : 0}%`,
            backgroundColor: 'var(--accent-primary)',
          }}
        />
      </div>
    </section>
  );
}
