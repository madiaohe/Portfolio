'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { homeCopy } from '@/lib/home-copy';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import { cn } from '@/lib/utils';
import './site-footer.css';

type ContactKey = 'github' | 'rednote' | 'email';

const CONTACTS: ReadonlyArray<{
  key: ContactKey;
  label: { zh: string; en: string };
  value: string;
}> = [
  { key: 'github', label: { zh: 'GitHub', en: 'GitHub' }, value: 'MaDiaohe' },
  {
    key: 'rednote',
    label: { zh: '小红书', en: 'RedNote' },
    value: '9493694295',
  },
  {
    key: 'email',
    label: { zh: '电子邮件', en: 'Email' },
    value: '572987849@qq.com',
  },
];

async function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function SiteFooter({
  reveal = false,
  className,
}: {
  /** Pin beneath a higher-z foreground sheet for MAD-style curtain reveal. */
  reveal?: boolean;
  className?: string;
}) {
  const { language } = useSiteLanguage();
  const zh = language === 'zh';
  const copy = homeCopy[language];
  const [copiedKey, setCopiedKey] = useState<ContactKey | null>(null);
  const [copiedValue, setCopiedValue] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async (key: ContactKey, value: string) => {
    const ok = await copyText(value);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setCopiedKey(key);
    setCopiedValue(ok ? copy.copied : value);
    timerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      setCopiedValue('');
      timerRef.current = null;
    }, 2000);
  };

  const copyright = copy.copyright.replace(
    '{year}',
    String(new Date().getFullYear()),
  );

  return (
    <footer
      className={cn('site-footer', reveal && 'site-footer--reveal', className)}
      lang={zh ? 'zh-CN' : 'en'}
    >
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <span className="site-footer__wordmark-row">
              <CoexistMark size={24} className="site-footer__mark" />
              <span className="site-footer__wordmark">coexist</span>
            </span>
            <p className="site-footer__statement">{copy.heroStatement}</p>
          </div>

          <div className="site-footer__columns">
            <div className="site-footer__col">
              <p className="site-footer__heading">{zh ? '导航' : 'Index'}</p>
              <ul className="site-footer__list">
                <li>
                  <Link href="/work" className="site-footer__item-link">
                    {zh ? '项目' : 'Work'}
                  </Link>
                </li>
                <li>
                  <Link href="/writing" className="site-footer__item-link">
                    {zh ? '文章' : 'Writing'}
                  </Link>
                </li>
                <li>
                  <Link href="/lab" className="site-footer__item-link">
                    {zh ? '实验' : 'Lab'}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="site-footer__item-link">
                    {zh ? '关于' : 'About'}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="site-footer__col">
              <p className="site-footer__heading">{zh ? '联系' : 'Connect'}</p>
              <ul className="site-footer__list">
                {CONTACTS.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      className="site-footer__item-btn"
                      title={item.value}
                      aria-label={
                        zh
                          ? `复制 ${item.label.zh}：${item.value}`
                          : `Copy ${item.label.en}: ${item.value}`
                      }
                      onClick={() => void handleCopy(item.key, item.value)}
                    >
                      <span>{item.label[language]}</span>
                      {copiedKey === item.key ? (
                        <span className="site-footer__copied">
                          {copiedValue}
                        </span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>{copyright}</p>
          <p>{zh ? '合肥 · 中国' : 'Hefei, China'}</p>
        </div>

        <output className="visually-hidden" aria-live="polite">
          {copiedKey ? copiedValue : ''}
        </output>
      </div>
    </footer>
  );
}
