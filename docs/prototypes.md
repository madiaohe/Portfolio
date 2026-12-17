# 可交互项目与项目说明

首页仍从 `lib/projects.ts` 经 `lib/reference-home.ts` 派生入口。
新项目使用 [交互项目模板](project-template.md) 的 `createInteractiveProject()`。
已发布项目可配置 `prototype: { src, width, height, controls? }`；原型能力与发布状态独立。

## 路由与状态

- `/work/[slug]`：配置原型时展示交互体验；未配置时继续使用原有详情模版。
- `/work/[slug]/about`：仅对有原型的项目开放，复用现有 Detail / Showcase 说明。
- 原型页和说明页共用 `app/work/[slug]/layout.tsx` 中的客户端运行容器。
  站内切换时保留 iframe；说明页隐藏原型并移出焦点顺序，返回后继续操作。
  两个视图由共享布局提供，页内切换使用项目专属 History API 导航；
  修改键点击保留原生链接，直接加载两个 URL 均由服务端校验项目。
  这是针对当前 Vinext 生产构建中 Link/RSC 导航错误的局部兼容，未替换全站路由。
- 说明页的返回入口使用客户端导航；其他详情保留原生跨路由导航。
  `ArticleDirectory`、`DetailPage` 和 `ShowcasePage` 的 `clientBackNavigation`
  为此提供可选开关，默认关闭。
- 重新开始重建 iframe，重置原型业务状态；整页刷新、离开项目再进入也会重置。
  同一项目内的浏览器前进/后退保留 iframe；跨项目或重新载入不承诺恢复完整演示状态。
- `/components` 的开发环境限制保持不变。未知、草稿和外链项目不提供原型详情。

运行容器是页面专属实现，位于 `app/work/[slug]/project-experience.tsx`。
原型视图只展示设备画布，不额外显示站点标题、顶部导航或工具栏。
原型与说明的切换、返回首页集中在现有底部 `SiteQuickActions` 悬浮控制台中，
原有语言、AI 输入和主题动作继续保留。操作使用单一水平胶囊工具条，
按「返回｜语言、明暗｜输入｜原型/说明 tabs｜控制器」分组，组间有分割线，
分割线两侧统一留 8px。项目页默认显示工具条，不再提供底部启动按钮；
展开 AI 输入后，Escape 返回常显工具条。
项目视图采用文字 tabs，中文为「交互 / 说明」，英文为「Demo / Notes」，当前视图以选中背景突出；
左右方向键可切换。窄屏将项目组移至第二行，场景面板根据整条工具条边界避让。
按钮悬浮/键盘聚焦时显示站内 Tooltip。项目页使用 `SiteQuickActions` 的
`project` 参数提供当前视图与切换回调；全站实例在此页面隐藏，避免出现重复控制台。

启用控制台的项目在原型视图工具条末尾提供「原型控制台」。共享的 `components/blocks/project-controls.tsx`
复用 `usePopoverPortalPosition` 测量按钮和面板；默认在按钮右侧展开，间隔 16px，
底部与按钮对齐。右侧空间不足时移到整条工具条上方，保持 16px 间隔和视口留白；
窗口尺寸、内容高度变化时重新定位，短屏限制面板高度并允许内部滚动。
面板采用非模态 dialog（顶栏与底部固定、中间区域可滚动）：标题与关闭动作、可选的终端 2 列网格、可配置的场景单选卡片、分辨率单选网格、
重新开始及可选演示密码分组展示。点击卡片或方向键直接切换终端、场景或分辨率。
选项清单可静态配置在 `prototype.controls`，也可由同源 `iframe` 在握手时通过 `controls` 消息动态上报，并通过 `state` 消息反向同步当前激活项；
`autoStartScenario: false` 用于禁止首次握手自动触发第一个场景，`resetMode: 'message'` 用于原地发送 `reset` 消息清空原型内部快照而不重建 `iframe`。
省略 `controls` 字段时只提供重置，设为 `false` 时省略控制台入口和面板。
不再提供右下角独立入口。面板打开时工具条保持可见，聚焦当前选中的场景；
关闭按钮或 Escape 返回控制台按钮，点击面板外或切换说明页时收起。
说明页隐藏此动作，保留其余五项操作。原型画布预留底部控制空间，说明页仍使用原有排版，
侧栏不重复提供视图切换入口。页面外层使用站点语义 token，设备内部保留产品视觉。

