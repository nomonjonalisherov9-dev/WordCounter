export function toUpperCaseText(text) {
  return text.toUpperCase();
}

export function toLowerCaseText(text) {
  return text.toLowerCase();
}

export function toTitleCaseText(text) {
  return text.replace(/(^|[\s([{"'«—-])(\p{L})/gu, (match, sep, char) => sep + char.toUpperCase());
}

export function toSentenceCaseText(text) {
  const lowered = text.toLowerCase();
  return lowered.replace(/(^\s*|[.!?…]\s+|\n+)(\p{L})/gu, (match, sep, char) => sep + char.toUpperCase());
}

export function cleanExtraSpaces(text) {
  return text
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function removeEmptyLines(text) {
  return text
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .join('\n');
}

export function removeDuplicateLines(text) {
  const seen = new Set();
  const result = [];
  for (const line of text.split('\n')) {
    const key = line.trim();
    if (!key) {
      result.push(line);
      continue;
    }
    if (!seen.has(key)) {
      seen.add(key);
      result.push(line);
    }
  }
  return result.join('\n');
}

export function sortLines(text, direction = 'asc') {
  const lines = text.split('\n');
  const sorted = [...lines].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  return (direction === 'desc' ? sorted.reverse() : sorted).join('\n');
}

export function standardizeUzbekApostrophes(text, target = 'curly') {
  if (target === 'straight') {
    return text.replace(/[‘’ʼ`´ʻ]/g, "'");
  }
  return text
    .replace(/([oOgG])['’ʼ`´ʻ‘]/g, '$1‘')
    .replace(/(\p{L})['ʼ`´ʻ‘](\p{L})/gu, '$1’$2')
    .replace(/['ʼ`´ʻ]/g, '‘');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function countMatches(text, query, caseSensitive = false) {
  if (!query) return 0;
  const regex = new RegExp(escapeRegExp(query), caseSensitive ? 'g' : 'gi');
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

export function replaceMatches(text, query, replacement, { caseSensitive = false, replaceAll = true } = {}) {
  if (!query) return text;
  const flags = `${replaceAll ? 'g' : ''}${caseSensitive ? '' : 'i'}`;
  const regex = new RegExp(escapeRegExp(query), flags);
  return text.replace(regex, replacement);
}

export function downloadFile(content, filename, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}

export function keywordsToCsv(keywords, headers) {
  const rows = [headers.join(',')];
  for (const item of keywords) {
    const escaped = `"${item.phrase.replace(/"/g, '""')}"`;
    rows.push(`${escaped},${item.count},${item.percentage}%`);
  }
  return `\uFEFF${rows.join('\n')}`;
}
