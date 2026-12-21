import { STOP_WORDS } from '../data/stopWords';

const APOSTROPHES = `['’‘ʼ\`]`;

export function buildWordRegex({ hyphenAsSingleWord = true, countNumbersAsWords = true } = {}) {
  const core = countNumbersAsWords ? `[\\p{L}\\p{N}]` : `\\p{L}`;
  const joiner = hyphenAsSingleWord ? `(?:${APOSTROPHES}|-)` : APOSTROPHES;
  return new RegExp(`${core}+(?:${joiner}${core}+)*`, 'gu');
}

export function extractWords(text, options = {}) {
  if (!text || !text.trim()) return [];
  const regex = buildWordRegex(options);
  return text.match(regex) || [];
}

export function normalizeWord(word) {
  return word.toLowerCase().replace(/[’‘ʼ`]/g, "'");
}

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 1;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function detectMostlyEnglish(words) {
  if (words.length === 0) return false;
  let asciiLatin = 0;
  let uzbekMarkers = 0;
  for (const w of words) {
    if (/^[a-zA-Z'-]+$/.test(w)) asciiLatin += 1;
    if (/[‘ʼ]|o'|g'|sh|ch|ng|qo'|ma'/i.test(w)) uzbekMarkers += 1;
  }
  const ratio = asciiLatin / words.length;
  return ratio > 0.85 && uzbekMarkers / words.length < 0.12;
}

export function getReadabilityLevel(score) {
  if (score >= 80) return 'veryEasy';
  if (score >= 65) return 'easy';
  if (score >= 50) return 'standard';
  if (score >= 30) return 'difficult';
  return 'veryDifficult';
}

export function analyzeText(text, config = {}, options = {}, lang = 'uz') {
  const {
    readingWpm = 200,
    speakingWpm = 130,
    writingWpm = 25,
    wordsPerPage = 250,
  } = config;

  const raw = text || '';
  const wordsArr = extractWords(raw, options);
  const wordCount = wordsArr.length;
  const characters = raw.length;
  const charactersNoSpaces = raw.replace(/\s/g, '').length;

  const sentenceParts = raw
    .split(/(?<=[.!?…]+)\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => extractWords(s, options).length > 0);
  const sentenceCount = sentenceParts.length;

  const paragraphParts = raw
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const paragraphCount = raw.trim() ? paragraphParts.length : 0;

  const readingTimeSeconds = wordCount > 0 ? Math.max(1, Math.round((wordCount / Math.max(1, readingWpm)) * 60)) : 0;
  const speakingTimeSeconds = wordCount > 0 ? Math.max(1, Math.round((wordCount / Math.max(1, speakingWpm)) * 60)) : 0;
  const writingTimeSeconds = wordCount > 0 ? Math.max(1, Math.round((wordCount / Math.max(1, writingWpm)) * 60)) : 0;
  const estimatedPages = wordCount > 0 ? Number((wordCount / Math.max(1, wordsPerPage)).toFixed(2)) : 0;

  const normalizedSet = new Set(wordsArr.map(normalizeWord));
  const uniqueWords = normalizedSet.size;
  const lexicalDiversity = wordCount > 0 ? Number(((uniqueWords / wordCount) * 100).toFixed(1)) : 0;

  let totalWordLen = 0;
  let longestWord = '';
  for (const w of wordsArr) {
    const cleanLen = w.replace(/['’‘ʼ`-]/g, '').length;
    totalWordLen += cleanLen;
    if (w.length > longestWord.length) {
      longestWord = w;
    }
  }
  const avgWordLength = wordCount > 0 ? Number((totalWordLen / wordCount).toFixed(1)) : 0;
  const avgSentenceLength = sentenceCount > 0 ? Number((wordCount / sentenceCount).toFixed(1)) : 0;

  let longestSentenceWords = 0;
  let longestSentencePreview = '';
  for (const s of sentenceParts) {
    const sw = extractWords(s, options).length;
    if (sw > longestSentenceWords) {
      longestSentenceWords = sw;
      longestSentencePreview = s.length > 90 ? `${s.slice(0, 90)}…` : s;
    }
  }

  let readabilityScore = null;
  let readabilityLevel = null;
  let readabilityApproximate = lang !== 'en';
  if (wordCount >= 5 && sentenceCount >= 1) {
    let totalSyllables = 0;
    for (const w of wordsArr) {
      if (/^[a-zA-Z'-]+$/.test(w)) {
        totalSyllables += countSyllables(w);
      } else {
        const vowels = w.match(/[aeiouo‘aouieёуеыаоэяиюў]/gi);
        totalSyllables += vowels ? Math.max(1, vowels.length) : 1;
      }
    }
    const rawScore = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (totalSyllables / wordCount);
    readabilityScore = Math.max(0, Math.min(100, Math.round(rawScore)));
    readabilityLevel = getReadabilityLevel(readabilityScore);
    readabilityApproximate = lang !== 'en' || !detectMostlyEnglish(wordsArr);
  }

  const letters = (raw.match(/\p{L}/gu) || []).length;
  const digits = (raw.match(/\p{N}/gu) || []).length;
  const spaces = (raw.match(/\s/gu) || []).length;
  const punctuation = Math.max(0, characters - letters - digits - spaces);

  return {
    words: wordCount,
    characters,
    charactersNoSpaces,
    sentences: sentenceCount,
    paragraphs: paragraphCount,
    readingTimeSeconds,
    speakingTimeSeconds,
    writingTimeSeconds,
    estimatedPages,
    uniqueWords,
    lexicalDiversity,
    avgWordLength,
    avgSentenceLength,
    longestWord,
    longestSentenceWords,
    longestSentencePreview,
    readabilityScore,
    readabilityLevel,
    readabilityApproximate,
    charBreakdown: {
      letters,
      digits,
      spaces,
      punctuation,
      lettersPct: characters ? Math.round((letters / characters) * 100) : 0,
      digitsPct: characters ? Math.round((digits / characters) * 100) : 0,
      spacesPct: characters ? Math.round((spaces / characters) * 100) : 0,
      punctuationPct: characters ? Math.round((punctuation / characters) * 100) : 0,
    },
  };
}

