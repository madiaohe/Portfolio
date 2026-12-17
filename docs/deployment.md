# 更新与部署说明

本仓库（`madiaohe/Portfolio`，**公开仓库**）的生产代码分支为 `codex/emil-minimal`（不要与 GitHub 旧默认分支 `main` 混淆）。保留这条分支的完整提交历史；其他本地分支无需删除或推送。

## 常见更新速查（人 & AI 共用）

| 想更新什么 | 在哪个仓库操作 | 标准发布动作 |
| --- | --- | --- |
| **`Filtra`（`/work/filtra`）的界面、交互或数据** | 独立私有仓库 `madiaohe/Filter`（勿改本仓库） | 平时改 `main`；确认上线时在 `Filter` 根目录运行 `./scripts/release.sh`（推送 `release` 分支触发自动同步） |
| **首页、文章、`/work/filtra/about` 说明页、样式或配置** | 本仓库（`codex/emil-minimal`） | 按 [验证规范](validation.md) 检查 → 明确 `git add` 相关文件 → `git push -u origin HEAD:refs/heads/codex/emil-minimal` |
| **仁博 / 施耐德原型快照** | 本仓库（`codex/emil-minimal`） | 先按 [原型接入规范](prototypes.md) 运行对应导入脚本，再按上一行推送 |

- 纯文档改动（不涉及页面代码或配置）可在提交信息末尾加 `[skip ci]`，避免触发重复构建与重启。
- 仅在用户明确要求同步或发布时推送 `codex/emil-minimal`；推送前务必保留用户未提交的无关改动。

## 禁止事项

- 禁止将 `Filtra` 的构建产物、源码或 `Filter` 的 `docs/` / `source/` 复制到本仓库。
- 禁止使用 `git push --all`、`git push --mirror` 或对 `codex/emil-minimal` 强制推送。
- 禁止通过 SSH 登录服务器直接手改 `/var/www/portfolio/` 或 `/var/www/filter/`（下次自动部署会直接覆盖）。
- 禁止提交私钥、密码、`.env*`、`.netlify/state.json` 或本机用户名路径，也禁止在聊天中打印私钥或 Secrets。

## 只推送当前分支

确认当前位于 `codex/emil-minimal`，提交需要发布的改动，然后执行：

```sh
git push -u origin HEAD:refs/heads/codex/emil-minimal
```

该命令只更新 GitHub 上的 `codex/emil-minimal`。不要使用 `git push --all` 或 `git push --mirror`。当前分支的祖先提交会随之上传，但不会创建其他本地分支对应的远程分支。

## 本地历史备份

在仓库外保存可恢复的 Git 备份：

```sh
git bundle create ../portfolio-history.bundle --all
git bundle verify ../portfolio-history.bundle
```

`git bundle` 包含已提交的历史和分支，不包含未提交文件。未提交改动需要单独保存或先提交。

恢复到另一个目录：

```sh
git clone ../portfolio-history.bundle ../portfolio-restored
git -C ../portfolio-restored branch -a
```

克隆后的其他分支可从 `origin/<分支名>` 恢复为本地分支。

## 腾讯云轻量应用服务器（主站 `xuxianyu.com`）

当前线上主域名为 `https://xuxianyu.com`（`www.xuxianyu.com` 308 跳转至主域名），托管于腾讯云中国香港轻量应用服务器（Ubuntu 24.04 LTS）：

