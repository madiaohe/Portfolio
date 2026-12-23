'use client';

import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ProjectControls } from '@/components/blocks/project-controls';
import { SiteQuickActions } from '@/components/blocks/site-quick-actions';
import { ProjectNavigationContext } from '@/lib/project-navigation-context';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import type {
  ProjectPrototype,
  ProjectPrototypeControls,
  ProjectPrototypeTerminal,
} from '@/lib/projects';
import type { LocalizedText } from '@/lib/writing';

type Artboard = {
  x: number;
  y: number;
  width: number;
  height: number;
  shadow: string;
  borderRadius: string;
};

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

export function ProjectExperience({
  slug,
  title,
  prototype,
  children,
}: {
  slug: string;
  title: LocalizedText;
  prototype: ProjectPrototype;
  children: ReactNode;
}) {
  const { language } = useSiteLanguage();
  const pathname = usePathname();
  const [about, setAbout] = useState(pathname.endsWith('/about'));
  const zh = language === 'zh';
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const scenesButton = useRef<HTMLButtonElement>(null);
  const [scenesOpen, setScenesOpen] = useState(false);
  const dismissScenes = useCallback(() => setScenesOpen(false), []);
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

  useEffect(() => {
    document.title = `${title[language]}${about ? (language === 'zh' ? ' — 项目说明' : ' — Project notes') : ''} — Xu Xianyu`;
  }, [about, language, title]);

  function navigate(href: string) {
    if (href !== `/work/${slug}` && href !== `/work/${slug}/about`) return;
    window.history.pushState(window.history.state, '', href);
    setAbout(href.endsWith('/about'));
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    function onPopState(event: PopStateEvent) {
      const path = window.location.pathname;
      if (path === `/work/${slug}` || path === `/work/${slug}/about`) {
        // Keep Vinext's production RSC navigator out of these self-contained views.
        event.stopImmediatePropagation();
        setAbout(path.endsWith('/about'));
      } else {
        window.location.reload();
      }
    }
    window.addEventListener('popstate', onPopState, true);
    return () => window.removeEventListener('popstate', onPopState, true);
  }, [slug]);

  const prototypeLanguage = prototype.defaultLanguage ?? language;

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
      )
        return;
      if (event.data.type === 'artboard' && isArtboard(event.data.value))
        setArtboard(event.data.value);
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
          if (selectedScenario.current && autoStartRef.current)
            post('scenario', selectedScenario.current);
          if (selectedResolution.current)
            post('resolution', selectedResolution.current);
        }
        setLoaded(true);
        post('language');
        if (rootRef.current)
          post('background', getComputedStyle(rootRef.current).backgroundColor);
      }
    }
    window.addEventListener('message', onMessage);
    post('initialize');
    post('language');
    return () => window.removeEventListener('message', onMessage);
  }, [controlsEnabled, prototypeLanguage]);

  useEffect(() => {
    if (!rootRef.current) return;
    frameRef.current?.contentWindow?.postMessage(
      {
        channel: 'portfolio-prototype',
        type: 'background',
        value: getComputedStyle(rootRef.current).backgroundColor,
      },
      window.location.origin,
    );
  }, []);

  useEffect(() => {
    if (!controlsEnabled) return;

    function onMessage(event: MessageEvent) {
      if (
        event.source !== frameRef.current?.contentWindow ||
        event.origin !== window.location.origin ||
        event.data?.channel !== 'portfolio-prototype'
      ) {
        return;
      }
      if (
        event.data.type === 'escape' ||
        event.data.type === 'close-controls'
      ) {
        setScenesOpen(false);
      } else if (event.data.type === 'open-controls') {
        if (!scenesButton.current) {
          scenesButton.current = document.querySelector<HTMLButtonElement>(
            'button[aria-controls="project-scenario-panel"]',
          );
        }
        setScenesOpen(true);
      }
    }
    function onBlur() {
      if (document.activeElement === frameRef.current) setScenesOpen(false);
    }
    window.addEventListener('message', onMessage);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('blur', onBlur);
    };
  }, [controlsEnabled]);

  return (
    <ProjectNavigationContext.Provider value={navigate}>
      <div
        ref={rootRef}
        className="project-experience minimal-site ui-scope"
        data-view={about ? 'about' : 'prototype'}
        lang={zh ? 'zh-CN' : 'en'}
      >
        <main
          className="project-experience__demo"
          hidden={about}
          inert={about}
          aria-label={title[language]}
        >
          <h1 className="visually-hidden">{title[language]}</h1>
          <div
            id="project-prototype-panel"
            role="tabpanel"
            aria-labelledby="project-prototype-tab"
            tabIndex={0}
            className="project-experience__viewport"
          >
            {artboard && (
              <div
                className="project-experience__artboard-shadow"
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
            )}
            {!loaded && (
              <output className="project-experience__loading">
                {zh ? '正在加载原型…' : 'Loading prototype…'}
              </output>
            )}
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
                if (rootRef.current)
                  send(
                    'background',
                    getComputedStyle(rootRef.current).backgroundColor,
                  );
              }}
            />
          </div>
          {controlsEnabled && (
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
          )}
        </main>
        <div
          id="project-notes-panel"
          role="tabpanel"
          aria-labelledby="project-notes-tab"
          tabIndex={0}
          hidden={!about}
        >
          {about && children}
        </div>
        <SiteQuickActions
          project={{
            showingAbout: about,
            controlsOpen: scenesOpen,
            controlsId: 'project-scenario-panel',
            onToggleControls: controlsEnabled
              ? (trigger) => {
                  scenesButton.current = trigger;
                  setScenesOpen((value) => !value);
                }
              : undefined,
            onToggle: () => {
              setScenesOpen(false);
              navigate(about ? `/work/${slug}` : `/work/${slug}/about`);
            },
          }}
        />
      </div>
    </ProjectNavigationContext.Provider>
  );
}
