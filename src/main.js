import { renderAsync } from 'pele/lazy';
import { diagramOptions, themes } from './diagram-style.js';
import { example } from './example.js';
import './style.css';

const icons = {
  diagram: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7v5m-7 4v-4h14v4"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
};

for (const icon of document.querySelectorAll('[data-icon]')) {
  icon.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon.dataset.icon]}</svg>`;
}

const byId = (id) => document.getElementById(id);
const source = byId('source');
const theme = byId('theme');
const stage = byId('stage');
const viewport = byId('viewport');
const image = byId('diagram');
const empty = byId('empty');
const errorMessage = byId('render-error');
const status = byId('status');
const scaleLabel = byId('scale');
const downloadSvg = byId('download-svg');
const downloadPng = byId('download-png');
const zoomIn = byId('zoom-in');
const zoomOut = byId('zoom-out');
const zoomFit = byId('zoom-fit');

let diagram;
let svgBlob;
let previewUrl;
let timer;
let revision = 0;
let rendering = false;
let zoom = 1;
let exporting = false;

function makeSvg({ svg }, palette) {
  const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = parsed.documentElement;
  if (root.localName !== 'svg') throw new Error('无法生成有效的 SVG。');

  for (const [name, value] of Object.entries({ ...palette, radius: '7px' })) {
    root.style.setProperty(`--pele-${name}`, value);
  }

  const background = parsed.createElementNS(root.namespaceURI, 'rect');
  background.setAttribute('width', '100%');
  background.setAttribute('height', '100%');
  background.setAttribute('fill', palette.bg);
  background.setAttribute('aria-hidden', 'true');
  const firstGraphic = [...root.children].find((child) => !['title', 'desc', 'defs', 'style'].includes(child.localName));
  root.insertBefore(background, firstGraphic ?? null);
  return new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml;charset=utf-8' });
}

function updatePreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = svgBlob ? URL.createObjectURL(svgBlob) : undefined;
  if (previewUrl) image.src = previewUrl;
  else image.removeAttribute('src');

  image.hidden = !previewUrl;
  empty.hidden = Boolean(previewUrl) || !errorMessage.hidden;
  updateZoom();
}

function updateZoom() {
  zoomIn.disabled = !diagram || zoom >= 4;
  zoomOut.disabled = !diagram || zoom <= 0.5;
  zoomFit.disabled = !diagram || zoom === 1;
  scaleLabel.textContent = '';
  if (!diagram) return;

  const layout = getComputedStyle(image.parentElement);
  const fitWidth = stage.clientWidth - parseFloat(layout.paddingLeft) - parseFloat(layout.paddingRight);
  const fitHeight = stage.clientHeight - parseFloat(layout.paddingTop) - parseFloat(layout.paddingBottom);
  const fit = Math.max(0.01, Math.min(1, fitWidth / diagram.width, fitHeight / diagram.height));
  const scale = fit * zoom;
  image.style.width = `${diagram.width * scale}px`;
  image.style.height = `${diagram.height * scale}px`;
  scaleLabel.textContent = `${Math.round(scale * 100)}%`;
}

function setZoom(next) {
  const oldBounds = image.getBoundingClientRect();
  const viewportBounds = viewport.getBoundingClientRect();
  const centerX = viewportBounds.left + viewport.clientWidth / 2;
  const centerY = viewportBounds.top + viewport.clientHeight / 2;
  const x = (centerX - oldBounds.left) / oldBounds.width;
  const y = (centerY - oldBounds.top) / oldBounds.height;
  zoom = Math.min(4, Math.max(0.5, next));
  updateZoom();

  const bounds = image.getBoundingClientRect();
  viewport.scrollBy(bounds.left + x * bounds.width - centerX, bounds.top + y * bounds.height - centerY);
}

function setStatus(text, isError = false) {
  status.textContent = text;
  status.toggleAttribute('data-error', isError);
}

function updateDownloads() {
  downloadSvg.disabled = !svgBlob || !errorMessage.hidden || Boolean(timer) || rendering;
  downloadPng.disabled = downloadSvg.disabled || exporting;
}

async function draw() {
  const currentRevision = ++revision;
  clearTimeout(timer);
  timer = undefined;
  const text = source.value.trim();
  const palette = themes[theme.value];
  rendering = true;
  updateDownloads();
  byId('line-count').textContent = `${source.value ? source.value.split('\n').length : 0} 行`;
  if (text) setStatus('正在渲染');

  try {
    if (!text) {
      diagram = undefined;
      svgBlob = undefined;
      zoom = 1;
      setStatus('等待输入');
    } else {
      const code = text.match(/^```mermaid[ \t]*\r?\n([\s\S]*?)\r?\n```$/i)?.[1] ?? text;
      const next = await renderAsync(code, diagramOptions);
      if (currentRevision !== revision) return;
      svgBlob = makeSvg(next, palette);
      diagram = next;
      setStatus(`${diagram.width} × ${diagram.height} px`);
    }
    stage.dataset.theme = theme.value;
    stage.style.setProperty('--canvas', palette.bg);
    errorMessage.hidden = true;
    image.classList.remove('stale');
    updatePreview();
  } catch (error) {
    if (currentRevision !== revision) return;
    errorMessage.textContent = `无法渲染图表。请检查源码。\n${error.message}`;
    errorMessage.hidden = false;
    empty.hidden = true;
    image.classList.add('stale');
    setStatus('渲染失败', true);
  }
  rendering = false;
  updateDownloads();
}

function download(blob, extension) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `mermaid.${extension}`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function exportPng(blob, { width, height }) {
  const url = URL.createObjectURL(blob);
  try {
    const raster = new Image();
    raster.src = url;
    await raster.decode();

    // Fit the full diagram within typical browser canvas limits.
    const scale = Math.min(2, 8192 / Math.max(width, height), Math.sqrt(16_000_000 / (width * height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(width * scale));
    canvas.height = Math.max(1, Math.floor(height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('浏览器无法创建导出画布。');
    context.drawImage(raster, 0, 0, canvas.width, canvas.height);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new Error('浏览器无法生成 PNG 文件。');
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

source.addEventListener('input', () => {
  revision++;
  clearTimeout(timer);
  timer = setTimeout(draw, 180);
  updateDownloads();
});
theme.addEventListener('change', draw);
byId('example').addEventListener('click', () => {
  source.value = example;
  source.scrollTop = 0;
  source.scrollLeft = 0;
  zoom = 1;
  draw();
  viewport.scrollTo(0, 0);
});
zoomIn.addEventListener('click', () => setZoom(zoom * 1.25));
zoomOut.addEventListener('click', () => setZoom(zoom / 1.25));
zoomFit.addEventListener('click', () => setZoom(1));
downloadSvg.addEventListener('click', () => download(svgBlob, 'svg'));
downloadPng.addEventListener('click', async () => {
  const currentSvg = svgBlob;
  exporting = true;
  updateDownloads();
  try {
    download(await exportPng(currentSvg, diagram), 'png');
  } catch (error) {
    if (currentSvg === svgBlob && errorMessage.hidden && !timer) {
      setStatus(error.message || 'PNG 导出失败，请重试。', true);
    }
  } finally {
    exporting = false;
    updateDownloads();
  }
});

new ResizeObserver(updateZoom).observe(viewport);
source.value = example;
draw();