- 反向代理与自动 HTTPS：Caddy（`/etc/caddy/Caddyfile`），自动签发并续期 Let's Encrypt 证书，开启 `zstd` / `gzip` 压缩，并设置 `X-Frame-Options: SAMEORIGIN`。
- 主站服务：`systemd` 服务 `portfolio` 以 `ubuntu` 用户运行 `vinext start -H 127.0.0.1 -p 3000`（`NODE_ENV=production`、`URL=https://xuxianyu.com`、`VINEXT_TRUST_PROXY=1`、`VINEXT_TRUSTED_HOSTS=xuxianyu.com,www.xuxianyu.com`）。
- 独立原型挂载：`/prototypes/filtra/*` 由 Caddy 直接从 `/var/www/filter/` 提供静态文件服务（`/assets/*` 长缓存，`index.html` `no-cache`）。
- 自动部署：
  - 主站：推送 `codex/emil-minimal` 触发 `.github/workflows/deploy.yml`，在 GitHub Actions 中执行类型检查与 `npm run build`，通过 `rsync` 同步 `dist/`、`public/` 与包清单到 `/var/www/portfolio/`（仅在 `package-lock.json` 变化时在服务器执行 `npm ci --omit=dev`），随后重启 `portfolio` 服务并做本地健康检查。
  - `Filtra` 原型：推送独立私有仓库 `madiaohe/Filter` 的 `release` 分支触发其 `.github/workflows/deploy.yml`，构建并同步静态产物到 `/var/www/filter/`，不影响本仓库。
- GitHub Actions 所需 Secrets（两仓库各自配置，严禁写入源码）：`DEPLOY_HOST`、`DEPLOY_USER`、`DEPLOY_SSH_KEY`、`DEPLOY_SSH_KNOWN_HOSTS`。

### 回滚与排错

- 线上出现问题时采用 **fix forward**：在 `codex/emil-minimal` 上提交修复或 `git revert <commit>` 后重新推送，不要手改服务器文件。
- 查看自动部署日志：
  ```sh
  gh run list --repo madiaohe/Portfolio --limit 5
  gh run view <run-id> --log-failed
  ```
- 如需排查服务器运行状态（使用本机管理 SSH 密钥连接）：
  ```sh
  sudo systemctl status portfolio caddy
  sudo journalctl -u portfolio -n 50 --no-pager
  ```

### 更换服务器 / 迁回大陆备案清单

1. 在新服务器安装 Node.js 22 LTS、Caddy 与 `rsync`，放通 `22` / `80` / `443` 端口，创建 `/var/www/portfolio`、`/var/www/filter`，并按上方配置 `portfolio.service` 与 `/etc/caddy/Caddyfile`（建议开启 TCP BBR 与适当 Swap）。
2. 在 `madiaohe/Portfolio` 与 `madiaohe/Filter` 两个仓库同步更新 4 个 GitHub Secrets（`DEPLOY_HOST`、`DEPLOY_USER`、`DEPLOY_SSH_KEY`、`DEPLOY_SSH_KNOWN_HOSTS`）。
3. 在两个仓库手动触发一次 `workflow_dispatch` 完成首次同步并确认 `127.0.0.1:3000` 健康。
4. 将 `xuxianyu.com`（`@` 与 `www`）的 DNS `A` 记录切至新 IP（若切中国大陆节点需先完成 ICP 备案），待 Caddy 自动签发 HTTPS 证书后验收。

## Netlify（备用部署）

本项目使用 Vinext、React 和 Vite，有服务端路由及 `/api/notion-mention-link`，通过 Nitro 的 Netlify 适配器部署。

- GitHub 仓库：`madiaohe/Portfolio`
- Production branch：`codex/emil-minimal`
- Build command：`npm run build:netlify`
- Publish directory：`dist`
- Node.js：22
- Branch deploys：关闭；只发布生产分支。

构建配置保存在根目录的 `netlify.toml`。本地预先验证：

```sh
npm ci
npm run build:netlify
```

常规开发继续使用 `npm run dev`；普通 Node 服务构建继续使用 `npm run build` 和 `npm start`。

连接 GitHub 后，推送到生产分支即可触发 Netlify 自动构建和发布。旧的 GitHub `main` 分支不会因为推送当前分支而改变。

参考：[Vinext 多平台部署](https://github.com/cloudflare/vinext#other-platforms-via-nitro)、[Nitro Netlify 适配器](https://nitro.build/deploy/providers/netlify)、[Netlify 生产部署](https://docs.netlify.com/deploy/deploy-types/production-deploy/)。
