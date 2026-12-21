export const DEFAULT_ESSAY_GOALS = [
  { id: 'ielts-task-1', name: 'IELTS Task 1', target: 150, unit: 'words', mode: 'min' },
  { id: 'ielts-task-2', name: 'IELTS Task 2', target: 250, unit: 'words', mode: 'min' },
  { id: 'telegram-article', name: 'Telegram Post', target: 300, unit: 'words', mode: 'target' },
  { id: 'blog-article', name: 'Blog Maqola', target: 1000, unit: 'words', mode: 'target' },
];

export const DEFAULT_PLATFORM_LIMITS = [
  { id: 'seo-title', name: 'SEO Title', limit: 60, unit: 'chars' },
  { id: 'seo-desc', name: 'SEO Description', limit: 160, unit: 'chars' },
  { id: 'ig-bio', name: 'Instagram Bio', limit: 150, unit: 'chars' },
  { id: 'ig-post', name: 'Instagram Post', limit: 2200, unit: 'chars' },
  { id: 'x-twitter', name: 'X / Twitter', limit: 280, unit: 'chars' },
  { id: 'yt-title', name: 'YouTube Title', limit: 100, unit: 'chars' },
  { id: 'tg-caption', name: 'Telegram Caption', limit: 1024, unit: 'chars' },
  { id: 'tg-post', name: 'Telegram Post', limit: 4096, unit: 'chars' },
  { id: 'linkedin-post', name: 'LinkedIn Post', limit: 3000, unit: 'chars' },
];

export const DEFAULT_ANALYTICS_CONFIG = {
  readingWpm: 200,
  speakingWpm: 130,
  writingWpm: 25,
  wordsPerPage: 250,
  longSentenceThreshold: 25,
};
