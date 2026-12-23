'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import type { HomeLanguage } from '@/lib/home-copy';
import {
  getStaticPageHighlights,
  removeBlockHighlight,
  resolveHighlightSegments,
  updateBlockHighlightStyle,
  upsertBlockHighlight,
  type BlockHighlightsMap,
  type HighlightStyle,
} from '@/lib/editorial-highlights';
import './editorial-highlighter.css';

type HighlightPopoverState =
  | {
      mode: 'create';
      scopeKey: string;
      blockKey: string;
      start: number;
      end: number;
      text: string;
      plainText: string;
      left: number;
      top: number;
      placement: 'top' | 'bottom';
      arrowLeft: number;
    }
  | {
      mode: 'edit';
      scopeKey: string;
      blockKey: string;
      id: string;
      style: HighlightStyle;
      left: number;
      top: number;
      placement: 'top' | 'bottom';
      arrowLeft: number;
    };

type HighlightContextValue = {
  editable: boolean;
  highlights: BlockHighlightsMap;
};

const EditorialHighlightContext = createContext<HighlightContextValue | null>(
  null,
);

function findBlockElement(node: Node | null): HTMLElement | null {
  let current: Node | null = node;
  while (current) {
    if (
      current instanceof HTMLElement &&
      current.hasAttribute('data-highlight-block')
    ) {
      return current;
    }
    current = current.parentNode;
  }
  return null;
}

function computePopoverGeometry(
  rect: DOMRect,
  estimatedHalfWidth: number,
): {
  left: number;
  top: number;
  placement: 'top' | 'bottom';
  arrowLeft: number;
} {
  const viewportWidth = window.innerWidth;
  const margin = 12;
  const rawCenter = rect.left + rect.width / 2;
  const minCenter = margin + estimatedHalfWidth;
  const maxCenter = Math.max(
    minCenter,
    viewportWidth - margin - estimatedHalfWidth,
  );
  const clampedCenter = Math.min(Math.max(rawCenter, minCenter), maxCenter);
  const arrowOffset = rawCenter - clampedCenter;
  const arrowLeft = Math.min(
    Math.max(estimatedHalfWidth + arrowOffset, 18),
    estimatedHalfWidth * 2 - 18,
  );

  const placement: 'top' | 'bottom' = rect.top < 96 ? 'bottom' : 'top';
  const top = placement === 'top' ? rect.top - 10 : rect.bottom + 10;

  return {
    left: clampedCenter,
    top,
    placement,
    arrowLeft,
  };
}

function getRangeOffsetsInBlock(
  blockEl: HTMLElement,
  range: Range,
): { start: number; end: number; text: string; plainText: string } | null {
  const plainText = blockEl.textContent ?? '';
  if (!plainText) return null;

  const prefixRange = document.createRange();
  prefixRange.setStart(blockEl, 0);
  prefixRange.setEnd(range.startContainer, range.startOffset);
  let start = prefixRange.toString().length;

  prefixRange.setEnd(range.endContainer, range.endOffset);
  let end = prefixRange.toString().length;

  if (end <= start) return null;

  // Trim accidental leading/trailing whitespace at selection edges
  while (start < end && /\s/.test(plainText[start])) start += 1;
  while (end > start && /\s/.test(plainText[end - 1])) end -= 1;

  if (end <= start) return null;

  return {
    start,
    end,
    text: plainText.slice(start, end),
    plainText,
  };
}

function MarkerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4.5" fill="#f7cf68" />
      <path
        d="M12 6.5L7.6 17.5H9.55L10.55 14.85H13.45L14.45 17.5H16.4L12 6.5ZM11.1 13.3L12 10.8L12.9 13.3H11.1Z"
        fill="#171717"
      />
    </svg>
  );
}

function WavyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M12 4.5L7.7 15.2H9.6L10.55 12.65H13.45L14.4 15.2H16.3L12 4.5ZM11.1 11.15L12 8.7L12.9 11.15H11.1Z"
        fill="currentColor"
      />
      <path
        d="M4.5 19.2C6 17.6 7.5 17.6 9 19.2C10.5 20.8 12 20.8 13.5 19.2C15 17.6 16.5 17.6 18 19.2C18.8 20 19.3 20 19.8 19.5"
        stroke="#ff670d"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function RemoveIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6.5 7l1 12a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-12" />
      <path d="M10 11.5v5" />
      <path d="M14 11.5v5" />
    </svg>
  );
}

export type EditorialHighlightProviderProps = {
  /** Stable page slug used as storage key (e.g. 'filtra'). */
  slug: string;
  /** Active page language ('zh' | 'en'). */
  language: HomeLanguage;
  /** Enables selection popover and click-to-edit; must only be true in local dev or workbench demos. */
  editable?: boolean;
  /** 'dev-api' persists to lib/editorial-highlights.json via dev-only API; 'memory' keeps state local (for /components). */
  persist?: 'dev-api' | 'memory';
  /** Optional initial highlights map (defaults to static lib/editorial-highlights.json). */
  initialHighlights?: BlockHighlightsMap;
  children: ReactNode;
};

/**
 * Provides author text-highlighting across editorial blocks:
 * - Production (`editable=false`): zero listeners/popovers, read-only rendering of saved author highlights.
 * - Local development (`editable=true`): WeRead-style floating toolbar on selection + click-to-switch/remove.
 */
