'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ProjectControls } from '@/components/blocks/project-controls';
import { FloatingButton } from '@/components/ui/floating-button';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import type {
  ProjectPrototype,
  ProjectPrototypeControls,
  ProjectPrototypeTerminal,
} from '@/lib/projects';
import type { LocalizedText } from '@/lib/writing';
import './project-prototype-overlay.css';

type Artboard = {
  x: number;
  y: number;
  width: number;
  height: number;
  shadow: string;
  borderRadius: string;
};

function ControlsIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3.25 6.5h2.25M9.7 6.5h7.05M3.25 13.5h7.05M14.5 13.5h2.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle
        cx="7.6"
        cy="6.5"
        r="2.1"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle
        cx="12.4"
        cy="13.5"
        r="2.1"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function isArtboard(value: unknown): value is Artboard {
  if (!value || typeof value !== 'object') return false;
  const board = value as Partial<Artboard>;
  return (
    [board.x, board.y, board.width, board.height].every(
      (number) => typeof number === 'number' && Number.isFinite(number),
    ) &&
    board.width! > 0 &&
    board.height! > 0 &&
    typeof board.shadow === 'string' &&
    CSS.supports('box-shadow', board.shadow) &&
    typeof board.borderRadius === 'string' &&
    CSS.supports('border-radius', board.borderRadius)
  );
}

function isLocalizedText(value: unknown): value is LocalizedText {
  if (!value || typeof value !== 'object') return false;
  const text = value as Partial<LocalizedText>;
  return typeof text.zh === 'string' && typeof text.en === 'string';
}

function parseControlsManifest(
  value: unknown,
): ProjectPrototypeControls | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const next: ProjectPrototypeControls = {};

  if (Array.isArray(raw.terminals)) {
    const terminals: ProjectPrototypeTerminal[] = [];
    for (const item of raw.terminals) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      if (typeof entry.value === 'string' && isLocalizedText(entry.label)) {
        terminals.push({ value: entry.value, label: entry.label });
      }
    }
    if (terminals.length) next.terminals = terminals;
  }

  if (Array.isArray(raw.scenarios)) {
    const scenarios: NonNullable<ProjectPrototypeControls['scenarios']> = [];
    for (const item of raw.scenarios) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Record<string, unknown>;
      if (typeof entry.value !== 'string' || !isLocalizedText(entry.label)) {
        continue;
      }
      scenarios.push({
        value: entry.value,
        label: entry.label,
        ...(isLocalizedText(entry.description)
          ? { description: entry.description }
          : {}),
        ...(isLocalizedText(entry.group) ? { group: entry.group } : {}),
      });
    }
    if (scenarios.length) next.scenarios = scenarios;
  }

  if (typeof raw.autoStartScenario === 'boolean') {
    next.autoStartScenario = raw.autoStartScenario;
  }
  if (raw.resetMode === 'reload' || raw.resetMode === 'message') {
    next.resetMode = raw.resetMode;
  }
  return next;
}

function parsePrototypeState(
  value: unknown,
): { terminal?: string; scenario?: string } | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const next: { terminal?: string; scenario?: string } = {};
  if (typeof raw.terminal === 'string') next.terminal = raw.terminal;
  if (typeof raw.scenario === 'string') next.scenario = raw.scenario;
  return next.terminal !== undefined || next.scenario !== undefined
    ? next
    : null;
}

