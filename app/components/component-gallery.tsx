'use client';

import Image from 'next/image';
import {
  Bot,
  Home,
  SlidersHorizontal,
  Check,
  Eye,
  FileText,
  ImagePlus,
  Languages,
  Maximize2,
  Puzzle,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  COEXIST_INTRO_DURATION_MS,
  COEXIST_INTRO_PHASES,
  CoexistIntro,
  getCoexistIntroPhase,
} from '@/components/blocks/coexist-intro';
import { LabMicroscope } from '@/components/blocks/lab-microscope';
import { ProjectControls } from '@/components/blocks/project-controls';
import {
  EditorialHighlightProvider,
  HighlightableText,
} from '@/components/blocks/editorial-highlighter';
import { CoexistMark } from '@/components/ui/coexist-mark';
import {
  EditorialEquation,
  EquationFraction,
  EquationOperator,
  EquationTerm,
  type EditorialEquationSize,
} from '@/components/ui/editorial-equation';
import {
  EditorialPlate,
  type EditorialPlatePadding,
} from '@/components/ui/editorial-plate';
import { PromptInput } from '@/components/ui/prompt-input';
import { FloatingButton } from '@/components/ui/floating-button';
import { CapsuleInput } from '@/components/ui/capsule-input';
import { EASE_OUT } from '@/lib/ease';
import { LAB_SPECIMENS } from '@/lib/lab';
import { useFavicon } from '@/lib/hooks/use-favicon';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';
import type { HomeLanguage } from '@/lib/home-copy';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionSwapCascadeButton } from '@/components/ui/action-swap-cascade';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { Testimonial2 } from '@/components/blocks/testimonial-2';
import { FloatingAgent } from '@/components/blocks/floating-agent';
import { NotionMentionLink } from '@/components/ui/notion-mention-link';
import { HookSidebar } from '@/components/ui/hook-sidebar';
import { ArticleDirectory } from '@/components/blocks/article-directory';
import { LibraryDirectory } from '@/components/blocks/library-directory';
import { ScrollAutoplayDevice } from '@/components/ui/scroll-autoplay-device';

/* oxlint-disable react/react-compiler, next/no-img-element -- Mirrors the official beUI preview's remote provider favicon helper. */
function ModelLogo({ url }: { url: string }) {
  const favicon = useFavicon(url);

  if (!favicon.src) return <Bot />;

  return (
    <img
      ref={favicon.ref}
      src={favicon.src}
      alt=""
      width={16}
      height={16}
      referrerPolicy="no-referrer"
      className="size-4 rounded-sm object-contain"
    />
  );
}
/* oxlint-enable react/react-compiler, next/no-img-element */

const PROMPT_MODELS = [
  {
    value: 'gpt-5.2',
    label: 'GPT-5.2',
    icon: <ModelLogo url="https://openai.com" />,
  },
  {
    value: 'claude-sonnet-4',
    label: 'Claude Sonnet 4',
    icon: <ModelLogo url="https://www.anthropic.com" />,
  },
  {
    value: 'gemini-3.6-flash',
    label: 'Gemini 3.6 Flash',
    icon: <ModelLogo url="https://deepmind.google" />,
  },
  {
    value: 'grok-4.5',
    label: 'Grok 4.5',
    icon: <ModelLogo url="https://x.ai" />,
  },
  {
    value: 'mistral-large-3',
    label: 'Mistral Large 3',
    icon: <ModelLogo url="https://mistral.ai" />,
  },
];

const PROMPT_ACTIONS = [
  {
    value: 'image',
    label: 'Attach image',
    description: 'Add a screenshot or visual reference.',
    icon: <ImagePlus />,
  },
  {
    value: 'skill',
    label: 'Use a skill',
    description: 'Give the agent a specialized workflow.',
    icon: <Puzzle />,
  },
  {
    value: 'context',
    label: 'Add context',
    description: 'Include a file with supporting details.',
    icon: <FileText />,
  },
];

