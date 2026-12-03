# 2026-12-03 施耐德 HMI 交互原型接入验证

- **日期**：2026-12-03
- **来源仓库**：`Schneider Electric`（分支 `main`，提交 `68a6bb58e735cded1e16129b87a3e6ac66ed71ac`，工作树干净）
- **变更范围**：
  - 扩展共享原型控制台 `components/blocks/project-controls.tsx` / `project-controls.css`、`lib/projects.ts` 与运行容器 `app/work/[slug]/project-experience.tsx` 支持 `resolutions` 预设切换
  - 新增只读导入构建脚本 `scripts/import-schneider-prototype.mjs` 并生成静态快照 `public/prototypes/schneider-electric/`（含 `vendor/`、`index.html`、`portfolio.css`、`snapshot.json`）
  - 将 `lib/projects.ts` 中的 `schneider-electric` 升级为 `createInteractiveProject()` 正式发布，配置 6 档固定硬件分辨率（`1920 × 1080` 至 `480 × 272`，不含 `Adaptive` 与其余模拟控制），保留原有位置、日期、Logo、10 张画廊与章节，补充体验路径与演示范围
  - 同步组件工作台 `app/components/component-gallery.tsx` 及文档 `docs/prototypes.md`、`docs/project-template.md`、`docs/components.md`

## 执行命令与结果

| 命令 | 结果 |
| --- | --- |
| `node scripts/import-schneider-prototype.mjs '/Users/xianyu/Workspace/IDEA/Schneider Electric'` | 通过，构建并导入 44 个产物文件；源仓库 `git status` 保持干净 |
| `npx tsc --noEmit` | 通过（0 错误） |
| `npx oxlint lib/projects.ts components/blocks/project-controls.tsx app/work/[slug]/project-experience.tsx app/components/component-gallery.tsx scripts/import-schneider-prototype.mjs` | 通过（0 警告，0 错误）；全量 `npm run lint` 仍存在仓库既存旧组件报错（29 处，非本次引入） |
| `npx oxfmt --check`（本次修改文件） | 通过 |
| `npm run build` | 通过（Vinext 5 阶段生产构建完成） |
| `git diff --check` | 通过 |

## 浏览器与本地生产验证

在本地生产服务 `npx vinext start -p 3100`（`http://127.0.0.1:3100`）上验证：

1. **首页与路由**：首页 Projects 列表底部「施耐德 / Schneider Electric」（`2025-03`）为已发布可点击条目，点击进入 `/work/schneider-electric`；直达 `/work/schneider-electric/about` 返回 HTTP 200；未知 slug `/work/unknown-slug` 与生产环境 `/components` 均返回 HTTP 404。
2. **原型渲染与通信**：`/work/schneider-electric` 加载 0 控制台报错、0 静态资源 404；隐藏原仓库顶部调试栏与右下角恢复按钮；外层 `.project-experience__artboard-shadow` 在初始加载（`1440×900`）、窗口缩放（`1024×768` ↔ `1440×900`、`390×844`）及切换分辨率时与画板坐标尺寸完全对齐。
3. **分辨率控制台**：面板仅包含 6 档固定分辨率单选网格与「重新开始」，支持键盘与 `Escape` 关闭；切换 `1024 × 600`（`medium`）与 `480 × 272`（`compact`）实时更新布局密度与外层阴影；点击「重新开始」恢复初始 `1920 × 1080` 离线配置主页。
4. **状态保留、主题、亮度与语言**：默认亮度为 `100%` 且不施加暗化滤镜（`System → Brightness` 显示 `100%`）；在原型内进入子页并切换设备内部日/夜模式后，切到「说明 / Notes」再切回「交互 / Demo」完整保留 iframe 状态；站点深浅主题切换平滑同步外部画布背景色（无白边），站点中英文切换同步顶栏/侧栏文案且不触发未保存弹窗。
5. **窄屏适配**：`390×844` 视口下画板完整缩放无溢出，原型控制台自动避让至工具条上方且完全在视口内。

## 未验证项

- 本次仅验证本地生产构建（`vinext build` + `vinext start`），未推送远端或执行线上 Netlify 部署验证。