export function getNGrams(text, n = 1, { hideStopWords = true, lang = 'uz', options = {}, search = '' } = {}) {
  const words = extractWords(text, options).map(normalizeWord);
  if (words.length < n) return [];

  const stopSet = STOP_WORDS.all;
  const freq = new Map();
  let totalValid = 0;

  for (let i = 0; i <= words.length - n; i += 1) {
    const slice = words.slice(i, i + n);
    if (hideStopWords) {
      if (n === 1 && (stopSet.has(slice[0]) || slice[0].length < 2)) continue;
      if (n > 1 && slice.every((w) => stopSet.has(w))) continue;
    }
    const phrase = slice.join(' ');
    freq.set(phrase, (freq.get(phrase) || 0) + 1);
    totalValid += 1;
  }

  const query = search.trim().toLowerCase().replace(/[’‘ʼ`]/g, "'");
  const sorted = Array.from(freq.entries())
    .filter(([phrase]) => (!query ? true : phrase.includes(query)))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15)
    .map(([phrase, count]) => ({
      phrase,
      count,
      percentage: totalValid > 0 ? Number(((count / totalValid) * 100).toFixed(1)) : 0,
    }));

  return sorted;
}

export function buildInspectData(
  text,
  {
    longSentenceThreshold = 25,
    showLongSentences = true,
    showRepeats = true,
    highlightKeyword = '',
    options = {},
  } = {}
) {
  if (!text) return { paragraphs: [], longSentenceCount: 0, repeatCount: 0, keywordMatches: 0 };

  const wordRegex = buildWordRegex(options);
  const stopSet = STOP_WORDS.all;
  const kwNorm = highlightKeyword ? highlightKeyword.trim().toLowerCase().replace(/[’‘ʼ`]/g, "'") : '';
  const kwTokens = kwNorm ? kwNorm.split(/\s+/) : [];

  let longSentenceCount = 0;
  let repeatCount = 0;
  let keywordMatches = 0;

  const lines = text.split('\n');
  const paragraphs = lines.map((line) => {
    if (!line.trim()) return { empty: true, tokens: [] };

    const sentenceRanges = [];
    const sentenceRegex = /[^.!?…]+[.!?…]*\s*/g;
    let sMatch;
    while ((sMatch = sentenceRegex.exec(line)) !== null) {
      const sText = sMatch[0];
      const sw = extractWords(sText, options).length;
      const isLong = sw > longSentenceThreshold;
      if (isLong) longSentenceCount += 1;
      sentenceRanges.push({
        start: sMatch.index,
        end: sMatch.index + sText.length,
        isLong,
      });
    }

    const rawTokens = [];
    let lastIndex = 0;
    let match;
    const localRegex = new RegExp(wordRegex.source, 'gu');
    while ((match = localRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        rawTokens.push({ text: line.slice(lastIndex, match.index), isWord: false, start: lastIndex });
      }
      rawTokens.push({
        text: match[0],
        norm: normalizeWord(match[0]),
        isWord: true,
        start: match.index,
      });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < line.length) {
      rawTokens.push({ text: line.slice(lastIndex), isWord: false, start: lastIndex });
    }

    const wordIndices = [];
    const paraFreq = new Map();
    rawTokens.forEach((tok, idx) => {
      if (tok.isWord) {
        wordIndices.push(idx);
        if (!stopSet.has(tok.norm) && tok.norm.length >= 3) {
          paraFreq.set(tok.norm, (paraFreq.get(tok.norm) || 0) + 1);
        }
      }
    });

    const repeatSet = new Set();
    for (let i = 0; i < wordIndices.length; i += 1) {
      const curIdx = wordIndices[i];
      const curTok = rawTokens[curIdx];
      if (i > 0) {
        const prevIdx = wordIndices[i - 1];
        if (rawTokens[prevIdx].norm === curTok.norm) {
          repeatSet.add(prevIdx);
          repeatSet.add(curIdx);
        }
      }
      if ((paraFreq.get(curTok.norm) || 0) >= 4) {
        repeatSet.add(curIdx);
      }
    }
    repeatCount += repeatSet.size;

    const keywordSet = new Set();
    if (kwTokens.length > 0) {
      for (let i = 0; i <= wordIndices.length - kwTokens.length; i += 1) {
        let ok = true;
        for (let k = 0; k < kwTokens.length; k += 1) {
          if (rawTokens[wordIndices[i + k]].norm !== kwTokens[k]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          keywordMatches += 1;
          for (let k = 0; k < kwTokens.length; k += 1) {
            keywordSet.add(wordIndices[i + k]);
          }
        }
      }
    }

    const tokens = rawTokens.map((tok, idx) => {
      const inLong =
        showLongSentences &&
        sentenceRanges.some((r) => r.isLong && tok.start >= r.start && tok.start < r.end);
      const isRepeat = showRepeats && repeatSet.has(idx);
      const isKeyword = keywordSet.has(idx);
      return {
        text: tok.text,
        inLong,
        isRepeat,
        isKeyword,
      };
    });

    return { empty: false, tokens };
  });

  return { paragraphs, longSentenceCount, repeatCount, keywordMatches };
}

export function formatDuration(seconds, labels) {
  if (!seconds || seconds <= 0) return `0 ${labels.sec}`;
  if (seconds < 60) return `${seconds} ${labels.sec}`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs} ${labels.hr} ${remMins} ${labels.min}` : `${hrs} ${labels.hr}`;
  }
  return secs > 0 ? `${mins} ${labels.min} ${secs} ${labels.sec}` : `${mins} ${labels.min}`;
}