export function ProjectPrototypeOverlay({
  slug,
  title,
  prototype,
  mode = 'overlay',
  onClose,
}: {
  slug: string;
  title: LocalizedText;
  prototype: ProjectPrototype;
  mode?: 'overlay' | 'page';
  onClose?: () => void;
}) {
  const router = useRouter();
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const prototypeLanguage = prototype.defaultLanguage ?? language;

  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const scenesButton = useRef<HTMLButtonElement>(null);
  const [scenesOpen, setScenesOpen] = useState(false);
  const scenesOpenRef = useRef(false);
  useEffect(() => {
    scenesOpenRef.current = scenesOpen;
  }, [scenesOpen]);

  const dismissScenes = useCallback(() => setScenesOpen(false), []);
  const handleClose = useCallback(() => {
    setScenesOpen(false);
    if (onClose) {
      onClose();
      return;
    }
    router.push(`/work/${slug}`);
  }, [onClose, router, slug]);

  const controlsEnabled = prototype.controls !== false;
  const staticControls = prototype.controls || undefined;
  const [dynamicControls, setDynamicControls] =
    useState<ProjectPrototypeControls | null>(null);
  const controls = useMemo(
    () =>
      controlsEnabled ? { ...staticControls, ...dynamicControls } : undefined,
    [controlsEnabled, dynamicControls, staticControls],
  );
  const autoStartScenario = controls?.autoStartScenario !== false;
  const autoStartRef = useRef(autoStartScenario);
  useEffect(() => {
    autoStartRef.current = autoStartScenario;
  }, [autoStartScenario]);

  const initialTerminal = controls?.terminals?.[0]?.value ?? '';
  const initialScenario = autoStartScenario
    ? (controls?.scenarios?.[0]?.value ?? '')
    : '';
  const initialResolution = controls?.resolutions?.[0]?.value ?? '';
  const selectedTerminal = useRef(initialTerminal);
  const selectedScenario = useRef(initialScenario);
  const selectedResolution = useRef(initialResolution);
  const initializedFrame = useRef<Window | null>(null);

  const [generation, setGeneration] = useState(0);
  const [terminal, setTerminal] = useState(initialTerminal);
  const [scenario, setScenario] = useState(initialScenario);
  const [resolution, setResolution] = useState(initialResolution);
  const [loaded, setLoaded] = useState(false);
  const [artboard, setArtboard] = useState<Artboard | null>(null);

  // Lock background page scroll and hide SiteHeader while overlay is open.
  useEffect(() => {
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.dataset.prototypeOverlay = 'open';
    root.style.overflow = 'hidden';
    return () => {
      delete root.dataset.prototypeOverlay;
      root.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    if (mode !== 'page') return;
    document.title = `${title[language]} — ${zh ? '交互原型' : 'Interactive Prototype'} — Xu Xianyu`;
  }, [language, mode, title, zh]);

  function send(type: string, value: string) {
    frameRef.current?.contentWindow?.postMessage(
      { channel: 'portfolio-prototype', type, value },
      window.location.origin,
    );
  }

  useEffect(() => {
    function post(type: string, value: string = prototypeLanguage) {
      frameRef.current?.contentWindow?.postMessage(
        { channel: 'portfolio-prototype', type, value },
        window.location.origin,
      );
    }

    function onMessage(event: MessageEvent) {
      if (
        event.source !== frameRef.current?.contentWindow ||
        event.origin !== window.location.origin ||
        event.data?.channel !== 'portfolio-prototype'
      ) {
        return;
      }
      if (event.data.type === 'artboard' && isArtboard(event.data.value)) {
        setArtboard(event.data.value);
      }
      if (event.data.type === 'controls' && controlsEnabled) {
        const parsed = parseControlsManifest(event.data.value);
        if (parsed) {
          setDynamicControls(parsed);
          if (typeof parsed.autoStartScenario === 'boolean') {
            autoStartRef.current = parsed.autoStartScenario;
          }
          if (parsed.terminals?.length && !selectedTerminal.current) {
            selectedTerminal.current = parsed.terminals[0].value;
            setTerminal(parsed.terminals[0].value);
          }
        }
      }
      if (event.data.type === 'state' && controlsEnabled) {
        const parsed = parsePrototypeState(event.data.value);
        if (parsed) {
          if (parsed.terminal !== undefined) {
            selectedTerminal.current = parsed.terminal;
            setTerminal(parsed.terminal);
          }
          if (parsed.scenario !== undefined) {
            selectedScenario.current = parsed.scenario;
            setScenario(parsed.scenario);
          }
        }
      }
      if (event.data.type === 'ready') {
        if (initializedFrame.current !== event.source) {
          initializedFrame.current = frameRef.current?.contentWindow ?? null;
          if (selectedScenario.current && autoStartRef.current) {
            post('scenario', selectedScenario.current);
          }
          if (selectedResolution.current) {
            post('resolution', selectedResolution.current);
          }
        }
        setLoaded(true);
        post('language');
        if (rootRef.current) {
          post('background', getComputedStyle(rootRef.current).backgroundColor);
        }
      }
      if (event.data.type === 'open-controls' && controlsEnabled) {
        if (!scenesButton.current) {
          scenesButton.current = document.querySelector<HTMLButtonElement>(
            'button[aria-controls="project-scenario-panel"]',
          );
        }
        setScenesOpen(true);
      }
      if (event.data.type === 'close-controls') {
        setScenesOpen(false);
      }
      if (event.data.type === 'escape') {
        if (scenesOpenRef.current) {
          setScenesOpen(false);
        } else {
          handleClose();
        }
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (scenesOpenRef.current) {
        setScenesOpen(false);
      } else {
        handleClose();
      }
    }

    function onBlur() {
      if (document.activeElement === frameRef.current) {
        setScenesOpen(false);
      }
    }

    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    post('initialize');
    post('language');
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [controlsEnabled, handleClose, prototypeLanguage]);

  return (
    <div
      ref={rootRef}
      className="prototype-overlay ui-scope"
      role={mode === 'overlay' ? 'dialog' : undefined}
      aria-modal={mode === 'overlay' ? true : undefined}
      aria-label={`${title[language]} — ${zh ? '交互原型' : 'Interactive prototype'}`}
      lang={zh ? 'zh-CN' : 'en'}
    >
      <div className="prototype-overlay__stage">
        <div className="prototype-overlay__viewport">
          {artboard ? (
            <div
              className="prototype-overlay__artboard-shadow"
              aria-hidden="true"
              style={{
                left: artboard.x,
                top: artboard.y,
                width: artboard.width,
                height: artboard.height,
                boxShadow: artboard.shadow,
                borderRadius: artboard.borderRadius,
              }}
            />
          ) : null}
          {!loaded ? (
            <output className="prototype-overlay__loading">
              {zh ? '正在加载原型…' : 'Loading prototype…'}
            </output>
          ) : null}
          <iframe
            key={generation}
            ref={frameRef}
            src={prototype.src}
            title={`${title[language]} — ${zh ? '可交互原型' : 'Interactive prototype'}`}
            allow={prototype.allow ?? 'fullscreen'}
            onLoad={() => {
              setLoaded(true);
              send('initialize', prototypeLanguage);
              send('language', prototypeLanguage);
              if (rootRef.current) {
                send(
                  'background',
                  getComputedStyle(rootRef.current).backgroundColor,
                );
              }
            }}
          />
        </div>
      </div>

      {controlsEnabled ? (
        <ProjectControls
          open={scenesOpen}
          id="project-scenario-panel"
          controls={controls ?? {}}
          triggerRef={scenesButton}
          zh={zh}
          terminal={terminal}
          onTerminalChange={(value) => {
            selectedTerminal.current = value;
            setTerminal(value);
            send('terminal', value);
          }}
          scenario={scenario}
          onScenarioChange={(value) => {
            selectedScenario.current = value;
            setScenario(value);
            send('scenario', value);
            setScenesOpen(false);
          }}
          resolution={resolution}
          onResolutionChange={(value) => {
            selectedResolution.current = value;
            setResolution(value);
            send('resolution', value);
          }}
          onRestart={() => {
            selectedTerminal.current = initialTerminal;
            setTerminal(initialTerminal);
            selectedScenario.current = initialScenario;
            setScenario(initialScenario);
            selectedResolution.current = initialResolution;
            setResolution(initialResolution);
            if (controls?.resetMode === 'message') {
              send('reset', '');
              return;
            }
            setLoaded(false);
            setArtboard(null);
            setGeneration((value) => value + 1);
          }}
          onClose={dismissScenes}
        />
      ) : null}

      <FloatingButton
        className="prototype-overlay__toolbar"
        placement="fixed"
        actionLayout="toolbar"
        persistent
        actionsOpen={scenesOpen}
        label={zh ? '原型工具栏' : 'Prototype toolbar'}
        actionsLabel={zh ? '原型工具栏' : 'Prototype toolbar'}
        actions={[
          ...(controlsEnabled
            ? [
                {
                  id: 'prototype-controls',
                  position: 'left' as const,
                  label: zh ? '控制器' : 'Controls',
                  icon: <ControlsIcon />,
                  active: scenesOpen,
                  expanded: scenesOpen,
                  controls: 'project-scenario-panel',
                  buttonRef: (trigger: HTMLButtonElement | null) => {
                    scenesButton.current = trigger;
                  },
                  onSelect: (trigger: HTMLButtonElement) => {
                    scenesButton.current = trigger;
                    setScenesOpen((value) => !value);
                  },
                },
              ]
            : []),
          {
            id: 'prototype-close',
            separatorBefore: controlsEnabled,
            position: 'end' as const,
            label: zh ? '关闭' : 'Close',
            icon: <X size={18} strokeWidth={1.7} aria-hidden="true" />,
            onSelect: handleClose,
          },
        ]}
      />
    </div>
  );
}
