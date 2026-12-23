import rawHighlights from './editorial-highlights.json';
import type { HomeLanguage } from './home-copy';

export type HighlightStyle = 'marker' | 'wavy';

export type TextHighlight = {
  id: string;
  start: number;
  end: number;
  style: HighlightStyle;
  text: string;
};

export type BlockHighlightsMap = Record<string, TextHighlight[]>;

export type HighlightsStore = Record<
  string,
  Partial<Record<HomeLanguage, BlockHighlightsMap>>
>;

export type HighlightSegment =
  | { type: 'text'; text: string }
  | { type: 'highlight'; id: string; style: HighlightStyle; text: string };

const initialStore = rawHighlights as unknown as HighlightsStore;

export function getStaticPageHighlights(
  slug: string,
  language: HomeLanguage,
): BlockHighlightsMap {
  return initialStore[slug]?.[language] ?? {};
}

export function createHighlightId(): string {
  return `hl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Normalizes highlights within one text block so ranges stay sorted, valid,
 * and strictly non-overlapping. Newly added highlights win over overlapped spans.
 */
export function upsertBlockHighlight(
  existing: readonly TextHighlight[],
  incoming: {
    start: number;
    end: number;
    style: HighlightStyle;
    text: string;
  },
  plainText?: string,
): TextHighlight[] {
  const start = Math.max(0, Math.floor(incoming.start));
  const end = Math.max(start, Math.floor(incoming.end));
  if (end <= start) return [...existing];

  const sliced: TextHighlight[] = [];

  for (const item of existing) {
    // Disjoint — keep untouched
    if (item.end <= start || item.start >= end) {
      sliced.push(item);
      continue;
    }

    // Left remainder outside [start, end]
    if (item.start < start) {
      const nextText = plainText
        ? plainText.slice(item.start, start)
        : item.text.slice(0, start - item.start);
      if (nextText.length > 0) {
        sliced.push({
          ...item,
          id: `${item.id}l`,
          end: start,
          text: nextText,
        });
      }
    }

    // Right remainder outside [start, end]
    if (item.end > end) {
      const nextText = plainText
        ? plainText.slice(end, item.end)
        : item.text.slice(end - item.start);
      if (nextText.length > 0) {
        sliced.push({
          ...item,
          id: `${item.id}r`,
          start: end,
          text: nextText,
        });
      }
    }
  }

  sliced.push({
    id: createHighlightId(),
    start,
    end,
    style: incoming.style,
    text: plainText ? plainText.slice(start, end) : incoming.text,
  });

  sliced.sort((a, b) => a.start - b.start || a.end - b.end);

  // Merge directly adjacent segments of identical style for clean DOM & JSON
  const merged: TextHighlight[] = [];
  for (const item of sliced) {
    const prev = merged[merged.length - 1];
    if (prev && prev.style === item.style && prev.end >= item.start) {
      const nextEnd = Math.max(prev.end, item.end);
      prev.end = nextEnd;
      prev.text = plainText
        ? plainText.slice(prev.start, nextEnd)
        : `${prev.text}${item.text.slice(Math.max(0, prev.end - item.start))}`;
    } else {
      merged.push({ ...item });
    }
  }

  return merged;
}

export function updateBlockHighlightStyle(
  existing: readonly TextHighlight[],
  id: string,
  style: HighlightStyle,
): TextHighlight[] {
  return existing.map((item) => (item.id === id ? { ...item, style } : item));
}

export function removeBlockHighlight(
  existing: readonly TextHighlight[],
  id: string,
): TextHighlight[] {
  return existing.filter((item) => item.id !== id);
}

/**
 * Splits `plainText` into non-overlapping plain & highlighted segments.
 * Verifies exact offsets first, falling back to unique quote matching if
 * earlier copy in the paragraph was lightly edited.
 */
export function resolveHighlightSegments(
  plainText: string,
  highlights: readonly TextHighlight[] | undefined,
): HighlightSegment[] {
  if (!plainText || !highlights || highlights.length === 0) {
    return plainText ? [{ type: 'text', text: plainText }] : [];
  }

  const anchored: {
    id: string;
    start: number;
    end: number;
    style: HighlightStyle;
  }[] = [];

  for (const item of highlights) {
    if (!item.text) continue;
    let start = item.start;
    let end = item.end;

    const exactMatches =
      start >= 0 &&
      end <= plainText.length &&
      end > start &&
      plainText.slice(start, end) === item.text;

    if (!exactMatches) {
      const firstIdx = plainText.indexOf(item.text);
      if (firstIdx === -1) continue;
      // Only auto-reanchor when the quote appears unambiguously (or pick nearest to original offset)
      const secondIdx = plainText.indexOf(item.text, firstIdx + 1);
      if (secondIdx === -1) {
        start = firstIdx;
        end = firstIdx + item.text.length;
      } else {
        let bestIdx = firstIdx;
        let bestDist = Math.abs(firstIdx - item.start);
        let cursor = secondIdx;
        while (cursor !== -1) {
          const dist = Math.abs(cursor - item.start);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = cursor;
          }
          cursor = plainText.indexOf(item.text, cursor + 1);
        }
        start = bestIdx;
        end = bestIdx + item.text.length;
      }
    }

    anchored.push({ id: item.id, start, end, style: item.style });
  }

  if (anchored.length === 0) {
    return [{ type: 'text', text: plainText }];
  }

  anchored.sort((a, b) => a.start - b.start || a.end - b.end);

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const item of anchored) {
    const start = Math.max(cursor, item.start);
    const end = Math.min(plainText.length, item.end);
    if (end <= start) continue;

    if (start > cursor) {
      segments.push({ type: 'text', text: plainText.slice(cursor, start) });
    }
    segments.push({
      type: 'highlight',
      id: item.id,
      style: item.style,
      text: plainText.slice(start, end),
    });
    cursor = end;
  }

  if (cursor < plainText.length) {
    segments.push({ type: 'text', text: plainText.slice(cursor) });
  }

  return segments;
}
