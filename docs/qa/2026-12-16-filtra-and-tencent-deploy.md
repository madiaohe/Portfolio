# 2026-12-16 滤盾（Filtra）接入与腾讯云自动部署 QA

- **日期**：2026-12-16
- **变更范围**：
  - 独立私有仓库 `madiaohe/Filter`（提交 `99c4869`，`main` 与 `release` 分支）：移除未引用的 `prototype/public/wasm/`、`prototype/public/models/` 及 `@mediapipe/tasks-vision`；在 `TaskView.tsx` 仅将 `?preview=1` 视为缩略图预览并新增 `isPortfolioEmbed()`；新增 `portfolioBridge.ts` 接入同源 `portfolio-prototype` 通信（`ready` / `background` / `language` / `escape`）；嵌入态 `StationShell` 默认收起 `ControlBar` 并透明化外层底色；新增 `build:portfolio` 与 `release` 分支自动部署工作流 `.github/workflows/deploy.yml`。
  - 本仓库 `madiaohe/Portfolio`（提交 `4283f26`，`codex/emil-minimal`）：`lib/projects.ts` 新增 `filtra` 交互项目（替代原草稿 `filter-cartridge-lifecycle`）并补充 `ProjectPrototype.allow`；`app/work/[slug]/project-experience.tsx` 透传 `allow`；`lib/site-metadata.ts` 默认 `SITE_URL` 切换为 `https://xuxianyu.com`；`vite.config.ts` 添加本地开发 `/prototypes/filtra` 代理；`netlify.toml` 添加 schema 与 `/prototypes/filtra/*` 备用反向代理；新增 `.github/workflows/deploy.yml`；同步更新 `docs/prototypes.md` 与 `docs/deployment.md`。保留用户未提交的 `public/media/shaanxibeiren-hmi/logo.png`。
  - 腾讯云中国香港轻量应用服务器（Ubuntu 24.04.4 LTS，`x86_64`）：安装 Caddy 2.6.2（自动 HTTPS、zstd/gzip、`SAMEORIGIN`、`/prototypes/filtra/*` 映射至 `/var/www/filter/`）、Node.js 22.24.0、启用 TCP BBR、配置 `portfolio.service`（绑定 `127.0.0.1:3000`，`NODE_ENV=production`、`VINEXT_TRUST_PROXY=1`、`VINEXT_TRUSTED_HOSTS=xuxianyu.com,www.xuxianyu.com`）与专用 CI 部署密钥，删除临时 `/var/www/test`。

## 本地与 CI 命令及结果

| 检查项 | 命令 / 触发 | 实际结果 |
| --- | --- | --- |
| `Filter` 类型检查与构建 | `npm run build:portfolio`（`tsc -b && vite build --base=./`） | 通过（383ms）；`dist/` 由 42 MB 降至 4.8 MB（JS gzip 约 841 KB） |
| `portfolio` 格式化 | `npx oxfmt --write lib/site-metadata.ts lib/projects.ts 'app/work/[slug]/project-experience.tsx' vite.config.ts` | 通过（4 文件） |
| `portfolio` 类型检查 | `npx tsc --noEmit` | 通过（0 错误） |
| `portfolio` 本次改动 lint | `npx oxlint lib/site-metadata.ts lib/projects.ts 'app/work/[slug]/project-experience.tsx' vite.config.ts` | 通过（0 warnings，0 errors） |
| `portfolio` 全量 lint | `npm run lint` | 0 warnings，29 errors（均为未改动文件的既存问题，如 `components/ui/message/`、`components/ui/button/`） |
| `portfolio` 常规构建 | `npm run build` | 通过 |
| `portfolio` Netlify 构建 | `npm run build:netlify` | 通过（3.70s） |
| 补丁空白检查 | `git diff --check` | 通过 |
| `Filter` GitHub Actions | 推送 `release`（run `49830494885`） | 通过（27s） |
| `Portfolio` GitHub Actions | 推送 `codex/emil-minimal`（run `49830491029`） | 通过（1m10s，含首次 `npm ci --omit=dev` 与 `127.0.0.1:3000` 健康检查） |

## 真实线上验证（`https://xuxianyu.com`）

### HTTP 路由与响应头（`curl --resolve`）

- `200`：`/`、`/work/filtra`、`/work/filtra/about`、`/work/schneider-electric`、`/work/renbo-oil-mist`、`/prototypes/filtra/`、`/prototypes/filtra/index.html`
- `308`：`/prototypes/filtra` → `/prototypes/filtra/`、`https://www.xuxianyu.com/` → `https://xuxianyu.com/`、`http://43.154.248.213/` → `https://xuxianyu.com/`
- `404`：`/work/filter-cartridge-lifecycle`、`/work/does-not-exist`、`/components`
- `422`：`/api/notion-mention-link?url=http://127.0.0.1`（SSRF 拦截生效）
- `/prototypes/filtra/assets/index-CGVhLC3X.js`：`HTTP/2 200`、`content-encoding: gzip`、`cache-control: public, max-age=31536000, immutable`、`x-frame-options: SAMEORIGIN`、`x-robots-tag: noindex`
- `/prototypes/filtra/index.html`：`HTTP/2 200`、`cache-control: no-cache`、`x-frame-options: SAMEORIGIN`、`x-robots-tag: noindex`
- 首页 HTML `canonical` 与 `og:url` 均为 `https://xuxianyu.com`

### 浏览器验证

- 访问来源：`https://xuxianyu.com`（无拦截来源），覆盖桌面 `1440 × 900` 与窄屏 `390 × 844`。
- 验证通过项：首页首个项目为滤盾（Filtra）；`/work/filtra` `iframe` 正常加载服务站 1 号站（0 控制台错误、0 失败请求），内置 `ControlBar` 默认收起且与底部站内工具条无重叠；点击「四端任务视图」可打开 2×2 预览并切换至管理控制台；切换「说明 / 交互」后 `iframe` 仍停留在管理控制台（状态保留）；中英文与深浅主题切换正常、外层底色无白边闪烁；`/work/schneider-electric` 正常加载、`/components` 返回 404；窄屏 `390 × 844` 下底部两行工具条与收起胶囊留有间距无遮挡。
- 宿主机最终证据截图位于本次会话产物目录（未纳入仓库）：`browser_evidence/438ae760-3348-46fa-b2e1-91664c8fcce2/final_step_23.png`。

## 未验证项与已知说明

- 本机开发代理（`npm run dev` + `FILTER_PROXY_TARGET`）与 Netlify 备用站点的 `/prototypes/filtra/*` 代理转发本次未单独在浏览器中实测。
- 摄像头 `getUserMedia` 需在真实带摄像头且用户手动授权的浏览器中验证；`iframe` 已配置 `allow="fullscreen; camera"`。
- `Filter` 自身的待机屏文案等部分界面目前仍以中文为主，站点中英文切换会同步更新工具条、`/work/filtra/about` 说明页与 `Filter` 的 `StationPrefsProvider` 语种状态。
