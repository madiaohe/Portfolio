# 2026-12-23 Coexist 开场动效重做：「三体 × 光圈」

## 变更范围

- `components/blocks/coexist-intro.tsx`：重写播放逻辑；保留原组件 API 与
  `COEXIST_INTRO_*` 导出（时长改为 `4.22s`，阶段为宣言 / 凝聚 / 环绕 / 光圈 / 落位）。
- `components/blocks/coexist-intro-scene.ts`（新增）：确定性 Canvas 场景引擎，替代已删除的
  `coexist-intro-particles.ts`。
- `components/blocks/coexist-intro.css`：宣言改为逐字 span，取消段落 transform，
  以便逐字排版坐标与 Canvas 一一对应。
- `app/components/component-gallery.tsx`：工作台说明文案；`app/gallery-home.tsx`：注释。
- `docs/components.md`：`CoexistIntro` 条目。

## 执行命令

| 命令                               | 结果                                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                 | 通过                                                                                            |
| `npm run lint`                     | 29 个错误，均在本次未改动的文件中（`components/ui/*`、`lib/*` 原有问题）；本次改动的文件 0 错误 |
| `npx oxfmt --check <本次改动文件>` | 通过                                                                                            |
| `git diff --check`                 | 通过                                                                                            |
| `npm run build`                    | 通过                                                                                            |

## 浏览器检查（本地 dev，`http://localhost:3000`）

- `/components#coexist-intro`（1440×900）：用时间轴逐帧拖动检查 0–1000 全程，
  并以 10‰ 步长加密检查凝聚、环绕、合形、光圈阶段；切换到 DOM 宣言的前后无位移，
  合形瞬间与真实图形标一致，光圈张开后白色沟槽完整扫出视口。
- `/` 实时播放（1440×900 中文、390×844 英文）：宣言 → 凝聚 → 合形 → 光圈 → 顶栏落位，
  最终顶栏左上角图形标与右侧导航可见，首页可交互。
- 英文宣言 `Design for the Real World` 在工作台全程检查。
- 各轮控制台均无错误。

证据：

![凝聚与合形（工作台，290–680‰）](2026-12-23-coexist-intro/formation-frames.png)

![光圈张开与落位（工作台）](2026-12-23-coexist-intro/aperture-frames.png)

![窄屏实时播放（390×844）](2026-12-23-coexist-intro/mobile-live.png)

## 未验证项 / 已知问题

- 截图只能看单帧，看不出流畅度；60/120Hz 实机帧率和 Safari / Firefox 尚未实测
  （`createConicGradient` 不可用时彗尾会退化为硬边楔形裁切）。
- 低端移动设备的全屏 Canvas 性能尚未测量。
