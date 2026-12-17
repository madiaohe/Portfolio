'use client';

import { usePathname } from 'next/navigation';
import { CoexistMark } from '@/components/ui/coexist-mark';
import { FloatingButton } from '@/components/ui/floating-button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';

function LanguageIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M6.5 3v1.9M2.75 5h7.5M8.6 5c-.55 2.75-2.2 4.85-5.1 6.35M4.65 7.4c.9 1.5 2.35 2.8 4.1 3.8M11.65 17 14.5 9.35 17.35 17M12.65 14.6h3.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

export function SiteQuickActions({
  project,
}: {
  project?: {
    showingAbout: boolean;
    onToggle: () => void;
    controlsOpen?: boolean;
    controlsId?: string;
    onToggleControls?: (trigger: HTMLButtonElement) => void;
  };
} = {}) {
  const pathname = usePathname();
  const { language, changeLanguage } = useSiteLanguage();
  const zh = language === 'zh';
  const isHome = !project && pathname === '/';

  const handleBrandSelect = () => {
    if (isHome) {
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    window.location.assign('/');
  };

  return (
    <FloatingButton
      className={
        project
          ? 'site-quick-actions site-quick-actions--project'
          : 'site-quick-actions'
      }
      placement="fixed"
      actionLayout="toolbar"
      persistent
      actionsOpen={Boolean(project?.controlsOpen && !project.showingAbout)}
      label={zh ? '快捷操作' : 'Quick actions'}
      actionsLabel={zh ? '快捷操作' : 'Quick actions'}
      actions={[
        {
          id: 'home',
          position: 'left',
          label: isHome
            ? zh
              ? '回到顶部'
              : 'Back to top'
            : zh
              ? '返回首页'
              : 'Back to home',
          icon: <CoexistMark className="site-quick-actions__brand-mark" />,
          onSelect: handleBrandSelect,
        },
        ...(project
          ? [
              {
                id: 'project-view',
                separatorBefore: true,
                position: 'right' as const,
                label: zh ? '项目视图' : 'Project view',
                icon: null,
                content: (
                  <Tabs
                    className="floating-button__view-tabs"
                    value={project.showingAbout ? 'notes' : 'prototype'}
                    onValueChange={(value) => {
                      if ((value === 'notes') !== project.showingAbout)
                        project.onToggle();
                    }}
                  >
                    <TabsList aria-label={zh ? '项目视图' : 'Project view'}>
                      <TabsTrigger
                        id="project-prototype-tab"
                        value="prototype"
                        aria-controls="project-prototype-panel"
                      >
                        {zh ? '交互' : 'Demo'}
                      </TabsTrigger>
                      <TabsTrigger
                        id="project-notes-tab"
                        value="notes"
                        aria-controls="project-notes-panel"
                      >
                        {zh ? '说明' : 'Notes'}
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                ),
              },
            ]
          : []),
        ...(project?.onToggleControls && !project.showingAbout
          ? [
              {
                id: 'prototype-controls',
                separatorBefore: 'inline' as const,
                position: 'end' as const,
                label: zh ? '原型控制台' : 'Prototype controls',
                icon: <ControlsIcon />,
                active: project.controlsOpen,
                expanded: project.controlsOpen,
                controls: project.controlsId,
                onSelect: project.onToggleControls,
              },
            ]
          : []),
        {
          id: 'language',
          separatorBefore: true,
          position: 'top-right',
          label: zh ? '切换到英文' : 'Switch to Chinese',
          active: language === 'zh',
          icon: <LanguageIcon />,
          onSelect: () => changeLanguage(language === 'en' ? 'zh' : 'en'),
        },
      ]}
    />
  );
}
