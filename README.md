# SimpUI · 设计风格图鉴

[在线图谱](https://timeree.github.io/simpui/) · [GitHub 仓库](https://github.com/Timeree/simpui)

先选风格，再看组件。按 **平台设计**、**产品设计系统**、**视觉流派** 收录 31 种风格，共 368 个互动示例：310 个风格样例、49 项通用技法和 9 个完整应用视图。

在风格页试玩导航、控件、视图、反馈和动效，再查看实现技法、设计令牌和底层细节。用「风格对照」并排试用同类交互，或按中英文名称搜索。

示例为独立创作，非官方复刻。设计系统的规范以各风格链接的原始文档为准。

## 本地运行

原生 HTML、CSS、JavaScript，无需安装依赖或构建。在仓库根目录用 Python 3 启动静态服务器：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。如果装了 npm，`npm start` 是同一条命令的简写，仍需要 Python 3。

本地静态校验用 `node scripts/validate.mjs`（或 `npm run validate`），无需安装包。详见[校验说明](docs/validation.md)。

## 数据与资源

| 路径 | 用途 |
| --- | --- |
| `index.html`、`styles.css`、`app.js` | 导览、搜索和详情界面 |
| `styles/platform.js`、`styles/platform.css` | 平台设计（`platform`） |
| `styles/systems.js`、`styles/systems.css` | 产品设计系统（`system`） |
| `styles/visual.js`、`styles/visual.css` | 视觉流派（`visual`） |
| `styles/foundations.js`、`styles/foundations.css` | 字阶、密度、层级和交互状态（`window.SIMPUI_FOUNDATION_SAMPLES`） |
| `style-lab.js`、`style-lab.css` | 共用的预览、交互样例、风格对照与设计令牌 |
| `catalog.js` | 独立的通用技法（`window.SIMPUI_CATALOG`） |
| `views.js`、`views.css` | 可操作的完整应用视图（`window.SIMPUI_VIEW_CATALOG`） |
| `assets/`、`favicon.svg`、`manifest.webmanifest` | 公开资源、站点图标与清单 |

## 新增风格

数据包把风格对象注册到 `window.SIMPUI_STYLE_PACKS`。选定风格所属分组，在对应的 JS 和 CSS 中成对修改。`id` 必须全站唯一（小写连字符）；平台或品牌设计系统应注明 `source: { label, url }`，并链接到原始规范。

例如，在 `styles/visual.js` 的风格数组中加入：

```js
{
  id: 'editorial-grid-study',
  group: 'visual',
  name: 'Editorial Grid Study',
  nameZh: '编辑网格习作',
  summaryZh: '用网格对齐和纸面层次来组织信息。',
  traits: [
    ['结构', '导航、标题和卡片沿共同网格对齐'],
    ['材质', '纸白表面搭配细分隔线'],
    ['控件', '下划线标出当前页签'],
    ['动效', '以短淡入提示状态更新'],
  ],
  patterns: {
    navigation: {
      variant: 'underline', name: 'Underlined Tabs', nameZh: '下划线标签页',
      techniqueZh: '用底部线条标记选中项，另保留清楚的键盘焦点样式。',
    },
    controls: {
      variant: 'checkbox', name: 'Checkbox', nameZh: '复选框',
      techniqueZh: '让文本标签和复选框一起构成点击区。',
    },
    surface: {
      variant: 'grid', name: 'Editorial Grid', nameZh: '编辑网格',
      techniqueZh: '用一致的列宽与间距建立阅读节奏。',
    },
    feedback: {
      variant: 'inline', name: 'Inline Feedback', nameZh: '行内反馈',
      techniqueZh: '在触发区域内提示结果，不挪动键盘焦点。',
    },
    motion: {
      variant: 'fade', name: 'Opacity Fade', nameZh: '透明度渐变',
      techniqueZh: '用透明度渐变区分起止状态；减少动态效果时直接显示结果。',
    },
  },
},
```

在 `styles/visual.css` 以同一个 `id` 设置 CSS 令牌。设计令牌和底层细节由共享样例生成，不需为每个风格重复定义。

```css
.style-lab[data-style="editorial-grid-study"] {
  color-scheme: light;
  --sl-canvas: #f0eee7;
  --sl-surface: #fffdf6;
  --sl-ink: #232329;
  --sl-muted: #595756;
  --sl-accent: #23395a;
  --sl-on-accent: #fff;
  --sl-tint: #e6ebf0;
  --sl-on-tint: #253953;
  --sl-line: #77736d;
  --sl-radius: 2px;
  --sl-control: 2px;
  --sl-shadow: none;
  --sl-font: Georgia, ui-serif, serif;
  --sl-weight: 600;
  --sl-gap: 12px;
  --sl-duration: 160ms;
  --sl-ease: ease-out;
}
```

刷新后，检查新风格是否可搜索，五类交互、令牌与对照是否正常。公开资源放在 `assets/`，使用相对路径引用。

## 无障碍

用 `Tab` / `Shift+Tab` 移动焦点，`Enter` 打开链接，`Enter` 或 `Space` 操作按钮。图谱响应系统的「减少动态效果」（`prefers-reduced-motion`），弱化或跳过非必要动效，保留操作反馈。提交前参照[无障碍检查清单](docs/accessibility.md)，用键盘在浅色、深色和减少动态效果模式下试用。

## GitHub Pages

推送到 `main` 会自动部署到 [timeree.github.io/simpui/](https://timeree.github.io/simpui/)。如需部署分叉副本，在 **Settings → Pages** 将来源设为 **GitHub Actions**，再对 `main` 运行 **Deploy to GitHub Pages** 工作流。

CI 先校验源码、图谱数据和资源引用，再核对待发布文件。工作流只打包站点入口、脚本和样式（含 `style-lab.*`、`views.*`）、`styles/`、`assets/`、图标和清单，不上传 `.git` 或 `scratch/`。拉取请求只校验，不部署。部署无需构建；使用相对资源路径以支持 `/simpui/` 子路径。