function PromptInputDemo() {
  const reduce = useReducedMotion() ?? false;
  const timer = useRef<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string>();
  const [notice, setNotice] = useState<string>();

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const submit = (prompt: string) => {
    setSent(undefined);
    setNotice(undefined);
    setLoading(true);
    timer.current = window.setTimeout(() => {
      setLoading(false);
      setSent(prompt);
    }, 900);
  };

  const stop = () => {
    if (timer.current) window.clearTimeout(timer.current);
    setLoading(false);
  };

  return (
    <div className="flex h-[360px] w-full max-w-[36rem] flex-col justify-center">
      <PromptInput
        models={PROMPT_MODELS}
        actions={PROMPT_ACTIONS}
        defaultModel="gpt-5.2"
        defaultValue="Review the current implementation and suggest the next improvement."
        loading={loading}
        onSubmit={submit}
        onStop={stop}
        onAction={(action) => {
          const selected = PROMPT_ACTIONS.find((item) => item.value === action);
          setNotice(selected ? `${selected.label} selected.` : undefined);
        }}
      />
      <div className="h-8 px-2 pt-2 text-xs text-muted-foreground">
        <AnimatePresence mode="wait">
          {sent || notice ? (
            <motion.p
              key={sent ?? notice}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduce ? 0 : 0.18,
                ease: EASE_OUT,
              }}
            >
              {sent ? 'Prompt sent to the selected model.' : notice}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';

const DEMO_PROJECT_SCENARIOS = [
  { value: 'overview', label: { zh: '默认视图', en: 'Default view' } },
  {
    value: 'empty',
    label: { zh: '空状态', en: 'Empty state' },
    description: {
      zh: '另一种项目场景的示例',
      en: 'An alternative project scene.',
    },
  },
];

const DEMO_PROJECT_RESOLUTIONS = [
  { value: '1920x1080', label: '1920 × 1080', width: 1920, height: 1080 },
  { value: '1280x800', label: '1280 × 800', width: 1280, height: 800 },
  { value: '800x480', label: '800 × 480', width: 800, height: 480 },
  { value: '480x272', label: '480 × 272', width: 480, height: 272 },
];

function FloatingInputDemo({
  floating,
  zh,
  language,
  changeLanguage,
}: {
  floating: boolean;
  zh: boolean;
  language: HomeLanguage;
  changeLanguage: (language: HomeLanguage) => void;
}) {
  const [projectActions, setProjectActions] = useState(false);
  const [projectView, setProjectView] = useState('prototype');
  const [value, setValue] = useState('');
  const [voiceActive, setVoiceActive] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const controlsTrigger = useRef<HTMLButtonElement>(null);
  const [withScenarios, setWithScenarios] = useState(true);
  const [withResolutions, setWithResolutions] = useState(true);
  const [demoScenario, setDemoScenario] = useState('overview');
  const [demoResolution, setDemoResolution] = useState('1920x1080');
  const closeControls = useCallback(() => setControlsOpen(false), []);
  const input = (
    <CapsuleInput
      value={value}
      onValueChange={setValue}
      placeholder={zh ? '随心输入' : 'Ask anything'}
      voiceLabel={
        voiceActive
          ? zh
            ? '结束语音演示'
            : 'End voice demo'
          : zh
            ? '语音输入'
            : 'Voice input'
      }
      voiceActive={voiceActive}
      onVoiceClick={() => {
        setVoiceActive((active) => !active);
        setSubmitted('');
      }}
      onSubmit={(prompt) => {
        setSubmitted(prompt);
        setValue('');
        setVoiceActive(false);
      }}
    />
  );

  const feedback = (
    <output className="gallery-floating-input-feedback" aria-live="polite">
      {voiceActive
        ? zh
          ? '语音按钮状态演示，再次点击结束。'
          : 'Voice button demo. Click again to end.'
        : submitted
          ? `${zh ? '已提交' : 'Submitted'}: ${submitted}`
          : null}
    </output>
  );

  if (!floating)
    return (
      <div className="gallery-demo gallery-floating-input-demo ui-scope">
        {feedback}
        {input}
      </div>
    );

  const languageLabel =
    language === 'en'
      ? zh
        ? '切换到中文'
        : 'Switch to Chinese'
      : zh
        ? '切换到英文'
        : 'Switch to English';
  const aiLabel = zh ? '打开输入框' : 'Open input';

  return (
    <div className="gallery-demo gallery-floating-input-demo ui-scope">
      {feedback}
      <label className="inline-flex items-center gap-xs text-meta">
        <input
          type="checkbox"
          checked={projectActions}
          onChange={(event) => {
            setProjectActions(event.target.checked);
            closeControls();
          }}
        />
        {zh
          ? '项目工具条（含原型控制台）'
          : 'Project toolbar (with prototype controls)'}
      </label>
      {projectActions && (
        <div className="flex flex-wrap items-center gap-sm">
          <label className="inline-flex items-center gap-xs text-meta">
            <input
              type="checkbox"
              checked={withScenarios}
              onChange={(event) => {
                setWithScenarios(event.target.checked);
                setDemoScenario('overview');
              }}
            />
            {zh ? '配置示例场景' : 'Example scenes'}
          </label>
          <label className="inline-flex items-center gap-xs text-meta">
            <input
              type="checkbox"
              checked={withResolutions}
              onChange={(event) => {
                setWithResolutions(event.target.checked);
                setDemoResolution('1920x1080');
              }}
            />
            {zh ? '配置分辨率切换' : 'Resolution options'}
          </label>
        </div>
      )}
      <FloatingButton
        placement="contained"
        actionLayout={projectActions ? 'toolbar' : 'fan'}
        persistent={projectActions}
        actionsOpen={controlsOpen}
        label={zh ? '快捷操作' : 'Quick actions'}
        actionsLabel={zh ? '快捷操作' : 'Quick actions'}
        open={composerOpen}
        onOpenChange={(open) => {
          setComposerOpen(open);
          if (open) closeControls();
          if (!open) setVoiceActive(false);
        }}
        actions={[
          ...(projectActions
            ? [
                {
                  id: 'home',
                  position: 'left' as const,
                  label: zh ? '返回首页（演示）' : 'Back to home (demo)',
                  icon: <Home size={16} aria-hidden="true" />,
                  onSelect: () =>
                    setSubmitted(
                      zh ? '返回首页（演示）' : 'Back to home (demo)',
                    ),
                },
                {
                  id: 'prototype-controls',
                  separatorBefore: 'inline' as const,
                  position: 'end' as const,
                  label: zh
                    ? '原型控制台（演示）'
                    : 'Prototype controls (demo)',
                  icon: <SlidersHorizontal size={16} aria-hidden="true" />,
                  controls: 'gallery-prototype-controls',
                  expanded: controlsOpen,
                  active: controlsOpen,
                  onSelect: (trigger: HTMLButtonElement) => {
                    controlsTrigger.current = trigger;
                    setControlsOpen((value) => !value);
                  },
                },
                {
                  id: 'project-view',
                  separatorBefore: true,
                  position: 'right' as const,
                  label: zh ? '项目视图（演示）' : 'Project view (demo)',
                  icon: null,
                  content: (
                    <Tabs
                      className="floating-button__view-tabs"
                      value={projectView}
                      onValueChange={setProjectView}
                    >
                      <TabsList
                        aria-label={
                          zh ? '项目视图（演示）' : 'Project view (demo)'
                        }
                      >
                        <TabsTrigger value="prototype">
                          {zh ? '交互' : 'Demo'}
                        </TabsTrigger>
                        <TabsTrigger value="notes">
                          {zh ? '说明' : 'Notes'}
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent
                        value="prototype"
                        className="visually-hidden"
                      >
                        {zh ? '原型视图演示' : 'Prototype view demo'}
                      </TabsContent>
                      <TabsContent value="notes" className="visually-hidden">
                        {zh ? '说明视图演示' : 'Notes view demo'}
                      </TabsContent>
                    </Tabs>
                  ),
                },
              ]
            : []),
          {
            id: 'language',
            separatorBefore: projectActions,
            position: 'top-right',
            label: languageLabel,
            active: language === 'zh',
            icon: <Languages size={16} strokeWidth={1.6} aria-hidden="true" />,
            onSelect: () => changeLanguage(language === 'en' ? 'zh' : 'en'),
          },
          {
            id: 'ai',
            separatorBefore: projectActions,
            position: 'top',
            label: aiLabel,
            icon: (
              <Image
                src="/media/floating-agent-logo.svg"
                width={16}
                height={16}
                alt=""
                className="floating-input-logo"
              />
            ),
            onSelect: () => setComposerOpen(true),
          },
        ]}
      >
        {input}
      </FloatingButton>
      <ProjectControls
        id="gallery-prototype-controls"
        open={projectActions && controlsOpen}
        controls={{
          scenarios: withScenarios ? DEMO_PROJECT_SCENARIOS : [],
          resolutions: withResolutions ? DEMO_PROJECT_RESOLUTIONS : [],
        }}
        triggerRef={controlsTrigger}
        zh={zh}
        scenario={demoScenario}
        onScenarioChange={(value) => {
          setDemoScenario(value);
          setSubmitted(value);
        }}
        resolution={demoResolution}
        onResolutionChange={(value) => {
          setDemoResolution(value);
          setSubmitted(value);
        }}
        onRestart={() => {
          setDemoScenario('overview');
          setDemoResolution('1920x1080');
          setSubmitted(zh ? '已重置演示' : 'Demo restarted');
        }}
        onClose={closeControls}
      />
    </div>
  );
}

type GallerySectionHelpers = {
  language: HomeLanguage;
  changeLanguage: (language: HomeLanguage) => void;
};

type GallerySection = {
  id: string;
  en: string;
  zh: string;
  description: { en: string; zh: string };
  render: (zh: boolean, helpers: GallerySectionHelpers) => ReactNode;
};

const SECTIONS: GallerySection[] = [
  {
    id: 'tabs',
    en: 'Tabs',
    zh: 'Tabs',
    description: {
      en: 'Tabs keep related content in one place. Select a tab to switch between panels.',
      zh: '把相关内容放在同一区域，通过选择标签切换显示不同面板。',
    },
    render: (zh) => (
      <section id="tabs" className="gallery-section" aria-label="Tabs">
        <div className="gallery-demo gallery-tabs-demo ui-scope">
          <Tabs defaultValue="observe">
            <TabsList aria-label={zh ? '思考过程' : 'Thinking process'}>
              <TabsTrigger value="observe">
                {zh ? '观察' : 'Observe'}
              </TabsTrigger>
              <TabsTrigger value="interpret">
                {zh ? '理解' : 'Interpret'}
              </TabsTrigger>
              <TabsTrigger value="disabled" disabled>
                {zh ? '未启用' : 'Disabled'}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="observe">
              {zh ? '先描述看见的细节。' : 'Describe the details you see.'}
            </TabsContent>
            <TabsContent value="interpret">
              {zh
                ? '再思考细节背后的原因。'
                : 'Consider why those details exist.'}
            </TabsContent>
          </Tabs>
        </div>
        <pre>
          <code>
            {
              '<Tabs defaultValue="observe">\n  <TabsList aria-label="Examples">\n    <TabsTrigger value="observe">Observe</TabsTrigger>\n  </TabsList>\n  <TabsContent value="observe">Content</TabsContent>\n</Tabs>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'tooltip',
    en: 'Tooltip',
    zh: '工具提示',
    description: {
      en: 'A lightweight label for compact controls. Hover, focus, or tap a trigger to reveal it.',
      zh: '为紧凑控件补充说明标签。悬停、聚焦或轻触触发器即可显示。',
    },
    render: (zh) => (
      <section id="tooltip" className="gallery-section" aria-label="Tooltip">
        <div className="gallery-demo gallery-tooltip-demo ui-scope">
          <Tooltip content={zh ? '切换语言' : 'Change language'} side="top">
            <button
              type="button"
              className="gallery-tooltip-trigger"
              aria-label={zh ? '切换语言' : 'Change language'}
            >
              <Languages aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip content={zh ? '预览' : 'Preview'} side="right">
            <button
              type="button"
              className="gallery-tooltip-trigger"
              aria-label={zh ? '预览' : 'Preview'}
            >
              <Eye aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip content={zh ? '说明' : 'Notes'} side="bottom">
            <button
              type="button"
              className="gallery-tooltip-trigger"
              aria-label={zh ? '说明' : 'Notes'}
            >
              <FileText aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip content={zh ? '添加技能' : 'Add a skill'} side="left">
            <button
              type="button"
              className="gallery-tooltip-trigger"
              aria-label={zh ? '添加技能' : 'Add a skill'}
            >
              <Puzzle aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
        <pre>
          <code>
            {
              '<Tooltip content="Change language" side="top">\n  <button aria-label="Change language">…</button>\n</Tooltip>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'action-swap-cascade',
    en: 'Action Swap Cascade',
    zh: '级联动作切换',
    description: {
      en: 'A button that cycles through actions while its icon and label transition in a letter-by-letter cascade.',
      zh: '在多个动作间循环切换，并以逐字级联动画更新图标与标签。',
    },
    render: (zh) => (
      <section
        id="action-swap-cascade"
        className="gallery-section"
        aria-label="Action Swap Cascade"
      >
        <div className="gallery-demo gallery-action-swap-demo">
          <ActionSwapCascadeButton
            aria-label={zh ? '切换发布状态' : 'Cycle publication status'}
            items={[
              {
                id: 'draft',
                label: zh ? '草稿' : 'Draft',
                icon: <FileText aria-hidden="true" />,
              },
              {
                id: 'review',
                label: zh ? '审阅' : 'Review',
                icon: <Eye aria-hidden="true" />,
              },
              {
                id: 'published',
                label: zh ? '已发布' : 'Published',
                icon: <Check aria-hidden="true" />,
              },
            ]}
            defaultValue="draft"
          />
          <ActionSwapCascadeButton
            items={[
              {
                id: 'published',
                label: zh ? '已发布' : 'Published',
                icon: <Check aria-hidden="true" />,
              },
            ]}
            defaultValue="published"
            disabled
          />
        </div>
        <pre>
          <code>
            {
              '<ActionSwapCascadeButton\n  items={[\n    { id: "draft", label: "Draft", icon: <FileText /> },\n    { id: "review", label: "Review", icon: <Eye /> },\n    { id: "published", label: "Published", icon: <Check /> },\n  ]}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'prompt-input',
    en: 'Prompt Input',
    zh: '输入栏',
    description: {
      en: 'An agent composer with model and action menus. Type, pick a model, attach an action, then send.',
      zh: '面向智能体的输入框，带模型与动作菜单。输入、选择模型、附加操作后发送。',
    },
    render: () => (
      <section
        id="prompt-input"
        className="gallery-section"
        aria-label="Prompt Input"
      >
        <div className="gallery-demo gallery-prompt-input-demo ui-scope">
          <PromptInputDemo />
        </div>
        <pre>
          <code>
            {
              '<PromptInput\n  models={MODELS}\n  actions={ACTIONS}\n  defaultModel="gpt-5.2"\n  defaultValue="Review the current implementation…"\n  loading={loading}\n  onSubmit={submit}\n  onStop={stop}\n  onAction={selectAction}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'floating-button',
    en: 'Floating Button',
    zh: '浮层按钮',
    description: {
      en: 'A quiet bottom-edge launcher. Hover to fan out language and AI actions; the AI action expands a capsule composer. On touch, tap to open and tap again to close.',
      zh: '安静停靠在底部的启动器。悬停时以它为圆心展开语言与 AI 动作；点击 AI 展开胶囊输入框。触屏上点一下展开、再点收起。',
    },
    render: (zh, helpers) => (
      <section
        id="floating-button"
        className="gallery-section"
        aria-label="Floating Button"
      >
        <FloatingInputDemo
          key="floating-button"
          floating
          zh={zh}
          language={helpers.language}
          changeLanguage={helpers.changeLanguage}
        />
        <pre>
          <code>
            {
              '<FloatingButton\n  actions={ACTIONS}\n  onOpenChange={setOpen}>\n  <CapsuleInput onSubmit={submit} />\n</FloatingButton>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'capsule-input',
    en: 'Capsule Input',
    zh: '胶囊输入框',
    description: {
      en: 'Icon, input, voice. A compact single-line composer; press Enter to submit. The microphone previews its active state.',
      zh: '从左到右是 icon、input、voice。紧凑的单行输入框，回车提交；麦克风演示开启与关闭状态。',
    },
    render: (zh, helpers) => (
      <section
        id="capsule-input"
        className="gallery-section"
        aria-label="Capsule Input"
      >
        <FloatingInputDemo
          key="capsule-input"
          floating={false}
          zh={zh}
          language={helpers.language}
          changeLanguage={helpers.changeLanguage}
        />
        <pre>
          <code>
            {
              '<CapsuleInput\n  value={value}\n  onValueChange={setValue}\n  placeholder="随心输入"\n  onSubmit={submit}\n  onVoiceClick={toggleVoice}\n  voiceActive={voiceActive}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'accordion',
    en: 'Accordion',
    zh: '折叠面板',
    description: {
      en: 'A vertical list of expandable items, good for questions, details, and progressive disclosure.',
      zh: '纵向可展开列表，适合问答、细节说明与渐进式展示。',
    },
    render: (zh) => (
      <section
        id="accordion"
        className="gallery-section"
        aria-label="Accordion"
      >
        <div className="gallery-demo gallery-accordion-demo ui-scope">
          <Accordion type="single" collapsible defaultValue="reuse">
            <AccordionItem value="reuse">
              <AccordionTrigger>
                {zh ? '可以用于哪些页面？' : 'Where can I use this?'}
              </AccordionTrigger>
              <AccordionContent>
                {zh
                  ? '文章、项目介绍和其他需要展开内容的页面。'
                  : 'Writing, project details, and other pages with expandable content.'}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="style">
              <AccordionTrigger>
                {zh ? '可以调整外观吗？' : 'Can I change the appearance?'}
              </AccordionTrigger>
              <AccordionContent>
                {zh
                  ? '可以，组件使用本站的主题颜色，也接受自定义样式。'
                  : 'Yes. Components use the site palette and accept custom styles.'}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="disabled" disabled>
              <AccordionTrigger>
                {zh ? '未启用的项目' : 'Disabled item'}
              </AccordionTrigger>
              <AccordionContent>Disabled</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        <pre>
          <code>
            {
              '<Accordion type="single" collapsible>\n  <AccordionItem value="details">\n    <AccordionTrigger>Title</AccordionTrigger>\n    <AccordionContent>Content</AccordionContent>\n  </AccordionItem>\n</Accordion>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'mention-link',
    en: 'Notion Mention Link',
    zh: '链接预览',
    description: {
      en: 'An inline link that previews the destination — title, summary, cover, and favicon — on hover or focus.',
      zh: '内联链接，悬停或聚焦时预览目标网页的标题、摘要、封面与站点图标。',
    },
    render: (zh) => (
      <section
        id="mention-link"
        className="gallery-section"
        aria-label="Notion Mention Link"
      >
        <div className="gallery-demo gallery-mention-demo">
          <div className="gallery-mention-example">
            <a
              className="gallery-mention-url"
              href="https://desengs.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              desengs.com
            </a>
            <NotionMentionLink
              url="desengs.com"
              invalidLabel={zh ? '请输入有效的网址。' : undefined}
              unavailableLabel={
                zh ? '暂时无法加载预览，但仍可直接打开链接。' : undefined
              }
            />
          </div>
        </div>
        <pre>
          <code>{'<NotionMentionLink url="desengs.com" />'}</code>
        </pre>
      </section>
    ),
  },
  {
    id: 'hook-sidebar',
    en: 'Hook Sidebar',
    zh: '钩子目录',
    description: {
      en: 'A scroll-linked directory with a hook rail, controlled with value/onChange or the current route.',
      zh: '与滚动联动的目录，带钩子指示器，可通过 value/onChange 或当前路由控制。',
    },
    render: (zh) => (
      <section
        id="hook-sidebar"
        className="gallery-section"
        aria-label="Hook Sidebar"
      >
        <div className="gallery-demo hook-sidebar-demo ui-scope">
          <HookSidebarDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<HookSidebar\n  items={SECTIONS.map((s) => s.title)}\n  value={active}\n  onChange={goTo}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'floating-agent',
    en: 'Floating Agent',
    zh: '悬浮代理',
    description: {
      en: 'A round launcher that expands into a full-width composer and a layered conversation state.',
      zh: '从圆形入口展开为全宽输入栏，发送后进入带叠层的对话状态。',
    },
    render: (zh) => (
      <section
        id="floating-agent"
        className="gallery-section"
        aria-label="Floating Agent"
      >
        <div className="gallery-demo gallery-agent-demo">
          <FloatingAgent
            language={zh ? 'zh' : 'en'}
            placement="contained"
            entryMode="launcher"
          />
        </div>
        <pre>
          <code>{'<FloatingAgent language="zh" entryMode="launcher" />'}</code>
        </pre>
      </section>
    ),
  },
  {
    id: 'testimonial-2',
    en: 'Testimonial 2',
    zh: '用户评价',
    description: {
      en: 'A quote card with author details and a source link. The quote is a placeholder.',
      zh: '带作者信息与来源链接的引用卡片。此处引文为占位示例。',
    },
    render: (zh) => (
      <section
        id="testimonial-2"
        className="gallery-section"
        aria-label="Testimonial 2"
      >
        <div className="gallery-demo gallery-testimonial-demo ui-scope">
          <Testimonial2
            authorName={zh ? '示例作者' : 'Example author'}
            authorTagline={zh ? '组件预览' : 'Component preview'}
            url="https://chanhdai.com/components/testimonial-2"
            quote={
              zh
                ? '好的细节，让熟悉的事物值得再看一眼。'
                : 'Thoughtful details make familiar things worth a second look.'
            }
          />
        </div>
        <pre>
          <code>
            {
              '<Testimonial2\n  quote="Your quote"\n  authorName="Author"\n  authorTagline="Role"\n  url="https://example.com"\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'article-directory',
    en: 'Article Directory',
    zh: '文章目录',
    description: {
      en: 'A reusable article block: a back link plus a scroll-linked section directory.',
      zh: '可复用的文章侧栏：返回链接 + 与滚动联动的章节目录。',
    },
    render: (zh) => (
      <section
        id="article-directory"
        className="gallery-section"
        aria-label="Article Directory"
      >
        <div className="gallery-demo article-directory-demo ui-scope">
          <ArticleDirectoryDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<ArticleDirectory\n  backHref="/#writing-heading"\n  backLabel="Back"\n  items={headings}\n  value={active}\n  onChange={goTo}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'library-directory',
    en: 'Library Directory',
    zh: '组件库目录',
    description: {
      en: 'A reusable block: a two-group directory separating components from blocks.',
      zh: '可复用的组件库侧栏：分“组件”与“组合”两组的目录。',
    },
    render: (zh) => (
      <section
        id="library-directory"
        className="gallery-section"
        aria-label="Library Directory"
      >
        <div className="gallery-demo library-directory-demo ui-scope">
          <LibraryDirectoryDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<LibraryDirectory\n  componentsLabel="Components"\n  blocksLabel="Blocks"\n  componentItems={[...]}\n  blockItems={[...]}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'editorial-plate',
    en: 'Editorial Plate',
    zh: '灰底展板',
    description: {
      en: 'Flat single-layer matte grey surface (#f7f7f7, 8px radius, 1px hairline ring) with 4px-scale padding presets, optional header/footer strips, and a centered caption beneath.',
      zh: '扁平单层灰底展板（#f7f7f7、8px 圆角、1px 细边），内置四档 4px 网格内边距、居中/铺满对齐、可选头尾细线栏与下方居中图注，用于案例详情页图示与配图。',
    },
    render: (zh) => (
      <section
        id="editorial-plate"
        className="gallery-section"
        aria-label="Editorial Plate"
      >
        <div className="gallery-demo editorial-plate-demo ui-scope">
          <EditorialPlateDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<EditorialPlate\n  padding="generous"\n  align="center"\n  caption="图注居中置于展板正下方"\n>\n  {visual}\n</EditorialPlate>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'editorial-equation',
    en: 'Editorial Equation',
    zh: '论文行间公式',
    description: {
      en: 'Standalone academic paper display equation sitting directly on the white sheet (no grey plate), supporting stacked horizontal fractions and optional right-aligned numbering.',
      zh: '无展板、直接落在白纸上的论文级行间居中数学公式，支持标准水平分数线、两档字号与可选右侧编号。',
    },
    render: (zh) => (
      <section
        id="editorial-equation"
        className="gallery-section"
        aria-label="Editorial Equation"
      >
        <div className="gallery-demo editorial-plate-demo ui-scope">
          <EditorialEquationDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<EditorialEquation number="(1)">\n  <EquationTerm>通气余量</EquationTerm>\n  <EquationOperator>=</EquationOperator>\n  <EquationFraction\n    numerator="300 Pa − 实测阻力"\n    denominator="300 Pa − 100 Pa"\n  />\n  <EquationOperator>×</EquationOperator>\n  <EquationTerm>100%</EquationTerm>\n</EditorialEquation>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'coexist-mark',
    en: 'Coexist Mark',
    zh: 'Coexist 图形标',
    description: {
      en: 'Lossless brand symbol aligned to its true 76.755 circumcircle center for wobble-free 120° rotation.',
      zh: '从原稿无损提取的品牌图形标，按 76.755 真实外接圆心对齐，120° 旋转零偏心。',
    },
    render: (zh) => (
      <section
        id="coexist-mark"
        className="gallery-section"
        aria-label="Coexist Mark"
      >
        <div className="gallery-demo coexist-mark-demo">
          <div className="coexist-mark-demo__row coexist-mark-demo__row--light">
            {[16, 20, 24, 36, 56, 84].map((size) => (
              <div key={size} className="coexist-mark-demo__cell">
                <CoexistMark
                  size={size}
                  className="coexist-mark-demo__spin"
                  title="coexist"
                />
                <span>{size}</span>
              </div>
            ))}
          </div>
          <div className="coexist-mark-demo__row coexist-mark-demo__row--dark">
            {[20, 32, 56].map((size) => (
              <div key={size} className="coexist-mark-demo__cell">
                <CoexistMark
                  size={size}
                  className="coexist-mark-demo__spin"
                  title="coexist"
                />
                <span>{size}</span>
              </div>
            ))}
          </div>
          <p className="coexist-mark-demo__hint">
            {zh
              ? '悬停任意图形标可测试 120° 同心旋转。'
              : 'Hover any mark to inspect concentric 120° rotation.'}
          </p>
        </div>
        <pre>
          <code>{'<CoexistMark size={24} title="coexist" />'}</code>
        </pre>
      </section>
    ),
  },
  {
    id: 'coexist-intro',
    en: 'Coexist Intro',
    zh: 'Coexist 开场动效',
    description: {
      en: 'The statement blooms in crisp ink and rests briefly, then converges cleanly into a single black point at the 12 o’clock top of a spacious circle. That point sweeps clockwise to draw the loading arc itself; once media is ready and the circle closes, it fills into a solid black disc that splits along three white spiral channels into the exact Coexist mark, dilating as a lens aperture onto the homepage before docking into the header.',
      zh: '宣言逐字由墨晕凝为清晰并短暂定格，随后干净收敛为舒展圆环 12 点钟顶端的一枚纯黑圆点；圆点顺时针环绕画出黑色圆弧作为真实素材加载进度环，闭环瞬间向心凝实为纯黑实心圆，再由中心切出三道白色弧形沟槽分裂为 Coexist 标志；随后化作镜头光圈旋转展开露出真实首页，三片花瓣在顶栏重新合拢落位。',
    },
    render: (zh) => (
      <section
        id="coexist-intro"
        className="gallery-section"
        aria-label="Coexist Intro"
      >
        <div className="gallery-demo coexist-intro-demo ui-scope">
          <CoexistIntroDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<CoexistIntro\n  mode="fullscreen"\n  language="zh"\n  onComplete={clearIntroState}\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'lab-microscope',
    en: 'Lab Microscope',
    zh: '实验标本显微镜',
    description: {
      en: 'Lab index prototype: specimens stack in depth like microscope slides. Scroll, drag or use the arrow keys to rack focus; each slide is the live piece optically reduced, demonstrating itself with a ghost pointer. Enter magnifies the slide to full screen without reloading.',
      zh: '实验栏目原型：作品像显微镜载玻片一样按纵深叠放。滚轮、拖动或方向键调焦切换；每块玻片都是缩小的真实作品，由「幽灵指针」自行演示交互；进入时玻片直接放大到全屏，不重新加载。',
    },
    render: (zh) => (
      <section
        id="lab-microscope"
        className="gallery-section"
        aria-label="Lab Microscope"
      >
        <div className="gallery-demo lab-microscope-demo ui-scope">
          <LabMicroscopeDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<LabMicroscope\n  specimens={LAB_SPECIMENS}\n  language="zh"\n  mode="page"\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'editorial-highlighter',
    en: 'Editorial Highlighter',
    zh: '作者划词标注',
    description: {
      en: 'Dev-only WeRead-style selection toolbar for marking editorial prose with warm yellow marker or Braun-orange wavy underlines; hidden in production so visitors see read-only author highlights.',
      zh: '仅在本地开发态开启的划词浮窗：选中正文可添加暖黄马克笔或博朗橙波浪线，点击已有划线可切换样式或清除；推送上线后自动隐藏编辑浮窗，只读展示作者重点。',
    },
    render: (zh) => (
      <section
        id="editorial-highlighter"
        className="gallery-section"
        aria-label="Editorial Highlighter"
      >
        <div className="gallery-demo editorial-hl-demo ui-scope">
          <EditorialHighlighterDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<EditorialHighlightProvider\n  slug={project.slug}\n  language={language}\n  editable={process.env.NODE_ENV === \'development\'}\n>\n  <HighlightableText blockKey="overview:p:0" text={copy} />\n</EditorialHighlightProvider>'
            }
          </code>
        </pre>
      </section>
    ),
  },
  {
    id: 'scroll-autoplay',
    en: 'Scroll Autoplay',
    zh: '滚动自动播放',
    description: {
      en: 'A scroll-driven image player with frame snapping and an immersive fullscreen preview.',
      zh: '滚动驱动的图片轮播：整帧吸附，并支持沉浸式全屏预览。',
    },
    render: (zh) => (
      <section
        id="scroll-autoplay"
        className="gallery-section"
        aria-label="Scroll Autoplay"
      >
        <div className="gallery-demo scroll-autoplay-demo ui-scope">
          <ScrollAutoplayDemo zh={zh} />
        </div>
        <pre>
          <code>
            {
              '<ScrollAutoplayDevice\n  images={[{ src, alt }, ...]}\n  aspect="16 / 9"\n  fullscreenPreview\n/>'
            }
          </code>
        </pre>
      </section>
    ),
  },
];

const BLOCK_IDS = new Set([
  'floating-agent',
  'article-directory',
  'library-directory',
  'coexist-intro',
  'lab-microscope',
  'editorial-highlighter',
  'scroll-autoplay',
]);
const COMPONENT_SECTIONS = SECTIONS.filter((s) => !BLOCK_IDS.has(s.id));
const BLOCK_SECTIONS = SECTIONS.filter((s) => BLOCK_IDS.has(s.id));
const ALL_SECTIONS = [...COMPONENT_SECTIONS, ...BLOCK_SECTIONS];

const HOOK_DEMO_SECTIONS = [
  {
    en: 'Overview',
    zh: '概览',
    text: {
      en: 'A scroll-linked directory. The hook rail springs between items as the page scrolls, and a dashed preview rail appears while hovering or focusing.',
      zh: '与滚动联动的目录。页面滚动时，钩子指示器在条目之间平滑移动；悬停或键盘聚焦时显示虚线预览轨。',
    },
  },
  {
    en: 'Installation',
    zh: '安装',
    text: {
      en: 'Single self-contained file at components/ui/hook-sidebar.tsx. Only depends on motion and cn, both already present in this project.',
      zh: '自包含的单文件，位于 components/ui/hook-sidebar.tsx。仅依赖 motion 和 cn，本项目已具备。',
    },
  },
  {
    en: 'Props',
    zh: '属性',
    text: {
      en: 'items accepts plain strings (buttons) or {label, href} links. Use value + onChange for a controlled directory, or defaultValue on its own.',
      zh: 'items 支持纯文本（按钮）或 {label, href} 链接。用 value + onChange 实现受控目录，或单独使用 defaultValue。',
    },
  },
  {
    en: 'Usage',
    zh: '用法',
    text: {
      en: 'The directory above mirrors this exact pattern: controlled active index, scroll-spy updates it, and clicking scrolls the section into view.',
      zh: '本页左侧目录就是这个用法的实际示范：受控 active 索引、滚动监听回写、点击滚动到对应区块。',
    },
  },
];

function HookSidebarDemo({ zh }: { zh: boolean }) {
  const reduce = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const paneRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const lockUntil = useRef(0);

  const goTo = (index: number) => {
    const pane = paneRef.current;
    const el = sectionRefs.current[index];
    if (!pane || !el) return;
    setActive(index);
    lockUntil.current = Date.now() + 700;
    const top =
      el.getBoundingClientRect().top -
      pane.getBoundingClientRect().top +
      pane.scrollTop;
    pane.scrollTo({ top: top - 8, behavior: reduce ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;
      if (pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 4) {
        setActive(sectionRefs.current.length - 1);
        return;
      }
      const paneTop = pane.getBoundingClientRect().top;
      let current = 0;
      sectionRefs.current.forEach((el, index) => {
        if (el && el.getBoundingClientRect().top - paneTop <= 64)
          current = index;
      });
      setActive(current);
    };
    pane.addEventListener('scroll', onScroll, { passive: true });
    return () => pane.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <aside className="hook-sidebar-demo__nav">
        <HookSidebar
          label={zh ? '目录' : 'Contents'}
          items={HOOK_DEMO_SECTIONS.map((s) => (zh ? s.zh : s.en))}
          value={active}
          onChange={goTo}
        />
      </aside>
      <div
        ref={paneRef}
        className="hook-sidebar-demo__pane"
        aria-label={zh ? '演示内容' : 'Demo content'}
      >
        {HOOK_DEMO_SECTIONS.map((section, index) => (
          <section
            key={section.en}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            className="hook-sidebar-demo__section"
          >
            <h4>{zh ? section.zh : section.en}</h4>
            <p>{zh ? section.text.zh : section.text.en}</p>
          </section>
        ))}
      </div>
    </>
  );
}

const ARTICLE_DEMO_SECTIONS = [
  {
    en: 'Look closer',
    zh: '先细看',
    text: {
      en: 'A second look begins a discovery. Another question begins an understanding.',
      zh: '多看一眼，是发现的开始；多问一句，是理解的开始。',
    },
  },
  {
    en: 'Ask questions',
    zh: '学会提问',
    text: {
      en: 'Describe what you see, offer an interpretation, then consider what it suggests for design.',
      zh: '先描述看见的东西，再提出解释，最后思考能为设计带来什么。',
    },
  },
  {
    en: 'Question beauty',
    zh: '追问美',
    text: {
      en: 'Beautiful for whom, under what conditions, and at what cost?',
      zh: '这种美为谁成立，在什么条件下成立，又付出了什么代价？',
    },
  },
  {
    en: 'See the system',
    zh: '看见系统',
    text: {
      en: 'A local impression, placed back into the whole experience.',
      zh: '把局部的感受，放回完整的体验里。',
    },
  },
];

function ArticleDirectoryDemo({ zh }: { zh: boolean }) {
  const [clientBackNavigation, setClientBackNavigation] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const paneRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const lockUntil = useRef(0);

  const goTo = (index: number) => {
    const pane = paneRef.current;
    const el = sectionRefs.current[index];
    if (!pane || !el) return;
    setActive(index);
    lockUntil.current = Date.now() + 700;
    const top =
      el.getBoundingClientRect().top -
      pane.getBoundingClientRect().top +
      pane.scrollTop;
    pane.scrollTo({ top: top - 8, behavior: reduce ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;
    const onScroll = () => {
      if (Date.now() < lockUntil.current) return;
      if (pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 4) {
        setActive(sectionRefs.current.length - 1);
        return;
      }
      const paneTop = pane.getBoundingClientRect().top;
      let current = 0;
      sectionRefs.current.forEach((el, index) => {
        if (el && el.getBoundingClientRect().top - paneTop <= 64)
          current = index;
      });
      setActive(current);
    };
    pane.addEventListener('scroll', onScroll, { passive: true });
    return () => pane.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <aside className="article-directory-demo__aside">
        <ArticleDirectory
          clientBackNavigation={clientBackNavigation}
          backHref="/"
          backLabel={zh ? '返回' : 'Back'}
          tocLabel={zh ? '文章目录' : 'Table of contents'}
          items={ARTICLE_DEMO_SECTIONS.map((s) => (zh ? s.zh : s.en))}
          value={active}
          onChange={goTo}
        />
      </aside>
      <div
        ref={paneRef}
        className="article-directory-demo__pane"
        aria-label={zh ? '演示正文' : 'Article demo'}
      >
        <label className="inline-flex items-center gap-xs text-meta">
          <input
            type="checkbox"
            checked={clientBackNavigation}
            onChange={(event) => setClientBackNavigation(event.target.checked)}
          />
          {zh
            ? '使用客户端返回导航（原型项目）'
            : 'Client-side back navigation (prototype projects)'}
        </label>
        {ARTICLE_DEMO_SECTIONS.map((section, index) => (
          <section
            key={section.en}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            className="article-directory-demo__section"
          >
            <h4>{zh ? section.zh : section.en}</h4>
            <p>{zh ? section.text.zh : section.text.en}</p>
          </section>
        ))}
      </div>
    </>
  );
}

const LIB_COMPONENT_ITEMS = [
  {
    id: 'tabs',
    en: 'Tabs',
    zh: 'Tabs',
    desc: {
      en: 'Switch between panels in the same place.',
      zh: '在同一区域切换不同面板。',
    },
  },
  {
    id: 'prompt',
    en: 'Prompt Input',
    zh: '输入栏',
    desc: {
      en: 'Compose a prompt with model and action menus.',
      zh: '带模型与动作菜单的输入框。',
    },
  },
  {
    id: 'accordion',
    en: 'Accordion',
    zh: '折叠面板',
    desc: {
      en: 'Expand and collapse content in a list.',
      zh: '在列表中展开与收起内容。',
    },
  },
];

const LIB_BLOCK_ITEMS = [
  {
    id: 'floating',
    en: 'Floating Agent',
    zh: '悬浮代理',
    desc: {
      en: 'A launcher that expands into a composer and a conversation.',
      zh: '从入口展开为输入栏与对话的组合。',
    },
  },
];

function LibraryDirectoryDemo({ zh }: { zh: boolean }) {
  const [active, setActive] = useState<'components' | 'blocks'>('components');
  const [index, setIndex] = useState(0);

  const current =
    active === 'components'
      ? LIB_COMPONENT_ITEMS[index]
      : LIB_BLOCK_ITEMS[index];

  return (
    <>
      <aside className="library-directory-demo__aside">
        <LibraryDirectory
          componentsLabel={zh ? '组件' : 'Components'}
          blocksLabel={zh ? '组合' : 'Blocks'}
          componentItems={LIB_COMPONENT_ITEMS.map((s) => (zh ? s.zh : s.en))}
          blockItems={LIB_BLOCK_ITEMS.map((s) => (zh ? s.zh : s.en))}
          componentValue={active === 'components' ? index : -1}
          blockValue={active === 'blocks' ? index : -1}
          onComponentChange={(i) => {
            setActive('components');
            setIndex(i);
          }}
          onBlockChange={(i) => {
            setActive('blocks');
            setIndex(i);
          }}
        />
      </aside>
      <div className="library-directory-demo__content">
        <h4>{zh ? current.zh : current.en}</h4>
        <p>{zh ? current.desc.zh : current.desc.en}</p>
      </div>
    </>
  );
}

export function ComponentGallery() {
  const { language, changeLanguage } = useSiteLanguage();
  const zh = language === 'zh';
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const match = window.location.hash.match(/^#(.+)$/);
      const index = match
        ? ALL_SECTIONS.findIndex((s) => s.id === match[1])
        : -1;
      if (index >= 0) setActiveIndex(index);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const select = (index: number) => {
    setActiveIndex(index);
    history.replaceState(null, '', `#${ALL_SECTIONS[index].id}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const active = ALL_SECTIONS[activeIndex];

  return (
    <div
      className="minimal-site component-gallery component-library"
      lang={zh ? 'zh-CN' : 'en'}
    >
      <div className="gallery-layout">
        <aside className="gallery-directory">
          <LibraryDirectory
            componentsLabel={zh ? '组件' : 'Components'}
            blocksLabel={zh ? '组合' : 'Blocks'}
            componentItems={COMPONENT_SECTIONS.map((s) => (zh ? s.zh : s.en))}
            blockItems={BLOCK_SECTIONS.map((s) => (zh ? s.zh : s.en))}
            componentValue={
              activeIndex < COMPONENT_SECTIONS.length ? activeIndex : -1
            }
            blockValue={
              activeIndex >= COMPONENT_SECTIONS.length
                ? activeIndex - COMPONENT_SECTIONS.length
                : -1
            }
            onComponentChange={select}
            onBlockChange={(index) => select(COMPONENT_SECTIONS.length + index)}
          />
        </aside>

        <main id="main-content" className="gallery-content">
          <h1>{zh ? active.zh : active.en}</h1>
          <p className="gallery-intro">
            {zh ? active.description.zh : active.description.en}
          </p>
          {active.render(zh, { language, changeLanguage })}
        </main>
      </div>
    </div>
  );
}

function ScrollAutoplayDemo({ zh }: { zh: boolean }) {
  const IMAGES = [
    {
      src: '/media/shaanxibeiren-hmi/01-overview.png',
      alt: zh ? '陕北人印刷设备总览' : 'Shaanxi Beiren press overview',
    },
    { src: '/media/work-categories/brand-systems.png', alt: 'Brand systems' },
    { src: '/media/work-categories/experiments.png', alt: 'Experiments' },
    {
      src: '/media/work-categories/selected-objects.png',
      alt: 'Selected objects',
    },
  ];
  return (
    <ScrollAutoplayDevice
      images={IMAGES}
      aspect="1 / 1"
      fullscreenPreview
      caption={
        zh ? '滚动下方区域播放图片' : 'Scroll this area to play the images'
      }
    />
  );
}

const DEMO_HIGHLIGHT_ZH =
  '颗粒物滤盒积尘后过滤效率并不会明显下降，真正恶化的是透气性——也就是在 85 L/min 标定流量下的吸气阻力持续攀升。超期滤盒的真实风险不是过滤衰减，而是「人不戴了」。';
const DEMO_HIGHLIGHT_EN =
  'Dust loading does not abruptly degrade filtration efficiency; what deteriorates is breathability under a calibrated 85 L/min airflow. The real hazard of an overdue cartridge is not filter breakdown, but non-compliance.';

function EditorialHighlighterDemo({ zh }: { zh: boolean }) {
  const [editable, setEditable] = useState(true);
  const initialHighlights = useMemo(
    () =>
      zh
        ? {
            'demo:p:0': [
              {
                id: 'demo-marker',
                start: 19,
                end: 27,
                style: 'marker' as const,
                text: '真正恶化的是透气性',
              },
              {
                id: 'demo-wavy',
                start: 56,
                end: 78,
                style: 'wavy' as const,
                text: '超期滤盒的真实风险不是过滤衰减，而是「人不戴了」',
              },
            ],
          }
        : {
            'demo:p:0': [
              {
                id: 'demo-marker',
                start: 56,
                end: 90,
                style: 'marker' as const,
                text: 'what deteriorates is breathability',
              },
              {
                id: 'demo-wavy',
                start: 130,
                end: 205,
                style: 'wavy' as const,
                text: 'The real hazard of an overdue cartridge is not filter breakdown, but non-compliance',
              },
            ],
          },
    [zh],
  );

  return (
    <div className="editorial-plate-demo__stack">
      <div className="editorial-plate-demo__controls">
        <div className="editorial-plate-demo__group">
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={editable}
            onClick={() => setEditable(true)}
          >
            {zh ? '本地开发态（可划词）' : 'Dev mode (editable)'}
          </button>
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={!editable}
            onClick={() => setEditable(false)}
          >
            {zh ? '线上生产态（只读）' : 'Production (read-only)'}
          </button>
        </div>
      </div>

      <div className="editorial-plate-demo__canvas">
        <EditorialHighlightProvider
          slug="__workbench-demo"
          language={zh ? 'zh' : 'en'}
          editable={editable}
          persist="memory"
          initialHighlights={initialHighlights}
        >
          <p className="editorial-hl-demo__prose">
            <HighlightableText
              blockKey="demo:p:0"
              text={zh ? DEMO_HIGHLIGHT_ZH : DEMO_HIGHLIGHT_EN}
            />
          </p>
        </EditorialHighlightProvider>
      </div>

      <p className="editorial-hl-demo__hint">
        {editable
          ? zh
            ? '试试拖选任意文字弹出浮窗，或点击已有马克笔 / 波浪线切换样式与清除。'
            : 'Drag to select text for the floating toolbar, or click an existing highlight to switch or remove it.'
          : zh
            ? '生产态下浮窗彻底隐藏，拖选文字与点击划线均不会触发编辑。'
            : 'In production mode the toolbar is hidden and author highlights stay strictly read-only.'}
      </p>
    </div>
  );
}

const PLATE_PADDING_OPTIONS: readonly EditorialPlatePadding[] = [
  'generous',
  'default',
  'compact',
];

function EditorialPlateDemo({ zh }: { zh: boolean }) {
  const [mode, setMode] = useState<'object' | 'diagram'>('object');
  const [padding, setPadding] = useState<EditorialPlatePadding>('generous');
  const [showHeader, setShowHeader] = useState(false);
  const [showCaption, setShowCaption] = useState(true);

  const switchMode = (next: 'object' | 'diagram') => {
    setMode(next);
    setPadding(next === 'object' ? 'generous' : 'default');
  };

  return (
    <div className="editorial-plate-demo__stack">
      <div className="editorial-plate-demo__controls">
        <div className="editorial-plate-demo__group">
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={mode === 'object'}
            onClick={() => switchMode('object')}
          >
            {zh ? '居中图形' : 'Centered object'}
          </button>
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={mode === 'diagram'}
            onClick={() => switchMode('diagram')}
          >
            {zh ? '满宽图示' : 'Full-width diagram'}
          </button>
        </div>

        <div className="editorial-plate-demo__group">
          {PLATE_PADDING_OPTIONS.map((preset) => (
            <button
              key={preset}
              type="button"
              className="editorial-plate-demo__btn"
              aria-pressed={padding === preset}
              onClick={() => setPadding(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="editorial-plate-demo__group">
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={showHeader}
            onClick={() => setShowHeader((v) => !v)}
          >
            {zh ? '顶部细线栏' : 'Header strip'}
          </button>
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={showCaption}
            onClick={() => setShowCaption((v) => !v)}
          >
            {zh ? '居中图注' : 'Caption'}
          </button>
        </div>
      </div>

      <div className="editorial-plate-demo__canvas">
        <EditorialPlate
          as="figure"
          padding={padding}
          align={mode === 'object' ? 'center' : 'stretch'}
          header={
            showHeader ? (
              <div className="editorial-plate-demo__strip">
                <span>{zh ? '物理锚点' : 'Physical anchor'}</span>
                <strong>85 L/min · 100 → 300 Pa</strong>
              </div>
            ) : undefined
          }
          caption={
            showCaption
              ? zh
                ? '图注居中置于展板正下方 · 扁平单层无嵌套白卡'
                : 'Centered caption beneath a flat single-layer matte surface'
              : undefined
          }
        >
          {mode === 'object' ? (
            <svg
              viewBox="0 0 80 88"
              width="64"
              height="70"
              fill="none"
              aria-label={zh ? '居中锁具示意' : 'Centered padlock specimen'}
            >
              <path
                d="M27 40V24A13 13 0 0 1 53 24V40"
                stroke="#525252"
                strokeWidth="5.5"
                strokeLinecap="butt"
              />
              <rect
                x="14"
                y="38"
                width="52"
                height="38"
                rx="6"
                fill="#171717"
              />
              <circle cx="40" cy="54" r="4" fill="#f7f7f7" />
              <rect
                x="38"
                y="55.5"
                width="4"
                height="10"
                rx="2"
                fill="#f7f7f7"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 560 112"
              className="editorial-plate-demo__diagram"
              aria-label={zh ? '三段流程示意图' : 'Three-stage flow diagram'}
            >
              {[
                { x: 12, t: zh ? '01 检测采样' : '01 Sample' },
                { x: 204, t: zh ? '02 落仓确认' : '02 Confirm Drop' },
                { x: 396, t: zh ? '03 取走扣额' : '03 Claim & Bind' },
              ].map((step, i) => (
                <g key={step.t}>
                  <rect
                    x={step.x}
                    y="28"
                    width="152"
                    height="56"
                    rx="4"
                    fill="transparent"
                    stroke={i === 2 ? '#171717' : '#d4d4d4'}
                    strokeWidth="1.2"
                  />
                  <text
                    x={step.x + 76}
                    y="61"
                    textAnchor="middle"
                    fill="#171717"
                    fontSize="12"
                    fontWeight={i === 2 ? 600 : 500}
                  >
                    {step.t}
                  </text>
                  {i < 2 ? (
                    <line
                      x1={step.x + 152}
                      y1="56"
                      x2={step.x + 192}
                      y2="56"
                      stroke="#8a8a8a"
                      strokeWidth="1.2"
                    />
                  ) : null}
                </g>
              ))}
            </svg>
          )}
        </EditorialPlate>
      </div>
    </div>
  );
}

function EditorialEquationDemo({ zh }: { zh: boolean }) {
  const [size, setSize] = useState<EditorialEquationSize>('default');
  const [numbered, setNumbered] = useState(false);

  return (
    <div className="editorial-plate-demo__stack">
      <div className="editorial-plate-demo__controls">
        <div className="editorial-plate-demo__group">
          {(['default', 'lg'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              className="editorial-plate-demo__btn"
              aria-pressed={size === preset}
              onClick={() => setSize(preset)}
            >
              {preset === 'default'
                ? zh
                  ? '默认 16px'
                  : 'Default 16px'
                : zh
                  ? '大号 20px'
                  : 'Large 20px'}
            </button>
          ))}
        </div>
        <div className="editorial-plate-demo__group">
          <button
            type="button"
            className="editorial-plate-demo__btn"
            aria-pressed={numbered}
            onClick={() => setNumbered((v) => !v)}
          >
            {zh ? '公式编号 (1)' : 'Number (1)'}
          </button>
        </div>
      </div>

      <div className="editorial-plate-demo__canvas">
        <EditorialEquation
          size={size}
          number={numbered ? '(1)' : undefined}
          aria-label={
            zh
              ? '通气余量等于（300 帕减去实测阻力）除以（300 帕减去 100 帕）乘以百分之百'
              : 'Ventilation Margin equals (300 Pa minus Measured) divided by (300 Pa minus 100 Pa) times 100%'
          }
        >
          <EquationTerm>{zh ? '通气余量' : 'Ventilation Margin'}</EquationTerm>
          <EquationOperator>=</EquationOperator>
          <EquationFraction
            numerator={zh ? '300 Pa − 实测阻力' : '300 Pa − Measured'}
            denominator="300 Pa − 100 Pa"
          />
          <EquationOperator>×</EquationOperator>
          <EquationTerm>100%</EquationTerm>
        </EditorialEquation>
      </div>
    </div>
  );
}

function LabMicroscopeDemo({ zh }: { zh: boolean }) {
  const [fullscreen, setFullscreen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const language = zh ? 'zh' : 'en';

  useEffect(() => {
    if (!fullscreen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        const live = document.querySelector(
          '.lab-scope--page[data-open="true"]',
        );
        if (!live) setFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  return (
    <div className="lab-microscope-demo__wrap">
      <div className="lab-microscope-demo__stage">
        {fullscreen ? null : (
          <LabMicroscope specimens={LAB_SPECIMENS} language={language} />
        )}
      </div>
      <div className="lab-microscope-demo__actions">
        <button
          ref={triggerRef}
          type="button"
          className="coexist-intro-demo__btn coexist-intro-demo__btn--primary"
          onClick={() => setFullscreen(true)}
        >
          <Maximize2 size={14} aria-hidden="true" />
          <span>{zh ? '全屏预览' : 'Fullscreen'}</span>
        </button>
        <span className="lab-microscope-demo__hint">
          {zh
            ? '滚轮 / 拖动 / 方向键调焦，点击或 Enter 进入，Esc 返回'
            : 'Scroll, drag or arrow keys to focus; click or Enter to open; Esc to return'}
        </span>
      </div>
      {fullscreen && typeof document !== 'undefined'
        ? createPortal(
            <div className="lab-microscope-demo__portal">
              <LabMicroscope
                specimens={LAB_SPECIMENS}
                language={language}
                mode="page"
              />
              <button
                type="button"
                className="lab-microscope-demo__close"
                onClick={() => {
                  setFullscreen(false);
                  window.requestAnimationFrame(() =>
                    triggerRef.current?.focus(),
                  );
                }}
              >
                {zh ? '关闭预览' : 'Close preview'}
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

const INTRO_SPEEDS = [0.25, 0.5, 1] as const;
const SIMULATED_ASSET_TOTAL = 5;
const SIMULATED_ASSET_STEPS_MS = [1650, 2200, 2750, 3300, 3850] as const;

function CoexistIntroDemo({ zh }: { zh: boolean }) {
  const [replayKey, setReplayKey] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [scrubProgress, setScrubProgress] = useState<number | null>(null);
  const [fullscreenKey, setFullscreenKey] = useState<number | null>(null);
  const [simulateSlow, setSimulateSlow] = useState(false);
  const [simLoaded, setSimLoaded] = useState(SIMULATED_ASSET_TOTAL);
  const [isHolding, setIsHolding] = useState(false);

  const rangeRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const fullscreenTriggerRef = useRef<HTMLButtonElement>(null);
  const holdingRef = useRef(false);

  useEffect(() => {
    holdingRef.current = isHolding;
  }, [isHolding]);

  // Simulate staggered cover image arrivals so slow-network orbit hold can be
  // inspected directly inside /components#coexist-intro (inline & fullscreen).
  useEffect(() => {
    if (!simulateSlow || scrubProgress !== null) {
      const frame = window.requestAnimationFrame(() => {
        setSimLoaded(SIMULATED_ASSET_TOTAL);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const resetFrame = window.requestAnimationFrame(() => {
      setSimLoaded(0);
    });
    const scale = speed > 0 ? 1 / speed : 1;
    const timers = SIMULATED_ASSET_STEPS_MS.map((delayMs, index) =>
      window.setTimeout(() => {
        setSimLoaded(index + 1);
      }, delayMs * scale),
    );
    return () => {
      window.cancelAnimationFrame(resetFrame);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [simulateSlow, replayKey, fullscreenKey, scrubProgress, speed]);

  const syncStageReadout = useCallback(
    (progress: number) => {
      const clamped = progress <= 0 ? 0 : progress >= 1 ? 1 : progress;
      if (rangeRef.current) {
        rangeRef.current.value = String(Math.round(clamped * 1000));
      }
      if (timeRef.current) {
        const sec = ((clamped * COEXIST_INTRO_DURATION_MS) / 1000).toFixed(2);
        const total = (COEXIST_INTRO_DURATION_MS / 1000).toFixed(2);
        timeRef.current.textContent = `${sec}s / ${total}s`;
      }
      if (phaseRef.current) {
        if (holdingRef.current) {
          phaseRef.current.textContent = zh ? '环绕 · 载入' : 'Ring · Loading';
        } else {
          const phase = getCoexistIntroPhase(clamped);
          phaseRef.current.textContent = zh ? phase.zh : phase.en;
        }
      }
    },
    [zh],
  );

  useEffect(() => {
    syncStageReadout(scrubProgress ?? 0);
  }, [scrubProgress, replayKey, syncStageReadout]);

  const handleReplay = () => {
    setScrubProgress(null);
    setReplayKey((key) => key + 1);
  };

  const handleToggleSlow = () => {
    setScrubProgress(null);
    setSimulateSlow((prev) => !prev);
    setReplayKey((key) => key + 1);
  };

  const handlePhaseJump = (startMs: number) => {
    const target = Math.min(0.995, (startMs + 1) / COEXIST_INTRO_DURATION_MS);
    setScrubProgress(target);
  };

  const handleFullscreenClose = useCallback(() => {
    setFullscreenKey(null);
    window.requestAnimationFrame(() => {
      fullscreenTriggerRef.current?.focus();
    });
  }, []);

  return (
    <div className="coexist-intro-demo__wrap">
      <div
        className="coexist-intro-demo__stage"
        aria-label={zh ? '开场动效预览舞台' : 'Intro animation stage'}
      >
        <div className="coexist-intro-demo__mock" aria-hidden="true">
          <Image
            src="/media/home/hero-filtra.jpg"
            alt=""
            width={1344}
            height={756}
            sizes="640px"
            className="coexist-intro-demo__mock-photo"
          />
          <div className="coexist-intro-demo__mock-scrim" />
          <div className="coexist-intro-demo__mock-axis">
            <span className="coexist-intro-demo__mock-edge">01</span>
            <span className="coexist-intro-demo__mock-cat">
              {zh ? '软硬协同系统' : 'Lifecycle System'}
            </span>
            <span className="coexist-intro-demo__mock-ticks">
              <span />
              <span />
              <span className="is-mid" />
              <span />
              <span />
            </span>
            <span className="coexist-intro-demo__mock-title">
              {zh ? '滤盾' : 'Filtra'}
            </span>
            <span className="coexist-intro-demo__mock-edge">2026</span>
          </div>
        </div>
        <CoexistIntro
          mode="contained"
          previewDock
          active
          language={zh ? 'zh' : 'en'}
          replayKey={replayKey}
          speed={speed}
          progress={scrubProgress}
          respectReducedMotion={false}
          allowSkip={scrubProgress === null}
          waitForReady={simulateSlow && scrubProgress === null}
          readyToReveal={simLoaded >= SIMULATED_ASSET_TOTAL}
          loadingStatus={
            simulateSlow
              ? { loaded: simLoaded, total: SIMULATED_ASSET_TOTAL }
              : null
          }
          onHoldChange={setIsHolding}
          skipLabel={zh ? '跳过开场动画' : 'Skip intro'}
          onProgress={syncStageReadout}
        />
      </div>

      <div className="coexist-intro-demo__controls">
        <div className="coexist-intro-demo__actions">
          <button
            type="button"
            className="coexist-intro-demo__btn coexist-intro-demo__btn--primary"
            onClick={handleReplay}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{zh ? '重播' : 'Replay'}</span>
          </button>
          <button
            ref={fullscreenTriggerRef}
            type="button"
            className="coexist-intro-demo__btn"
            onClick={() => setFullscreenKey((key) => (key ?? 0) + 1)}
          >
            <Maximize2 size={14} aria-hidden="true" />
            <span>{zh ? '全屏预览' : 'Fullscreen'}</span>
          </button>

          <fieldset
            className="coexist-intro-demo__speeds"
            aria-label={zh ? '播放倍速' : 'Playback speed'}
          >
            {INTRO_SPEEDS.map((value) => (
              <button
                key={value}
                type="button"
                className="coexist-intro-demo__speed"
                aria-pressed={speed === value}
                onClick={() => setSpeed(value)}
              >
                {value}×
              </button>
            ))}
          </fieldset>

          <button
            type="button"
            className="coexist-intro-demo__btn"
            aria-pressed={simulateSlow}
            onClick={handleToggleSlow}
          >
            <span>{zh ? '模拟弱网' : 'Slow load'}</span>
          </button>

          <div className="coexist-intro-demo__readout">
            <span ref={phaseRef} className="coexist-intro-demo__phase">
              {zh ? COEXIST_INTRO_PHASES[0].zh : COEXIST_INTRO_PHASES[0].en}
            </span>
            <span ref={timeRef} className="coexist-intro-demo__time">
              0.00s / {(COEXIST_INTRO_DURATION_MS / 1000).toFixed(2)}s
            </span>
          </div>
        </div>

        <div className="coexist-intro-demo__scrubber">
          <input
            ref={rangeRef}
            type="range"
            min={0}
            max={1000}
            defaultValue={0}
            aria-label={zh ? '动效时间轴' : 'Animation timeline'}
            onInput={(event) => {
              const next = Number(event.currentTarget.value) / 1000;
              setScrubProgress(next);
            }}
          />
          <div className="coexist-intro-demo__phases">
            {COEXIST_INTRO_PHASES.map((phase) => (
              <button
                key={phase.id}
                type="button"
                className="coexist-intro-demo__phase-tick"
                style={{
                  flexGrow: phase.end - phase.start,
                }}
                onClick={() => handlePhaseJump(phase.start)}
              >
                {zh ? phase.zh : phase.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {fullscreenKey !== null && typeof document !== 'undefined'
        ? createPortal(
            <CoexistIntro
              mode="fullscreen"
              previewDock
              active
              language={zh ? 'zh' : 'en'}
              replayKey={fullscreenKey}
              speed={speed}
              respectReducedMotion={false}
              waitForReady={simulateSlow}
              readyToReveal={simLoaded >= SIMULATED_ASSET_TOTAL}
              loadingStatus={
                simulateSlow
                  ? { loaded: simLoaded, total: SIMULATED_ASSET_TOTAL }
                  : null
              }
              skipLabel={zh ? '跳过开场动画' : 'Skip intro'}
              closeLabel={zh ? '关闭预览' : 'Close preview'}
              onDismiss={handleFullscreenClose}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
