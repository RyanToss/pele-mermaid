# Pele Mermaid 渲染器

独立的浏览器工具。用 [Pele](https://pele.run/) 实时渲染 Mermaid 源码，支持直接粘贴 Mermaid 代码或 Markdown 中的 Mermaid 代码块。渲染与导出都在浏览器内完成。

## 本地运行

需要 Node.js 20.19+ 或 22.12+。

```sh
npm ci
npm run dev
```

使用终端输出的本地地址打开工具。初始示例是由四个状态组成的中文状态图。预览支持缩放与滚动，图表样式可切换为简洁、柔和配色或深色。SVG 和 PNG 下载使用完整图表与所选样式，PNG 默认以原始尺寸的两倍导出。

## 构建

```sh
npm run build
npm run preview
```

构建产物位于 `dist/`，可由静态文件服务器托管。

## 调整图表布局

常见 UML 图、流程图和 ER 图采用各自的默认间距。流程图和状态图默认使用直角折线。图表仍遵循源码中的布局方向、分组、样式和渲染器支持的配置。复杂图可以用 `direction`、`subgraph` 或 `namespace` 组织层级，也可以通过 Mermaid frontmatter 覆盖相应图型的默认间距。

流程图可用 `==>` 强调主路径，用 `-.->` 区分次要关系；类图可使用依赖线 `..>`。需要用色彩标记类别时，可在支持 `classDef` 的图型中引用 `var(--pele-accent)` 等主题变量，随简洁、柔和配色和深色样式切换。