## 第一个接入：仁博智能油雾过滤

- 项目 slug：`renbo-oil-mist`。
- 原型入口：`public/prototypes/renbo-oil-mist/index.html`。
- 原始开发仓库名称：`20261019无锡仁博智能油雾过滤`，仍在原位置独立维护。
- `vendor/` 是只读运行快照，保留原 HTML、CSS、JavaScript、图片及随资源提供的许可证。
- `snapshot.json` 记录来源分支、提交、原型目录是否有未提交改动，以及各文件 SHA-256。
- 作品集只导入运行所需文件，不导入原仓库的客户资料、PDF、会议记录或临时截图。
- `portfolio.js` / `portfolio.css` 是接入适配层，原设备业务实现不在作品集中手改。
- 导入脚本生成 `runtime.js`，按实际容器高度缩放，避免短视口裁切。旧版若有窗口 focus
  尺寸重算监听，会在嵌入版本里移除。窗口 resize 和会话校验照常运行。
  原始 `vendor/app.js` 保持完整。

更新快照时，先确认原开发仓库检出目标分支，再在作品集根目录执行：

```sh
node scripts/import-renbo-prototype.mjs '/path/to/20261019无锡仁博智能油雾过滤'
```

脚本从原开发仓库的当前工作树读取 `prototype/` 的运行文件和资源，重新生成 `vendor/`、
带适配层的入口及来源清单。源码仓库只读。更新后检查差异并重新验证，再明确选择需要提交的文件。
生成的原始快照从 Oxlint / Oxfmt 中排除，接入适配层和导入脚本仍执行检查。

## 第二个接入：施耐德 HMI

- 项目 slug：`schneider-electric`。
- 原型入口：`public/prototypes/schneider-electric/index.html`。
- 原始开发仓库名称：`Schneider Electric`（React + Vite + Tailwind CSS + Zustand），仍在原位置独立维护。
- 原型通过底部「原型控制台」提供 6 档固定硬件分辨率切换（`1920 × 1080`、`1366 × 768`、`1280 × 800`、`1024 × 600`、`800 × 480`、`480 × 272`）与「重新开始」，默认以 `1920 × 1080` 进入并按容器等比缩放（Fit），不展示原仓库顶部调试栏及其他模拟开关。
- 说明页 `/work/schneider-electric/about` 保留项目 Logo 与元信息，采用精炼的文字章节聚焦 6 档分辨率 / 5 级密度设计系统、信息架构与防误操作、体验路径与演示范围（不再展示旧版截图画廊）。

更新快照时，确认源仓库检出目标分支且已安装依赖，在作品集根目录执行：

```sh
node scripts/import-schneider-prototype.mjs '/path/to/Schneider Electric'
```

脚本以只读方式将构建输入复制到临时目录，自动修正 `/assets/` 相对路径、注入 `portfolio-prototype` 通信桥接并执行 `vite build --base=./`，最后输出静态产物到 `public/prototypes/schneider-electric/vendor/`，生成带 `<base href="./vendor/" />` 与 `../portfolio.css` 的入口及 `snapshot.json`。源仓库保持零改动。

## 第三个接入：滤盾（Filtra）

