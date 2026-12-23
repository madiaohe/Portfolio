'use client';

import { useRouter } from 'next/navigation';
import { RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FloatingButton } from '@/components/ui/floating-button';
import type { LabSpecimen } from '@/lib/lab';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './lab-specimen-runner.css';

const CHANNEL = 'portfolio-lab';

export function LabSpecimenRunner({ specimen }: { specimen: LabSpecimen }) {
  const router = useRouter();
  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const frameRef = useRef<HTMLIFrameElement>(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setFrameReady(true), 450);
    return () => window.clearTimeout(timer);
  }, [specimen.slug]);

  const postToFrame = useCallback((message: Record<string, unknown>) => {
    const win = frameRef.current?.contentWindow;
    if (!win) return;
    win.postMessage({ channel: CHANNEL, ...message }, window.location.origin);
  }, []);

  const returnToIndex = useCallback(() => {
    router.push('/lab');
  }, [router]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as { channel?: string; type?: string } | null;
      if (!data || data.channel !== CHANNEL) return;
      if (data.type === 'escape') returnToIndex();
      if (data.type === 'ready') {
        setFrameReady(true);
        postToFrame({ type: 'language', language });
        postToFrame({ type: 'mode', mode: 'live' });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [language, postToFrame, returnToIndex]);

  useEffect(() => {
    postToFrame({ type: 'language', language });
  }, [language, postToFrame]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        returnToIndex();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [returnToIndex]);

  const handleReset = () => {
    postToFrame({ type: 'reset' });
  };

  return (
    <main
      className="lab-runner ui-scope"
      style={{ background: specimen.plate }}
      lang={zh ? 'zh-CN' : 'en'}
      aria-label={specimen.title[language]}
    >
      <iframe
        ref={frameRef}
        className="lab-runner__frame"
        data-ready={frameReady ? 'true' : 'false'}
        src={`${specimen.src}?mode=live`}
        title={specimen.title[language]}
        style={{ background: specimen.plate }}
        onLoad={() => setFrameReady(true)}
      />

      <FloatingButton
        className="lab-runner__toolbar"
        placement="fixed"
        actionLayout="toolbar"
        persistent
        label={zh ? '实验工具栏' : 'Lab toolbar'}
        actionsLabel={zh ? '实验工具栏' : 'Lab toolbar'}
        actions={[
          ...(specimen.resettable
            ? [
                {
                  id: 'lab-reset',
                  position: 'left' as const,
                  label: zh ? '重置' : 'Reset',
                  icon: (
                    <RotateCcw size={17} strokeWidth={1.7} aria-hidden="true" />
                  ),
                  onSelect: handleReset,
                },
              ]
            : []),
          {
            id: 'lab-close',
            separatorBefore: Boolean(specimen.resettable),
            position: 'end' as const,
            label: zh ? '关闭' : 'Close',
            icon: <X size={18} strokeWidth={1.7} aria-hidden="true" />,
            onSelect: returnToIndex,
          },
        ]}
      />
    </main>
  );
}
