export const themes = {
  clean: { bg: '#ffffff', fg: '#24272a', line: '#43494e', surface: '#f8f9fa', 'surface-alt': '#eef1f3', border: '#cdd4d9', accent: '#08685d', muted: '#556269', critical: '#9b4c50', 'critical-surface': '#f9eeed' },
  soft: { bg: '#f3fbf8', fg: '#173b35', line: '#3f6e63', surface: '#dceee8', 'surface-alt': '#e7f3ef', border: '#83aa9f', accent: '#166955', muted: '#435f58', critical: '#9b4c50', 'critical-surface': '#f9eeed' },
  dark: { bg: '#18232c', fg: '#eaf2f6', line: '#aabdc8', surface: '#243644', 'surface-alt': '#2d414e', border: '#617f90', accent: '#78decb', muted: '#c0cdd5', critical: '#e9a5a5', 'critical-surface': '#49343c' },
};

export const diagramOptions = {
  responsive: false,
  fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
  fontFamilyMono: 'ui-monospace, Menlo, Consolas, monospace',
  monospace: ['members', 'attributes'],
  fontSize: 14,
  padding: 26,
  idPrefix: 'mermaid',
  links: false,
  images: false,
  // Source frontmatter and init settings can override these defaults.
  config: {
    // Pele uses this curve setting for both flowcharts and state diagrams.
    flowchart: { curve: 'step', nodeSpacing: 48, rankSpacing: 58, wrappingWidth: 190 },
    state: { nodeSpacing: 48, rankSpacing: 54, wrappingWidth: 190 },
    class: { nodeSpacing: 52, rankSpacing: 68, hideEmptyMembersBox: true },
    er: { nodeSpacing: 56, rankSpacing: 76 },
    sequence: { actorMargin: 48, messageMargin: 42, noteMargin: 12 },
    usecase: { nodeSpacing: 42, rankSpacing: 82 },
  },
};