export function EditorialHighlightProvider({
  slug,
  language,
  editable = false,
  persist = 'dev-api',
  initialHighlights,
  children,
}: EditorialHighlightProviderProps) {
  const scopeKey = `${slug}:${language}`;
  const staticHighlights = useMemo(
    () => initialHighlights ?? getStaticPageHighlights(slug, language),
    [initialHighlights, slug, language],
  );

  const [overridesByScope, setOverridesByScope] = useState<
    Record<string, BlockHighlightsMap>
  >({});
  const highlights = overridesByScope[scopeKey] ?? staticHighlights;

  const [rawPopover, setPopover] = useState<HighlightPopoverState | null>(null);
  const popover =
    rawPopover && rawPopover.scopeKey === scopeKey ? rawPopover : null;
  const scopeRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const setScopedHighlights = useCallback(
    (next: BlockHighlightsMap) => {
      setOverridesByScope((prev) => ({ ...prev, [scopeKey]: next }));
    },
    [scopeKey],
  );

  // In local dev, hydrate fresh highlights from disk so rapid reloads stay in sync
  useEffect(() => {
    if (!editable || persist !== 'dev-api') return;
    let cancelled = false;
    fetch(
      `/api/dev/editorial-highlights?slug=${encodeURIComponent(slug)}&language=${language}`,
      { cache: 'no-store' },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { highlights?: BlockHighlightsMap } | null) => {
        if (!cancelled && data?.highlights) {
          setOverridesByScope((prev) => ({
            ...prev,
            [scopeKey]: data.highlights!,
          }));
        }
      })
      .catch(() => {
        // Ignore transient dev fetch failures
      });
    return () => {
      cancelled = true;
    };
  }, [editable, persist, slug, language, scopeKey]);

  const sendDevMutation = useCallback(
    async (
      body: Record<string, unknown>,
      rollbackSnapshot: BlockHighlightsMap,
    ) => {
      if (persist !== 'dev-api') return;
      try {
        const res = await fetch('/api/dev/editorial-highlights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          setScopedHighlights(rollbackSnapshot);
          return;
        }
        const data = (await res.json()) as { highlights?: BlockHighlightsMap };
        if (data.highlights) {
          setScopedHighlights(data.highlights);
        }
      } catch {
        setScopedHighlights(rollbackSnapshot);
      }
    },
    [persist, setScopedHighlights],
  );

  const handleApplyNewHighlight = useCallback(
    (style: HighlightStyle) => {
      if (!popover || popover.mode !== 'create') return;
      const { blockKey, start, end, text, plainText } = popover;
      const prevSnapshot = highlights;
      const nextBlockList = upsertBlockHighlight(
        highlights[blockKey] ?? [],
        { start, end, style, text },
        plainText,
      );
      setScopedHighlights({ ...highlights, [blockKey]: nextBlockList });
      setPopover(null);
      window.getSelection()?.removeAllRanges();

      void sendDevMutation(
        {
          action: 'add',
          slug,
          language,
          blockKey,
          start,
          end,
          style,
          text,
          plainText,
        },
        prevSnapshot,
      );
    },
    [highlights, language, popover, sendDevMutation, setScopedHighlights, slug],
  );

  const handleUpdateStyle = useCallback(
    (style: HighlightStyle) => {
      if (!popover || popover.mode !== 'edit') return;
      const { blockKey, id } = popover;
      if (popover.style === style) {
        setPopover(null);
        return;
      }
      const prevSnapshot = highlights;
      const nextBlockList = updateBlockHighlightStyle(
        highlights[blockKey] ?? [],
        id,
        style,
      );
      setScopedHighlights({ ...highlights, [blockKey]: nextBlockList });
      setPopover(null);

      void sendDevMutation(
        { action: 'update', slug, language, blockKey, id, style },
        prevSnapshot,
      );
    },
    [highlights, language, popover, sendDevMutation, setScopedHighlights, slug],
  );

  const handleRemoveHighlight = useCallback(() => {
    if (!popover || popover.mode !== 'edit') return;
    const { blockKey, id } = popover;
    const prevSnapshot = highlights;
    const nextBlockList = removeBlockHighlight(highlights[blockKey] ?? [], id);
    const nextHighlights = { ...highlights };
    if (nextBlockList.length > 0) {
      nextHighlights[blockKey] = nextBlockList;
    } else {
      delete nextHighlights[blockKey];
    }
    setScopedHighlights(nextHighlights);
    setPopover(null);

    void sendDevMutation(
      { action: 'remove', slug, language, blockKey, id },
      prevSnapshot,
    );
  }, [
    highlights,
    language,
    popover,
    sendDevMutation,
    setScopedHighlights,
    slug,
  ]);

  // Selection detection, mark click-to-edit & dismissal listeners (strictly mounted only when editable)
  useEffect(() => {
    if (!editable) return;

    const inspectSelection = () => {
      const scope = scopeRef.current;
      if (!scope) return;
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setPopover((prev) => (prev?.mode === 'create' ? null : prev));
        return;
      }

      const range = selection.getRangeAt(0);
      const startBlock = findBlockElement(range.startContainer);
      const endBlock = findBlockElement(range.endContainer);

      if (
        !startBlock ||
        !endBlock ||
        startBlock !== endBlock ||
        !scope.contains(startBlock)
      ) {
        setPopover((prev) => (prev?.mode === 'create' ? null : prev));
        return;
      }

      const blockKey = startBlock.getAttribute('data-highlight-block');
      if (!blockKey) return;

      const offsets = getRangeOffsetsInBlock(startBlock, range);
      if (!offsets) {
        setPopover((prev) => (prev?.mode === 'create' ? null : prev));
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const geometry = computePopoverGeometry(rect, 68);
      setPopover({
        mode: 'create',
        scopeKey,
        blockKey,
        ...offsets,
        ...geometry,
      });
    };

    const handleClick = (event: MouseEvent) => {
      const scope = scopeRef.current;
      if (!scope || !(event.target instanceof HTMLElement)) return;
      const markEl = event.target.closest<HTMLElement>('[data-highlight-id]');
      if (!markEl || !scope.contains(markEl)) return;

      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.toString().trim()) {
        return;
      }

      const id = markEl.getAttribute('data-highlight-id');
      const style = markEl.getAttribute('data-highlight-style');
      const blockEl = findBlockElement(markEl);
      const blockKey = blockEl?.getAttribute('data-highlight-block');
      if (!id || !blockKey || (style !== 'marker' && style !== 'wavy')) return;

      const rect = markEl.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const geometry = computePopoverGeometry(rect, 102);
      setPopover({
        mode: 'edit',
        scopeKey,
        blockKey,
        id,
        style,
        ...geometry,
      });
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        event.target instanceof Node &&
        popoverRef.current.contains(event.target)
      ) {
        return;
      }
      window.requestAnimationFrame(inspectSelection);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopover(null);
        return;
      }
      if (
        event.shiftKey ||
        event.key.startsWith('Arrow') ||
        event.key === 'Home' ||
        event.key === 'End'
      ) {
        window.requestAnimationFrame(inspectSelection);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        popoverRef.current &&
        event.target instanceof Node &&
        popoverRef.current.contains(event.target)
      ) {
        return;
      }
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('[data-highlight-id]')
      ) {
        return;
      }
      setPopover(null);
    };

    const handleViewportChange = () => {
      setPopover(null);
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keyup', handleKeyUp);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('scroll', handleViewportChange, { passive: true });
    window.addEventListener('resize', handleViewportChange, { passive: true });

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [editable, scopeKey]);

  const contextValue = useMemo<HighlightContextValue>(
    () => ({
      editable,
      highlights,
    }),
    [editable, highlights],
  );

  const zh = language === 'zh';

  return (
    <EditorialHighlightContext.Provider value={contextValue}>
      <div
        ref={scopeRef}
        data-highlight-scope="true"
        data-highlight-editable={editable ? 'true' : undefined}
      >
        {children}
      </div>

      {editable && popover && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              role="toolbar"
              tabIndex={-1}
              aria-label={zh ? '作者重点划线工具' : 'Author highlight tools'}
              data-placement={popover.placement}
              className="editorial-hl-popover ui-scope"
              style={{
                left: `${popover.left}px`,
                top: `${popover.top}px`,
              }}
              onMouseDown={(event) => event.preventDefault()}
            >
              <span
                className="editorial-hl-popover__arrow"
                style={{ left: `${popover.arrowLeft}px` }}
                aria-hidden="true"
              />
              <button
                type="button"
                className="editorial-hl-popover__btn"
                data-active={
                  popover.mode === 'edit' && popover.style === 'marker'
                    ? 'true'
                    : undefined
                }
                onClick={() =>
                  popover.mode === 'create'
                    ? handleApplyNewHighlight('marker')
                    : handleUpdateStyle('marker')
                }
              >
                <MarkerIcon />
                <span>{zh ? '马克笔' : 'Marker'}</span>
              </button>

              <button
                type="button"
                className="editorial-hl-popover__btn"
                data-active={
                  popover.mode === 'edit' && popover.style === 'wavy'
                    ? 'true'
                    : undefined
                }
                onClick={() =>
                  popover.mode === 'create'
                    ? handleApplyNewHighlight('wavy')
                    : handleUpdateStyle('wavy')
                }
              >
                <WavyIcon />
                <span>{zh ? '波浪线' : 'Wavy'}</span>
              </button>

              {popover.mode === 'edit' ? (
                <>
                  <span
                    className="editorial-hl-popover__sep"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    className="editorial-hl-popover__btn editorial-hl-popover__btn--danger"
                    onClick={handleRemoveHighlight}
                  >
                    <RemoveIcon />
                    <span>{zh ? '清除' : 'Remove'}</span>
                  </button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </EditorialHighlightContext.Provider>
  );
}

/**
 * Renders inline copy with saved author highlights (marker / wavy).
 * Falls back cleanly to plain text if rendered outside `EditorialHighlightProvider`.
 */
export function HighlightableText({
  blockKey,
  text,
}: {
  blockKey: string;
  text: string;
}) {
  const ctx = useContext(EditorialHighlightContext);

  const segments = useMemo(
    () => resolveHighlightSegments(text, ctx?.highlights[blockKey]),
    [ctx?.highlights, blockKey, text],
  );

  if (!ctx) {
    return <>{text}</>;
  }

  return (
    <span data-highlight-block={blockKey}>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <span key={index}>{segment.text}</span>;
        }
        return (
          <mark
            key={segment.id}
            data-highlight-id={segment.id}
            data-highlight-style={segment.style}
            data-editable={ctx.editable ? 'true' : undefined}
            className={`editorial-hl editorial-hl--${segment.style}`}
          >
            {segment.text}
          </mark>
        );
      })}
    </span>
  );
}
