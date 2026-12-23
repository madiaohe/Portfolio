# 项目组件

`components/` 只保留两个一级目录，按对外提供的能力分类，不再按来源、动效或 AI 场景分组。

- `components/ui/`：提供一项独立的展示或交互能力。包括 Button、Tabs、Tooltip、Action Swap Cascade、Accordion、Hover Card、Skeleton、Select、MorphPopover、Magnetic、PreviewRail、PromptInput、Message、NotionMentionLink、EditorialPlate 和 EditorialEquation。内部可以组合其他 UI 组件；例如 PromptInput 组合按钮与选择器，对外仍是一项输入能力。
- `components/blocks/`：组织布局、内容和交互，形成可放入页面的完整模块。包括 FloatingAgent、Testimonial2、MinimalHeader、SiteHeader、SiteQuickActions、FluidFooter 和 EditorialHighlighter。

依赖方向为：页面 → blocks → ui。页面也可以直接使用 ui；ui 不依赖 blocks 或 app，blocks 不依赖 app。共享逻辑放在 lib。

```text
components/
├── ui/
│   ├── button/                # 按钮及其变体
│   ├── message/               # 消息、气泡、滚动容器及私有 Context
│   ├── prompt-input.tsx
│   ├── notion-mention-link.tsx
│   └── ...
└── blocks/
    ├── floating-agent/
    │   ├── index.tsx
    │   └── floating-prompt-input.tsx
    ├── testimonial-2.tsx
    ├── minimal-header.tsx
    ├── site-header.tsx
    ├── site-quick-actions.tsx
    └── ...
```

复杂组件允许使用同名目录聚合文件。只有所属组件使用的实现跟随组件放置，不单独提升为公共组件。FloatingAgent 的定制输入框位于其目录内；通用 PromptInput 位于 ui。

页面专属实现放在对应路由附近：`app/reference-home.tsx`、`app/writing/[slug]/writing-article.tsx`、`app/components/component-gallery.tsx`，以及 About、Contact、Journal 路由中的页面实现。文章目录、项目章节导航等绑定具体页面的组件也留在对应路由内。