- 项目 slug：`filtra`（替代早期草稿占位 `filter-cartridge-lifecycle`）。
- 原型入口：`/prototypes/filtra/index.html?embed=portfolio`（`iframe` `allow` 扩展为 `fullscreen; camera`，用于人脸识别演示；`controls: { autoStartScenario: false, resetMode: 'message' }`，启用底部工具栏右侧「原型控制台」）。
- 原始开发仓库：独立私有仓库 `madiaohe/Filter`（`prototype/` 为 React 19 + Vite 8 + Tailwind CSS 4 + TypeScript 7 纯前端应用，Hash 路由四端合一）。
- **持续迭代机制（不提交静态快照到本仓库）**：
  - 与已定稿的仁博、施耐德不同，`Filter` 会持续迭代，静态产物不放入 `public/prototypes/filtra/`，避免反复提交构建产物导致本仓库膨胀。
  - 嵌入适配直接内置在 `Filter` 源码中（`TaskView.tsx` 仅将 `?preview=1` 视为缩略图预览；`portfolioBridge.ts` 握手时上报 4 端与精选 6 个双语场景清单，接收 `terminal` / `scenario` / `reset` / `language` / `background` 并反向同步 `state`；嵌入态隐藏完整 `ControlBar`、全屏任务视图及各端重复的四端视图按钮，服务站改用极简 `EmbeddedCaption` 提示条；服务站端默认暗色）。
  - 4 端与场景清单唯一维护在 `Filter` 源码中，后续增删或调整场景文案只需在 `Filter` 发布 `release`，无需修改本仓库。
  - 线上（`xuxianyu.com`）由 Caddy 将 `/prototypes/filtra/*` 直接映射到服务器目录 `/var/www/filter/`，保持严格同源（含 `postMessage` 与 `BroadcastChannel`）。
  - 本地 `npm run dev` 时，`vite.config.ts` 默认将 `/prototypes/filtra` 代理到 `https://xuxianyu.com`；如需联调本地 `Filter`，在 `Filter/prototype` 运行 `npx vite --base=/prototypes/filtra/`，再以 `FILTER_PROXY_TARGET=http://127.0.0.1:5173 npm run dev` 启动本站。
  - Netlify 备用站点通过 `netlify.toml` 将 `/prototypes/filtra/*` 反向代理至 `https://xuxianyu.com/prototypes/filtra/:splat`。

更新线上 `Filtra` 原型时，日常开发留在 `Filter` 的 `main` 分支；确认对外发布后，将 `main` 合并到 `release` 并推送，`Filter` 仓库的 GitHub Actions（`.github/workflows/deploy.yml`）会自动执行 `npm run build:portfolio` 并同步至服务器 `/var/www/filter/`，无需改动或重构建本仓库。

## 体验与通信

仁博初始场景为运行报警，刷新页面回到同一场景。项目省略作品集原型控制台，
通过设备界面体验启停、报警和设置。原型固定 800 × 480，根据容器等比缩放。
原开发版本的预览控制器和独立配色预览仅用于原仓库评审。

父页和适配层使用 `portfolio-prototype` 消息通道，只接受同源且来自预期窗口的消息。
`initialize` / `ready` 完成加载握手，`controls` 与 `state` 支持原型动态上报控制器清单及反向同步选中态，`language` 同步中英文，`terminal` 切换多端视图，`scenario` 切换有限场景，
`resolution` 切换预设分辨率，`reset` 支持原地重置持久化状态；
`background` 同步站点语义背景色以消除 iframe 的默认白色画布，设备内部配色不变。
每个 iframe 首次握手时默认应用配置的第一个场景（`autoStartScenario: false` 时除外）和分辨率，语言和视图切换不重复应用。
原型内仍可独立切换中英日语言。
网站深浅主题只影响体验容器，保留设备界面自身配色。

画板外部阴影由作品集页面绘制，避免被 iframe 视口裁切。适配层保留原型原有的
阴影与圆角样式，通过适配 CSS 的 `!important` 关闭内部画板阴影，覆盖原型 resize
每次写入的行内阴影；通过 `artboard` 消息上报实际位置、尺寸与样式；
ResizeObserver、窗口缩放和加载握手触发更新。父页校验消息来源和数值后，
在 iframe 上方绘制透明且不接收指针事件的阴影层，保持画板尺寸与设备操作不变。
重启清理旧阴影，说明页随体验容器一起隐藏。

访客可以操作启停、报警和参数设置。用户参数可直接进入，高级参数的演示密码为 `8888`。
这只是本地模拟，不连接设备或生产服务；参数、权限和设备联锁不代表已完成工程验证。

## 验证

运行类型检查、相关 lint 和生产构建。浏览器检查首页进入、启停、报警、登录与参数、
说明切换状态保留、窄屏与横屏、中英文与深浅主题。启用控制台的项目同时检查场景、
重新开始和场景面板的键盘操作。
检查生产环境的页面直达、静态资源、未知 slug 和 `/components` 404。
实际验证结果登记到 [QA 索引](qa/README.md)。
