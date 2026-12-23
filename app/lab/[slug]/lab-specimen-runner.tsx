'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LabSpecimen } from '@/lib/lab';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import './lab-specimen-runner.css';

const CHANNEL = 'portfolio-lab';

export function LabSpecimenRunner({ specimen }: { specimen: LabSpecimen }) {
  const router = useRouter();
  const { language } = useSiteLanguage();
  const zh = language === 'zh';

  const frameRef = useRef<HTMLIFrameElement>(null);
  const [labelCollapsed, setLabelCollapsed] = useState(false);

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
        src={`${specimen.src}?mode=live`}
        title={specimen.title[language]}
        style={{ background: specimen.plate }}
      />

      <div className="lab-runner__chrome">
        <div className="lab-runner__top">
          <Link href="/lab" className="lab-runner__pill">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{zh ? '返回实验' : 'Back to Lab'}</span>
          </Link>
          {specimen.resettable ? (
            <button
              type="button"
              className="lab-runner__pill"
              onClick={handleReset}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>{zh ? '重置' : 'Reset'}</span>
            </button>
          ) : null}
        </div>

        <button
          type="button"
          className="lab-runner__pill lab-runner__placard"
          data-collapsed={labelCollapsed ? 'true' : 'false'}
          onClick={() => setLabelCollapsed((v) => !v)}
          aria-expanded={!labelCollapsed}
        >
          <span className="lab-runner__number">
            {zh ? '标本' : 'Specimen'} {specimen.number}
          </span>
          <span className="lab-runner__title">{specimen.title[language]}</span>
          {labelCollapsed ? null : (
            <span className="lab-runner__hint">{specimen.hint[language]}</span>
          )}
        </button>
      </div>
    </main>
  );
}