`DetailPage` 支持既有 `blocks` 与可选的 `markdown: { body, language }`；Markdown
正文沿用现有文章壳、目录、主题及翻页，表格使用 `remark-gfm` 渲染并可横向滚动。
章节锚点提取复用 `lib/markdown-headings.ts`，也供 Journal 使用。接入步骤见
[文章模版](showcase-template.md#markdown-写作)。

共享 Hooks 统一位于 `lib/hooks/`，包括站点语言、主题与 Popover 定位；经历数据位于 `lib/about-experiences.ts`。模块私有的辅助逻辑可以就近放置，例如 FloatingAgent 的定制输入框。

启动 `npm run dev` 后打开 `/components`，按「独立组件 / Blocks」两组查看现有交互示例、禁用状态和调用方式。预览页支持中英文（全站为单一纯白浅色主题，无深浅切换），生产环境返回 404。

## 底部浮层按钮与胶囊输入框

`FloatingButton`（`components/ui/floating-button.tsx`）和 `CapsuleInput`（`components/ui/capsule-input.tsx`）是两个独立 UI 组件，在 `/components#floating-button` 与 `/components#capsule-input` 的 Components 分类中预览。

- `FloatingButton` 默认固定在视口底部居中，露出 60 × 56px 按钮的顶部 28px；悬停上浮 4px，键盘聚焦上浮 8px。触屏露出至少 44px，并适配底部安全区。以按钮为圆心向上扇形展开 `actions` 里的圆形动作按钮（默认语言右上、AI 上方、主题左上）：悬停显示、移开收起，触屏点击展开/再点收起，键盘聚焦同样展开；Esc 收起扇区。`placement="contained"` 用于有定位的裁切容器。项目控制台额外使用 `left` / `right` 两个槽位，并以 `actionLayout="toolbar"` 展示五动作胶囊工具条；默认 `actionLayout="fan"` 保留三动作扇区。支持 `open` / `defaultOpen` / `onOpenChange`、自定义 `icon`、`label`、`actions`、`disabled` 和独立 `onClick`。
- 点击动作后展开为 224 × 48px 胶囊输入框（`children`），通过真实宽度、高度和底部位置过渡实现动画；展开会聚焦首个输入控件；Esc 收起并返回按钮焦点，保留草稿；输入为空时点击外部收起。收起内容保持挂载但使用 `inert` 隔离，草稿不会因切换状态丢失。
- `CapsuleInput` 是会随文字自动展开的输入胶囊，支持受控与非受控值、`inputRef`、自定义 icon、禁用/只读、IME 保护和回车提交，默认 `enterKeyHint="send"` 让移动键盘显示发送键（可覆盖）。右侧是语音与发送两个圆形按钮：语音为幽灵圆（`onVoiceClick` 未传入时禁用），发送为实心圆 + 上箭头（`type="submit"`，内容为空时禁用，可传 `sendLabel` / `sendIcon` 覆盖）。`onSubmit` 收到去除首尾空白的非空字符串，清空由调用方决定。
- **两阶段展开**：单行时胶囊以中心为轴向两端变宽（默认 224px → 最大 550px，与首页内容列同宽，可用 `minWidth` / `maxWidth` 调整，并受所在容器宽度限制）；到达最大宽度后文字换行，胶囊向上增高，变成文字在上、底部一行 logo 左 + 语音/发送右的布局（`data-multiline`）。Shift+Enter 插入换行、Enter 提交。
- `onVoiceClick` 和 `voiceActive` 用于接入语音功能；未传入回调时语音按钮禁用。组件页只演示按钮状态，不录音，也不请求麦克风权限。
- 组件自带共享样式 `components/ui/floating-input.css`，复用本站配色和字体，支持深浅主题与减少动态效果。用 `--floating-input-width`、`--floating-input-height` 调整胶囊尺寸；扇形的展开半径由 `.floating-button__fan` 上的 `--fan-radius` 控制（默认 80px），加大可让三个动作按钮彼此分开更远。

```tsx
import { FloatingButton } from '@/components/ui/floating-button';
import { CapsuleInput } from '@/components/ui/capsule-input';

<FloatingButton
  actions={[
    {
      id: 'language',
      position: 'top-right',
      icon: <Languages />,
      onSelect: toggleLanguage,
    },
    {
      id: 'ai',
      position: 'top',
      icon: <AiLogo />,
      onSelect: () => setOpen(true),
    },
    {
      id: 'theme',
      position: 'top-left',
      icon: <Moon />,
      onSelect: toggleTheme,
    },
  ]}
  onOpenChange={setOpen}
>
  <CapsuleInput onSubmit={submit} />
</FloatingButton>;
```

## 首页 Projects / Writing 列表状态

首页 Projects 与 Writing 列表统一由 `lib/reference-home.ts` 配置。普通条目使用 `href` 和 `date`，渲染为原生 `<a>`；未发布条目标记 `status: 'draft'`，即使数据中保留了备用 `href` / `date`，首页也会忽略它们并渲染为非交互占位行，标题降低对比度，右侧显示「准备中 / Soon」，不能点击或通过 Tab 聚焦。

本地项目和文章的草稿还需要分别在 `lib/projects.ts`、`lib/writing.ts` 中标记 `status: 'draft'`。这些草稿会出现在首页列表中，但不会生成详情路由，直接访问 URL 返回 404，也不会出现在详情页上一篇 / 下一篇中。项目也可以标记 `status: 'external'` 并提供 `href`；首页会在新标签页打开外部链接，但不会生成详情页，也不会进入详情页翻页。已发布条目的列表日期只显示月份；年份仍按上一条已发布内容分组显示。

## Scroll Autoplay

`ScrollAutoplayDevice`（`components/ui/scroll-autoplay-device.tsx`）是滚动驱动的图片展示组件。主图跨过迟滞阈值后吸附到完整帧，避免停留在两张图片之间；缩略图轨道按当前进度在左右两簇之间发牌。

内联缩略图的未发牌部分停在左侧簇，已发牌部分靠右侧簇排列：第一张图从左侧簇最右侧发出，落到右侧簇最右侧；最后一张图最后落到右侧簇最左侧。每个簇最多显示 8 个槽位：数量不超过 8 时全部显示真实缩略图；超过 8 时显示 7 个真实缩略图，并在最外侧显示 `+X`（`X = 簇内总数 - 7`）。左侧 `+X` 固定在最左端，右侧 `+X` 固定在最右端。

传入 `fullscreenPreview` 后，设备右上角显示放大按钮。全屏预览从当前帧开始，支持滚轮、触控板、上下/左右方向键、按钮及缩略图切换；底部缩略图沿用内联状态的左右两簇发牌规则。`Escape`、缩小按钮或背景按钮关闭后返回原放大按钮，并保留 Showcase 的滚动位置。

```tsx
<ScrollAutoplayDevice
  images={[{ src, alt }, ...]}
  aspect="16 / 9"
  fullscreenPreview
/>
```

外壳宽度与缩略图尺寸已参数化：`deviceWidth` 控制设备外壳最大宽度（数字为像素，也接受任意 CSS 长度），`thumbnailSize` 控制内联缩略图边长（同时驱动底部轨道高度与发牌步距），`fullscreenThumbnailSize` 控制全屏预览的缩略图边长。默认值分别为 `640`、`16` 与 `24`，项目页按需传入即可：

滚动轨道默认高度是 `100vh + 33.333vh × (图片数 - 1)`，保证不同图片数量的页面拥有一致的每帧滚动距离。如需特殊布局，仍可通过 `scrollHeight` 覆盖总高度。

```tsx
<ScrollAutoplayDevice
  images={[{ src, alt }, ...]}
  aspect="16 / 9"
  deviceWidth={720}
  thumbnailSize={16}
  fullscreenThumbnailSize={24}
  fullscreenPreview
/>
```

## 添加组件

项目已接入 Tailwind CSS 4，`components.json` 为 shadcn CLI 配置。`aliases.ui` 指向 `@/components/ui`，`aliases.components` 保留为组件根路径 `@/components`，`aliases.hooks` 指向 `@/lib/hooks`。`@ncdai`、`@unlumen-ui` 和 `@beui` Registry 均已配置。

`ipaddr.js` 显式列为运行依赖：当前 vinext 的生产图片模块将它作为外部依赖导入，仅存在于 vinext 的嵌套依赖中时会造成生产页面 500。

Unlumen UI 已配置为 `@unlumen-ui` Registry。Notion Mention Link 会同时安装安全的服务端抓取器与 `/api/notion-mention-link` 路由；本站使用 vinext 提供的 Next.js 兼容层，因此无需额外安装 `next` 包。

先预览文件、依赖与样式变更，再安装所需组件。Registry 可能指定自己的目标目录或硬编码导入路径，不能只依赖 aliases 自动完成归类。安装后按 ui / blocks 边界归位并更新引用，避免重新生成其他一级组件目录；来源记录在 `component-sources.md`。

```bash
npx shadcn@latest add button --dry-run
npx shadcn@latest add button

npx shadcn@latest add @ncdai/testimonial-2 --dry-run

npx shadcn@latest add @unlumen-ui/notion-mention-link --dry-run

npx shadcn@latest add @beui/prompt-input @beui/message --dry-run
```

Testimonial2 已安装。其他兼容 Registry 可通过 `components.json` 的 `registries` 配置后使用；不支持 Registry 的库也可按其文档安装依赖或复制源码，不需要强行转成同一套发布格式。

## 本地适配

- `app/components.css` 提供 Tailwind utilities 和主题变量，映射已有 `--minimal-*` 配色以及 `data-minimal-theme` 深色模式。
- 为避免改变旧页面，没有启用全局 Tailwind Preflight。下载组件的根节点添加 `ui-scope`，获得局部基础样式；Portal 内容也需要这个 class。新组件如依赖额外的 Preflight 行为，应在组件范围内补齐并验证。
- `cn()` 位于 `lib/utils.ts`，使用 clsx 和 tailwind-merge。部分新 Registry 源码直接从 `cn` 包导入：保留 CLI 安装的依赖，或统一改成 `@/lib/utils` 后移除不再使用的依赖。
- 接入时保留底层控件的键盘、焦点和 ARIA 逻辑。检查依赖、许可证、React / vinext 兼容性，验证窄屏、深浅主题、禁用状态和减少动态效果设置。
- 给组件预览页添加示例，并在 `component-sources.md` 记录来源和修改。
- 第三方代码已经复制进项目，更新不是自动的。先使用 `--diff` 对比，不要直接覆盖本地适配。

## 页面使用

页面直接按需要使用已引入的组件。文章专属的排版和内容留在文章页面，不再提取成 Reading blocks。

```tsx
import { Testimonial2 } from '@/components/blocks/testimonial-2';

<Testimonial2
  quote={quote}
  authorName={authorName}
  authorTagline={authorTagline}
  url={sourceUrl}
/>;
```

Testimonial2 预览使用明确标记的占位文字；实际展示时传入真实、可归属的引用。

Notion Mention Link 默认通过同源 API 读取标题、描述、图片和站点图标。对内容固定或不希望在预览时发起网络请求的场景，可传入可信的 `metadata`；首页使用预设信息，组件预览页演示实时读取。

Floating Agent 现在只在组件页作为 Blocks 演示（contained + `entryMode="launcher"`）。组件页通过 `entryMode="launcher"` 先显示 56px 圆形入口，并使用 `/public/media/floating-agent-logo.svg`；点击后直接展开到组件内容区宽度的单行工具栏，不保留窄输入栏中间状态，也不渲染权限授予控件。展开栏统一使用 16px 图标、32px 点击区和 4px 控件间距，输入文字与相邻控件保持 8px 视觉间距。输入为空时点击悬浮栏外部会自动折叠；已有输入内容时保持展开。折叠时内容会先快速淡出，外壳再通过真实宽度过渡恢复到 56px 圆形，不使用横向缩放；Logo 位于独立图层中，在收缩开始时淡入并旋转 360°。全站底部浮窗由 SiteQuickActions 接管（fixed 底部居中常显胶囊工具条，使用 20px 中等线宽定制 SVG 图标；首页展示语言与主题，子页增加返回首页，暂不开放未接通的 AI 输入入口）；原 FloatingAgent 与 CapsuleInput 保留在组件页作为预览与后续复用基础。输入多行文字时工具栏会自动增高，发送第一条消息后才显示叠层并向上展开完整对话。当前响应为本地模拟，后续接入模型时只需替换 `onSubmit` 之后的模拟回复逻辑。

## 交互项目说明的返回导航

`ArticleDirectory`、`DetailPage` 和 `ShowcasePage` 支持可选的
`clientBackNavigation`（默认 `false`）。原型项目说明页设为 `true`，
返回体验时保留父布局内 iframe 的操作状态；其他详情继续使用原生链接。
运行容器属于项目路由的专属实现，见 [原型接入规范](prototypes.md)。

## 项目悬浮控制台

`SiteQuickActions` 全站统一使用 `FloatingButton` 的 `actionLayout="toolbar"` + `persistent` 常显胶囊工具条（`999px` 大胶囊外框、`50%` 正圆动作按钮与 `999px` 视图 Tabs，配 `1px` 细线与极轻投影；已移除主题切换按钮，全站固定纯白中性墨色主题）：首位常驻 `CoexistMark` 品牌图形标（替代原首页图标，悬停/聚焦顺滑 `120°` 同心旋转；在首页点击平滑回到顶部，在子页与项目页点击返回首页），其后始终以 `1px` 竖线分隔「语言」；接收 `project={{ showingAbout, onToggle }}` 的交互项目页则额外展示「交互 / 说明」Tabs（以及按需展示末尾「原型控制台」）。工具条图标采用 `20px` 统一尺寸。
项目页不再显示独立顶部导航。
`/components#floating-button` 中可勾选「项目工具条（含原型控制台）」检查水平工具条和原型控制台动作；
示例中的首页和切换动作只显示反馈，不实际离开工作台；控制器打开实际的共享面板。

FloatingButton 的动作按钮复用 `Tooltip`：鼠标悬浮或键盘聚焦时在按钮上方显示中英文说明，
不再叠加浏览器原生 `title`。Tooltip 使用按钮本身定位、Portal 展示并限制在视口内；
点击、失焦、移出或关闭控制台后收起，触屏点击直接执行动作。
工具条中的 DOM 顺序与从左到右的视觉顺序一致：返回｜语言｜项目视图｜控制器。

`SiteQuickActions.project` 可提供 `controlsOpen`、`controlsId`、`onToggleControls(trigger)`。
传入回调的项目在原型视图显示工具条末尾的「原型控制台」。`FloatingButton.actionsOpen` 在面板打开时
保持工具条可见，动作的 `controls` / `expanded` 对应 ARIA 关系；`onSelect` 收到按钮
元素，用于面板关闭后的焦点返回。工具条额外支持末尾 `end` 槽位。

工具条通过 `FloatingAction.separatorBefore` 标记组间分割线（首项忽略）。项目工具条
从左到右为「返回首页｜语言、明暗｜原型/说明 tabs｜控制器」，
非交互分割线不进入键盘顺序。包含文字 tabs 时，窄屏按下文规则分行，保持操作目标尺寸。

## 工具条中的项目视图 Tabs

项目视图槽位通过 `FloatingAction.content` 组合现有 Tabs / TabsList / TabsTrigger，
同时展示中文「交互 / 说明」、英文「Demo / Notes」和当前选中背景；原图标切换动作移除。Tab 的
`aria-controls` 关联项目实际内容面板，支持左右方向键切换，保留 iframe 状态。
工具条按 `separatorBefore` 形成动作组，桌面保持分组横排，520px 以下将最后的
项目 tabs / 控制器组移至第二行。组件工作台包含同款 tabs 演示。

项目视图 tabs 的每项最小宽度为 `--space-4xl`（96px），文字左右留 `--space-sm`，
两项之间留 `--space-2xs`。tabs 与控制器之间也提供分割线，所有分割线两侧统一
使用 `--space-2xs` 间隔；520px 以下沿用两行布局。

项目页使用 `FloatingButton.persistent` 常显工具条，不渲染底部启动按钮。普通页面不传该参数，保留原行为。
`separatorBefore: 'inline'` 在同一动作组内插入分割线，适用于 tabs 与控制器，
避免窄屏时把控制器额外拆成第三行。组件工作台的项目示例也默认显示工具条。

## 项目控制面板与模板

`components/blocks/project-controls.tsx` 及同名 CSS 提供共享控制面板，接收
`ProjectPrototypeControls` 数据、当前场景/分辨率、按钮 ref 和受控开关/动作回调。
组件管理定位、关闭、初始聚焦、焦点返回及单选键盘行为；场景、分辨率网格、描述和演示密码按配置显示。
工作台项目工具条包含示例场景与分辨率开关，可组合或关闭来检查仅重置状态；未配置密码时不显示密码区。
项目路由通过 `createInteractiveProject()` 复用完整体验，见 [交互项目模板](project-template.md)。

## 灰底展板（EditorialPlate）

`EditorialPlate`（`components/ui/editorial-plate.tsx` + `components/ui/editorial-plate.css`）是详情页复用的扁平单层灰底容器组件（`#f7f7f7` 背景、`8px` 圆角、`1px` `#ededed` 细边，不含顶栏 Tab），在 `/components#editorial-plate` 提供预览。

- `padding`：内置四档对齐 4px 网格的内边距预设——`'default'`（常规图示）、`'compact'`（紧凑图示）、`'generous'`（居中图形/图标配图）、`'none'`（贴边内容）。
- `align`：`'stretch'`（默认，满宽图示）或 `'center'`（水平垂直居中单个图形对象）。
- `header` / `footer`：可选容器顶部或底部的贴边细线信息栏（如公式顶栏、不变量底栏）。
- `caption`：居中渲染在灰底容器正下方的 12px 图注；默认外层为 `<div>` + `<p>`（安全嵌套在 `<figure class="editorial-specimen">` 内），独立使用时可设 `as="figure"` 输出 `<figure>` + `<figcaption>`。

```tsx
import { EditorialPlate } from '@/components/ui/editorial-plate';

<EditorialPlate
  padding="generous"
  align="center"
  caption="图注居中置于展板正下方"
>
  {visual}
</EditorialPlate>;
```

## 论文行间公式（EditorialEquation）

`EditorialEquation`（`components/ui/editorial-equation.tsx` + `components/ui/editorial-equation.css`）是直接落在白纸上的无展板论文级行间数学公式组件，配套提供 `EquationTerm`、`EquationOperator` 与 `EquationFraction` 原子件，在 `/components#editorial-equation` 提供预览。

- `size`：`'default'`（默认 `16px`）或 `'lg'`（`20px`）。
- `number`：可选右侧论文公式编号（如 `"(1)"`），桌面端右对齐且不影响公式主体水平居中。
- `EquationFraction`：自动渲染居中分子、标准水平分数线与分母。

```tsx
import {
  EditorialEquation,
  EquationFraction,
  EquationOperator,
  EquationTerm,
} from '@/components/ui/editorial-equation';

<EditorialEquation number="(1)">
  <EquationTerm>通气余量</EquationTerm>
  <EquationOperator>=</EquationOperator>
  <EquationFraction
    numerator="300 Pa − 实测阻力"
    denominator="300 Pa − 100 Pa"
  />
  <EquationOperator>×</EquationOperator>
  <EquationTerm>100%</EquationTerm>
</EditorialEquation>;
```

## 作者划词标注（EditorialHighlighter）

`EditorialHighlightProvider` 与 `HighlightableText`（`components/blocks/editorial-highlighter.tsx` + `editorial-highlighter.css`）提供详情页作者重点标注能力，数据保存在 `lib/editorial-highlights.json`（随 Git 发布），核心逻辑位于 `lib/editorial-highlights.ts`，在 `/components#editorial-highlighter` 提供「开发态 / 生产态」双模式演示。

- **安全与权限边界**：`app/work/[slug]/page.tsx` 由服务端传入 `canEditHighlights={process.env.NODE_ENV === 'development'}`；本地落盘接口 `app/api/dev/editorial-highlights/route.ts` 在非 `development` 环境下强制返回 `404`。推送上线后编辑浮窗彻底隐藏，访客仅只读查看作者划好的重点。
- **两种样式**：柔和暖黄马克笔（`marker`）与博朗橙等距 SVG 波浪线（`wavy`）；开发态选中文字自动弹出暗色胶囊浮窗，点击已有划线可切换样式或清除。

## Coexist 图形标与开场动效

- `HookSidebar`（`components/ui/hook-sidebar.tsx`）：默认激活指示线色已由 `#FC4C01` 调整为 `var(--foreground)`，以符合全站纯黑白中性灰纪律；行项圆角收紧为 `rounded-sm`。
- `CoexistMark`（`components/ui/coexist-mark.tsx`）：从品牌 `.ai` 原稿无损提取的独立图形标，采用 `76.755 × 76.755` 正方形 `viewBox` 对齐真实外接圆心 `(38.3775, 38.3775)`，确保 `120°` 旋转零偏心，并导出 `COEXIST_MARK_GEOMETRY` 与 `COEXIST_MARK_PATHS` 供动效复用。默认 `fill="currentColor"`，传入 `title` 时输出 `role="img"`。
- `SiteHeader`（`components/blocks/site-header.tsx` + `site-header.css`）：全站极轻固定顶栏，在首页 `/` 全屏沉浸展厅与项目详情页 `/work/[slug]` 首屏大图上方呈透明叠图态（`data-tone="overlay"`，首页通过 `--home-stage-img` 随缩卡露白墙实时在纯白 `#ffffff` 与纯黑 `#000000` 间平滑反色，项目详情页滚过 `#project-hero` 后切为白底黑字）；其余页面常驻半透明白底黑字（`data-tone="solid"`）；独立原型页 `/work/[slug]/prototype`、打开页内原型沉浸覆盖层（`html[data-prototype-overlay='open']`）以及 `/lab` 标本全屏放大态（`.lab-scope--page[data-open='true']`）时自动隐藏。左侧为 `CoexistMark`（`20px`）与 `Xu Xianyu` 每 `6s` 柔和淡换（悬停/聚焦立即切换并暂停，开场落位后以图形标起步，在首页点击重置回首项）；右侧为 `文章 / 实验 / 关于` 与 `EN / 中` 切换。
- `SiteFooter`（`components/blocks/site-footer.tsx` + `site-footer.css`）：极浅灰（`#f4f4f4`）简洁页脚，包含 `coexist` 标识与宣言、导航与可一键复制的联系方式（GitHub / 小红书 / 电子邮件）以及版权行；传入 `reveal` 时通过 `position: sticky; bottom: 0; z-index: 1` 置于纯白主内容层之下，随页面滚动缓缓揭开（矮屏 `≤540px` 自动退回普通流）。
- `CoexistIntro`（`components/blocks/coexist-intro.tsx`，私有场景引擎见同目录 `coexist-intro-scene.ts`）：「三体 × 光圈」全屏开场动效（总时长 `4.22s`，由归一化进度确定性驱动，支持逐帧拖动与慢放），整段是一个连续的物理动作、没有停顿：① 宣言（`28px / 500`）逐字由 `9px` 墨晕模糊、轻微字距外扩收拢为清晰（DOM 逐字 span）；② `1.25s` 起按字符实际排版位置无缝切换为 Canvas 文字，逐粒剥落（被取走的位置同步擦除）为约 `1050–1500` 粒墨点，以零初速、带动量到达的坠落曲线沿逆时针旋臂汇入 3 个引力井，三条剥落前沿同时开始；③ 墨点累积为三颗墨体（半径随质量开方增长），呈等边三角形逆时针互绕并向内螺旋，角速度随半径收缩而加快（角动量）；彗尾用真实花瓣路径加圆锥渐隐呈现，随收拢长到完整尾部，于 `2.68s` 精确合成 `CoexistMark`（桌面 `72px` / 窄屏 `56px` / 工作台 `46px`），合形时仍在旋转；④ 旋转中的标志化作光圈：中心瞳孔张开露出真实首页（派发 reveal 让首页镜头回弹同步），标志以对数尺度放大到超出视口、自转随放大与摩擦衰减，三道白色沟槽如快门叶片扫出，花瓣由黑渐变为透明窗口；⑤ 三片花瓣在顶栏锚点以轻微回弹旋转合拢（暗调 Hero 为白、`solid` 顶栏为黑），同步淡入导航并零闪烁交接给真实 `SiteHeader`。Canvas / `Path2D` 不可用时降级为 DOM 淡入淡出。支持 `mode="fullscreen" | "contained"`、`previewDock`（工作台自包含镜像叠图顶栏）、`language`、`speed`、受控 `progress` 逐帧审视、点击/滚轮/触摸/`Escape` 跳过与 `prefers-reduced-motion`。在 `/components#coexist-mark` 与 `/components#coexist-intro` 提供交互预览。
- `CoexistBrandChrome`（`components/blocks/coexist-brand-chrome.tsx`）：挂载在 `app/layout.tsx` 的开场动效管理层，配合 `<head>` 中的 `coexist-intro-init` 同步防闪屏脚本与 `scrollbar-gutter: stable` 槽位预留，在直接打开或刷新首页 `/` 且 `SiteLanguageProvider` 完成本地语言恢复（`ready`）后挂载 `CoexistIntro`（避免首帧主句闪现错误语言），以 `visibility: hidden` 隐藏顶栏内层 `<CoexistMark>` 避免交接触发 CSS `opacity` 过渡，并通过 `--coexist-nav-opacity` 联动顶栏右侧导航淡入；结束时派发 `coexist-intro-settled` 启动顶栏 `6s` 淡换计时。从站内子页返回、浏览器前进/后退或开启 `prefers-reduced-motion` 时跳过。底部悬浮胶囊 `SiteQuickActions` 现仅保留在 `/work/[slug]` 交互项目原型页中。

## 实验标本显微镜（LabMicroscope）

- `LabMicroscope`（`components/blocks/lab-microscope.tsx` + `lab-microscope.css`）：实验栏目索引，已接入公开路由 `/lab`（`app/lab/page.tsx` → `app/lab/lab-page.tsx`），并在 `/components#lab-microscope` 保留工作台预览。作品像显微镜载玻片一样按纵深叠放，与首页（上下）、文章（左右）、关于（旋转）组成同一套「精密仪器」语言的第四个方向。
- 每块玻片就是作品本身的完整画面按比例缩小：`iframe` 始终按舞台全尺寸渲染再整体缩放，进入时直接放大到 1:1，不重新加载；语言切换通过 `postMessage` 同步，不会触发 `iframe` 重载。同一时间只运行最前面那一件作品，其余玻片只显示底色。
- 滚轮、上下拖动（带惯性吸附）或方向键调焦，复用 `lib/dial-sound.ts` 的刻度声；右侧调焦刻度读数（`Z 01.00`）对准时转为橙色，与文章、关于页一致。玻片下方是标本标签（编号、媒介、标题、系列、交互提示）。点击最前面的玻片、标签上的「进入」或 Enter 放大到全屏（页面模式下同步隐藏 `SiteHeader`）；角落保留「返回标本」和可收起标签，Esc 返回。窄屏隐藏调焦刻度。键盘与读屏通过视觉隐藏的 `tablist` 访问。
- 作品数据在 `lib/lab.ts`（`LAB_SPECIMENS`），静态文件在 `public/lab/<slug>/index.html`，统一加载 `public/lab/lab-bridge.js`：`?mode=preview` 时用「幽灵指针」循环演示交互（可选 `window.__labReset()` 重置作品），并通过 `portfolio-lab` 同源消息接收 `mode` / `reset` / `language`、回传 `ready` / `escape`。作品 HTML 不参与 Oxfmt。
- 已接入：`daxue`（大雪 · 二十四节气 21/24 · WebGL，已修正指针与扰动位置的偏差）、`frost-and-spring`（数字冰封与春日诗篇 · Canvas 2D，已改为 Retina 清晰并修正触摸坐标）。正式发布前需把 `three.min.js` r128 改为本地文件并登记许可证。
