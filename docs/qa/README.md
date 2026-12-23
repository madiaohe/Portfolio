# QA 记录索引

执行标准见 [验证规范](../validation.md)。新的验证记录按
`YYYY-MM-DD-<主题>.md` 命名，并在这里登记链接、验证范围和结果。

## 本次验证

- [2026-12-23 Coexist 开场动效重做（三体 × 光圈）](2026-12-23-coexist-intro.md)：
  逐帧 + 实时播放、桌面/窄屏、中英文检查，类型检查与构建通过；Safari/Firefox 与实机帧率待测。

- [2026-12-16 滤盾（Filtra）接入与腾讯云自动部署](2026-12-16-filtra-and-tencent-deploy.md)：
  `Filter` 独立私有仓库与 `release` 自动部署、腾讯云香港节点 + Caddy HTTPS 上线 `xuxianyu.com`、`/work/filtra` 四端原型嵌入、线上路由/响应头与桌面/窄屏浏览器验收通过。

- [2026-12-03 施耐德 HMI 交互原型接入](2026-12-03-schneider-electric-prototype.md)：
  6 档分辨率控制台、只读快照导入、画板外层阴影对齐、深浅主题/中英文、窄屏与本地生产路由检查通过。

- [2026-11-20 仁博新版原型接入](2026-11-20-renbo-redesign.md)记录来源分支、浏览器交互与本地生产检查。

- [2026-11-05 Markdown 文章接入](2026-11-05-markdown-writing.md)：Obsidian 文章、
  Markdown 排版、章节目录、窄屏表格、中英文主题及本地生产路由检查通过。

- [2026-11-04 交互项目模板](2026-11-04-project-template.md)：仁博迁移、配置化面板、
  自定义场景/仅重置示例、类型构建与生产路由检查通过。

- [2026-11-04 控制面板布局与按钮定位](2026-11-04-project-controls-layout.md)：右侧展开、
  场景卡片、焦点返回及窄屏避让检查通过，替代此前上方居中面板。

- [2026-11-04 原型画板外层阴影](2026-11-04-prototype-shadow.md)：阴影移至父页，
  桌面、窄屏、横屏对齐及交互检查通过，消除 iframe 边缘裁切。

- [2026-11-04 项目视图文字 Tabs](2026-11-04-project-view-tabs.md)：文字切换、选中状态、
  键盘、状态保留与窄屏两行布局检查通过，替代原图标切换。

- [2026-11-04 原型控制台并入工具条](2026-11-04-integrated-prototype-controls.md)：
  六动作工具条、场景面板、焦点返回与窄屏触屏检查通过，移除右下角入口。

- [2026-11-04 工具条与悬浮提示](2026-11-04-project-toolbar-tooltips.md)：五动作集中排列，
  悬浮/键盘提示与 320px 触屏检查通过，替代前版五动作扇区。

- [2026-11-04 项目悬浮控制台](2026-11-04-project-console.md)：五动作切换、场景面板、
  中英文/主题、键盘及 320px 触屏检查通过；替代初次接入的顶部工具栏。

- [2026-11-04 仁博原型接入](2026-11-04-renbo-prototype.md)：交互、双入口、
  状态保留、窄屏与本地生产路由检查通过；全量 lint 有既存问题。

## 历史记录

- [历史设计与交互 QA](legacy-design-qa.md)：原根目录 `design-qa.md`，
  保留早期验证过程与限制，仅供追溯，不表示当前版本已通过检查。

- [早期站点结构分析](history/structure-review/report.md)与[写作详情分析](history/writing-review/report.md)
- [首页间距审阅](history/benji-spacing-audit-20260911/report.md)与[组件接入 QA](history/component-kit/report.md)

历史记录里的源码和标为 `output/` 或 `artifacts/` 的路径均相对仓库根目录。两处目录用于本地验证，部分截图只存在于当时的工作环境。随仓库保存的早期截图位于 `docs/qa/history/`。
