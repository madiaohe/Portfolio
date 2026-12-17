# Showcase 页面模版

## Markdown 写作

首页「文章」的数据仍由 `lib/writing.ts` 维护，Markdown 正文放在
`content/writing/*.md`，通过 `?raw` 导入。普通文章复用 `DetailPage`，不需要
改成 Showcase 或放入示例 Journal。

- 在 `writingArticles` 顶部加入文章的唯一 `slug`、原文日期、标题与摘要。
- `blocks` 设为 `[]`，双语文章设置 `markdown: { zh: zhMarkdown, en: enMarkdown }`，
  单语言文章设置 `markdown: { body: importedMarkdown, language: 'zh' }`；
  未提供 Markdown 的既有文章继续使用 `blocks`。
- 单语言文章保留原文，不自动翻译正文；当站点语言与 `markdown.language` 不同时，
  首页列表会显示轻量的 `ZH` / `EN` 标识，详情页保留原文标题与正文并注明原文语言。
  双语 Markdown 文章随站点语言切换标题、正文与左侧目录，不显示语言标签。
- 正文不包含 YAML 笔记属性和重复的文章总标题；用 `##` 标记主章节，`###`
  标记小节。主章节自动进入目录，并生成可直接访问的锚点。
- 支持普通 Markdown、GFM 表格、列表、引用、代码块及图片；不执行 HTML 或 MDX。
  表格和代码块在窄屏内独立横向滚动。
- 从 Obsidian 导入时检查附件、`[[双链]]`、`![[嵌入]]` 和本地路径，必要时复制
  公开附件到 `public/media/` 并转成标准 Markdown 链接。检查正文中是否混入
  与文章无关的私人信息或连接凭据，只清理网站副本，保留原笔记。

新增条目会自动进入首页列表和文章翻页。检查本地效果后，按
[部署说明](deployment.md) 推送生产分支；修改 Obsidian 原笔记不会自动更新网站。

## Showcase 数据

Showcase 是图片主导的项目 / 写作详情模版，复用 `components/blocks/showcase-page.tsx`
与 `app/showcase.css`。数据里把 `layout` 设为 `'showcase'` 即可套用；当前参考实现是
`lib/projects.ts` 的 `schneider-electric` 条目，新项目照它的结构填数据即可。
需要「交互 / 说明」双视图的项目，使用 [交互项目模板](project-template.md)。

## 数据契约（`Project` / `PublishedWritingArticle`）

| 字段            | 作用                               | 示例                                                                                       |
| --------------- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `layout`        | 选择模版                           | `'showcase'`（缺省走 DetailPage）                                                          |
| `title`         | 标题（中英）                       | `{ zh: '施耐德', en: 'Schneider Electric' }`                                               |
| `logo`          | 顶部 logo（可选）                  | `{ src, alt }`                                                                             |
| `facts`         | 日期 / 角色 / 类型等元信息（可选） | `[{ label, value }]`                                                                       |
| `gallery`       | 案例图片数组                       | `[{ src, alt }]`                                                                           |
| `galleryAspect` | 图片区宽高比，与图片一致即无黑边   | `'16 / 9'`                                                                                 |
| `chapters`      | 正文章节（Heading + blocks）       | `[{ id, heading, blocks }]`；`hideHeading: true` 时仅保留左侧目录项，不在正文渲染标题      |
| `markdown`      | Markdown 正文（可选）              | `{ zh, en }` 或 `{ body, language }`；与 `DetailPage` 复用 `.detail-markdown` 与 `##` 目录 |

- `facts` 的 `value` 可以是单条文本，也可以是数组——数组会作为多个标签垂直堆叠
  （如角色拆成 UI / UX，类型列 HMI / 工业设计 / 交互设计）。
- 项目数据用 `createShowcaseProject({...})` 创建。它默认生成 `Date`（取
  `publishedAt`）、`Role` 与 `Type`；`facts` 只写覆盖项，例如
  `facts: { date: { zh: '…', en: '…' } }`。`date`、`role`、`type` 都可以设为
  `null` 来省略默认行，`extra` 可以追加自定义行。
- 深度案例项目可将说明正文放在 `content/projects/<slug>.md`（及 `.en.md`），通过 `?raw` 导入后填入 `markdown`，`chapters` 置为 `[]`（或保留前置 `gallery` 章节）；渲染样式、GFM 横向滚动表格与左侧 `##` 目录均与文章页一致。
- 图片建议统一尺寸（如 1920×1080），`galleryAspect` 与之匹配后图片区铺满、无黑边。

## 章节 blocks

宽屏目录按正文章节顺序高亮。滚动高亮和点击跳转使用同一套章节定位。页面较短时，
章节定位会随可滚动距离调整，确保滚到页尾时能高亮最后一章。

章节内支持四种 block：

| block                                   | 渲染                                 |
| --------------------------------------- | ------------------------------------ |
| `{ type: 'paragraph', text }`           | 段落                                 |
| `{ type: 'heading', id, text }`         | 子章节标题（h3，可在目录外提供锚点） |
| `{ type: 'image', src, alt, caption? }` | 图片                                 |
| `{ type: 'gallery' }`                   | 图片画廊（`ScrollAutoplayDevice`）   |

## Gallery 章节

滚动浏览默认作为独立章节加入左侧目录，但不在正文中重复显示标题：

```ts
{
  id: 'gallery',
  heading: { zh: '滚动浏览', en: 'Gallery' },
  hideHeading: true,
  blocks: [{ type: 'gallery' }],
}
```

`heading` 用于左侧目录和无标题章节的 `aria-label`；`hideHeading: true` 只隐藏正文
标题，不隐藏章节内容。通常把它放在 Overview 之后、正文段落章节之前。画廊图片和
宽高比仍由顶层的 `gallery`、`galleryAspect` 提供。

## 页面结构与间距

标题 → facts（水平多列，多值垂直堆叠）→ chapters → 翻页器。

- facts 距标题：64px
- 章节之间：64px
- 章节标题 → 正文：24px；段尾 → 下一个子章节标题：64px
- 正文末段 → 翻页器：128px

## 参考骨架

```ts
createShowcaseProject({
  slug: 'new-project',
  publishedAt: 'YYYY-MM-DD',
  layout: 'showcase',
  title: { zh: '…', en: '…' },
  logo: { src: '/media/….png', alt: '…' },
  // Optional: override only fields that differ from the defaults.
  facts: { date: { zh: '…', en: '…' } },
  galleryAspect: '16 / 9',
  gallery: [{ src: '/media/….png', alt: '…' }],
  chapters: [
    {
      id: 'overview',
      heading: { zh: '概览', en: 'Overview' },
      blocks: [{ type: 'paragraph', text: { zh: '…', en: '…' } }],
    },
    {
      id: 'gallery',
      heading: { zh: '滚动浏览', en: 'Gallery' },
      hideHeading: true,
      blocks: [{ type: 'gallery' }],
    },
    {
      id: 'goals',
      heading: { zh: '设计目标', en: 'Design goals' },
      blocks: [{ type: 'paragraph', text: { zh: '…', en: '…' } }],
    },
  ],
});
```

```

```
