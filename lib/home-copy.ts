export type HomeLanguage = 'en' | 'zh';

const english = {
  languageLabel: 'Language',
  heroStatement: 'Design for the Real World',
  comingSoon: 'Soon',
  moreProjectsInProgress: '{count} more in progress',
  moreWritingInProgress: '{count} more in progress',
  lead: 'I’m a designer focused on untangling complexity—making things clear to use and quiet to look at.',
  workPrefix: 'Currently working on industrial HMI and systems at ',
  workMiddle: '; previously on the visual design team at ',
  workSuffix: '.',
  profileSocialPrefix: 'Find me on ',
  profileSocialJoin: ' and ',
  profileEmailPrefix: ', or reach out by ',
  profileEmailLabel: 'email',
  profileSocialSuffix: '.',
  copied: 'Copied',
  copyFailed: 'Press Ctrl/⌘+C to copy',
  copyright: '© {year} Xu Xianyu · coexist',
};

export const homeCopy: Record<
  HomeLanguage,
  Record<keyof typeof english, string>
> = {
  en: english,
  zh: {
    languageLabel: '语言',
    heroStatement: '为真实的世界设计',
    comingSoon: '准备中',
    moreProjectsInProgress: '另有 {count} 个项目整理中',
    moreWritingInProgress: '另有 {count} 篇文章整理中',
    lead: '我是一名设计师，把复杂的事理顺，让东西既好用，也耐看。',
    workPrefix: '目前在 ',
    workMiddle: ' 从事工业人机交互与系统设计；此前在 ',
    workSuffix: ' 负责视觉设计。',
    profileSocialPrefix: '你可以在 ',
    profileSocialJoin: ' 和 ',
    profileEmailPrefix: ' 上找到我，或通过',
    profileEmailLabel: '电子邮件',
    profileSocialSuffix: '联系。',
    copied: '已复制',
    copyFailed: '请手动复制',
    copyright: '© {year} Xu Xianyu · coexist',
  },
};
