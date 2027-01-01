import { PAGE_CSS, SHADOW_CSS } from './styles.js';
import {
  esc,
  icon,
  isApexNode,
  composeTranslate,
  getUnionRect,
  slugify,
  hexToHsv,
  hsvToHex,
  hexToRgba,
  normalizeColor,
  parseShadow,
  resolveAndLoadGoogleFont,
  buildGradientString,
  extractPaletteFromImage,
  angleToVector,
  vectorToAngle,
  FUNNEL_FONT_URL,
  GLOBAL_INSTRUCTION_PRESETS,
  NOISE_SVG,
  TEXT_STYLES,
  LUCIDE,
  MASK_PRESETS,
  GRID_PRESETS,
  DESIGN_STYLE_PRESETS,
  CUSTOM_CSS_EXAMPLES,
  BLOCK_TEMPLATES
} from './utils.js';
import { createState } from './state.js';
import { renderPanel, renderDropdown, renderColorStudioFloat, renderCustomBuilderFloat, renderStylePresetModal, toggleSwitch } from './panel.js';
import { generatePatchPrompt } from './export.js';

const SAMPLE_DESIGN_MD = `# Midnight Crimson Design System
- Primary Accent: #e11d48
- Secondary Highlight: #fb7185
- Background: #09090b
- Surface Card: #141419
- Text Foreground: #f4f4f5
- Border: #27272f
- font-family: 'Funnel Display', system-ui, sans-serif
- border-radius: 14px`;

export function bootApexUI() {
  if (window.__apexui) return;
  window.__apexui = true;

  // Load Google Font Funnel Display once in document.head so Shadow DOM renders it crisply
  if (!document.querySelector('link[data-apexui-font]')) {
    const fl = document.createElement('link');
    fl.rel = 'stylesheet';
    fl.href = FUNNEL_FONT_URL;
    fl.setAttribute('data-apexui', '');
    fl.setAttribute('data-apexui-font', '');
    document.head.appendChild(fl);
  }

  const pageStyle = document.createElement('style');
  pageStyle.setAttribute('data-apexui', '');
  pageStyle.textContent = PAGE_CSS;
  document.head.appendChild(pageStyle);

  const host = document.createElement('div');
  host.id = 'apexui-host';
  host.setAttribute('data-apexui', '');
  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'closed' });
  const styleEl = document.createElement('style');
  styleEl.textContent = SHADOW_CSS;
  shadow.appendChild(styleEl);

  const root = document.createElement('div');
  root.className = 'ax-root';
  shadow.appendChild(root);

  const mk = (tag, cls, html = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };
  const ib = (attrs, tip, d, extra = '') =>
    `<button type="button" class="ax-b ic ${extra}" ${attrs} data-tip="${esc(tip)}" aria-label="${esc(tip)}">${icon(d)}</button>`;

  const tipEl = mk('div', 'ax-tip');
  const toastEl = mk('div', 'ax-toast');
  const tab = mk('button', 'ax-tab', '<span class="ax-dot"></span>M84 Patch (Alt+Shift+M)');

  const top = mk(
    'div',
    'ax-top',
    `<span class="ax-grip" data-grip data-tip="Drag toolbar">${icon(LUCIDE.grip)}</span>` +
      `<span class="ax-brand">M84 Patch</span>` +
      ib('data-m="select"', 'Select (V)', LUCIDE.pointer, 'act') +
      ib('data-m="text"', 'Edit Text (T)', LUCIDE.type) +
      ib('data-m="pin"', 'Comment — click element or drag zone (C)', LUCIDE.pin) +
      ib('data-a="preview"', 'Interactive Preview (P / hold Space)', LUCIDE.eye) +
      `<i class="ax-sep"></i>` +
      ib('data-bp="desktop"', 'Desktop viewport (100%)', LUCIDE.monitor, 'act') +
      ib('data-bp="tablet"', 'Tablet viewport (768px)', LUCIDE.tablet) +
      ib('data-bp="mobile"', 'Mobile viewport (390px)', LUCIDE.smartphone) +
      ib('data-bp-rot', 'Rotate Portrait / Landscape', LUCIDE.rotateCw) +
      `<span class="ax-bp-dim" data-bp-dim style="display:none"></span>` +
      ib('data-a="grid"', 'Toggle Layout Grid 12 / 8 / 4 (G)', LUCIDE.columnsGrid) +
      `<i class="ax-sep"></i>` +
      ib('data-a="undo"', 'Undo (Ctrl+Z)', LUCIDE.undo) +
      ib('data-a="redo"', 'Redo (Ctrl+Shift+Z)', LUCIDE.redo) +
      ib('data-a="reset"', 'Reset all edits', LUCIDE.reset) +
      ib('data-a="panel"', 'Toggle inspector panel', LUCIDE.panelRight, 'act') +
      `<i class="ax-sep"></i><button type="button" class="ax-n" data-a="edits" data-n data-tip="View all edits"><span class="ax-ndot"></span><span data-ntxt>0 edits</span></button>` +
      `<button type="button" class="ax-b pri ic" data-a="export" data-tip="Generate Visual UI Patch">${icon(LUCIDE.download)}<span class="ax-lbl">Patch UI</span></button>` +
      ib('data-a="close"', 'Close (Alt+Shift+M)', LUCIDE.x)
  );

  const subbar = mk(
    'div',
    'ax-subbar',
    `<button type="button" class="ax-b act" data-sk="rect">Frame</button>` +
      `<button type="button" class="ax-b" data-sk="arrow">Arrow</button>` +
      `<button type="button" class="ax-b" data-sk="line">Line</button>` +
      `<button type="button" class="ax-b" data-sk="ellipse">Ellipse</button>` +
      `<i class="ax-sep"></i>` +
      `<button type="button" class="ax-b act" data-sr="guide">Guide</button>` +
      `<button type="button" class="ax-b" data-sr="real">Real</button>`
  );

  const edpop = mk('div', 'ax-edpop');
  const gridOv = mk('div', 'ax-grid-ov');
  const gridPop = mk('div', 'ax-gridpop');
  const darkPop = mk('div', 'ax-darkpop');
  const cpopEl = mk('div', 'ax-cpop-float');
  const csFloatEl = mk('div', 'ax-cs-float');
  const dsModalEl = mk('div', 'ax-ds-modal');
  const pan = mk('div', 'ax-pan');
  const hov = mk('div', 'ax-hov');
  const dropOv = mk('div', 'ax-drop-ov', '<span></span>');
  const dropLine = mk('div', 'ax-drop-line', '<span></span>');
  const snapXLine = mk('div', 'ax-snap-line v');
  const snapYLine = mk('div', 'ax-snap-line h');
  const box = mk(
    'div',
    'ax-box',
    '<span class="ax-tag"></span>' +
      '<i class="ax-h" data-c="nw" style="left:-5px;top:-5px;cursor:nwse-resize"></i>' +
      '<i class="ax-h" data-c="ne" style="right:-5px;top:-5px;cursor:nesw-resize"></i>' +
      '<i class="ax-h" data-c="sw" style="left:-5px;bottom:-5px;cursor:nesw-resize"></i>' +
      '<i class="ax-h" data-c="se" style="right:-5px;bottom:-5px;cursor:nwse-resize"></i>' +
      '<i class="ax-h" data-c="n" style="left:50%;top:-5px;transform:translateX(-50%);cursor:ns-resize"></i>' +
      '<i class="ax-h" data-c="s" style="left:50%;bottom:-5px;transform:translateX(-50%);cursor:ns-resize"></i>' +
      '<i class="ax-h" data-c="w" style="left:-5px;top:50%;transform:translateY(-50%);cursor:ew-resize"></i>' +
      '<i class="ax-h" data-c="e" style="right:-5px;top:50%;transform:translateY(-50%);cursor:ew-resize"></i>'
  );
  const zb = mk('div', 'ax-zone');
  const svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgLayer.setAttribute('class', 'ax-svg');

  const pop = mk(
    'div',
    'ax-pop',
    '<strong style="color:#7dd3fc">Comment</strong><textarea class="ax-i" rows="3" placeholder="Add a comment… (Ctrl+V to paste an image)"></textarea><div data-th></div><div class="ax-row"><button type="button" class="ax-b" data-pc>Cancel</button><button type="button" class="ax-b pri" data-ps>Add</button></div>'
  );

  const mod = mk(
    'div',
    'ax-mod',
    `<div class="ax-card" role="dialog" aria-modal="true" aria-label="Export Visual UI Patch">
      <div class="ax-row"><strong style="font-size:14px">M84 Patch · Visual UI Patch (GPT / Claude / Antigravity / Cursor…)</strong><button type="button" class="ax-b ic" data-mc aria-label="Close">${icon(LUCIDE.x)}</button></div>
      <div class="ax-f" style="gap:5px">
        <div class="ax-row">
          <span>Global instructions for AI <span style="color:#71717a">(optional — auto-filled or pick preset)</span></span>
          <div data-preset-dd></div>
        </div>
        <textarea data-note rows="2" placeholder="Optional: leave blank or customize your global AI instruction…"></textarea>
      </div>
      ${toggleSwitch('Privacy mode (omit original page text)', 'data-priv', false)}
      <textarea data-out rows="14" readonly></textarea>
      <div data-imgs style="display:flex;flex-wrap:wrap;gap:8px"></div>
      <div class="ax-row"><span data-ms style="color:#a1a1aa">Copy and paste into any AI coding assistant.</span><button type="button" class="ax-b pri" data-cp>${icon(LUCIDE.copy)}Copy Patch Prompt</button></div>
    </div>`
  );

  [tab, gridOv, top, subbar, edpop, gridPop, darkPop, cpopEl, csFloatEl, dsModalEl, pan, svgLayer, hov, dropOv, dropLine, snapXLine, snapYLine, box, zb, pop, mod, tipEl, toastEl].forEach(n => root.appendChild(n));

  let toastTimer = null;
  const showToast = msg => {
    if (!msg) return;
    toastEl.innerHTML = `${icon(LUCIDE.check)}<span>${esc(msg)}</span>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  };

  // Custom Shadow DOM Tooltip system
  let tipTarget = null;
  const showTip = el => {
    const txt = el?.getAttribute?.('data-tip');
    if (!txt) { tipEl.classList.remove('show'); tipTarget = null; return; }
    tipTarget = el;
    tipEl.textContent = txt;
    tipEl.style.left = '0px';
    tipEl.style.top = '0px';
    tipEl.classList.add('show');
    const r = el.getBoundingClientRect();
    const tr = tipEl.getBoundingClientRect();
    let left = r.left + r.width / 2 - tr.width / 2;
    left = Math.max(8, Math.min(innerWidth - tr.width - 8, left));
    let topPos = r.bottom + 7;
    if (topPos + tr.height > innerHeight - 8) topPos = r.top - tr.height - 7;
    tipEl.style.left = left + 'px';
    tipEl.style.top = Math.max(8, topPos) + 'px';
  };
  const hideTip = () => { tipEl.classList.remove('show'); tipTarget = null; };
  root.addEventListener('mouseover', e => {
    const t = e.target.closest?.('[data-tip]');
    if (t) showTip(t);
    else if (tipTarget) hideTip();
  });
  root.addEventListener('mouseout', e => {
    if (tipTarget && !e.relatedTarget?.closest?.('[data-tip]')) hideTip();
  });
  root.addEventListener('mousedown', hideTip);

  const api = createState();
  const { st } = api;

  let pendingImgs = [];
  let pendingImgBytes = 0;
  let popDraftSeq = 0;
  let pendingPin = null;
  let pinSeq = 0;
  let justDragged = false;
  let lastGeneratedPatch = '';
  let modalDdOpen = null;
  let drag = null;
  let scrub = null;
  let tdrag = null;
  let panDrag = null; // Draggable inspector panel ({ x, y })
  let cpopDrag = null; // Floating Figma Color Studio drag ({ x, y })
  let svDrag = null; // 2D SV color canvas drag ({ kind: 'cp'|'sh', el })
  let gpinDrag = null; // Interactive gradient stop bar pin drag ({ idx, barEl })
  let gvecDrag = null; // On-canvas Figma/Illustrator gradient vector handle drag ({ end, br })
  let zoneDrag = null;
  let shapeDrag = null;
  let spacePreview = false;
  let outlineTimer = null;
  let liveSlider = null;

  const isInteractive = () => st.on && !st.preview && !spacePreview;

  const pulseHideOutline = (hold = false) => {
    box.classList.add('dim');
    clearTimeout(outlineTimer);
    if (!hold) {
      outlineTimer = setTimeout(() => {
        if (!st.hideOutline && !liveSlider && !scrub && !svDrag) box.classList.remove('dim');
      }, 380);
    }
  };
  const restoreOutline = () => {
    clearTimeout(outlineTimer);
    outlineTimer = setTimeout(() => {
      if (!st.hideOutline && !liveSlider && !scrub && !svDrag) box.classList.remove('dim');
    }, 320);
  };

  const renderShapesOverlay = () => {
    if (!st.on) { svgLayer.innerHTML = ''; return; }
    const defs = `<defs><marker id="ax-arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1l9 4-9 4z" fill="#7dd3fc"/></marker><marker id="ax-arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1l9 4-9 4z" fill="#0d99ff"/></marker></defs>`;
    const items = [];
    const drawOne = (sh, idx) => {
      const isGuide = sh.role === 'guide';
      const stroke = isGuide ? '#7dd3fc' : '#0d99ff';
      const fill = isGuide ? 'rgba(125,211,252,.10)' : 'rgba(13,153,255,.16)';
      const dash = isGuide ? 'stroke-dasharray="6 4"' : '';
      let x1 = sh.x1, y1 = sh.y1, x2 = sh.x2, y2 = sh.y2;
      if (sh.el && document.contains(sh.el)) {
        const br = sh.el.getBoundingClientRect();
        x1 = br.left + sh.ox1; y1 = br.top + sh.oy1; x2 = br.left + sh.ox2; y2 = br.top + sh.oy2;
      }
      const lx = Math.min(x1, x2), ty = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      if (sh.kind === 'rect') items.push(`<rect x="${lx}" y="${ty}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash}/>`);
      else if (sh.kind === 'ellipse') items.push(`<ellipse cx="${lx + w / 2}" cy="${ty + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash}/>`);
      else if (sh.kind === 'line') items.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2.5" ${dash}/>`);
      else if (sh.kind === 'arrow') items.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2.5" marker-end="url(#${isGuide ? 'ax-arr-g' : 'ax-arr-r'})" ${dash}/>`);
      if (idx >= 0) {
        const tag = `#${idx + 1} ${isGuide ? 'Guide' : 'Real'}${sh.label ? ' · ' + sh.label : ''}`;
        items.push(`<text x="${lx + 4}" y="${Math.max(14, ty - 6)}" fill="${stroke}" font-size="11" font-weight="700" font-family="'Funnel Display',system-ui,sans-serif">${esc(tag)}</text>`);
      }
    };

    st.shapes.filter(s => s.active).forEach((sh, i) => drawOne(sh, i));
    if (shapeDrag) {
      drawOne({ kind: st.shapeKind, role: st.shapeRole, x1: shapeDrag.x1, y1: shapeDrag.y1, x2: shapeDrag.x2, y2: shapeDrag.y2 }, -1);
    }

    if (st.mode === 'pen' && st.penTarget && document.contains(st.penTarget) && st.penPoints.length) {
      const br = st.penTarget.getBoundingClientRect();
      const pts = st.penPoints.map(p => [br.left + (p.rx / 100) * br.width, br.top + (p.ry / 100) * br.height]);
      const polyPts = st.penCursor ? [...pts, [st.penCursor.x, st.penCursor.y]] : pts;
      const polyStr = polyPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      items.push(`<polygon points="${polyStr}" fill="rgba(13,153,255,0.16)" stroke="#0d99ff" stroke-width="2"/>`);
      if (st.penCursor) {
        const last = pts[pts.length - 1];
        items.push(`<line x1="${last[0].toFixed(1)}" y1="${last[1].toFixed(1)}" x2="${st.penCursor.x.toFixed(1)}" y2="${st.penCursor.y.toFixed(1)}" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="5 4"/>`);
        items.push(`<circle cx="${st.penCursor.x.toFixed(1)}" cy="${st.penCursor.y.toFixed(1)}" r="4" fill="#7dd3fc"/>`);
      }
      pts.forEach(([x, y], i) => {
        items.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 ? 6.5 : 4.5}" fill="${i === 0 ? '#10b981' : '#ffffff'}" stroke="#09090b" stroke-width="1.5"/>`);
      });
    }

    // Figma/Illustrator On-Canvas Interactive Gradient Handle (●━━━━●)
    if (st.cpop && st.cpop.mode === 'grad' && st.sel && document.contains(st.sel)) {
      const br = st.sel.getBoundingClientRect();
      const cp = st.cpop;
      const c0 = cp.stops[0]?.c || '#0d99ff';
      const c1 = cp.stops[cp.stops.length - 1]?.c || '#38bdf8';
      if (cp.gtype === 'radial') {
        const cx = br.left + br.width * ((cp.cx ?? 50) / 100);
        const cy = br.top + br.height * ((cp.cy ?? 50) / 100);
        const baseSpan = Math.max(40, Math.max(br.width, br.height));
        const rad = Math.max(14, baseSpan * ((cp.radialSize ?? 65) / 200));
        const rx = cx + rad;
        items.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.5" stroke-dasharray="4 4"/>`);
        items.push(`<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#ffffff" stroke-width="2"/>`);
        items.push(`<circle class="ax-gvec-pt" data-gvec="center" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7.5" fill="${esc(c0)}" stroke="#ffffff" stroke-width="2.5"/>`);
        items.push(`<circle class="ax-gvec-pt" data-gvec="rad" cx="${rx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="${esc(c1)}" stroke="#0d99ff" stroke-width="2.5"/>`);
      } else {
        const vec = angleToVector(cp.angle);
        const x1 = br.left + vec.x1 * br.width;
        const y1 = br.top + vec.y1 * br.height;
        const x2 = br.left + vec.x2 * br.width;
        const y2 = br.top + vec.y2 * br.height;
        items.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#09090b" stroke-width="4" opacity=".65"/>`);
        items.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ffffff" stroke-width="2"/>`);
        items.push(`<circle class="ax-gvec-pt" data-gvec="start" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="7.5" fill="${esc(c0)}" stroke="#ffffff" stroke-width="2.5"/>`);
        items.push(`<circle class="ax-gvec-pt" data-gvec="end" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="7.5" fill="${esc(c1)}" stroke="#0d99ff" stroke-width="2.5"/>`);
      }
    }

    // Clean Live Padding (pink) / Margin (blue) Highlight Band — zero px number clutter
    if (st.spacingHighlight && st.sel && document.contains(st.sel)) {
      const br = st.sel.getBoundingClientRect();
      const cs = getComputedStyle(st.sel);
      const hl = st.spacingHighlight;
      const isPad = hl.startsWith('padding-');
      const side = hl.split('-')[1];
      const fill = isPad ? 'rgba(236,72,153,0.28)' : 'rgba(13,153,255,0.25)';
      const stroke = isPad ? 'rgba(236,72,153,0.75)' : 'rgba(13,153,255,0.75)';
      const rawPx = parseFloat(cs[isPad ? 'padding' + side[0].toUpperCase() + side.slice(1) : 'margin' + side[0].toUpperCase() + side.slice(1)]) || 0;
      const band = Math.max(6, Math.abs(rawPx));
      let rx = br.left, ry = br.top, rw = br.width, rh = br.height;
      if (isPad) {
        if (side === 'top') { rh = Math.min(br.height, band); }
        else if (side === 'bottom') { rh = Math.min(br.height, band); ry = br.bottom - rh; }
        else if (side === 'left') { rw = Math.min(br.width, band); }
        else if (side === 'right') { rw = Math.min(br.width, band); rx = br.right - rw; }
      } else {
        if (side === 'top') { rh = band; ry = br.top - band; }
        else if (side === 'bottom') { rh = band; ry = br.bottom; }
        else if (side === 'left') { rw = band; rx = br.left - band; }
        else if (side === 'right') { rw = band; rx = br.right; }
      }
      if (rw > 0 && rh > 0) {
        items.push(`<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 2"/>`);
      }
    }

    svgLayer.innerHTML = defs + items.join('');
  };

  const placePin = p => {
    if (!p.active || !st.on) { p.node.style.display = 'none'; if (p.frame) p.frame.style.display = 'none'; return; }
    if (p.zoneBox && p.frame) {
      const l = p.zoneBox.x - window.scrollX;
      const t = p.zoneBox.y - window.scrollY;
      Object.assign(p.frame.style, { display: 'block', left: l + 'px', top: t + 'px', width: p.zoneBox.w + 'px', height: p.zoneBox.h + 'px' });
      p.node.style.left = l + 'px'; p.node.style.top = t + 'px'; p.node.style.display = '';
      return;
    }
    if (p.group) {
      const g = p.group.filter(n => document.contains(n));
      if (!g.length) { p.node.style.display = p.frame.style.display = 'none'; return; }
      const u = getUnionRect(g);
      Object.assign(p.frame.style, { display: 'block', left: u.l - 4 + 'px', top: u.t - 4 + 'px', width: u.r - u.l + 8 + 'px', height: u.b - u.t + 8 + 'px' });
      p.node.style.left = u.l - 4 + 'px'; p.node.style.top = u.t - 4 + 'px'; p.node.style.display = '';
      return;
    }
    if (!document.contains(p.el)) { p.node.style.display = 'none'; return; }
    const r = p.el.getBoundingClientRect();
    p.node.style.left = r.left + p.dx + 'px'; p.node.style.top = r.top + p.dy + 'px'; p.node.style.display = '';
  };

  const syncOverlays = () => {
    let pinNum = 0;
    st.pins.forEach(p => {
      if (p.active) p.node.textContent = String(++pinNum);
      placePin(p);
    });
    renderShapesOverlay();
    if (!isInteractive() || !st.sel || !document.contains(st.sel)) { box.style.display = 'none'; return; }
    const r = st.sel.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    box.classList.toggle('dim', st.hideOutline || !!liveSlider || !!scrub || !!svDrag);
    const stTag = st.activeState !== 'default' ? ` :${st.activeState}` : '';
    box.querySelector('.ax-tag').textContent = `${st.sel.tagName.toLowerCase()}${stTag} · ${Math.round(r.width)}×${Math.round(r.height)}`;
  };

  const renderEditsPop = () => {
    const items = api.getEditsList();
    if (!items.length) {
      st.selectedEdits.clear();
      edpop.innerHTML = '<div style="color:#a1a1aa;font-size:11.5px;text-align:center;padding:10px">No edits yet. Click an element to start.</div>';
      return;
    }
    st._editItems = items;
    const validKeys = new Set(items.map(it => it.key));
    st.selectedEdits.forEach(k => { if (!validKeys.has(k)) st.selectedEdits.delete(k); });
    const selCount = st.selectedEdits.size;
    const allSel = selCount === items.length && items.length > 0;
    edpop.innerHTML =
      `<div class="ax-row" style="margin-bottom:2px"><strong style="font-size:11.5px">Session Edits (${items.length})</strong><button type="button" class="ax-b ic" style="padding:3px" data-ed-close>${icon(LUCIDE.x)}</button></div>` +
      `<div class="ax-edbar">
        <button type="button" class="ax-b" style="padding:3px 7px;font-size:10px" data-ed-all>${allSel ? 'Deselect All' : 'Select All'}</button>
        ${selCount ? `<button type="button" class="ax-b danger" style="padding:3px 8px;font-size:10px" data-ed-del-sel>${icon(LUCIDE.trash)}Delete (${selCount})</button>` : `<span style="font-size:10px;color:#71717a">Check to multiselect</span>`}
      </div>` +
      items
        .map((it, i) => {
          const isSel = st.selectedEdits.has(it.key);
          return `<div class="ax-editem${isSel ? ' sel' : ''}" data-ed-idx="${i}">
            <button type="button" class="ax-edchk${isSel ? ' on' : ''}" data-ed-chk="${esc(it.key)}" aria-label="Select edit">${isSel ? icon(LUCIDE.check) : ''}</button>
            <span class="ax-edcat">${esc(it.cat)}</span>
            <span class="ax-edlbl" title="${esc(it.label)}">${esc(it.label)}</span>
            <button type="button" class="ax-eddel" data-ed-del="${esc(it.key)}" data-tip="Delete this edit" aria-label="Delete edit">${icon(LUCIDE.trash)}</button>
          </div>`;
        })
        .join('');
  };

  const renderGridOverlay = () => {
    const g = st.grid;
    gridOv.classList.toggle('show', st.on && g.on);
    if (!st.on || !g.on) return;
    if (st.viewport?.mode && st.viewport.mode !== 'desktop') {
      const br = document.body.getBoundingClientRect();
      Object.assign(gridOv.style, {
        left: br.left + 'px',
        top: br.top + 'px',
        right: 'auto',
        bottom: 'auto',
        width: br.width + 'px',
        height: br.height + 'px',
        borderRadius: '16px',
        overflow: 'hidden'
      });
    } else {
      Object.assign(gridOv.style, {
        left: '0px',
        top: '0px',
        right: '0px',
        bottom: '0px',
        width: 'auto',
        height: 'auto',
        borderRadius: '0px',
        overflow: 'hidden'
      });
    }
    const cols = Math.max(1, Math.min(24, parseInt(g.cols, 10) || 12));
    const bgCol = hexToRgba(g.color || '#0d99ff', g.opacity ?? 0.14);
    gridOv.innerHTML = `<div class="ax-grid-inner" style="max-width:${g.maxWidth}px;padding:0 ${g.margin}px;gap:${g.gutter}px;grid-template-columns:repeat(${cols},minmax(0,1fr))">${Array.from({ length: cols }, () => `<div class="ax-grid-col" style="background:${esc(bgCol)};border-inline:1px solid ${esc(hexToRgba(g.color || '#0d99ff', Math.min(0.45, (g.opacity ?? 0.14) * 2.2)))}"></div>`).join('')}</div>`;
  };

  const renderGridPop = () => {
    const g = st.grid;
    gridPop.innerHTML = `
      <div class="ax-row">
        <strong style="font-size:12px;display:inline-flex;align-items:center;gap:6px">${icon(LUCIDE.columnsGrid)}Layout Grid Overlay</strong>
        <button type="button" class="ax-b ic" style="padding:3px" data-gp-close>${icon(LUCIDE.x)}</button>
      </div>
      <div class="ax-seg">
        ${Object.values(GRID_PRESETS).map(p => `<button type="button" class="ax-b${g.preset === p.id ? ' act' : ''}" data-gp-preset="${esc(p.id)}">${esc(p.label)}</button>`).join('')}
      </div>
      <div class="ax-g">
        <label class="ax-f">Columns<input class="ax-i ax-scrub" type="number" min="1" max="24" value="${g.cols}" data-gp-num="cols"></label>
        <label class="ax-f">Gutter (px)<input class="ax-i ax-scrub" type="number" min="0" max="80" value="${g.gutter}" data-gp-num="gutter"></label>
        <label class="ax-f">Margin (px)<input class="ax-i ax-scrub" type="number" min="0" max="160" value="${g.margin}" data-gp-num="margin"></label>
        <label class="ax-f">Max Width (px)<input class="ax-i ax-scrub" type="number" min="320" max="1920" value="${g.maxWidth}" data-gp-num="maxWidth"></label>
      </div>
      <div class="ax-row">
        <div class="ax-f" style="flex:1">
          <div class="ax-row"><span>Opacity</span><span style="color:#7dd3fc">${Math.round((g.opacity ?? 0.14) * 100)}%</span></div>
          <input class="ax-i" type="range" min="0.04" max="0.35" step="0.02" value="${g.opacity ?? 0.14}" data-gp-op>
        </div>
        <div style="display:flex;gap:4px;padding-top:14px">
          ${['#0d99ff', '#ef4444', '#10b981'].map(col => `<button type="button" class="ax-c${g.color === col ? ' act' : ''}" style="cursor:pointer;background:${col}" data-gp-col="${col}"></button>`).join('')}
        </div>
      </div>
      ${toggleSwitch('Include Grid System spec in Patch', 'data-gp-patch', g.includeInPatch)}
    `;
  };

  const renderDarkPop = () => {
    const ovCnt = st.darkDiffs.size;
    const isLight = st.themeTarget === 'light';
    const lbl = isLight ? 'Light Mode' : 'Dark Mode';
    darkPop.innerHTML = `
      <div class="ax-row">
        <strong style="font-size:12px;display:inline-flex;align-items:center;gap:6px">${icon(LUCIDE.sunMoon)}Light / Dark Theme Studio</strong>
        <button type="button" class="ax-b ic" style="padding:3px" data-dp-close>${icon(LUCIDE.x)}</button>
      </div>
      <div class="ax-seg">
        <button type="button" class="ax-b${!isLight ? ' act' : ''}" data-dp-target="dark">${icon(LUCIDE.moon)}Dark Mode</button>
        <button type="button" class="ax-b${isLight ? ' act' : ''}" data-dp-target="light">${icon(LUCIDE.sun)}Light Mode</button>
      </div>
      ${toggleSwitch(`Live ${lbl} preview`, 'data-dp-preview', st.darkMode)}
      ${toggleSwitch(`Include ${lbl} in # Visual UI Patch`, 'data-dp-patch', st.darkIncludeInPatch)}
      <div class="ax-hint">Switch any light site to <strong>Dark</strong> or any dark site to <strong>Light</strong>. Hide Live preview anytime — your theme stays in the Patch while <strong>Include</strong> is ON.</div>
      ${st.darkIncludeInPatch || ovCnt ? `
        <div class="ax-row" style="padding-top:2px;border-top:1px solid #27272a">
          <span style="font-size:11px;color:#a1a1aa">${ovCnt} theme override${ovCnt === 1 ? '' : 's'}</span>
          <button type="button" class="ax-b danger" style="padding:4px 8px;font-size:10.5px" data-dp-clear>${icon(LUCIDE.trash)}Clear Theme</button>
        </div>
      ` : ''}
    `;
  };

  darkPop.addEventListener('click', e => {
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;
    if (b.dataset.dpClose !== undefined) { darkPop.classList.remove('show'); updateToolbar(); return; }
    if (b.dataset.dpTarget) {
      if (!st.darkMode) api.toggleDarkMode(true);
      api.setThemeTarget(b.dataset.dpTarget);
      renderDarkPop();
      return;
    }
    if (b.dataset.dpClear !== undefined) {
      api.clearDarkOverrides();
      renderDarkPop();
      updateToolbar();
    }
  });
  darkPop.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.dpPreview !== undefined) {
      api.toggleDarkMode(t.checked);
      renderDarkPop();
      return;
    }
    if (t.dataset.dpPatch !== undefined) {
      st.darkIncludeInPatch = t.checked;
      updateToolbar();
      renderDarkPop();
    }
  });

  gridPop.addEventListener('click', e => {
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;
    if (b.dataset.gpClose !== undefined) { gridPop.classList.remove('show'); updateToolbar(); return; }
    if (b.dataset.gpPreset) {
      const p = GRID_PRESETS[b.dataset.gpPreset];
      if (p) {
        Object.assign(st.grid, { preset: p.id, cols: p.cols, gutter: p.gutter, margin: p.margin, maxWidth: p.maxWidth, on: true });
        renderGridOverlay();
        renderGridPop();
        updateToolbar();
      }
      return;
    }
    if (b.dataset.gpCol) { st.grid.color = b.dataset.gpCol; renderGridOverlay(); renderGridPop(); }
  });
  gridPop.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.gpNum) {
      st.grid[t.dataset.gpNum] = parseInt(t.value, 10) || 0;
      st.grid.preset = 'custom';
      st.grid.on = true;
      renderGridOverlay();
      updateToolbar();
    } else if (t.dataset.gpOp !== undefined) {
      st.grid.opacity = parseFloat(t.value);
      renderGridOverlay();
    }
  });
  gridPop.addEventListener('change', e => {
    if (e.target.dataset.gpPatch !== undefined) {
      st.grid.includeInPatch = e.target.checked;
      updateToolbar();
    }
  });

  const updateToolbar = () => {
    const cnt = api.countChanges();
    const badge = top.querySelector('[data-n]');
    badge.classList.toggle('has', cnt > 0);
    badge.classList.toggle('open', edpop.classList.contains('show'));
    badge.querySelector('[data-ntxt]').textContent = cnt + (cnt === 1 ? ' edit' : ' edits');
    top.querySelector('[data-a="undo"]').disabled = !st.undoStack.length;
    top.querySelector('[data-a="redo"]').disabled = !st.redoStack.length;
    top.querySelector('[data-a="preview"]').classList.toggle('act', st.preview || spacePreview);
    const vp = st.viewport || { mode: 'desktop', landscape: false };
    top.querySelectorAll('[data-bp]').forEach(b => b.classList.toggle('act', b.dataset.bp === vp.mode));
    const rotBtn = top.querySelector('[data-bp-rot]');
    const dimBadge = top.querySelector('[data-bp-dim]');
    if (rotBtn) {
      rotBtn.style.display = vp.mode === 'desktop' ? 'none' : '';
      rotBtn.classList.toggle('act', vp.landscape);
      rotBtn.setAttribute('data-tip', vp.landscape ? 'Switch to Portrait' : 'Switch to Landscape');
    }
    if (dimBadge) {
      if (vp.mode === 'desktop') dimBadge.style.display = 'none';
      else {
        const dims = vp.mode === 'tablet' ? (vp.landscape ? '1024×768' : '768×1024') : (vp.landscape ? '844×390' : '390×844');
        dimBadge.textContent = dims;
        dimBadge.style.display = '';
      }
    }
    top.querySelector('[data-a="grid"]')?.classList.toggle('act', st.grid.on);
    top.querySelector('[data-a="panel"]')?.classList.toggle('act', !pan.classList.contains('hid'));
    subbar.classList.toggle('show', st.on && st.mode === 'shape' && !st.preview);
    renderGridOverlay();
    if (edpop.classList.contains('show')) renderEditsPop();
    if (darkPop.classList.contains('show')) renderDarkPop();
  };

  const syncPanel = () => {
    renderPanel(pan, api);
    renderColorStudioFloat(cpopEl, api);
    renderCustomBuilderFloat(csFloatEl, st);
  };

  let saveTimer = null;
  const flushCurrentPagePatch = () => {
    clearTimeout(saveTimer);
    try {
      const body = generatePatchPrompt({ ...st, savedPages: {} }, '', {});
      api.saveCurrentPagePatch(body);
    } catch (_) {}
  };

  api.st.onChange = () => {
    updateToolbar();
    syncOverlays();
    if (!scrub && !liveSlider && !svDrag && !st.suppressRender) syncPanel();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushCurrentPagePatch, 250);
  };

  const handleRouteChange = () => {
    const nextKey = (typeof location !== 'undefined' ? location.pathname + location.search : '/') || '/';
    if (nextKey === st.pageKey) return;
    flushCurrentPagePatch();
    api.switchPageKey(nextKey);
    api.syncLiveCss();
    updateToolbar();
    syncOverlays();
    syncPanel();
  };

  if (typeof history !== 'undefined' && !window.__apexuiHistPatched) {
    window.__apexuiHistPatched = true;
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function (...args) {
      const r = origPush.apply(this, args);
      setTimeout(handleRouteChange, 0);
      return r;
    };
    history.replaceState = function (...args) {
      const r = origReplace.apply(this, args);
      setTimeout(handleRouteChange, 0);
      return r;
    };
  }
  window.addEventListener('popstate', handleRouteChange);
  window.addEventListener('hashchange', handleRouteChange);
  window.addEventListener('pagehide', flushCurrentPagePatch);
  window.addEventListener('beforeunload', flushCurrentPagePatch);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushCurrentPagePatch();
  });

  const select = (el, { fromLayers = false } = {}) => {
    api.setLivePreview(null, '');
    st.sel = el;
    if (el && el.nodeType === 1) {
      for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        st.collapsedLayers.delete(p);
      }
      if (!fromLayers) st._scrollLayerToSel = true;
    }
    st.cpop = null;
    st.shPop = false;
    st.spacingHighlight = null;
    st.openDropdown = null;
    st.activeState = 'default';
    api.syncLiveCss();
    if (!st.shut.has('Accessibility (WCAG)')) api.refreshA11y(false);
    syncOverlays();
    syncPanel();
  };

  const jumpToElement = (el, { keepTab = false, fromLayers = false } = {}) => {
    if (!el || !document.contains(el)) return;
    hov.style.display = 'none';
    el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    el.setAttribute('data-apex-locate', '1');
    setTimeout(() => el.removeAttribute('data-apex-locate'), 900);
    if (!keepTab) st.panelTab = 'design';
    select(el, { fromLayers });
    setTimeout(syncOverlays, 120);
    setTimeout(syncOverlays, 360);
    setTimeout(syncOverlays, 640);
  };

  const setMode = m => {
    st.mode = m;
    st.preview = false;
    if (m !== 'pen') {
      st.penPoints.length = 0;
      st.penTarget = null;
      st.penCursor = null;
    }
    document.documentElement.dataset.apexm = m;
    top.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('act', b.dataset.m === m));
    updateToolbar();
    syncOverlays();
  };

  const finishPenPolygon = () => {
    if (!st.penTarget || st.penPoints.length < 3) {
      setMode('select');
      renderPanel(pan, api);
      return;
    }
    const target = st.penTarget;
    const pts = st.penPoints.slice();
    const clip = `polygon(${pts.map(p => `${p.rx}% ${p.ry}%`).join(', ')})`;
    st.penPoints.length = 0;
    st.penTarget = null;
    st.penCursor = null;
    setMode('select');
    st.sel = target;
    api.applyMask(target, null, st.maskDepth, clip, 0);
    renderPanel(pan, api);
  };

  const toggle = force => {
    st.on = typeof force === 'boolean' ? force : !st.on;
    document.documentElement.classList.toggle('apexui-on', st.on);
    root.classList.toggle('on', st.on);
    if (!st.on) {
      api.setLivePreview(null, '');
      st.openDropdown = null;
      hideTip();
      hov.style.display = box.style.display = zb.style.display = 'none';
      pop.classList.remove('show');
      mod.classList.remove('show');
      edpop.classList.remove('show');
      gridPop.classList.remove('show');
      darkPop.classList.remove('show');
      cpopEl.classList.remove('show');
      csFloatEl.classList.remove('show');
      dsModalEl.classList.remove('show');
      gridOv.classList.remove('show');
      subbar.classList.remove('show');
      snapXLine.style.display = snapYLine.style.display = 'none';
      if (st.viewport?.mode !== 'desktop') api.applyViewport('desktop', false);
      delete document.documentElement.dataset.apexm;
    } else {
      document.documentElement.dataset.apexm = st.preview ? 'preview' : st.mode;
      syncPanel();
    }
    api.syncLiveCss();
    updateToolbar();
    setTimeout(syncOverlays, 30);
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({ type: 'APEXUI_STATE', open: st.on });
      }
    } catch (_) {}
  };

  window.__apexuiToggle = toggle;
  if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg?.type === 'APEXUI_TOGGLE') {
        toggle();
        try { sendResponse?.({ open: st.on }); } catch (_) {}
      }
    });
  }
  tab.onclick = () => toggle(true);

  edpop.onclick = e => {
    if (e.target.closest('[data-ed-close]')) { edpop.classList.remove('show'); updateToolbar(); return; }
    if (e.target.closest('[data-ed-all]')) {
      const items = st._editItems || [];
      if (st.selectedEdits.size === items.length) st.selectedEdits.clear();
      else items.forEach(it => st.selectedEdits.add(it.key));
      renderEditsPop();
      return;
    }
    if (e.target.closest('[data-ed-del-sel]')) {
      const n = api.removeEditsByKeys([...st.selectedEdits]);
      if (n) {
        renderEditsPop();
        renderPanel(pan, api);
        updateToolbar();
        setTimeout(syncOverlays, 60);
        showToast(`Deleted ${n} edit${n > 1 ? 's' : ''}`);
      }
      return;
    }
    const delBtn = e.target.closest('[data-ed-del]');
    if (delBtn) {
      const n = api.removeEditsByKeys([delBtn.dataset.edDel]);
      if (n) {
        renderEditsPop();
        renderPanel(pan, api);
        updateToolbar();
        setTimeout(syncOverlays, 60);
        showToast('Edit deleted');
      }
      return;
    }
    const chkBtn = e.target.closest('[data-ed-chk]');
    if (chkBtn) {
      const k = chkBtn.dataset.edChk;
      if (st.selectedEdits.has(k)) st.selectedEdits.delete(k);
      else st.selectedEdits.add(k);
      renderEditsPop();
      return;
    }
    const row = e.target.closest('[data-ed-idx]');
    if (!row) return;
    const it = (st._editItems || [])[+row.dataset.edIdx];
    if (!it) return;
    if (it.type === 'pin') {
      const pinObj = st.pins.find(p => p.active && p.id === it.id);
      if (pinObj) {
        edpop.classList.remove('show');
        updateToolbar();
        scrollToPinAndEdit(pinObj);
      }
      return;
    }
    if (it.el && document.contains(it.el)) {
      edpop.classList.remove('show');
      updateToolbar();
      jumpToElement(it.el);
    }
  };

  // Export Modal helpers: Preset dropdown + Auto-fill + 1-click Copy Image
  const renderModalPresetDropdown = () => {
    const slot = mod.querySelector('[data-preset-dd]');
    if (!slot) return;
    const opts = GLOBAL_INSTRUCTION_PRESETS.map(p => ({ value: p.id, label: p.label, icon: LUCIDE.sparkles }));
    slot.innerHTML = renderDropdown(modalDdOpen, 'exportPreset', st.exportPreset, opts, { compact: true });
  };

  const applyExportPreset = presetId => {
    st.exportPreset = presetId;
    const noteEl = mod.querySelector('[data-note]');
    if (presetId === 'auto') noteEl.value = api.getAutoGlobalNote();
    else if (presetId === 'none') noteEl.value = '';
    else {
      const def = GLOBAL_INSTRUCTION_PRESETS.find(p => p.id === presetId);
      noteEl.value = def ? def.text : '';
    }
    renderModalPresetDropdown();
    updateModalExport();
  };

  const copyDataUrlAsPng = async (dataUrl, btn) => {
    const origHtml = btn.innerHTML;
    try {
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('no-clipboard-item');
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl; });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || img.width || 1;
      c.height = img.naturalHeight || img.height || 1;
      c.getContext('2d').drawImage(img, 0, 0);
      const blob = await new Promise(res => c.toBlob(res, 'image/png'));
      if (!blob) throw new Error('blob-fail');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      btn.innerHTML = `${icon(LUCIDE.check)}Copied!`;
      mod.querySelector('[data-ms]').textContent = '✓ Image copied to clipboard — press Ctrl+V directly in your AI chat!';
      setTimeout(() => (btn.innerHTML = origHtml), 1800);
    } catch (_) {
      mod.querySelector('[data-ms]').textContent = 'Browser blocked image copy — right-click the thumbnail → Copy image.';
      btn.innerHTML = `${icon(LUCIDE.image)}Right-click`;
      setTimeout(() => (btn.innerHTML = origHtml), 2000);
    }
  };

  top.onclick = e => {
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;
    if (b.dataset.m) { setMode(b.dataset.m !== 'select' && st.mode === b.dataset.m ? 'select' : b.dataset.m); return; }
    if (b.dataset.bp) {
      api.applyViewport(b.dataset.bp, b.dataset.bp === st.viewport.mode ? st.viewport.landscape : false);
      setTimeout(() => { renderGridOverlay(); syncOverlays(); }, 260);
      return;
    }
    if (b.dataset.bpRot !== undefined && st.viewport.mode !== 'desktop') {
      api.applyViewport(st.viewport.mode, !st.viewport.landscape);
      setTimeout(() => { renderGridOverlay(); syncOverlays(); }, 260);
      return;
    }
    const a = b.dataset.a;
    if (a === 'close') toggle(false);
    if (a === 'panel') { pan.classList.toggle('hid'); updateToolbar(); }
    if (a === 'grid') {
      st.grid.on = !st.grid.on;
      renderGridOverlay();
      renderPanel(pan, api);
      updateToolbar();
    }
    if (a === 'dark') {
      edpop.classList.remove('show');
      gridPop.classList.remove('show');
      const show = !darkPop.classList.contains('show');
      if (show && !st.darkMode && !st.darkIncludeInPatch) api.toggleDarkMode(true);
      if (show) renderDarkPop();
      darkPop.classList.toggle('show', show);
      updateToolbar();
    }
    if (a === 'a11y') {
      const isOpen = !st.shut.has('Accessibility (WCAG)') && !pan.classList.contains('hid') && st.panelTab === 'design';
      if (isOpen) {
        st.shut.add('Accessibility (WCAG)');
        syncPanel();
        updateToolbar();
      } else {
        pan.classList.remove('hid');
        st.panelTab = 'design';
        st.shut.delete('Accessibility (WCAG)');
        if (!st.sel) st.a11yScope = 'page';
        api.refreshA11y();
        updateToolbar();
        pan.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
    if (a === 'edits') {
      gridPop.classList.remove('show');
      darkPop.classList.remove('show');
      const show = !edpop.classList.contains('show');
      if (show) renderEditsPop();
      edpop.classList.toggle('show', show);
      updateToolbar();
    }
    if (a === 'preview') {
      st.preview = !st.preview;
      document.documentElement.dataset.apexm = st.preview ? 'preview' : st.mode;
      hov.style.display = 'none';
      updateToolbar();
      syncOverlays();
    }
    if (a === 'undo') api.undo();
    if (a === 'redo') api.redo();
    if (a === 'reset') {
      api.resetAll();
      mod.querySelector('[data-note]').value = '';
      mod.querySelector('[data-out]').value = '';
      mod.querySelector('[data-imgs]').textContent = '';
      lastGeneratedPatch = '';
      mod.classList.remove('show');
      edpop.classList.remove('show');
      gridPop.classList.remove('show');
      darkPop.classList.remove('show');
      cpopEl.classList.remove('show');
      csFloatEl.classList.remove('show');
      dsModalEl.classList.remove('show');
      renderGridOverlay();
      syncOverlays();
      renderPanel(pan, api);
      updateToolbar();
      showToast('All edits reset');
    }
    if (a === 'export') {
      edpop.classList.remove('show');
      gridPop.classList.remove('show');
      darkPop.classList.remove('show');
      modalDdOpen = null;
      applyExportPreset(st.exportPreset || 'auto');
      mod.querySelector('[data-ms]').textContent = 'Copy and paste into any AI coding assistant.';
      mod.classList.add('show');
      const refImgs = st.styleRefs.filter(r => r.active && r.img).map((r, i) => ({ u: r.img, name: `m84-ref-${i + 1}.png` }));
      const pinImgs = st.pins.filter(p => p.active).flatMap(p => p.imgs).map((u, i) => ({ u, name: `m84-note-${refImgs.length + i + 1}.png` }));
      const im = [...refImgs, ...pinImgs];
      st._exportImgs = im;
      const imgsBox = mod.querySelector('[data-imgs]');
      imgsBox.textContent = '';
      if (im.length) {
        const hint = document.createElement('div');
        hint.style.cssText = 'width:100%;color:#a1a1aa;font-size:11px';
        hint.textContent = 'Attached images (referenced by filename in the prompt above — Copy Patch tries to copy both text & image, or use Copy/Save):';
        imgsBox.appendChild(hint);
        im.forEach(({ u, name }, k) => {
          const fig = document.createElement('figure');
          fig.style.cssText = 'margin:0;padding:6px;background:#23232a;border:1px solid #3f3f46;border-radius:8px;display:flex;flex-direction:column;gap:5px;align-items:flex-start';
          const img = document.createElement('img');
          img.className = 'ax-th';
          img.style.marginTop = '0';
          img.src = u;
          const row = document.createElement('div');
          row.className = 'ax-row';
          row.style.width = '100%';
          const cap = document.createElement('span');
          cap.style.cssText = 'font-size:10.5px;color:#7dd3fc;font-weight:600;font-family:ui-monospace,monospace';
          cap.textContent = name;
          const cpBtn = document.createElement('button');
          cpBtn.type = 'button';
          cpBtn.className = 'ax-b pri';
          cpBtn.style.cssText = 'padding:3px 7px;font-size:10.5px';
          cpBtn.dataset.copyImg = String(k);
          cpBtn.innerHTML = `${icon(LUCIDE.copy)}Copy`;
          cpBtn.onclick = () => copyDataUrlAsPng(u, cpBtn);
          const dlBtn = document.createElement('a');
          dlBtn.href = u;
          dlBtn.download = name;
          dlBtn.className = 'ax-b';
          dlBtn.style.cssText = 'padding:3px 7px;font-size:10.5px;text-decoration:none';
          dlBtn.textContent = 'Save';
          row.append(cap, cpBtn, dlBtn);
          fig.append(img, row);
          imgsBox.appendChild(fig);
        });
      }
    }
  };

  subbar.onclick = e => {
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;
    if (b.dataset.sk) {
      st.shapeKind = b.dataset.sk;
      subbar.querySelectorAll('[data-sk]').forEach(x => x.classList.toggle('act', x === b));
    }
    if (b.dataset.sr) {
      st.shapeRole = b.dataset.sr;
      subbar.querySelectorAll('[data-sr]').forEach(x => x.classList.toggle('act', x === b));
    }
  };

  // Fixed Solid <-> Gradient switching for BOTH Default AND :hover/:focus!
  const clearGrad = prop => {
    if (!st.sel) return;
    const stateRec = st.activeState !== 'default' ? st.stateDiffs.get(st.sel)?.[st.activeState] : null;
    const hasGradBg =
      /gradient/i.test(stateRec?.backgroundImage?.raw || '') ||
      /gradient/i.test(st.sel.style.backgroundImage || '') ||
      /gradient/i.test(getComputedStyle(st.sel).backgroundImage || '');
    if (prop === 'backgroundColor' && hasGradBg) {
      api.setStyle(st.sel, 'backgroundImage', 'none');
    } else if (prop === 'color' && (stateRec?.backgroundClip?.raw === 'text' || st.sel.style.backgroundClip === 'text')) {
      api.setStyle(st.sel, 'backgroundImage', 'none');
      api.setStyle(st.sel, 'backgroundClip', 'border-box');
    }
  };

  const applyGrad = (prop, val, name) => {
    if (!st.sel) return;
    api.withTx(() => {
      if (prop === 'backgroundColor') {
        api.setStyle(st.sel, 'backgroundImage', val, name);
      } else if (prop === 'color') {
        api.setStyle(st.sel, 'backgroundImage', val, name);
        api.setStyle(st.sel, 'backgroundClip', 'text');
        api.setStyle(st.sel, 'color', 'transparent');
      }
      st.gradMeta.set(st.sel, Object.assign({}, st.gradMeta.get(st.sel), { [prop]: name }));
    });
  };

  // LIVE 60fps preview for Color & Gradient Studio on Default, :hover, and :focus!
  const previewCpopLive = () => {
    if (!st.sel || !st.cpop) return;
    pulseHideOutline();
    const cp = st.cpop;
    if (cp.prop === 'shadowColor') {
      const sd = parseShadow(getComputedStyle(st.sel).boxShadow);
      const shVal = `${sd.x}px ${sd.y}px ${sd.b}px ${sd.s}px ${hexToRgba(cp.stops[0].c, cp.alpha)}`;
      api.setLivePreview(st.sel, `box-shadow: ${shVal} !important;`);
      api.syncMaskShadow(st.sel, shVal);
      return;
    }
    const isGr = cp.mode === 'grad' && cp.prop !== 'borderColor';
    if (isGr) {
      const gStr = cp.rawGradOverride || buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) });
      if (cp.prop === 'backgroundColor') {
        api.setLivePreview(st.sel, `background-color: transparent !important; background-image: ${gStr} !important;`);
      } else {
        api.setLivePreview(st.sel, `background-image: ${gStr} !important; -webkit-background-clip: text !important; background-clip: text !important; color: transparent !important;`);
      }
    } else {
      const cVal = hexToRgba(cp.stops[0].c, cp.alpha);
      const isOutBorder = cp.prop === 'borderColor' && st.borderPos.get(st.sel) === 'outside';
      if (isOutBorder) {
        api.setLivePreview(st.sel, `outline-color: ${cVal} !important;`);
      } else {
        const cssProp = cp.prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        const clearBg = cp.prop === 'backgroundColor' ? 'background-image: none !important; ' : '';
        api.setLivePreview(st.sel, `${clearBg}${cssProp}: ${cVal} !important;`);
      }
    }
  };

  const syncCpopDom = (hex, boxEl) => {
    if (!st.cpop || !boxEl) return;
    const cp = st.cpop;
    const idx = cp.mode === 'grad' ? cp.activeStop : 0;
    cp.stops[idx].c = hex;
    cp.rawGradOverride = '';
    const pinEl = boxEl.querySelector(`[data-gpin="${idx}"]`);
    if (pinEl) pinEl.style.background = hex;
    const chipEl = boxEl.querySelector(`[data-stop-chip="${idx}"]`);
    if (chipEl) chipEl.style.background = hex;
    const hexSpan = boxEl.querySelector(`[data-stop-hex="${idx}"]`);
    if (hexSpan) hexSpan.textContent = hex;
    const curSw = boxEl.querySelector('[data-cp-curswatch]');
    if (curSw) curSw.style.background = hex;
    const hexInp = boxEl.querySelector('[data-cp-hex]');
    if (hexInp && shadow.activeElement !== hexInp) hexInp.value = hex;
    const dot = boxEl.querySelector('[data-cp-dot]');
    if (dot) dot.style.background = hex;
    const isGr = cp.mode === 'grad' && cp.prop !== 'borderColor';
    const prevEl = boxEl.querySelector('[data-cp-prev]');
    if (prevEl) {
      prevEl.style.background = isGr
        ? buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) })
        : hexToRgba(cp.stops[0].c, cp.alpha);
    }
    previewCpopLive();
    renderShapesOverlay();
  };

  const commitCpop = () => {
    if (!st.sel || !st.cpop) return;
    const cp = st.cpop;
    api.setLivePreview(null, '');
    const isGr = cp.mode === 'grad' && cp.prop !== 'borderColor';
    const val = isGr
      ? (cp.rawGradOverride || buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) }))
      : hexToRgba(cp.stops[0].c, cp.alpha);

    let tokName = '';
    if (cp.saveMode) {
      const rawName = slugify(cp.tokenName || '');
      const used = api.getPalette(true).map(c => c.n);
      tokName = '--' + (rawName || (isGr ? 'gradient-' : 'color-') + (st.customColors.length + 1));
      let idx = 2;
      while (used.includes(tokName)) tokName = '--' + (rawName || 'color') + '-' + idx++;
      st.customColors.push({ n: tokName, v: val, g: isGr ? 1 : 0 });
      st.sessionColors.add(tokName);
      api.persistColors();
      api.getPalette(true);
    }

    if (cp.prop === 'shadowColor') {
      const sd = parseShadow(getComputedStyle(st.sel).boxShadow);
      const shVal = `${sd.x}px ${sd.y}px ${sd.b}px ${sd.s}px ${hexToRgba(cp.stops[0].c, cp.alpha)}`;
      api.setStyle(st.sel, 'boxShadow', shVal, tokName);
      st.cpop = null;
      syncPanel();
      return;
    }

    if (isGr) {
      applyGrad(cp.prop, val, tokName);
    } else if (cp.prop === 'borderColor' && st.borderPos.get(st.sel) === 'outside') {
      const cs = getComputedStyle(st.sel);
      const curW = parseInt(cs.outlineWidth, 10) || 2;
      const curStyle = cs.outlineStyle !== 'none' ? cs.outlineStyle : 'solid';
      api.setStyle(st.sel, 'outline', `${curW}px ${curStyle} ${val}`, tokName);
    } else {
      api.withTx(() => {
        clearGrad(cp.prop);
        api.setStyle(st.sel, cp.prop, val, tokName);
      });
    }
    st.cpop = null;
    syncPanel();
  };

  const openColorStudio = (prop, saveMode = false) => {
    if (!st.sel) return;
    if (st.cpop && st.cpop.prop === prop && st.cpop.saveMode === saveMode) {
      api.setLivePreview(null, '');
      st.cpop = null;
      renderShapesOverlay();
      syncPanel();
      return;
    }
    const cs = getComputedStyle(st.sel);
    const stateRec = st.activeState !== 'default' ? st.stateDiffs.get(st.sel)?.[st.activeState] : null;
    let hex = '#0d99ff';
    let alpha = 1;
    let bi = '';
    let existingMedia = null;
    let isGrad = false;
    if (prop === 'shadowColor') {
      const sd = parseShadow(cs.boxShadow);
      hex = sd.c || '#000000';
      alpha = sd.o ?? 0.2;
    } else {
      const raw = stateRec?.[prop]?.raw || (prop === 'borderColor' ? cs.borderTopColor : cs[prop]);
      const m = (raw || '').match(/[\d.]+/g) || [];
      hex = normalizeColor(raw || '#0d99ff');
      alpha = m[3] !== undefined ? Math.max(0, Math.min(1, +m[3])) : 1;
      bi = stateRec?.backgroundImage?.raw || st.sel.style.backgroundImage || '';
      existingMedia = prop === 'backgroundColor' ? st.bgMedia.get(st.sel) : null;
      isGrad = !existingMedia && /gradient/i.test(bi) && prop !== 'borderColor';
    }
    const baseHsv = hexToHsv(hex);
    const secondStop = baseHsv.h >= 180 && baseHsv.h <= 245 && baseHsv.s > 0.3 ? '#8b5cf6' : '#38bdf8';
    st.openDropdown = null;
    st.cpop = {
      prop,
      tab: 'custom',
      mode: existingMedia ? existingMedia.kind : (isGrad ? 'grad' : 'solid'),
      gtype: /radial/i.test(bi) ? 'radial' : /conic/i.test(bi) ? 'conic' : 'linear',
      angle: 135,
      radialSize: 65,
      cx: 50,
      cy: 50,
      alpha: alpha === 0 ? 1 : alpha,
      stops: [{ c: hex, p: 0 }, { c: secondStop, p: 100 }],
      activeStop: 0,
      hsv: baseHsv,
      rawGradOverride: '',
      img: existingMedia?.kind === 'image'
        ? { ...existingMedia }
        : { url: '', size: 'cover', pos: 'center', overlay: 0.25, exportMode: 'url' },
      vid: existingMedia?.kind === 'video'
        ? { ...existingMedia }
        : { url: '', preset: 'aurora', overlay: 0.35, blur: 0, loop: true, muted: true, exportMode: 'url' },
      saveMode,
      tokenName: ''
    };
    renderShapesOverlay();
    syncPanel();
  };

  const buildShadowStr = () => {
    const q = k => pan.querySelector('[data-sh="' + k + '"]')?.value;
    const h = q('c') || '#000000';
    const rgb = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) || 0).join(',');
    return `${q('x') || 0}px ${q('y') || 0}px ${q('b') || 0}px ${q('s') || 0}px rgba(${rgb},${q('o') ?? 0.15})`;
  };

  const updateSvFromPointer = (svEl, kind, clientX, clientY) => {
    const br = svEl.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (clientX - br.left) / (br.width || 1)));
    const v = Math.max(0, Math.min(1, 1 - (clientY - br.top) / (br.height || 1)));
    const dot = svEl.querySelector(`[data-${kind}-dot]`);
    if (dot) {
      dot.style.left = Math.round(s * 100) + '%';
      dot.style.top = Math.round((1 - v) * 100) + '%';
    }
    if (kind === 'cp' && st.cpop) {
      st.cpop.hsv = { h: st.cpop.hsv?.h ?? 205, s, v };
      const hex = hsvToHex(st.cpop.hsv.h, s, v);
      syncCpopDom(hex, svEl.closest('[data-cpop-box]'));
    } else if (kind === 'sh' && st.sel) {
      const hueEl = pan.querySelector('[data-sh-hue]');
      const h = parseInt(hueEl?.value, 10) || 0;
      const hex = hsvToHex(h, s, v);
      if (dot) dot.style.background = hex;
      const hidden = pan.querySelector('[data-sh="c"]');
      if (hidden) hidden.value = hex;
      const sw = pan.querySelector('[data-sh-swatch]');
      if (sw) sw.style.background = hex;
      const shVal = buildShadowStr();
      if (st.activeState === 'default') st.sel.style.boxShadow = shVal;
      else api.setStyle(st.sel, 'boxShadow', shVal, '', false);
    }
  };

  // Drag & Drop color swatch from panel onto Gradient Stops inside floating Color Studio
  pan.addEventListener('dragstart', e => {
    const sw = e.target.closest('.ax-c');
    if (!sw || !sw.dataset.shx || sw.dataset.shx === '#gradient') return;
    e.dataTransfer?.setData('text/plain', sw.dataset.shx);
    pan._dragHex = sw.dataset.shx;
  });

  // Floating Figma Fill & Gradient Studio (outside right panel)
  cpopEl.addEventListener('mousedown', e => {
    if (e.target.closest('[data-cpop-drag]') && !e.target.closest('button')) {
      e.preventDefault();
      const r = cpopEl.getBoundingClientRect();
      cpopDrag = { x: e.clientX - r.left, y: e.clientY - r.top };
      Object.assign(cpopEl.style, { right: 'auto', left: r.left + 'px', top: r.top + 'px' });
      return;
    }
    const pin = e.target.closest('[data-gpin]');
    if (pin && st.cpop) {
      e.preventDefault();
      const idx = +pin.dataset.gpin;
      st.cpop.activeStop = idx;
      st.cpop.hsv = hexToHsv(st.cpop.stops[idx].c);
      const barEl = pin.closest('[data-gbar-wrap]')?.querySelector('.ax-gbar');
      if (barEl) gpinDrag = { idx, barEl, boxEl: cpopEl };
      pulseHideOutline(true);
      return;
    }
    const svCp = e.target.closest('[data-cp-sv]');
    if (svCp && st.cpop) {
      e.preventDefault();
      svDrag = { kind: 'cp', el: svCp };
      pulseHideOutline(true);
      updateSvFromPointer(svCp, 'cp', e.clientX, e.clientY);
    }
  });

  cpopEl.addEventListener('dragover', e => {
    const drop = e.target.closest('[data-drop-stop]');
    if (!drop) return;
    e.preventDefault();
    drop.classList.add('over');
  });
  cpopEl.addEventListener('dragleave', e => {
    const drop = e.target.closest('[data-drop-stop]');
    if (drop) drop.classList.remove('over');
  });
  cpopEl.addEventListener('drop', e => {
    const drop = e.target.closest('[data-drop-stop]');
    if (!drop || !st.cpop) return;
    e.preventDefault();
    drop.classList.remove('over');
    const hex = e.dataTransfer?.getData('text/plain') || pan._dragHex;
    if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return;
    const idx = +drop.dataset.dropStop;
    if (st.cpop.stops[idx]) {
      st.cpop.stops[idx].c = hex;
      st.cpop.activeStop = idx;
      st.cpop.hsv = hexToHsv(hex);
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
    }
  });

  cpopEl.addEventListener('input', e => {
    if (!st.cpop) return;
    const t = e.target;
    const cp = st.cpop;
    if (t.dataset.bgimgUrl !== undefined) { cp.img.url = t.value; return; }
    if (t.dataset.bgimgOv !== undefined) {
      cp.img.overlay = parseFloat(t.value);
      const lbl = cpopEl.querySelector('[data-bgimg-ov-lbl]');
      if (lbl) lbl.textContent = Math.round(cp.img.overlay * 100) + '%';
      return;
    }
    if (t.dataset.bgvidUrl !== undefined) { cp.vid.url = t.value; return; }
    if (t.dataset.bgvidOv !== undefined) {
      cp.vid.overlay = parseFloat(t.value);
      const lbl = cpopEl.querySelector('[data-bgvid-ov-lbl]');
      if (lbl) lbl.textContent = Math.round(cp.vid.overlay * 100) + '%';
      return;
    }
    if (t.dataset.bgvidBl !== undefined) {
      cp.vid.blur = parseInt(t.value, 10) || 0;
      const lbl = cpopEl.querySelector('[data-bgvid-bl-lbl]');
      if (lbl) lbl.textContent = cp.vid.blur + 'px';
      return;
    }
    if (t.dataset.stopPct !== undefined) {
      const idx = +t.dataset.stopPct;
      const p = Math.max(0, Math.min(100, parseInt(t.value, 10) || 0));
      if (cp.stops[idx]) {
        cp.stops[idx].p = p;
        cp.activeStop = idx;
        cp.rawGradOverride = '';
        const pin = cpopEl.querySelector(`[data-gpin="${idx}"]`);
        if (pin) pin.style.left = p + '%';
      }
    } else if (t.dataset.cpHue !== undefined) {
      liveSlider = { kind: 'cpop' };
      const h = parseInt(t.value, 10) || 0;
      cp.hsv = { h, s: cp.hsv?.s ?? 0.8, v: cp.hsv?.v ?? 0.9 };
      const sv = cpopEl.querySelector('[data-cp-sv]');
      if (sv) sv.style.background = `hsl(${h},100%,50%)`;
      syncCpopDom(hsvToHex(h, cp.hsv.s, cp.hsv.v), cpopEl);
      return;
    } else if (t.dataset.cpAng !== undefined) {
      liveSlider = { kind: 'cpop' };
      cp.angle = parseInt(t.value, 10) || 0;
      cp.rawGradOverride = '';
      const lbl = cpopEl.querySelector('[data-cp-ang-lbl]');
      if (lbl) lbl.textContent = cp.angle + '°';
      renderShapesOverlay();
    } else if (t.dataset.cpRadsize !== undefined) {
      liveSlider = { kind: 'cpop' };
      cp.radialSize = parseInt(t.value, 10) || 65;
      cp.rawGradOverride = '';
      const lbl = cpopEl.querySelector('[data-cp-radsize-lbl]');
      if (lbl) lbl.textContent = cp.radialSize + '%';
      renderShapesOverlay();
    } else if (t.dataset.cpOp !== undefined) {
      liveSlider = { kind: 'cpop' };
      cp.alpha = parseFloat(t.value);
      cp.rawGradOverride = '';
      const lbl = cpopEl.querySelector('[data-cp-op-lbl]');
      if (lbl) lbl.textContent = Math.round(cp.alpha * 100) + '%';
    } else if (t.dataset.cpHex !== undefined) {
      const hv = t.value.trim();
      if (/^#[0-9a-f]{6}$/i.test(hv)) {
        cp.hsv = hexToHsv(hv);
        const sv = cpopEl.querySelector('[data-cp-sv]');
        if (sv) sv.style.background = `hsl(${cp.hsv.h},100%,50%)`;
        const hue = cpopEl.querySelector('[data-cp-hue]');
        if (hue) hue.value = cp.hsv.h;
        const dot = cpopEl.querySelector('[data-cp-dot]');
        if (dot) {
          dot.style.left = Math.round(cp.hsv.s * 100) + '%';
          dot.style.top = Math.round((1 - cp.hsv.v) * 100) + '%';
        }
        syncCpopDom(hv, cpopEl);
      }
      return;
    } else if (t.dataset.cpTname !== undefined) {
      cp.tokenName = t.value;
      return;
    }
    const isGr = cp.mode === 'grad' && cp.prop !== 'borderColor';
    const prevEl = cpopEl.querySelector('[data-cp-prev]');
    if (prevEl) {
      prevEl.style.background = isGr
        ? buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) })
        : hexToRgba(cp.stops[0].c, cp.alpha);
    }
    previewCpopLive();
  });

  cpopEl.addEventListener('change', e => {
    const t = e.target;
    if (liveSlider?.kind === 'cpop') { liveSlider = null; restoreOutline(); return; }
    if (t.dataset.bgimgFile !== undefined && st.cpop) {
      const file = t.files?.[0];
      if (!file || file.size > 5 * 1024 * 1024) return;
      const fr = new FileReader();
      fr.onload = () => {
        if (typeof fr.result === 'string' && /^data:image\/(png|jpeg|webp);base64,/i.test(fr.result)) {
          st.cpop.img.url = fr.result;
          st.cpop.img.exportMode = 'placeholder';
          if (st.sel) api.applyBgImage(st.sel, st.cpop.img);
          syncPanel();
        }
      };
      fr.readAsDataURL(file);
      return;
    }
    if (t.dataset.bgvidFile !== undefined && st.cpop) {
      const file = t.files?.[0];
      if (!file || file.size > 40 * 1024 * 1024) return;
      st.cpop.vid.url = URL.createObjectURL(file);
      st.cpop.vid.exportMode = 'placeholder';
      if (st.sel) api.applyBgVideo(st.sel, st.cpop.vid);
      syncPanel();
    }
  });

  cpopEl.addEventListener('click', e => {
    if (!st.cpop) return;
    const stopBox = e.target.closest('[data-drop-stop]');
    if (stopBox && !e.target.closest('input,button')) {
      const idx = +stopBox.dataset.dropStop;
      st.cpop.activeStop = idx;
      st.cpop.hsv = hexToHsv(st.cpop.stops[idx].c);
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;
    if (b.dataset.cpopClose !== undefined) {
      api.setLivePreview(null, '');
      st.cpop = null;
      renderShapesOverlay();
      syncPanel();
      return;
    }
    if (b.dataset.cpTab) { st.cpop.tab = b.dataset.cpTab; renderColorStudioFloat(cpopEl, api); return; }
    if (b.dataset.libView) { st.libView = b.dataset.libView; renderColorStudioFloat(cpopEl, api); return; }
    if (b.dataset.bgimgSize) { st.cpop.img.size = b.dataset.bgimgSize; renderColorStudioFloat(cpopEl, api); return; }
    if (b.dataset.bgimgExp) { st.cpop.img.exportMode = b.dataset.bgimgExp; renderColorStudioFloat(cpopEl, api); return; }
    if (b.dataset.bgimgApply !== undefined && st.sel) {
      const urlVal = cpopEl.querySelector('[data-bgimg-url]')?.value?.trim() || st.cpop.img.url;
      st.cpop.img.url = urlVal;
      if (urlVal) {
        api.setLivePreview(null, '');
        api.applyBgImage(st.sel, st.cpop.img);
      }
      syncPanel();
      return;
    }
    if (b.dataset.bgvidPreset && st.sel) {
      st.cpop.vid.preset = b.dataset.bgvidPreset;
      st.cpop.vid.url = '';
      api.applyBgVideo(st.sel, st.cpop.vid);
      syncPanel();
      return;
    }
    if (b.dataset.bgvidApply !== undefined && st.sel) {
      const urlVal = cpopEl.querySelector('[data-bgvid-url]')?.value?.trim() || '';
      st.cpop.vid.url = urlVal;
      api.setLivePreview(null, '');
      api.applyBgVideo(st.sel, st.cpop.vid);
      syncPanel();
      return;
    }
    if (b.dataset.bgmediaClear !== undefined && st.sel) {
      api.clearBgMedia(st.sel);
      syncPanel();
      return;
    }
    if (b.dataset.cpReset && st.sel) {
      const prop = b.dataset.cpReset;
      api.setLivePreview(null, '');
      st.cpop = null;
      api.withTx(() => {
        if (prop === 'backgroundColor') {
          api.clearBgMedia(st.sel);
          api.setStyle(st.sel, 'backgroundImage', '');
        }
        api.setStyle(st.sel, prop, '');
      });
      renderShapesOverlay();
      syncPanel();
      return;
    }
    if (b.dataset.cpMode) {
      st.cpop.mode = b.dataset.cpMode;
      st.cpop.rawGradOverride = '';
      if (b.dataset.cpMode === 'solid' || b.dataset.cpMode === 'grad') {
        const idx = st.cpop.mode === 'grad' ? st.cpop.activeStop : 0;
        st.cpop.hsv = hexToHsv(st.cpop.stops[idx].c);
        previewCpopLive();
      } else {
        api.setLivePreview(null, '');
      }
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpGtype) {
      st.cpop.gtype = b.dataset.cpGtype;
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpRot !== undefined) {
      st.cpop.angle = (st.cpop.angle + 45) % 360;
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpAddstop !== undefined && st.cpop.stops.length < 3) {
      st.cpop.stops.splice(1, 0, { c: '#ec4899', p: 50 });
      st.cpop.activeStop = 1;
      st.cpop.hsv = hexToHsv('#ec4899');
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpRmidx !== undefined && st.cpop.stops.length > 2) {
      const idx = +b.dataset.cpRmidx;
      st.cpop.stops.splice(idx, 1);
      st.cpop.activeStop = Math.max(0, Math.min(st.cpop.stops.length - 1, st.cpop.activeStop));
      st.cpop.hsv = hexToHsv(st.cpop.stops[st.cpop.activeStop].c);
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpSwap !== undefined) {
      const colors = st.cpop.stops.map(s => s.c).reverse();
      st.cpop.stops.forEach((s, i) => (s.c = colors[i]));
      st.cpop.hsv = hexToHsv(st.cpop.stops[st.cpop.activeStop].c);
      st.cpop.rawGradOverride = '';
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpSw) {
      if (b.dataset.cpSwg === '1' && st.cpop.prop !== 'borderColor') {
        st.cpop.mode = 'grad';
        st.cpop.rawGradOverride = b.dataset.cpSwval || '';
        previewCpopLive();
        renderShapesOverlay();
        renderColorStudioFloat(cpopEl, api);
        return;
      }
      if (st.cpop.mode === 'image' || st.cpop.mode === 'video') st.cpop.mode = 'solid';
      const idx = st.cpop.mode === 'grad' ? st.cpop.activeStop : 0;
      if (st.cpop.stops[idx]) {
        st.cpop.stops[idx].c = b.dataset.cpSw;
        st.cpop.hsv = hexToHsv(b.dataset.cpSw);
        st.cpop.rawGradOverride = '';
      }
      previewCpopLive();
      renderShapesOverlay();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (b.dataset.cpApply) { commitCpop(); renderShapesOverlay(); }
  });

  // Hover highlight from Layers panel
  pan.addEventListener('mouseover', e => {
    if (st.panelTab !== 'layers') return;
    const row = e.target.closest('[data-layer-idx]');
    if (!row) return;
    const el = (st._layerNodes || [])[+row.dataset.layerIdx];
    if (!el || !document.contains(el)) return;
    const r = el.getBoundingClientRect();
    Object.assign(hov.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  });
  pan.addEventListener('mouseleave', () => {
    if (st.panelTab === 'layers') hov.style.display = 'none';
    if (st.spacingHighlight && !scrub) {
      st.spacingHighlight = null;
      renderShapesOverlay();
    }
  });

  // Draggable Inspector Panel via header grip handle (PJ 7)
  pan.addEventListener('mousedown', e => {
    if (e.target.closest('[data-pan-grip]')) {
      e.preventDefault();
      const r = pan.getBoundingClientRect();
      panDrag = { x: e.clientX - r.left, y: e.clientY - r.top };
      Object.assign(pan.style, {
        right: 'auto',
        bottom: 'auto',
        left: r.left + 'px',
        top: r.top + 'px',
        height: Math.min(innerHeight - 24, r.height) + 'px'
      });
    }
  });

  // Live Padding / Margin side highlight on focus or hover (zero px number clutter)
  pan.addEventListener('focusin', e => {
    const sp = e.target.closest?.('[data-sp-hl]');
    if (sp) {
      st.spacingHighlight = sp.dataset.spHl;
      renderShapesOverlay();
    }
  });
  pan.addEventListener('focusout', e => {
    if (e.target.closest?.('[data-sp-hl]') && !scrub) {
      st.spacingHighlight = null;
      renderShapesOverlay();
    }
  });
  pan.addEventListener('mouseover', e => {
    const sp = e.target.closest?.('[data-sp-hl]');
    if (sp && st.spacingHighlight !== sp.dataset.spHl) {
      st.spacingHighlight = sp.dataset.spHl;
      renderShapesOverlay();
    } else if (!sp && st.spacingHighlight && !scrub && !shadow.activeElement?.dataset?.spHl) {
      st.spacingHighlight = null;
      renderShapesOverlay();
    }
  });

  // Right-click delete custom colors & custom shapes
  pan.addEventListener('contextmenu', e => {
    const b = e.target.closest('.ax-c.cu');
    if (b && b.dataset.st) {
      e.preventDefault();
      const i = st.customColors.findIndex(c => c.n === b.dataset.st);
      if (i >= 0) {
        st.customColors.splice(i, 1);
        api.persistColors();
        api.getPalette(true);
        renderPanel(pan, api);
      }
      return;
    }
    const mb = e.target.closest('[data-mask]');
    if (mb && String(mb.dataset.mask).startsWith('custom-')) {
      e.preventDefault();
      api.deleteCustomShape(mb.dataset.mask);
    }
  });

  // Shared Drag & Drop + Input + Click helpers for Custom Section Builder (panel + floating studio)
  const attachCsDrag = container => {
    container.addEventListener('pointerdown', e => {
      const handle = e.target.closest('[data-cs-drag]');
      if (!handle) return;
      e.preventDefault();
      const fromIdx = +handle.dataset.csDrag;
      const stack = container.querySelector('[data-cs-stack]');
      const srcItem = handle.closest('.ax-cs-item');
      if (!stack || !srcItem) return;
      srcItem.classList.add('dragging');
      let toIdx = fromIdx;
      let placeAfter = false;

      const clearDrops = () => stack.querySelectorAll('.ax-cs-item').forEach(el => el.classList.remove('drop-top', 'drop-bot'));
      const onMove = ev => {
        clearDrops();
        const rows = [...stack.querySelectorAll('.ax-cs-item')];
        for (const row of rows) {
          const rect = row.getBoundingClientRect();
          if (ev.clientY >= rect.top && ev.clientY <= rect.bottom) {
            toIdx = +row.dataset.csIdx;
            placeAfter = ev.clientY > rect.top + rect.height / 2;
            if (toIdx !== fromIdx) row.classList.add(placeAfter ? 'drop-bot' : 'drop-top');
            break;
          }
        }
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', onUp, true);
        srcItem.classList.remove('dragging');
        clearDrops();
        let dest = toIdx + (placeAfter ? 1 : 0);
        if (dest > fromIdx) dest -= 1;
        const arr = st.customSection.blocks;
        if (dest !== fromIdx && dest >= 0 && dest < arr.length) {
          const [moved] = arr.splice(fromIdx, 1);
          arr.splice(dest, 0, moved);
          api.syncCustomSectionLive(st.sel);
          syncPanel();
        }
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', onUp, true);
    });
  };
  attachCsDrag(pan);
  attachCsDrag(csFloatEl);

  const handleCsInput = t => {
    if (t.dataset.csImgurl !== undefined) { st.customSection.imgUrl = t.value; api.syncCustomSectionLive(st.sel); return true; }
    if (t.dataset.csTxt !== undefined) {
      const blk = st.customSection.blocks[+t.dataset.csTxt];
      if (blk) {
        if (blk.type === 'ctas') blk.primary = t.value;
        else blk.text = t.value;
        const rowPrev = t.closest('.ax-cs-item')?.querySelector('.ax-cs-prev');
        if (rowPrev) rowPrev.textContent = blk.type === 'ctas' ? ((blk.count || 1) >= 2 ? `${blk.primary || 'Primary'} + ${blk.secondary || 'Secondary'}` : (blk.primary || 'Primary CTA')) : (blk.text || '(empty)');
        api.syncCustomSectionLive(st.sel);
      }
      return true;
    }
    if (t.dataset.csTxt2 !== undefined) {
      const blk = st.customSection.blocks[+t.dataset.csTxt2];
      if (blk && blk.type === 'ctas') {
        blk.secondary = t.value;
        const rowPrev = t.closest('.ax-cs-item')?.querySelector('.ax-cs-prev');
        if (rowPrev) rowPrev.textContent = `${blk.primary || 'Primary'} + ${blk.secondary || 'Secondary'}`;
        api.syncCustomSectionLive(st.sel);
      }
      return true;
    }
    return false;
  };

  const handleCsClick = e => {
    if (e.target.closest('[data-cs-fclose]')) {
      st.customSection.csFloat = false;
      syncPanel();
      return true;
    }
    const csTog = e.target.closest('[data-cs-tog]');
    if (csTog && !e.target.closest('[data-cs-rm],[data-cs-drag]')) {
      const id = csTog.dataset.csTog;
      st.customSection.openBlockId = st.customSection.openBlockId === id ? null : id;
      syncPanel();
      return true;
    }
    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return false;
    if (b.dataset.csFloat !== undefined) {
      st.customSection.csFloat = !st.customSection.csFloat;
      syncPanel();
      return true;
    }
    if (b.dataset.csAccLay !== undefined) { st.customSection.openLayout = !st.customSection.openLayout; syncPanel(); return true; }
    if (b.dataset.csLay) { st.customSection.layout = b.dataset.csLay; api.syncCustomSectionLive(st.sel); syncPanel(); return true; }
    if (b.dataset.csImgTog !== undefined) { st.customSection.hasImage = !st.customSection.hasImage; api.syncCustomSectionLive(st.sel); syncPanel(); return true; }
    if (b.dataset.csShape) { st.customSection.imgShape = b.dataset.csShape; api.syncCustomSectionLive(st.sel); syncPanel(); return true; }
    if (b.dataset.csCtacnt) {
      const [idx, cnt] = b.dataset.csCtacnt.split(':').map(Number);
      const blk = st.customSection.blocks[idx];
      if (blk) blk.count = cnt;
      api.syncCustomSectionLive(st.sel);
      syncPanel();
      return true;
    }
    if (b.dataset.csBlkshape) {
      const [idxStr, shp] = b.dataset.csBlkshape.split(':');
      const blk = st.customSection.blocks[+idxStr];
      if (blk) blk.shape = shp;
      api.syncCustomSectionLive(st.sel);
      syncPanel();
      return true;
    }
    if (b.dataset.csRm !== undefined) {
      const rm = st.customSection.blocks.splice(+b.dataset.csRm, 1)[0];
      if (rm && st.customSection.openBlockId === rm.id) st.customSection.openBlockId = null;
      api.syncCustomSectionLive(st.sel);
      syncPanel();
      return true;
    }
    if (b.dataset.csAdd) {
      const tp = b.dataset.csAdd;
      const id = 'cs_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      if (tp === 'heading') st.customSection.blocks.push({ id, type: 'heading', text: 'New Heading' });
      else if (tp === 'body') st.customSection.blocks.push({ id, type: 'body', text: 'Add supporting content or details here.' });
      else if (tp === 'image') st.customSection.blocks.push({ id, type: 'image', shape: 'rounded', text: '' });
      else if (tp === 'cta1') st.customSection.blocks.push({ id, type: 'ctas', count: 1, primary: 'Primary Action', secondary: 'Secondary' });
      else if (tp === 'cta2' || tp === 'ctas') st.customSection.blocks.push({ id, type: 'ctas', count: 2, primary: 'Primary Action', secondary: 'Secondary' });
      st.customSection.openBlockId = id;
      api.syncCustomSectionLive(st.sel);
      syncPanel();
      return true;
    }
    if (b.dataset.csApply !== undefined && st.sel) {
      pulseHideOutline();
      const wasInsert = st.blockMode === 'insert';
      api.applyCustomSection(st.sel);
      showToast(wasInsert ? 'Inserted Custom Section below!' : 'Custom Section applied!');
      setTimeout(syncOverlays, 80);
      return true;
    }
    return false;
  };

  csFloatEl.addEventListener('mousedown', e => {
    const hd = e.target.closest('[data-cs-fdrag]');
    if (!hd || e.target.closest('button')) return;
    e.preventDefault();
    const r = csFloatEl.getBoundingClientRect();
    Object.assign(csFloatEl.style, { left: r.left + 'px', top: r.top + 'px', right: 'auto' });
    const sx = e.clientX, sy = e.clientY, ox = r.left, oy = r.top;
    const onMv = ev => {
      csFloatEl.style.left = Math.max(8, Math.min(window.innerWidth - csFloatEl.offsetWidth - 8, ox + ev.clientX - sx)) + 'px';
      csFloatEl.style.top = Math.max(8, Math.min(window.innerHeight - 60, oy + ev.clientY - sy)) + 'px';
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMv, true);
      window.removeEventListener('mouseup', onUp, true);
    };
    window.addEventListener('mousemove', onMv, true);
    window.addEventListener('mouseup', onUp, true);
  });
  csFloatEl.addEventListener('input', e => {
    if (handleCsInput(e.target)) {
      const prev = csFloatEl.querySelector('.ax-cs-preview');
      if (prev && st.customSection.csFloat) {
        const tmp = document.createElement('div');
        renderCustomBuilderFloat(tmp, st);
        const nextPrev = tmp.querySelector('.ax-cs-preview');
        if (nextPrev) prev.innerHTML = nextPrev.innerHTML;
      }
    }
  });
  csFloatEl.addEventListener('click', e => { handleCsClick(e); });

  // 60FPS Live Input Handler
  pan.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.dsearch !== undefined) {
      st.designFilter = t.value;
      const pos = t.selectionStart;
      renderPanel(pan, api);
      const inp = pan.querySelector('[data-dsearch]');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      return;
    }
    if (t.dataset.lsearch !== undefined) {
      st.layerFilter = t.value;
      const pos = t.selectionStart;
      renderPanel(pan, api);
      const inp = pan.querySelector('[data-lsearch]');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      return;
    }
    if (t.dataset.crop !== undefined && st.sel) {
      const vals = { t: 0, r: 0, b: 0, l: 0 };
      pan.querySelectorAll('[data-crop]').forEach(inp => { vals[inp.dataset.crop] = Math.max(0, Math.min(45, parseInt(inp.value, 10) || 0)); });
      const lbl = t.closest('.ax-f')?.querySelector('.ax-row span:last-child');
      if (lbl) lbl.textContent = (vals[t.dataset.crop] || 0) + '%';
      const sum = vals.t + vals.r + vals.b + vals.l;
      api.withTx(() => {
        api.setStyle(st.sel, 'clipPath', sum ? `inset(${vals.t}% ${vals.r}% ${vals.b}% ${vals.l}%)` : '');
        if (/^(IMG|VIDEO)$/.test(st.sel.tagName) && sum) api.setStyle(st.sel, 'objectFit', 'cover');
      });
      return;
    }
    if (t.dataset.efadePct !== undefined && st.sel) {
      const pct = Math.max(10, Math.min(50, parseInt(t.value, 10) || 25));
      st.sel.dataset.m84FadePct = String(pct);
      const kind = st.sel.dataset.m84Fade || 'bottom';
      const val = kind === 'bottom' ? `linear-gradient(to bottom, black 0%, black ${100 - pct}%, transparent 100%)`
        : kind === 'top' ? `linear-gradient(to top, black 0%, black ${100 - pct}%, transparent 100%)`
        : kind === 'tb' ? `linear-gradient(to bottom, transparent 0%, black ${pct}%, black ${100 - pct}%, transparent 100%)`
        : kind === 'lr' ? `linear-gradient(to right, transparent 0%, black ${pct}%, black ${100 - pct}%, transparent 100%)`
        : `radial-gradient(ellipse at center, black ${100 - pct * 1.4}%, transparent 100%)`;
      api.setStyle(st.sel, 'maskImage', val);
      api.setStyle(st.sel, 'WebkitMaskImage', val);
      renderPanel(pan, api);
      return;
    }
    if (t.dataset.refUrl !== undefined || t.dataset.dmdUrl !== undefined) { st.refDraft.url = t.value; return; }
    if (t.dataset.refNote !== undefined) { st.refDraft.note = t.value; return; }
    if (t.dataset.refDmd !== undefined) { st.refDraft.designMd = t.value; return; }
    if (handleCsInput(t)) {
      const prev = pan.querySelector('.ax-cs-preview');
      if (prev) {
        const tmp = document.createElement('div');
        st.customSection.csFloat = true;
        renderCustomBuilderFloat(tmp, st);
        st.customSection.csFloat = false;
        const nextPrev = tmp.querySelector('.ax-cs-preview');
        if (nextPrev) prev.innerHTML = nextPrev.innerHTML;
      }
      return;
    }
    if (t.dataset.smHscale !== undefined) {
      const v = parseInt(t.value, 10) || 100;
      const lbl = pan.querySelector('[data-sm-hlbl]');
      if (lbl) lbl.textContent = v + '%';
      st.simple.headingScale = v;
      api.syncSimpleCss();
      return;
    }
    if (t.dataset.smBscale !== undefined) {
      const v = parseInt(t.value, 10) || 100;
      const lbl = pan.querySelector('[data-sm-blbl]');
      if (lbl) lbl.textContent = v + '%';
      st.simple.bodyScale = v;
      api.syncSimpleCss();
      return;
    }
    if (t.dataset.gpNum) {
      st.grid[t.dataset.gpNum] = parseInt(t.value, 10) || 0;
      st.grid.preset = 'custom';
      st.grid.on = true;
      renderGridOverlay();
      updateToolbar();
      return;
    }
    if (t.dataset.gpOp !== undefined) {
      st.grid.opacity = parseFloat(t.value);
      renderGridOverlay();
      return;
    }

    if (!st.sel) return;

    // Shadow Hue slider
    if (t.dataset.shHue !== undefined) {
      if (!liveSlider || liveSlider.kind !== 'shadow') liveSlider = { kind: 'shadow', prevInline: st.sel.style.boxShadow };
      pulseHideOutline(true);
      const h = parseInt(t.value, 10) || 0;
      const curHex = pan.querySelector('[data-sh="c"]')?.value || '#000000';
      const curHsv = hexToHsv(curHex);
      const hex = hsvToHex(h, Math.max(0.2, curHsv.s), Math.max(0.2, curHsv.v));
      const sv = pan.querySelector('[data-sh-sv]');
      if (sv) sv.style.background = `hsl(${h},100%,50%)`;
      const dot = pan.querySelector('[data-sh-dot]');
      if (dot) dot.style.background = hex;
      const hidden = pan.querySelector('[data-sh="c"]');
      if (hidden) hidden.value = hex;
      const sw = pan.querySelector('[data-sh-swatch]');
      if (sw) sw.style.background = hex;
      const shVal = buildShadowStr();
      if (st.activeState === 'default') st.sel.style.boxShadow = shVal;
      else api.setStyle(st.sel, 'boxShadow', shVal, '', false);
      api.syncMaskShadow(st.sel, shVal);
      return;
    }

    // Mask Depth slider (60fps!)
    if (t.dataset.mdepth !== undefined) {
      const depth = parseInt(t.value, 10) || 12;
      st.maskDepth = depth;
      liveSlider = { kind: 'mask', depth };
      pulseHideOutline(true);
      const lbl = pan.querySelector('[data-mdepth-lbl]');
      if (lbl) lbl.textContent = depth + '%';
      const cur = st.masks.get(st.sel);
      const preset = MASK_PRESETS.find(m => m.id === cur?.preset);
      if (preset) {
        const raw = preset.build(depth);
        st.sel.style.clipPath = cur?.round > 0 && raw.startsWith('polygon(')
          ? api.setRoundedClipPath(st.sel, raw, cur.round)
          : raw;
      }
      return;
    }

    // Mask Corner Roundness slider (60fps smooth SVG clipPath for Blob, Cube, Hexagon, Pen!)
    if (t.dataset.mround !== undefined) {
      const round = parseInt(t.value, 10) || 0;
      liveSlider = { kind: 'mround', round };
      pulseHideOutline(true);
      const lbl = pan.querySelector('[data-mround-lbl]');
      if (lbl) lbl.textContent = round + '%';
      const cur = st.masks.get(st.sel);
      if (cur && cur.rawClip?.startsWith('polygon(')) {
        st.sel.style.clipPath = round > 0
          ? api.setRoundedClipPath(st.sel, cur.rawClip, round)
          : cur.rawClip;
      }
      return;
    }

    if (t.dataset.radSlider !== undefined) {
      const valNum = parseInt(t.value, 10) || 0;
      const unit = st.radiusUnit || 'px';
      if (!liveSlider || liveSlider.kind !== 'radius') liveSlider = { kind: 'radius', prevInline: st.sel.style.borderRadius };
      pulseHideOutline(true);
      const lbl = pan.querySelector('[data-rad-lbl]');
      if (lbl) lbl.textContent = valNum + unit;
      const numInp = pan.querySelector('[data-rad-num]');
      if (numInp) numInp.value = valNum;
      if (st.activeState === 'default') st.sel.style.borderRadius = valNum + unit;
      else api.setStyle(st.sel, 'borderRadius', valNum + unit, '', false);
      return;
    }

    if (t.dataset.opSlider !== undefined) {
      if (!liveSlider || liveSlider.kind !== 'opacity') liveSlider = { kind: 'opacity', prevInline: st.sel.style.opacity };
      pulseHideOutline(true);
      const lbl = pan.querySelector('[data-op-lbl]');
      if (lbl) lbl.textContent = Math.round(parseFloat(t.value) * 100) + '%';
      if (st.activeState === 'default') st.sel.style.opacity = t.value;
      else api.setStyle(st.sel, 'opacity', t.value, '', false);
      return;
    }

    if (t.dataset.sh) {
      if (!liveSlider || liveSlider.kind !== 'shadow') liveSlider = { kind: 'shadow', prevInline: st.sel.style.boxShadow };
      pulseHideOutline(true);
      if (t.dataset.sh === 'o') {
        const lbl = pan.querySelector('[data-sho-lbl]');
        if (lbl) lbl.textContent = Math.round(parseFloat(t.value) * 100) + '%';
      }
      const shVal = buildShadowStr();
      if (st.activeState === 'default') st.sel.style.boxShadow = shVal;
      else api.setStyle(st.sel, 'boxShadow', shVal, '', false);
      api.syncMaskShadow(st.sel, shVal);
      return;
    }

    if (t.dataset.motdur !== undefined) {
      const dur = parseInt(t.value, 10) || 500;
      const lbl = pan.querySelector('[data-motdur-lbl]');
      if (lbl) lbl.textContent = dur + 'ms';
      const cur = st.motionBlocks.get(st.sel);
      if (cur) { cur.duration = dur; api.syncLiveCss(); }
      return;
    }

    if (t.dataset.fx) {
      const v = parseFloat(t.value) || 0;
      pulseHideOutline();
      api.setStyle(st.sel, t.dataset.fx, v ? `blur(${v}px)` : 'none');
      return;
    }
    if (!t.dataset.p || t.tagName === 'BUTTON' || t.type === 'text' || t.type === 'number') return;
    pulseHideOutline();
    api.setStyle(st.sel, t.dataset.p, t.value);
  });

  // Commit final values on change
  pan.addEventListener('change', e => {
    const t = e.target;

    if (t.dataset.refFile !== undefined) {
      const file = t.files?.[0];
      if (!file || file.size > 5 * 1024 * 1024) return;
      const fr = new FileReader();
      fr.onload = async () => {
        if (typeof fr.result !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/i.test(fr.result)) return;
        st.refDraft.img = fr.result;
        st.refDraft.extractedColors = await extractPaletteFromImage(fr.result, 5);
        renderPanel(pan, api);
      };
      fr.readAsDataURL(file);
      return;
    }

    if (t.dataset.refMdfile !== undefined) {
      const file = t.files?.[0];
      if (!file || file.size > 512 * 1024) return;
      const fr = new FileReader();
      fr.onload = () => {
        if (typeof fr.result === 'string') {
          st.refDraft.designMd = fr.result;
          renderPanel(pan, api);
        }
      };
      fr.readAsText(file);
      return;
    }

    if (t.dataset.styleImport !== undefined) {
      const file = t.files?.[0];
      t.value = '';
      if (!file || file.size > 256 * 1024) { showToast('Preset file must be under 256 KB'); return; }
      const fr = new FileReader();
      fr.onload = () => {
        if (typeof fr.result !== 'string') return;
        const res = api.importStylePreset(fr.result);
        showToast(res.ok ? `Imported style preset (${res.summary})` : (res.error || 'Invalid preset JSON'));
        renderPanel(pan, api);
        updateToolbar();
      };
      fr.readAsText(file);
      return;
    }

    if (t.dataset.rscopeTog !== undefined) {
      st.refScope = t.checked ? 'global' : 'section';
      renderPanel(pan, api);
      return;
    }

    if (t.dataset.syncSame !== undefined) {
      st.syncSameType = t.checked;
      api.syncSameTypeCss();
      showToast(t.checked ? 'Visual preview synced across matching elements' : 'Matching element preview OFF');
      return;
    }

    if (t.dataset.smHscale !== undefined) { api.setSimpleProp('headingScale', parseInt(t.value, 10) || 100); return; }
    if (t.dataset.smBscale !== undefined) { api.setSimpleProp('bodyScale', parseInt(t.value, 10) || 100); return; }
    if (t.dataset.gpOn !== undefined) {
      st.grid.on = t.checked;
      renderGridOverlay();
      updateToolbar();
      return;
    }
    if (t.dataset.gpPatch !== undefined) {
      st.grid.includeInPatch = t.checked;
      updateToolbar();
      return;
    }
    if (t.dataset.dpPreview !== undefined) {
      api.toggleDarkMode(t.checked);
      renderPanel(pan, api);
      updateToolbar();
      return;
    }
    if (t.dataset.dpPatch !== undefined) {
      st.darkIncludeInPatch = t.checked;
      renderPanel(pan, api);
      updateToolbar();
      return;
    }
    if (t.dataset.reparentTog !== undefined) {
      st.dragReparent = !!t.checked;
      renderPanel(pan, api);
      showToast(st.dragReparent ? 'Drag between blocks ON' : 'Free / Magnetic Move ONLY');
      return;
    }
    if (t.dataset.magTog !== undefined) {
      if (t.checked) {
        st.magneticSnap = st._lastMagMode || 'both';
      } else {
        st.magneticSnap = 'off';
      }
      renderPanel(pan, api);
      showToast(st.magneticSnap === 'off' ? 'Magnetic Snap OFF' : `Magnetic Snap ON (${st.magneticSnap})`);
      return;
    }
    if (t.dataset.bmodeTog !== undefined) {
      st.blockMode = t.checked ? 'insert' : 'replace';
      renderPanel(pan, api);
      return;
    }
    if (t.dataset.bkeep !== undefined) {
      st.blockKeepContent = t.checked;
      renderPanel(pan, api);
      return;
    }
    if (t.dataset.a11yPatch !== undefined) {
      st.a11yIncludeInPatch = t.checked;
      updateToolbar();
      return;
    }
    if (t.dataset.lock !== undefined) { st.lock = t.checked; return; }
    if (!st.sel) return;

    if (t.dataset.mdepth !== undefined) {
      const depth = parseInt(t.value, 10) || 12;
      liveSlider = null;
      restoreOutline();
      const cur = st.masks.get(st.sel);
      const preset = MASK_PRESETS.find(m => m.id === cur?.preset);
      if (preset) api.applyMask(st.sel, preset, depth, null, cur?.round ?? null);
      return;
    }

    if (t.dataset.mround !== undefined) {
      const round = parseInt(t.value, 10) || 0;
      liveSlider = null;
      restoreOutline();
      const cur = st.masks.get(st.sel);
      if (cur) {
        const preset = MASK_PRESETS.find(m => m.id === cur.preset) || { id: cur.preset, name: cur.name, build: () => cur.rawClip };
        api.applyMask(st.sel, preset, cur.depth, cur.rawClip, round);
      }
      return;
    }

    if (t.dataset.radSlider !== undefined || t.dataset.radNum !== undefined) {
      const valNum = Math.max(0, parseInt(t.value, 10) || 0);
      const unit = st.radiusUnit || 'px';
      if (liveSlider?.kind === 'radius' && st.activeState === 'default') st.sel.style.borderRadius = liveSlider.prevInline;
      liveSlider = null;
      restoreOutline();
      api.setStyle(st.sel, 'borderRadius', valNum + unit);
      return;
    }

    if (t.dataset.opSlider !== undefined) {
      if (liveSlider?.kind === 'opacity' && st.activeState === 'default') st.sel.style.opacity = liveSlider.prevInline;
      liveSlider = null;
      restoreOutline();
      api.setStyle(st.sel, 'opacity', t.value);
      return;
    }

    if (t.dataset.sh || t.dataset.shHue !== undefined) {
      const shVal = buildShadowStr();
      if (liveSlider?.kind === 'shadow' && st.activeState === 'default') st.sel.style.boxShadow = liveSlider.prevInline;
      liveSlider = null;
      restoreOutline();
      api.setStyle(st.sel, 'boxShadow', shVal);
      return;
    }

    if (t.dataset.motdur !== undefined) {
      const cur = st.motionBlocks.get(st.sel);
      if (cur) api.setMotion(st.sel, cur.preset, parseInt(t.value, 10) || cur.duration);
      return;
    }

    if (!t.dataset.p || !(t.type === 'text' || t.type === 'number')) return;
    const p = t.dataset.p;
    let v = t.value.trim();
    if (p === 'scale') {
      const num = parseFloat(v);
      if (!Number.isFinite(num)) { renderPanel(pan, api); return; }
      v = String(num / 100);
    } else if (v.toLowerCase() === 'full') v = '9999px';
    else if (t.type === 'number' || /^-?\d+(\.\d+)?$/.test(v)) {
      const num = parseFloat(v);
      if (!Number.isFinite(num)) { renderPanel(pan, api); return; }
      v = p === 'lineHeight' ? String(num) : num + 'px';
    }
    if (v !== '' && !api.isValidStyleVal(p, v)) { renderPanel(pan, api); return; }
    pulseHideOutline();
    if (p === 'borderWidth' && st.borderPos.get(st.sel) === 'outside') {
      const cs = getComputedStyle(st.sel);
      const stStyle = cs.outlineStyle !== 'none' ? cs.outlineStyle : 'solid';
      const stCol = cs.outlineColor || '#0d99ff';
      api.setStyle(st.sel, 'outline', parseFloat(v) > 0 ? `${v} ${stStyle} ${stCol}` : 'none');
      return;
    }
    if ((p === 'width' || p === 'height') && st.lock && v !== '') {
      const beforeRect = st.sel.getBoundingClientRect();
      const ratio = beforeRect.width / (beforeRect.height || 1);
      api.withTx(() => {
        if (!api.setStyle(st.sel, p, v)) return;
        const afterRect = st.sel.getBoundingClientRect();
        if (p === 'width' && afterRect.width > 0) api.setStyle(st.sel, 'height', Math.round(afterRect.width / ratio) + 'px');
        else if (p === 'height' && afterRect.height > 0) api.setStyle(st.sel, 'width', Math.round(afterRect.height * ratio) + 'px');
      });
    } else {
      api.setStyle(st.sel, p, v);
    }
  });

  // Style Reference Ctrl+V image paste
  pan.addEventListener('paste', e => {
    if (!e.target.closest('[data-ref-drop]')) return;
    for (const it of e.clipboardData?.items || []) {
      if (/^image\/(png|jpeg|webp)$/i.test(it.type)) {
        const file = it.getAsFile();
        if (!file || file.size > 5 * 1024 * 1024) continue;
        e.preventDefault();
        const fr = new FileReader();
        fr.onload = async () => {
          if (typeof fr.result !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/i.test(fr.result)) return;
          st.refTab = 'image';
          st.refDraft.img = fr.result;
          st.refDraft.extractedColors = await extractPaletteFromImage(fr.result, 5);
          renderPanel(pan, api);
        };
        fr.readAsDataURL(file);
        break;
      }
    }
  });

  dsModalEl.onclick = e => {
    if (e.target === dsModalEl || e.target.closest('[data-ds-mclose]')) {
      dsModalEl.classList.remove('show');
      return;
    }
    const ap = e.target.closest('[data-ds-mapply]');
    if (ap) {
      const preset = DESIGN_STYLE_PRESETS.find(p => p.id === ap.dataset.dsMapply);
      if (preset) {
        st.refDraft.designMd = preset.md;
        api.applyDesignMdLive(preset.md);
        dsModalEl.classList.remove('show');
        showToast(`Style applied: ${preset.name}`);
      }
    }
  };

  // Panel Click Handler
  pan.addEventListener('click', e => {
    // Custom Shadow DOM Dropdown toggle & pick (Fixes PJ 3!)
    const ddToggle = e.target.closest('[data-dd-toggle]');
    if (ddToggle) {
      e.stopPropagation();
      const id = ddToggle.dataset.ddToggle;
      st.openDropdown = st.openDropdown === id ? null : id;
      renderPanel(pan, api);
      return;
    }
    const ddPick = e.target.closest('[data-dd-pick]');
    if (ddPick) {
      e.stopPropagation();
      const id = ddPick.dataset.ddPick;
      const val = ddPick.dataset.ddVal;
      st.openDropdown = null;
      if (id === 'blockCat') { st.blockCat = val; renderPanel(pan, api); return; }
      if (id === 'motionCat') { st.motionCat = val; renderPanel(pan, api); return; }
      if (id === 'refTab') { st.refTab = val; renderPanel(pan, api); return; }
      if (id === 'simpleFont') { api.setSimpleProp('font', val); renderPanel(pan, api); return; }
      if (!st.sel) { renderPanel(pan, api); return; }
      pulseHideOutline();
      if (id === 'fontFamily' || id === 'fontWeight') {
        const finalVal = id === 'fontFamily' ? resolveAndLoadGoogleFont(val) : val;
        api.setStyle(st.sel, id, finalVal);
      } else if (id === 'textStyle') {
        const preset = TEXT_STYLES[val];
        if (preset) {
          api.withTx(() => {
            api.setStyle(st.sel, 'fontSize', preset[0]);
            api.setStyle(st.sel, 'fontWeight', preset[1]);
            api.setStyle(st.sel, 'lineHeight', preset[2]);
            api.setStyle(st.sel, 'letterSpacing', preset[3]);
          });
        }
      } else if (id === 'borderStyle') {
        if (st.borderPos.get(st.sel) === 'outside') {
          const cs = getComputedStyle(st.sel);
          const curW = parseInt(cs.outlineWidth, 10) || 2;
          const curCol = cs.outlineColor || '#0d99ff';
          api.setStyle(st.sel, 'outline', val === 'none' ? 'none' : `${curW}px ${val} ${curCol}`);
        } else {
          api.withTx(() => {
            api.setStyle(st.sel, 'borderStyle', val);
            if (val !== 'none' && !parseInt(getComputedStyle(st.sel).borderTopWidth, 10)) {
              api.setStyle(st.sel, 'borderWidth', '2px');
            }
          });
        }
      } else if (id === 'addfx') {
        st.fxOpen.add(val);
        if (val === 'sh') api.setStyle(st.sel, 'boxShadow', '0px 4px 12px 0px rgba(0,0,0,.15)');
        if (val === 'bl') api.setStyle(st.sel, 'filter', 'blur(4px)');
        if (val === 'bb') api.setStyle(st.sel, 'backdropFilter', 'blur(8px)');
        if (val === 'nz') api.setStyle(st.sel, 'backgroundImage', NOISE_SVG);
      }
      renderPanel(pan, api);
      return;
    }

    // Close open custom dropdown when clicking elsewhere inside panel
    if (st.openDropdown && !e.target.closest('.ax-dd')) {
      st.openDropdown = null;
      pan.querySelectorAll('.ax-dd.open').forEach(d => d.classList.remove('open'));
    }

    if (handleCsClick(e)) return;

    const ltog = e.target.closest('[data-ltog]');
    if (ltog) {
      e.stopPropagation();
      const el = (st._layerNodes || [])[+ltog.dataset.ltog];
      if (el) {
        st.collapsedLayers.has(el) ? st.collapsedLayers.delete(el) : st.collapsedLayers.add(el);
        renderPanel(pan, api);
      }
      return;
    }
    const lrow = e.target.closest('[data-layer-idx]');
    if (lrow) {
      const el = (st._layerNodes || [])[+lrow.dataset.layerIdx];
      if (el && document.contains(el)) jumpToElement(el, { keepTab: true, fromLayers: true });
      return;
    }

    const favBtn = e.target.closest('[data-fav-mask]');
    if (favBtn) {
      e.stopPropagation();
      api.toggleFavMask(favBtn.dataset.favMask);
      return;
    }

    const maskBtn = e.target.closest('[data-mask]');
    if (maskBtn && st.sel) {
      const id = maskBtn.dataset.mask;
      const curM = st.masks.get(st.sel);
      pulseHideOutline();
      if (curM && curM.preset === id) {
        api.applyMask(st.sel, null, st.maskDepth);
        return;
      }
      const preset = MASK_PRESETS.find(m => m.id === id);
      if (preset) api.applyMask(st.sel, preset, st.maskDepth);
      else {
        const custom = st.customShapes.find(s => s.id === id);
        if (custom) api.applyMask(st.sel, { id: custom.id, name: custom.name, build: () => custom.clipPath }, st.maskDepth, custom.clipPath, 0);
      }
      return;
    }

    // WCAG Accessibility Validator clicks (work with or without selected element!)
    const a11yFixBtn = e.target.closest('[data-a11y-fix]');
    if (a11yFixBtn) {
      e.stopPropagation();
      const iss = st.a11yReport?.issues?.[+a11yFixBtn.dataset.a11yFix];
      if (iss?.el && iss.fixColor) {
        pulseHideOutline();
        api.setStyle(iss.el, 'color', iss.fixColor);
        api.refreshA11y();
      }
      return;
    }
    const a11yRow = e.target.closest('[data-a11y-jump]');
    if (a11yRow) {
      const iss = st.a11yReport?.issues?.[+a11yRow.dataset.a11yJump];
      if (iss?.el && document.contains(iss.el)) jumpToElement(iss.el);
      return;
    }

    const fxTog = e.target.closest('[data-fx-tog]');
    if (fxTog && !e.target.closest('[data-rm]')) {
      const k = fxTog.dataset.fxTog;
      st.fxOpen.has(k) ? st.fxOpen.delete(k) : st.fxOpen.add(k);
      renderPanel(pan, api);
      return;
    }

    const b = e.target.closest('button,[data-dstyle]');
    if (!b) return;

    if (b.dataset.a11yScope) { st.a11yScope = b.dataset.a11yScope; api.refreshA11y(); return; }
    if (b.dataset.a11yScan !== undefined) { api.refreshA11y(); return; }
    if (b.dataset.a11yList !== undefined) { st.a11yListOpen = !st.a11yListOpen; renderPanel(pan, api); return; }
    if (b.dataset.a11yFixall !== undefined) {
      const fixable = (st.a11yReport?.issues || []).filter(i => i.fixColor && i.el && document.contains(i.el));
      if (fixable.length) {
        pulseHideOutline();
        api.withTx(() => {
          fixable.forEach(iss => api.setStyle(iss.el, 'color', iss.fixColor));
        });
        api.refreshA11y();
      }
      return;
    }
    if (b.dataset.motCat) { st.motionCat = b.dataset.motCat; renderPanel(pan, api); return; }

    if (b.dataset.ptab) { st.panelTab = b.dataset.ptab; if (st.panelTab === 'layers' && st.sel) st._scrollLayerToSel = true; st.openDropdown = null; if (st.panelTab !== 'design' && st.cpop) { api.setLivePreview(null, ''); st.cpop = null; renderShapesOverlay(); } syncPanel(); updateToolbar(); return; }
    if (b.dataset.uimode) {
      st.uiMode = b.dataset.uimode;
      st.openDropdown = null;
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.smCol) {
      api.setSimpleProp('brandColor', st.simple.brandColor === b.dataset.smCol ? '' : b.dataset.smCol);
      return;
    }
    if (b.dataset.smRad) {
      api.setSimpleProp('radius', st.simple.radius === b.dataset.smRad ? '' : b.dataset.smRad);
      return;
    }
    if (b.dataset.smDen) {
      api.setSimpleProp('density', st.simple.density === b.dataset.smDen ? '' : b.dataset.smDen);
      return;
    }
    if (b.dataset.smTheme) {
      if (b.dataset.smTheme === 'orig') { api.toggleDarkMode(false); st.darkIncludeInPatch = false; }
      else { if (!st.darkMode) api.toggleDarkMode(true); api.setThemeTarget(b.dataset.smTheme); }
      renderPanel(pan, api);
      updateToolbar();
      return;
    }
    if (b.dataset.smReset !== undefined) {
      api.resetSimple();
      if (st.designMdApplied) api.clearDesignMd();
      showToast('Simple styles reset');
      return;
    }
    if (b.dataset.magMode) {
      st.magneticSnap = b.dataset.magMode;
      st._lastMagMode = b.dataset.magMode;
      renderPanel(pan, api);
      showToast(`Magnetic Snap: ${b.dataset.magMode === 'both' ? 'Grid & Blocks' : b.dataset.magMode === 'grid' ? 'Grid' : 'Blocks'}`);
      return;
    }
    if (b.dataset.dview) {
      st.designView = b.dataset.dview;
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.gsec) {
      st.activeGridSec = st.activeGridSec === b.dataset.gsec ? null : b.dataset.gsec;
      renderPanel(pan, api);
      if (st.activeGridSec) pan.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (b.dataset.gsecClose !== undefined) {
      st.activeGridSec = null;
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.dsPreview) {
      const preset = DESIGN_STYLE_PRESETS.find(p => p.id === b.dataset.dsPreview);
      if (preset) {
        dsModalEl.innerHTML = renderStylePresetModal(preset);
        dsModalEl.classList.add('show');
      }
      return;
    }
    if (b.dataset.dstyle) {
      const preset = DESIGN_STYLE_PRESETS.find(p => p.id === b.dataset.dstyle);
      if (preset) {
        st.refDraft.designMd = preset.md;
        api.applyDesignMdLive(preset.md);
        showToast(`${preset.name} style applied live!`);
      }
      return;
    }
    if (b.dataset.fxDone) {
      st.fxOpen.delete(b.dataset.fxDone);
      showToast('Effect saved');
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.bcat) { st.blockCat = b.dataset.bcat; renderPanel(pan, api); return; }
    if (b.dataset.bmode) { st.blockMode = b.dataset.bmode; renderPanel(pan, api); return; }
    if (b.dataset.gpPreset) {
      const p = GRID_PRESETS[b.dataset.gpPreset];
      if (p) {
        Object.assign(st.grid, { preset: p.id, cols: p.cols, gutter: p.gutter, margin: p.margin, maxWidth: p.maxWidth, on: true });
        renderGridOverlay();
        renderPanel(pan, api);
        updateToolbar();
      }
      return;
    }
    if (b.dataset.gpCol) { st.grid.color = b.dataset.gpCol; renderGridOverlay(); renderPanel(pan, api); return; }
    if (b.dataset.dpTarget) {
      if (!st.darkMode) api.toggleDarkMode(true);
      api.setThemeTarget(b.dataset.dpTarget);
      renderPanel(pan, api);
      updateToolbar();
      return;
    }
    if (b.dataset.dpClear !== undefined) {
      api.clearDarkOverrides();
      renderPanel(pan, api);
      updateToolbar();
      showToast('Theme overrides cleared');
      return;
    }
    if (b.dataset.btab) {
      st.blockTab = b.dataset.btab;
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.blockApply && st.sel) {
      const tpl = BLOCK_TEMPLATES.find(t => t.id === b.dataset.blockApply);
      if (tpl) {
        pulseHideOutline();
        const wasInsert = st.blockMode === 'insert';
        api.applyBlockTemplate(st.sel, tpl);
        if (wasInsert) showToast(`Inserted "${tpl.name}" section below!`);
        setTimeout(syncOverlays, 80);
      }
      return;
    }
    if (b.dataset.blockClear !== undefined && st.sel) {
      pulseHideOutline();
      api.clearBlockSwap(st.sel);
      setTimeout(syncOverlays, 80);
      return;
    }
    if (b.dataset.act === 'hidepan') { pan.classList.add('hid'); updateToolbar(); return; }
    if (b.dataset.act === 'toggle-outline') { st.hideOutline = !st.hideOutline; syncOverlays(); renderPanel(pan, api); return; }
    if (b.dataset.acc) {
      const k = b.dataset.acc;
      st.shut.has(k) ? st.shut.delete(k) : st.shut.add(k);
      b.closest('.ax-s').classList.toggle('shut');
      updateToolbar();
      return;
    }
    if (b.dataset.shapeDraw !== undefined) { setMode(st.mode === 'shape' ? 'select' : 'shape'); renderPanel(pan, api); return; }
    if (b.dataset.sk) {
      st.shapeKind = b.dataset.sk;
      subbar.querySelectorAll('[data-sk]').forEach(x => x.classList.toggle('act', x.dataset.sk === st.shapeKind));
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.sr) {
      st.shapeRole = b.dataset.sr;
      subbar.querySelectorAll('[data-sr]').forEach(x => x.classList.toggle('act', x.dataset.sr === st.shapeRole));
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.shrole) { api.toggleShapeRole(b.dataset.shrole); return; }
    if (b.dataset.shrm) { api.removeShape(b.dataset.shrm); return; }
    if (b.dataset.refRm) { api.removeStyleRef(b.dataset.refRm); return; }

    // Style Reference & DESIGN.md & Reusable Style Preset
    if (b.dataset.rscope) { st.refScope = b.dataset.rscope; renderPanel(pan, api); return; }
    if (b.dataset.rtab) { st.refTab = b.dataset.rtab; renderPanel(pan, api); return; }
    if (b.dataset.dmdSample !== undefined) {
      st.refDraft.designMd = SAMPLE_DESIGN_MD;
      api.applyDesignMdLive(SAMPLE_DESIGN_MD);
      showToast('Sample DESIGN.md applied live!');
      return;
    }
    if (b.dataset.dmdExtract !== undefined) {
      const url = (pan.querySelector('[data-dmd-url]')?.value || st.refDraft.url || '').trim();
      st.refDraft.url = url;
      if (!url) { showToast('Enter a website URL first'); return; }
      b.disabled = true;
      b.textContent = '…';
      api.extractDesignMdFromUrl(url).then(res => {
        if (!res.ok) showToast(res.error || 'Invalid URL');
        else if (res.corsBlocked) showToast('Site blocked CORS — URL reference inserted in DESIGN.md!');
        else showToast(`Extracted DESIGN.md (${res.count} tokens applied live)!`);
        renderPanel(pan, api);
      });
      return;
    }
    if (b.dataset.refImgClear !== undefined) {
      st.refDraft.img = '';
      st.refDraft.extractedColors = [];
      showToast('Reference image removed');
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.refRad) {
      st.refDraft.styleRadius = b.dataset.refRad;
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.dmdApply !== undefined) {
      const txt = pan.querySelector('[data-ref-dmd]')?.value || st.refDraft.designMd || '';
      if (txt.trim()) {
        const res = api.applyDesignMdLive(txt);
        showToast(res ? `DESIGN.md applied live (${res.appliedCount} tokens)!` : 'No valid tokens found in DESIGN.md');
      }
      return;
    }
    if (b.dataset.dmdClear !== undefined) { api.clearDesignMd(); showToast('DESIGN.md removed'); return; }
    if (b.dataset.refAdd !== undefined) {
      if (!st.refDraft.url.trim() && !st.refDraft.note.trim() && !st.refDraft.img) return;
      api.addStyleRef({ scope: st.refScope, el: st.sel, ...st.refDraft });
      st.refDraft = { url: '', note: '', img: '', extractedColors: [], designMd: st.refDraft.designMd };
      showToast('Style reference added to Patch!');
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.refColor && st.sel) {
      api.setStyle(st.sel, 'backgroundColor', b.dataset.refColor);
      showToast(`Applied ${b.dataset.refColor} to element`);
      return;
    }
    if (b.dataset.refApplypal !== undefined && st.refDraft.extractedColors.length) {
      const cnt = api.applyPaletteLive(st.refDraft.extractedColors, { styleRadius: st.refDraft.styleRadius });
      showToast(cnt ? `Applied ${cnt} colors & corner style live!` : 'Could not apply extracted colors');
      return;
    }
    if (b.dataset.refSavepal !== undefined && st.refDraft.extractedColors.length) {
      st.refDraft.extractedColors.forEach((hex, idx) => {
        const name = `--ref-color-${idx + 1}`;
        if (!st.customColors.some(c => c.n === name)) st.customColors.push({ n: name, v: hex, g: 0 });
        st.sessionColors.add(name);
      });
      api.persistColors();
      api.getPalette(true);
      showToast(`Saved ${st.refDraft.extractedColors.length} swatches to custom palette!`);
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.styleExport !== undefined) {
      try {
        const json = api.exportStylePreset();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'm84-style-preset.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('Style preset exported (m84-style-preset.json)');
      } catch (_) {
        showToast('Export failed');
      }
      return;
    }

    if (!st.sel) return;

    if (b.dataset.setstate) {
      api.setLivePreview(null, '');
      st.activeState = b.dataset.setstate;
      api.syncLiveCss();
      syncOverlays();
      renderPanel(pan, api);
      return;
    }

    if (b.dataset.bpos) {
      pulseHideOutline();
      api.applyBorderPosition(st.sel, b.dataset.bpos);
      return;
    }

    if (b.dataset.shToggle !== undefined) {
      st.shPop = !st.shPop;
      renderPanel(pan, api);
      return;
    }

    if (b.dataset.radUnit) {
      st.radiusUnit = b.dataset.radUnit;
      const cur = parseInt(st.sel.style.borderRadius || getComputedStyle(st.sel).borderRadius, 10) || 0;
      api.setStyle(st.sel, 'borderRadius', (st.radiusUnit === '%' ? Math.min(50, cur) : cur) + st.radiusUnit);
      return;
    }
    if (b.dataset.radPill !== undefined) {
      st.radiusUnit = 'px';
      pulseHideOutline();
      api.setStyle(st.sel, 'borderRadius', '9999px');
      return;
    }

    // Open Floating 2D Color, Gradient, Image & Video Studio
    if (b.dataset.cpopOpen) { openColorStudio(b.dataset.cpopOpen, false); return; }
    if (b.dataset.cadd) { openColorStudio(b.dataset.cadd, true); return; }

    // Pen Polygon Tool
    if (b.dataset.penToggle !== undefined) {
      if (st.mode === 'pen') finishPenPolygon();
      else {
        st.penTarget = st.sel;
        st.penPoints.length = 0;
        st.penCursor = null;
        setMode('pen');
        renderPanel(pan, api);
      }
      return;
    }
    if (b.dataset.penSave !== undefined) {
      const curM = st.masks.get(st.sel);
      if (!curM) return;
      const rawPoly = curM.rawClip || curM.clipPath;
      const nm = pan.querySelector('[data-pen-name]')?.value || 'Custom Shape';
      const svgPts = (rawPoly.match(/[\d.]+%\s+[\d.]+%/g) || [])
        .map(pair => {
          const [px, py] = pair.split(/\s+/).map(v => parseFloat(v));
          return `${(2 + (px / 100) * 24).toFixed(1)},${(2 + (py / 100) * 16).toFixed(1)}`;
        })
        .join(' ');
      const svg = svgPts ? `<polygon points="${svgPts}" fill="currentColor" opacity=".82"/>` : '';
      const saved = api.saveCustomShape(nm, rawPoly, svg);
      if (saved) curM.preset = saved.id;
      return;
    }

    // Motion & Code & Fill/Border tabs
    if (b.dataset.ftab) { st.fillTab = b.dataset.ftab; renderPanel(pan, api); return; }
    if (b.dataset.ctab) { st.codeTab = b.dataset.ctab; renderPanel(pan, api); return; }
    if (b.dataset.mot) { pulseHideOutline(); api.setMotion(st.sel, b.dataset.mot); return; }
    if (b.dataset.motReplay !== undefined) { pulseHideOutline(); api.replayMotion(st.sel); return; }
    if (b.dataset.motClear !== undefined) { api.setMotion(st.sel, null); return; }

    if (b.dataset.mv) { api.moveSibling(st.sel, +b.dataset.mv); return; }
    if (b.dataset.mvf !== undefined) { api.reverseChildren(st.sel); return; }
    if (b.dataset.cropReset !== undefined && st.sel) {
      api.setStyle(st.sel, 'clipPath', '');
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.efade && st.sel) {
      const kind = b.dataset.efade;
      if (kind === 'none') {
        delete st.sel.dataset.m84Fade;
        delete st.sel.dataset.m84FadePct;
        api.withTx(() => { api.setStyle(st.sel, 'maskImage', ''); api.setStyle(st.sel, 'WebkitMaskImage', ''); });
      } else {
        const pct = parseInt(st.sel.dataset.m84FadePct || '25', 10);
        st.sel.dataset.m84Fade = kind;
        st.sel.dataset.m84FadePct = String(pct);
        const val = kind === 'bottom' ? `linear-gradient(to bottom, black 0%, black ${100 - pct}%, transparent 100%)`
          : kind === 'top' ? `linear-gradient(to top, black 0%, black ${100 - pct}%, transparent 100%)`
          : kind === 'tb' ? `linear-gradient(to bottom, transparent 0%, black ${pct}%, black ${100 - pct}%, transparent 100%)`
          : kind === 'lr' ? `linear-gradient(to right, transparent 0%, black ${pct}%, black ${100 - pct}%, transparent 100%)`
          : `radial-gradient(ellipse at center, black ${100 - pct * 1.4}%, transparent 100%)`;
        api.withTx(() => { api.setStyle(st.sel, 'maskImage', val); api.setStyle(st.sel, 'WebkitMaskImage', val); });
      }
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.maskClear !== undefined) { api.applyMask(st.sel, null, st.maskDepth); return; }
    if (b.dataset.cssEx) {
      const ex = CUSTOM_CSS_EXAMPLES.find(x => x.id === b.dataset.cssEx);
      if (ex) {
        pulseHideOutline();
        api.setCodeBlock(st.sel, ex.css, '');
        renderPanel(pan, api);
      }
      return;
    }
    if (b.dataset.codeSave !== undefined) { api.setCodeBlock(st.sel, pan.querySelector('[data-code-css]')?.value || '', ''); return; }
    if (b.dataset.codeClear !== undefined) { api.setCodeBlock(st.sel, '', ''); return; }
    if (b.dataset.cx) {
      const p = b.dataset.cx;
      st.cgx.has(p) ? st.cgx.delete(p) : st.cgx.add(p);
      renderPanel(pan, api);
      return;
    }
    if (b.dataset.g && b.dataset.sp) { pulseHideOutline(); applyGrad(b.dataset.sp, b.dataset.sv, b.dataset.st); return; }
    if (b.dataset.sp) {
      pulseHideOutline();
      if (b.dataset.sp === 'borderColor' && st.borderPos.get(st.sel) === 'outside') {
        const cs = getComputedStyle(st.sel);
        const curW = parseInt(cs.outlineWidth, 10) || 2;
        const curStyle = cs.outlineStyle !== 'none' ? cs.outlineStyle : 'solid';
        api.setStyle(st.sel, 'outline', `${curW}px ${curStyle} ${b.dataset.sv}`, b.dataset.st);
      } else {
        api.withTx(() => {
          clearGrad(b.dataset.sp);
          api.setStyle(st.sel, b.dataset.sp, b.dataset.sv, b.dataset.st);
        });
      }
      return;
    }
    if (b.dataset.rm) {
      const map = { sh: ['boxShadow', 'none'], bl: ['filter', 'none'], bb: ['backdropFilter', 'none'], nz: ['backgroundImage', ''] };
      const q = map[b.dataset.rm];
      if (b.dataset.rm === 'sh') st.shPop = false;
      if (q) api.setStyle(st.sel, q[0], q[1]);
      return;
    }
    if (b.dataset.ssw) {
      const inp = pan.querySelector('[data-sh="c"]');
      if (inp) { inp.value = b.dataset.ssw; api.setStyle(st.sel, 'boxShadow', buildShadowStr()); }
      return;
    }
    if (b.dataset.p && b.dataset.v !== undefined) {
      pulseHideOutline();
      if ((b.dataset.p === 'justifyContent' || b.dataset.p === 'alignItems') && !/flex|grid/.test(getComputedStyle(st.sel).display)) {
        api.withTx(() => {
          api.setStyle(st.sel, 'display', 'flex');
          api.setStyle(st.sel, b.dataset.p, b.dataset.v);
        });
      } else {
        api.setStyle(st.sel, b.dataset.p, b.dataset.v);
      }
      return;
    }
    if (b.dataset.act === 'hide') { api.setStyle(st.sel, 'display', st.sel.style.display === 'none' ? '' : 'none'); return; }
    if (b.dataset.nav) {
      const n = b.dataset.nav;
      const target = n === 'up' ? st.sel.parentElement : n === 'down' ? st.sel.firstElementChild : n === 'prev' ? st.sel.previousElementSibling : st.sel.nextElementSibling;
      if (target && !isApexNode(target)) select(target);
    }
  });

  // Annotations popup
  const PIN_TITLE = 'Comment';
  const clampPop = () => {
    if (!pop.classList.contains('show')) return;
    const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
    const vh = Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight);
    const pw = pop.offsetWidth || 264;
    const ph = pop.offsetHeight || 220;
    let curL = parseFloat(pop.style.left) || 12;
    let curT = parseFloat(pop.style.top) || 12;
    if (!pan.classList.contains('hid') && curL + pw > vw - 322) curL = Math.max(12, vw - 326 - pw);
    pop.style.left = Math.max(12, Math.min(vw - pw - 12, curL)) + 'px';
    pop.style.top = Math.max(12, Math.min(vh - ph - 12, curT)) + 'px';
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(clampPop).observe(pop);

  const placePop = (x, y) => {
    pop.classList.add('show');
    const vh = Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight);
    const ph = pop.offsetHeight || 220;
    if (x !== undefined) pop.style.left = (x + 10) + 'px';
    if (y !== undefined) pop.style.top = (y > vh * 0.55 ? y - ph - 12 : y + 10) + 'px';
    clampPop();
  };

  const closePop = () => {
    popDraftSeq++;
    zb.style.display = 'none';
    pop.querySelector('strong').textContent = PIN_TITLE;
    pop.querySelector('[data-ps]').textContent = 'Add';
    pendingImgs.length = 0;
    pendingImgBytes = 0;
    pop.querySelector('[data-th]').innerHTML = '';
    pop.querySelector('textarea').value = '';
    pendingPin = null;
    pop.classList.remove('show');
  };

  const openPinForEdit = pinObj => {
    if (!pinObj || !pinObj.active) return;
    closePop();
    const activePins = st.pins.filter(p => p.active);
    const num = Math.max(1, activePins.indexOf(pinObj) + 1);
    pendingPin = { editPin: pinObj };
    pop.querySelector('strong').textContent = `Comment #${num}${pinObj.zoneBox || pinObj.group ? ' · Zone' : ''}`;
    pop.querySelector('[data-ps]').textContent = 'Save';
    pop.querySelector('textarea').value = pinObj.n === '(image)' ? '' : (pinObj.n || '');
    const th = pop.querySelector('[data-th]');
    (pinObj.imgs || []).forEach(src => {
      pendingImgs.push(src);
      const img = document.createElement('img');
      img.className = 'ax-th';
      img.src = src;
      th.appendChild(img);
    });
    if (pinObj.zoneBox) {
      Object.assign(zb.style, {
        display: 'block',
        left: (pinObj.zoneBox.x - window.scrollX) + 'px',
        top: (pinObj.zoneBox.y - window.scrollY) + 'px',
        width: pinObj.zoneBox.w + 'px',
        height: pinObj.zoneBox.h + 'px'
      });
    }
    const r = pinObj.node.getBoundingClientRect();
    placePop(r.left + 16, r.top + 16);
    const ta = pop.querySelector('textarea');
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  };

  const scrollToPinAndEdit = pinObj => {
    if (!pinObj || !pinObj.active) return;
    if (pinObj.zoneBox) {
      window.scrollTo({ top: Math.max(0, pinObj.zoneBox.y - window.innerHeight * 0.35), behavior: 'smooth' });
    } else if (pinObj.el && document.contains(pinObj.el)) {
      pinObj.el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      pinObj.el.setAttribute('data-apex-locate', '1');
      setTimeout(() => pinObj.el?.removeAttribute('data-apex-locate'), 900);
    }
    setTimeout(() => {
      syncOverlays();
      openPinForEdit(pinObj);
    }, 260);
  };

  const savePop = () => {
    const note = pop.querySelector('textarea').value.trim();
    if (pendingPin && pendingPin.editPin) {
      const p = pendingPin.editPin;
      if (note || pendingImgs.length) {
        p.n = note || '(image)';
        p.imgs = pendingImgs.splice(0);
        p.node.setAttribute('data-tip', p.n);
        st.onChange();
        showToast('Comment updated');
      }
      closePop();
      return;
    }
    if (pendingPin && pendingPin.isShape) {
      pendingPin.shape.label = note;
      api.addShape(pendingPin.shape);
      closePop();
      return;
    }
    if ((note || pendingImgs.length) && pendingPin) {
      const activeCount = st.pins.filter(p => p.active).length + 1;
      const node = mk('div', 'ax-pin', String(activeCount));
      node.setAttribute('data-tip', note || '(image)');
      root.appendChild(node);
      const group = pendingPin.group || null;
      const zoneBox = pendingPin.zoneBox || null;
      const frame = (group || zoneBox) ? mk('div', 'ax-frame') : null;
      if (frame) root.appendChild(frame);
      const pinObj = {
        id: ++pinSeq,
        s: pendingPin.s, el: group ? group[0] : pendingPin.el,
        dx: pendingPin.dx || 0, dy: pendingPin.dy || 0,
        group, zoneBox, frame, n: note || '(image)', imgs: pendingImgs.splice(0), node
      };
      node.onclick = ev => {
        ev.stopPropagation();
        scrollToPinAndEdit(pinObj);
      };
      api.addPin(pinObj);
    }
    closePop();
  };

  pop.onclick = e => {
    if (e.target.hasAttribute('data-pc')) closePop();
    if (e.target.hasAttribute('data-ps')) savePop();
  };
  pop.querySelector('textarea').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); savePop(); }
    if (e.key === 'Escape') closePop();
  });
  const SAFE_IMG_MIME = /^image\/(png|jpeg|webp|gif)$/i;
  pop.addEventListener('paste', e => {
    const draftId = popDraftSeq;
    for (const it of e.clipboardData?.items || []) {
      if (SAFE_IMG_MIME.test(it.type)) {
        const file = it.getAsFile();
        if (!file || file.size > 5 * 1024 * 1024) continue;
        if (pendingImgs.length >= 6 || pendingImgBytes + file.size > 10 * 1024 * 1024) continue;
        e.preventDefault();
        pendingImgBytes += file.size;
        const fr = new FileReader();
        fr.onload = () => {
          if (draftId !== popDraftSeq || !pendingPin) return;
          if (typeof fr.result !== 'string' || !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(fr.result)) return;
          pendingImgs.push(fr.result);
          const img = document.createElement('img'); img.className = 'ax-th'; img.src = fr.result;
          pop.querySelector('[data-th]').appendChild(img);
          placePop();
        };
        fr.readAsDataURL(file);
      }
    }
  });

  // Export modal
  const updateModalExport = () => {
    const noteVal = mod.querySelector('[data-note]').value;
    const omitOriginalText = !!mod.querySelector('[data-priv]')?.checked;
    lastGeneratedPatch = generatePatchPrompt(st, noteVal, { omitOriginalText });
    mod.querySelector('[data-out]').value = lastGeneratedPatch;
  };
  mod.onclick = e => {
    const ddTog = e.target.closest('[data-dd-toggle="exportPreset"]');
    if (ddTog) {
      e.stopPropagation();
      modalDdOpen = modalDdOpen === 'exportPreset' ? null : 'exportPreset';
      renderModalPresetDropdown();
      return;
    }
    const ddPick = e.target.closest('[data-dd-pick="exportPreset"]');
    if (ddPick) {
      e.stopPropagation();
      modalDdOpen = null;
      applyExportPreset(ddPick.dataset.ddVal);
      return;
    }
    if (modalDdOpen && !e.target.closest('.ax-dd')) {
      modalDdOpen = null;
      renderModalPresetDropdown();
    }
    if (e.target === mod || e.target.closest('[data-mc]')) { mod.classList.remove('show'); modalDdOpen = null; }
    if (e.target.closest('[data-cp]')) {
      const ta = mod.querySelector('[data-out]');
      const ms = mod.querySelector('[data-ms]');
      const payload = lastGeneratedPatch;
      ta.value = payload;
      const ok = msg => (ms.textContent = msg || '✓ Copied! Paste it into GPT, Claude, Antigravity, or Cursor.');
      const fail = () => { ta.focus(); ta.select(); ms.textContent = 'Copy blocked — press Ctrl+C / Cmd+C to copy manually.'; };
      const fallbackCopy = () => { ta.focus(); ta.select(); let res = false; try { res = document.execCommand('copy'); } catch (_) {} res ? ok() : fail(); };
      const firstImg = (st._exportImgs || [])[0];
      if (firstImg && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
        (async () => {
          try {
            const img = new Image();
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = firstImg.u; });
            const c = document.createElement('canvas');
            c.width = img.naturalWidth || img.width || 1;
            c.height = img.naturalHeight || img.height || 1;
            c.getContext('2d').drawImage(img, 0, 0);
            const pngBlob = await new Promise(res => c.toBlob(res, 'image/png'));
            if (!pngBlob) throw new Error('blob-fail');
            const txtBlob = new Blob([payload], { type: 'text/plain' });
            await navigator.clipboard.write([new ClipboardItem({ 'text/plain': txtBlob, 'image/png': pngBlob })]);
            ok(`✓ Copied Patch + ${firstImg.name} together! Press Ctrl+V in your AI chat.`);
          } catch (_) {
            if (navigator.clipboard?.writeText) navigator.clipboard.writeText(payload).then(() => ok()).catch(fallbackCopy);
            else fallbackCopy();
          }
        })();
      } else if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(payload).then(() => ok()).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    }
  };
  mod.querySelector('[data-note]').addEventListener('input', updateModalExport);
  mod.querySelector('[data-priv]').addEventListener('change', updateModalExport);

  // Inline text edit
  const editingEls = new WeakSet();
  const editText = el => {
    // A second click/double-click while typing must not open a second edit (extra undo steps)
    if (editingEls.has(el)) return;
    editingEls.add(el);
    const prevEditable = el.getAttribute('contenteditable');
    const before = el.textContent.trim();
    const beforeNodes = [...el.childNodes].map(n => n.cloneNode(true));
    el.contentEditable = 'true';
    el.focus();
    const done = () => {
      editingEls.delete(el);
      if (prevEditable === null) el.removeAttribute('contenteditable');
      else el.setAttribute('contenteditable', prevEditable);
      const after = el.textContent.trim();
      const afterNodes = [...el.childNodes].map(n => n.cloneNode(true));
      if (after !== before) api.setText(el, before, after, beforeNodes, afterNodes);
      el.removeEventListener('blur', done);
      syncOverlays();
    };
    el.addEventListener('blur', done);
  };

  // Drag toolbar, 2D SV Color Canvas, & 60fps scrub
  top.addEventListener('mousedown', e => {
    if (!e.target.closest('[data-grip]')) return;
    e.preventDefault();
    const r = top.getBoundingClientRect();
    tdrag = { x: e.clientX - r.left, y: e.clientY - r.top };
    Object.assign(top.style, { transform: 'none', left: r.left + 'px', top: r.top + 'px', maxWidth: 'none' });
  });

  // On-canvas Figma/Illustrator Gradient Vector Handle drag (●━━━━●)
  svgLayer.addEventListener('mousedown', e => {
    const pt = e.target.closest?.('[data-gvec]');
    if (!pt || !st.cpop || !st.sel) return;
    e.preventDefault();
    e.stopPropagation();
    gvecDrag = { end: pt.dataset.gvec, br: st.sel.getBoundingClientRect() };
    pulseHideOutline(true);
  });

  pan.addEventListener('mousedown', e => {
    const svSh = e.target.closest('[data-sh-sv]');
    if (svSh && st.sel) {
      e.preventDefault();
      svDrag = { kind: 'sh', el: svSh, prevInline: st.sel.style.boxShadow };
      pulseHideOutline(true);
      updateSvFromPointer(svSh, 'sh', e.clientX, e.clientY);
    }
  });

  // Universal Vertical Drag Scrubbing on ALL numeric inputs across panel, Grid popover & Color Studio!
  root.addEventListener('mousedown', e => {
    const t = e.target;
    if (!t || t.tagName !== 'INPUT' || !t.classList.contains('ax-scrub')) return;
    const isGrid = t.dataset.gpNum !== undefined;
    const isStop = t.dataset.stopPct !== undefined;
    const isRad = t.dataset.radNum !== undefined;
    if (!isGrid && !isStop && !st.sel) return;
    const m = t.value.trim().match(/^(-?[\d.]+)(px|%|em)?$/);
    if (!m) return;
    const prop = isRad ? 'borderRadius' : (t.dataset.p || t.dataset.fx || (t.dataset.sh ? 'boxShadow' : ''));
    const minAttr = t.min !== '' ? parseFloat(t.min) : null;
    const maxAttr = t.max !== '' ? parseFloat(t.max) : null;
    scrub = {
      t,
      el: isGrid || isStop ? null : st.sel,
      prop,
      prevInline: !isGrid && !isStop && prop && st.sel ? st.sel.style[prop] : '',
      y: e.clientY,
      v: parseFloat(m[1]),
      u: m[2] || '',
      on: false,
      min: Number.isFinite(minAttr) ? minAttr : (t.dataset.fx || t.dataset.sh === 'b' || isRad ? 0 : null),
      max: Number.isFinite(maxAttr) ? maxAttr : null,
      step: t.dataset.p === 'lineHeight' ? 0.05 : (t.dataset.gpNum === 'maxWidth' ? 8 : 1)
    };
  });

  box.addEventListener('mousedown', e => {
    const h = e.target.closest('.ax-h');
    if (!h || !st.sel || !isInteractive()) return;
    e.preventDefault();
    const r = st.sel.getBoundingClientRect();
    const cs = getComputedStyle(st.sel);
    drag = {
      k: 'resize', el: st.sel, c: h.dataset.c, x: e.clientX, y: e.clientY,
      w: r.width, h: r.height, ratio: r.width / (r.height || 1),
      ml: parseFloat(cs.marginLeft) || 0, mt: parseFloat(cs.marginTop) || 0,
      prevW: st.sel.style.width, prevH: st.sel.style.height,
      prevML: st.sel.style.marginLeft, prevMT: st.sel.style.marginTop,
      prevDisplay: st.sel.style.display, prevMinW: st.sel.style.minWidth, prevMinH: st.sel.style.minHeight,
      prevMaxW: st.sel.style.maxWidth, prevBoxSizing: st.sel.style.boxSizing, prevFlexBasis: st.sel.style.flexBasis,
      csDisplay: cs.display, csMinW: parseFloat(cs.minWidth) || 0, csMinH: parseFloat(cs.minHeight) || 0,
      csFlexBasis: cs.flexBasis
    };
  });

  const SVG_CHILD_RE = /^(path|circle|rect|line|polyline|polygon|ellipse|use|g|text|tspan)$/i;
  const resolvePickTarget = t => {
    if (!t || isApexNode(t)) return null;
    if (SVG_CHILD_RE.test(t.tagName)) {
      const svg = t.closest('svg');
      if (svg && !isApexNode(svg)) return svg;
    }
    return t;
  };

  const targetFromEvent = e => {
    const path = e.composedPath?.() || [];
    if (path.includes(host)) return null;
    return resolvePickTarget(e.target);
  };

  document.addEventListener(
    'mousedown',
    e => {
      if (!isInteractive()) return;
      const t = targetFromEvent(e);
      if (!t || isApexNode(t)) return;
      if (st.openDropdown) {
        st.openDropdown = null;
        pan.querySelectorAll('.ax-dd.open').forEach(d => d.classList.remove('open'));
      }
      if (st.mode === 'pen' && e.button === 0) {
        e.preventDefault();
        e.stopPropagation();
        if (!st.penTarget) {
          st.penTarget = st.sel && document.contains(st.sel) ? st.sel : t;
          if (!st.sel) st.sel = st.penTarget;
        }
        const br = st.penTarget.getBoundingClientRect();
        const rx = Math.max(0, Math.min(100, Math.round((((e.clientX - br.left) / (br.width || 1)) * 100) / 5) * 5));
        const ry = Math.max(0, Math.min(100, Math.round((((e.clientY - br.top) / (br.height || 1)) * 100) / 5) * 5));
        if (st.penPoints.length >= 3) {
          const p0 = st.penPoints[0];
          const px0 = br.left + (p0.rx / 100) * br.width;
          const py0 = br.top + (p0.ry / 100) * br.height;
          if (Math.hypot(e.clientX - px0, e.clientY - py0) < 15) {
            finishPenPolygon();
            return;
          }
        }
        st.penPoints.push({ rx, ry });
        renderShapesOverlay();
        renderPanel(pan, api);
        return;
      }
      if ((st.mode === 'pin' || st.mode === 'zone') && e.button === 0) {
        e.preventDefault();
        zoneDrag = { x: e.clientX, y: e.clientY, target: t, moved: false };
        return;
      }
      if (st.mode === 'shape' && e.button === 0) {
        e.preventDefault();
        if (!st.sel && t && !isApexNode(t)) { st.sel = t; renderPanel(pan, api); }
        shapeDrag = { x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY, target: t };
        return;
      }
      if (st.mode === 'select' && e.button === 0 && st.sel && (st.sel === t || st.sel.contains(t))) {
        e.preventDefault();
        if (st.dragReparent || e.altKey) {
          drag = { k: 'reparent', el: st.sel, x: e.clientX, y: e.clientY, dropTarget: null, refNode: null, posLabel: '' };
          return;
        }
        const m = (st.sel.style.transform || '').match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
        drag = {
          k: 'move', el: st.sel, x: e.clientX, y: e.clientY,
          tx: m ? +m[1] : 0, ty: m ? +m[2] : 0,
          prevTransform: st.sel.style.transform, prevDisplay: st.sel.style.display,
          startRect: st.sel.getBoundingClientRect()
        };
      }
    },
    true
  );

  const clearSnapLines = () => {
    snapXLine.style.display = 'none';
    snapYLine.style.display = 'none';
  };

  const getMagneticTargets = el => {
    const mode = st.magneticSnap || 'off';
    const xs = [], ys = [];
    if (mode === 'off') return { xs, ys };
    if (mode === 'grid' || mode === 'both') {
      const g = st.grid || {};
      const cols = Math.max(1, g.cols || 12);
      const gutter = Math.max(0, g.gutter || 24);
      const margin = Math.max(0, g.margin || 32);
      const maxW = Math.min(innerWidth - margin * 2, g.maxWidth || 1200);
      const startX = Math.max(margin, (innerWidth - maxW) / 2);
      const colW = (maxW - gutter * (cols - 1)) / cols;
      if (colW > 2) {
        for (let i = 0; i < cols; i++) {
          const cx1 = startX + i * (colW + gutter);
          xs.push(cx1, cx1 + colW);
        }
        xs.push(innerWidth / 2);
      }
    }
    if (mode === 'elements' || mode === 'both') {
      const candidates = new Set();
      const par = el.parentElement;
      if (par) {
        if (par !== document.body && par !== document.documentElement) candidates.add(par);
        [...par.children].forEach(c => { if (c !== el && !isApexNode(c)) candidates.add(c); });
      }
      document.querySelectorAll('section, main, article, header, footer, nav, div').forEach(n => {
        if (candidates.size < 45 && n !== el && !el.contains(n) && !isApexNode(n)) candidates.add(n);
      });
      candidates.forEach(n => {
        const r = n.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return;
        xs.push(r.left, r.left + r.width / 2, r.right);
        ys.push(r.top, r.top + r.height / 2, r.bottom);
      });
    }
    return { xs, ys };
  };

  const snapRectMove = (el, r) => {
    const { xs, ys } = getMagneticTargets(el);
    const T = 7;
    let bestDx = 0, bestDistX = T + 1, guideX = null;
    for (const tx of xs) {
      for (const px of [r.left, r.left + r.width / 2, r.right]) {
        const d = tx - px;
        if (Math.abs(d) < bestDistX) { bestDistX = Math.abs(d); bestDx = d; guideX = tx; }
      }
    }
    let bestDy = 0, bestDistY = T + 1, guideY = null;
    for (const ty of ys) {
      for (const py of [r.top, r.top + r.height / 2, r.bottom]) {
        const d = ty - py;
        if (Math.abs(d) < bestDistY) { bestDistY = Math.abs(d); bestDy = d; guideY = ty; }
      }
    }
    if (guideX !== null) { snapXLine.style.display = 'block'; snapXLine.style.left = Math.round(guideX) + 'px'; }
    else snapXLine.style.display = 'none';
    if (guideY !== null) { snapYLine.style.display = 'block'; snapYLine.style.top = Math.round(guideY) + 'px'; }
    else snapYLine.style.display = 'none';
    return { dx: bestDx, dy: bestDy };
  };

  window.addEventListener('mousemove', e => {
    if (gpinDrag && st.cpop) {
      const br = gpinDrag.barEl.getBoundingClientRect();
      const p = Math.max(0, Math.min(100, Math.round(((e.clientX - br.left) / (br.width || 1)) * 100)));
      const cp = st.cpop;
      cp.stops[gpinDrag.idx].p = p;
      cp.rawGradOverride = '';
      const pinEl = gpinDrag.boxEl?.querySelector(`[data-gpin="${gpinDrag.idx}"]`);
      if (pinEl) pinEl.style.left = p + '%';
      const pctInp = gpinDrag.boxEl?.querySelector(`[data-stop-pct="${gpinDrag.idx}"]`);
      if (pctInp) pctInp.value = p;
      const prevEl = gpinDrag.boxEl?.querySelector('[data-cp-prev]');
      if (prevEl) prevEl.style.background = buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) });
      previewCpopLive();
      return;
    }
    if (gvecDrag && st.cpop && st.sel) {
      const cp = st.cpop;
      const br = gvecDrag.br;
      if (gvecDrag.end === 'center') {
        cp.cx = Math.max(-50, Math.min(150, Math.round(((e.clientX - br.left) / (br.width || 1)) * 100)));
        cp.cy = Math.max(-50, Math.min(150, Math.round(((e.clientY - br.top) / (br.height || 1)) * 100)));
        const clbl = cpopEl.querySelector('[data-cp-center-lbl]');
        if (clbl) clbl.textContent = `${cp.cx}% ${cp.cy}%`;
      } else if (gvecDrag.end === 'rad') {
        const rcx = br.left + br.width * ((cp.cx ?? 50) / 100);
        const rcy = br.top + br.height * ((cp.cy ?? 50) / 100);
        const dist = Math.hypot(e.clientX - rcx, e.clientY - rcy);
        const baseSpan = Math.max(40, Math.max(br.width, br.height));
        cp.radialSize = Math.max(12, Math.min(250, Math.round((dist / baseSpan) * 200)));
        const lbl = cpopEl.querySelector('[data-cp-radsize-lbl]');
        if (lbl) lbl.textContent = cp.radialSize + '%';
        const rng = cpopEl.querySelector('[data-cp-radsize]');
        if (rng) rng.value = cp.radialSize;
      } else {
        const cx = br.left + br.width * 0.5;
        const cy = br.top + br.height * 0.5;
        cp.angle = gvecDrag.end === 'end'
          ? vectorToAngle(cx, cy, e.clientX, e.clientY)
          : vectorToAngle(e.clientX, e.clientY, cx, cy);
        const lbl = cpopEl.querySelector('[data-cp-ang-lbl]');
        if (lbl) lbl.textContent = cp.angle + '°';
        const rng = cpopEl.querySelector('[data-cp-ang]');
        if (rng) rng.value = cp.angle;
      }
      cp.rawGradOverride = '';
      const prevEl = cpopEl.querySelector('[data-cp-prev]');
      if (prevEl) prevEl.style.background = buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) });
      previewCpopLive();
      renderShapesOverlay();
      return;
    }
    if (cpopDrag) {
      cpopEl.style.left = Math.max(8, Math.min(innerWidth - 80, e.clientX - cpopDrag.x)) + 'px';
      cpopEl.style.top = Math.max(8, Math.min(innerHeight - 60, e.clientY - cpopDrag.y)) + 'px';
      return;
    }
    if (svDrag) {
      updateSvFromPointer(svDrag.el, svDrag.kind, e.clientX, e.clientY);
      return;
    }
    if (panDrag) {
      pan.style.left = Math.max(8, Math.min(innerWidth - 120, e.clientX - panDrag.x)) + 'px';
      pan.style.top = Math.max(8, Math.min(innerHeight - 60, e.clientY - panDrag.y)) + 'px';
      return;
    }
    if (tdrag) {
      top.style.left = Math.max(0, Math.min(innerWidth - 80, e.clientX - tdrag.x)) + 'px';
      top.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - tdrag.y)) + 'px';
      return;
    }
    if (scrub) {
      const d = scrub.y - e.clientY;
      if (!scrub.on && Math.abs(d) < 4) return;
      if (!scrub.on) {
        scrub.on = true;
        scrub.t.blur();
        if (scrub.el) pulseHideOutline(true);
        document.body.style.cursor = 'ns-resize';
        document.body.style.userSelect = 'none';
      }
      let n = Math.round((scrub.v + d * scrub.step * (e.shiftKey ? 10 : 1)) * 100) / 100;
      if (scrub.min !== null) n = Math.max(scrub.min, n);
      if (scrub.max !== null) n = Math.min(scrub.max, n);
      if (scrub.step >= 1) n = Math.round(n);
      scrub.t.value = n + scrub.u;
      if (scrub.t.dataset.gpNum !== undefined) {
        st.grid[scrub.t.dataset.gpNum] = n;
        st.grid.preset = 'custom';
        st.grid.on = true;
        renderGridOverlay();
        return;
      }
      if (scrub.t.dataset.stopPct !== undefined && st.cpop) {
        const idx = +scrub.t.dataset.stopPct;
        if (st.cpop.stops[idx]) {
          st.cpop.stops[idx].p = n;
          st.cpop.rawGradOverride = '';
          const pin = cpopEl.querySelector(`[data-gpin="${idx}"]`);
          if (pin) pin.style.left = n + '%';
          const prevEl = cpopEl.querySelector('[data-cp-prev]');
          if (prevEl) prevEl.style.background = buildGradientString({ ...st.cpop, stops: st.cpop.stops.map(s => ({ ...s, a: st.cpop.alpha })) });
          previewCpopLive();
        }
        return;
      }
      if (scrub.t.dataset.radNum !== undefined && scrub.el) {
        const unit = st.radiusUnit || 'px';
        const lbl = pan.querySelector('[data-rad-lbl]');
        if (lbl) lbl.textContent = n + unit;
        const sl = pan.querySelector('[data-rad-slider]');
        if (sl) sl.value = Math.min(parseInt(sl.max, 10) || 128, n);
        if (st.activeState === 'default') scrub.el.style.borderRadius = n + unit;
        else api.setStyle(scrub.el, 'borderRadius', n + unit, '', false);
        syncOverlays();
        return;
      }
      if (scrub.el && scrub.prop) {
        if (scrub.t.dataset.sh) {
          const shVal = buildShadowStr();
          if (st.activeState === 'default') scrub.el.style.boxShadow = shVal;
          else api.setStyle(scrub.el, 'boxShadow', shVal, '', false);
          api.syncMaskShadow(scrub.el, shVal);
        } else if (scrub.t.dataset.fx) {
          scrub.el.style[scrub.prop] = n ? `blur(${n}px)` : 'none';
        } else if (scrub.t.dataset.p) {
          const val = scrub.prop === 'scale' ? String(n / 100) : scrub.prop === 'lineHeight' ? String(n) : n + (scrub.u || 'px');
          if (st.activeState === 'default') scrub.el.style[scrub.prop] = val;
          else api.setStyle(scrub.el, scrub.prop, val, '', false);
        }
        syncOverlays();
      }
      return;
    }
    if (!isInteractive()) return;

    if (st.mode === 'pen' && st.penTarget && st.penPoints.length) {
      const br = st.penTarget.getBoundingClientRect();
      const rx = Math.max(0, Math.min(100, Math.round((((e.clientX - br.left) / (br.width || 1)) * 100) / 5) * 5));
      const ry = Math.max(0, Math.min(100, Math.round((((e.clientY - br.top) / (br.height || 1)) * 100) / 5) * 5));
      st.penCursor = { x: br.left + (rx / 100) * br.width, y: br.top + (ry / 100) * br.height };
      renderShapesOverlay();
      return;
    }

    if (zoneDrag) {
      if (!zoneDrag.moved && Math.hypot(e.clientX - zoneDrag.x, e.clientY - zoneDrag.y) < 8) return;
      zoneDrag.moved = true;
      Object.assign(zb.style, {
        display: 'block',
        left: Math.min(zoneDrag.x, e.clientX) + 'px', top: Math.min(zoneDrag.y, e.clientY) + 'px',
        width: Math.abs(e.clientX - zoneDrag.x) + 'px', height: Math.abs(e.clientY - zoneDrag.y) + 'px'
      });
      return;
    }
    if (shapeDrag) { shapeDrag.x2 = e.clientX; shapeDrag.y2 = e.clientY; renderShapesOverlay(); return; }
    if (drag) {
      if (!(e.buttons & 1)) {
        drag = null;
        clearSnapLines();
        dropOv.style.display = 'none';
        dropLine.style.display = 'none';
        return;
      }
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (drag.k === 'reparent') {
        drag.moved = drag.moved || Math.hypot(dx, dy) > 6;
        if (!drag.moved) return;
        const prevVis = drag.el.style.pointerEvents;
        drag.el.style.pointerEvents = 'none';
        const raw = document.elementFromPoint(e.clientX, e.clientY);
        drag.el.style.pointerEvents = prevVis;
        if (!raw || isApexNode(raw) || drag.el.contains(raw) || raw === drag.el || raw === document.documentElement) {
          drag.dropTarget = null; drag.refNode = null;
          dropOv.style.display = 'none'; dropLine.style.display = 'none';
          return;
        }
        const isContainer = /^(SECTION|ARTICLE|MAIN|HEADER|FOOTER|NAV|ASIDE|UL|OL|FORM|BODY)$/.test(raw.tagName);
        const sibParent = raw.parentElement;
        // If hovering over a non-container leaf/card sibling (e.g. h1, p, a, button, .kpi), show exact before/after insertion line!
        if (!isContainer && sibParent && sibParent !== document.documentElement && !drag.el.contains(sibParent)) {
          const sr = raw.getBoundingClientRect();
          const pcs = getComputedStyle(sibParent);
          const isRow = /flex/.test(pcs.display) && /^row/.test(pcs.flexDirection);
          const after = isRow ? (e.clientX > sr.left + sr.width / 2) : (e.clientY > sr.top + sr.height / 2);
          drag.dropTarget = sibParent;
          drag.refNode = after ? raw.nextSibling : raw;
          drag.posLabel = after ? 'after' : 'before';
          const lbl = `${after ? 'After' : 'Before'} ${raw.tagName.toLowerCase()}${raw.id ? '#' + raw.id : ''}`;
          dropOv.style.display = 'none';
          if (isRow) {
            Object.assign(dropLine.style, { display: 'block', left: (after ? sr.right - 2 : sr.left - 2) + 'px', top: sr.top + 'px', width: '4px', height: Math.max(18, sr.height) + 'px' });
          } else {
            Object.assign(dropLine.style, { display: 'block', left: sr.left + 'px', top: (after ? sr.bottom - 2 : sr.top - 2) + 'px', width: Math.max(40, sr.width) + 'px', height: '4px' });
          }
          dropLine.querySelector('span').textContent = lbl;
        } else {
          const dest = raw.closest('section,article,main,header,footer,nav,aside,ul,ol,form,div') || raw;
          if (dest && dest !== document.documentElement && !drag.el.contains(dest)) {
            drag.dropTarget = dest;
            drag.refNode = null;
            drag.posLabel = 'inside';
            const dr = dest.getBoundingClientRect();
            dropLine.style.display = 'none';
            Object.assign(dropOv.style, { display: 'block', left: dr.left + 'px', top: dr.top + 'px', width: dr.width + 'px', height: dr.height + 'px' });
            dropOv.querySelector('span').textContent = `Drop inside ${dest.tagName.toLowerCase()}${dest.id ? '#' + dest.id : ''}`;
          } else {
            drag.dropTarget = null; drag.refNode = null;
            dropOv.style.display = 'none'; dropLine.style.display = 'none';
          }
        }
        return;
      }
      if (drag.k === 'resize') {
        drag.moved = true;
        const hasX = drag.c.includes('e') || drag.c.includes('w');
        const hasY = drag.c.includes('n') || drag.c.includes('s');
        const par = drag.el.parentElement;
        let maxW = document.documentElement.clientWidth - 16;
        if (par && par !== document.body && par !== document.documentElement) {
          const pr = par.getBoundingClientRect();
          const pcs = getComputedStyle(par);
          const padX = (parseFloat(pcs.paddingLeft) || 0) + (parseFloat(pcs.paddingRight) || 0);
          maxW = Math.min(maxW, Math.max(drag.w, pr.width - padX));
        }
        const rawW = hasX ? Math.max(24, drag.w + (drag.c.includes('e') ? dx : -dx)) : drag.w;
        let w = hasX ? Math.min(rawW, maxW) : drag.w;
        let h = (e.shiftKey || st.lock) && hasX ? Math.round(w / drag.ratio) : hasY ? Math.max(16, drag.h + (drag.c.includes('s') ? dy : -dy)) : drag.h;
        if (st.magneticSnap && st.magneticSnap !== 'off') {
          const { xs, ys } = getMagneticTargets(drag.el);
          const curR = drag.el.getBoundingClientRect();
          const T = 7;
          let gx = null, gy = null;
          if (hasX && xs.length) {
            const edgeX = drag.c.includes('e') ? curR.left + w : curR.right - w;
            let bestD = T + 1, snapX = null;
            for (const tx of xs) { const d = tx - edgeX; if (Math.abs(d) < bestD) { bestD = Math.abs(d); snapX = tx; } }
            if (snapX !== null) {
              w = Math.max(24, Math.min(maxW, drag.c.includes('e') ? snapX - curR.left : curR.right - snapX));
              gx = snapX;
            }
          }
          if (hasY && ys.length && !(e.shiftKey || st.lock)) {
            const edgeY = drag.c.includes('s') ? curR.top + h : curR.bottom - h;
            let bestD = T + 1, snapY = null;
            for (const ty of ys) { const d = ty - edgeY; if (Math.abs(d) < bestD) { bestD = Math.abs(d); snapY = ty; } }
            if (snapY !== null) {
              h = Math.max(16, drag.c.includes('s') ? snapY - curR.top : curR.bottom - snapY);
              gy = snapY;
            }
          }
          if (gx !== null) { snapXLine.style.display = 'block'; snapXLine.style.left = Math.round(gx) + 'px'; } else snapXLine.style.display = 'none';
          if (gy !== null) { snapYLine.style.display = 'block'; snapYLine.style.top = Math.round(gy) + 'px'; } else snapYLine.style.display = 'none';
        }
        if (drag.csDisplay === 'inline') {
          drag.el.style.setProperty('display', 'inline-block', 'important');
          drag.promoteInline = true;
        }
        drag.el.style.setProperty('box-sizing', 'border-box', 'important');
        drag.el.style.setProperty('max-width', '100%', 'important');
        if (hasX && drag.csMinW > w) { drag.el.style.setProperty('min-width', '0px', 'important'); drag.clearMinW = true; }
        if (hasY && drag.csMinH > h) { drag.el.style.setProperty('min-height', '0px', 'important'); drag.clearMinH = true; }
        if (hasX && drag.csFlexBasis && drag.csFlexBasis !== 'auto') { drag.el.style.setProperty('flex-basis', 'auto', 'important'); drag.clearFlexBasis = true; }
        if (hasX) {
          drag.el.style.setProperty('width', Math.round(w) + 'px', 'important');
          drag.finalW = Math.round(w) + 'px';
          if (drag.c.includes('w')) {
            const newML = Math.max(0, Math.round(drag.ml + (drag.w - w)));
            drag.el.style.setProperty('margin-left', newML + 'px', 'important');
            drag.finalML = newML + 'px';
          }
        }
        if (hasY || ((e.shiftKey || st.lock) && hasX)) {
          drag.el.style.setProperty('height', Math.round(h) + 'px', 'important');
          drag.finalH = Math.round(h) + 'px';
          if (drag.c.includes('n')) {
            const newMT = Math.max(0, Math.round(drag.mt + (drag.h - h)));
            drag.el.style.setProperty('margin-top', newMT + 'px', 'important');
            drag.finalMT = newMT + 'px';
          }
        }
        syncOverlays();
      } else if (drag.moved || Math.abs(dx) + Math.abs(dy) > 4) {
        drag.moved = true;
        if (getComputedStyle(drag.el).display === 'inline') {
          drag.el.style.display = 'inline-block';
          drag.promoteInline = true;
        }
        let sx = 0, sy = 0;
        if (st.magneticSnap && st.magneticSnap !== 'off' && drag.startRect) {
          const candR = {
            left: drag.startRect.left + dx,
            right: drag.startRect.right + dx,
            top: drag.startRect.top + dy,
            bottom: drag.startRect.bottom + dy,
            width: drag.startRect.width,
            height: drag.startRect.height
          };
          const sn = snapRectMove(drag.el, candR);
          sx = sn.dx; sy = sn.dy;
        }
        drag.finalTransform = composeTranslate(drag.prevTransform, Math.round(drag.tx + dx + sx), Math.round(drag.ty + dy + sy));
        drag.el.style.setProperty('transform', drag.finalTransform, 'important');
        syncOverlays();
      }
      return;
    }
    const t = resolvePickTarget(document.elementFromPoint(e.clientX, e.clientY));
    if (!t || isApexNode(t) || t === st.sel) { hov.style.display = 'none'; return; }
    const r = t.getBoundingClientRect();
    Object.assign(hov.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  });

  window.addEventListener('mouseup', e => {
    if (cpopDrag) {
      cpopDrag = null;
      return;
    }
    if (gpinDrag) {
      gpinDrag = null;
      restoreOutline();
      renderColorStudioFloat(cpopEl, api);
      return;
    }
    if (gvecDrag) {
      gvecDrag = null;
      restoreOutline();
      return;
    }
    if (liveSlider?.kind === 'cpop') {
      liveSlider = null;
      restoreOutline();
    }
    if (svDrag) {
      const sd = svDrag;
      svDrag = null;
      if (sd.kind === 'sh' && st.sel) {
        const shVal = buildShadowStr();
        if (st.activeState === 'default') st.sel.style.boxShadow = sd.prevInline;
        api.setStyle(st.sel, 'boxShadow', shVal);
      }
      restoreOutline();
      return;
    }
    if (scrub && scrub.on) {
      const sc = scrub;
      scrub = null;
      document.body.style.cursor = document.body.style.userSelect = '';
      if (sc.t.dataset.gpNum !== undefined) {
        sc.t.dispatchEvent(new Event('input', { bubbles: true }));
        updateToolbar();
      } else if (sc.t.dataset.stopPct !== undefined) {
        sc.t.dispatchEvent(new Event('input', { bubbles: true }));
        restoreOutline();
      } else {
        if (sc.el && sc.prop && st.activeState === 'default') sc.el.style[sc.prop] = sc.prevInline;
        sc.t.dispatchEvent(new Event(sc.t.dataset.fx ? 'input' : 'change', { bubbles: true }));
        restoreOutline();
        syncPanel();
      }
    } else {
      scrub = null;
    }
    tdrag = null;
    panDrag = null;

    if (drag) {
      const d = drag;
      drag = null;
      clearSnapLines();
      if (d.moved) {
        justDragged = true;
        setTimeout(() => { justDragged = false; }, 60);
        if (d.k === 'reparent') {
          dropOv.style.display = 'none';
          dropLine.style.display = 'none';
          if (d.moved && d.dropTarget) {
            if (d.el.style.transform) api.setStyle(d.el, 'transform', '');
            if (api.moveToContainer(d.el, d.dropTarget, d.refNode, d.posLabel)) {
              st.sel = d.el;
              showToast(`Moved ${d.posLabel || 'into'} ${d.dropTarget.tagName.toLowerCase()}`);
              setTimeout(() => { syncOverlays(); syncPanel(); }, 40);
            }
          }
        } else if (d.k === 'resize') {
          d.el.style.width = d.prevW; d.el.style.height = d.prevH;
          d.el.style.marginLeft = d.prevML; d.el.style.marginTop = d.prevMT;
          d.el.style.display = d.prevDisplay;
          d.el.style.minWidth = d.prevMinW; d.el.style.minHeight = d.prevMinH;
          d.el.style.maxWidth = d.prevMaxW; d.el.style.boxSizing = d.prevBoxSizing;
          d.el.style.flexBasis = d.prevFlexBasis;
          api.withTx(() => {
            if (d.promoteInline) api.setStyle(d.el, 'display', 'inline-block');
            api.setStyle(d.el, 'boxSizing', 'border-box');
            if (d.clearMinW) api.setStyle(d.el, 'minWidth', '0px');
            if (d.clearMinH) api.setStyle(d.el, 'minHeight', '0px');
            if (d.clearFlexBasis) api.setStyle(d.el, 'flexBasis', 'auto');
            if (d.finalW) api.setStyle(d.el, 'width', d.finalW);
            if (d.finalH) api.setStyle(d.el, 'height', d.finalH);
            if (d.finalML !== undefined) api.setStyle(d.el, 'marginLeft', d.finalML);
            if (d.finalMT !== undefined) api.setStyle(d.el, 'marginTop', d.finalMT);
          });
        } else if (d.k === 'move') {
          d.el.style.transform = d.prevTransform;
          if (d.promoteInline) d.el.style.display = d.prevDisplay;
          api.withTx(() => {
            if (d.promoteInline) api.setStyle(d.el, 'display', 'inline-block');
            api.setStyle(d.el, 'transform', d.finalTransform);
          });
        }
      }
    }

    if (zoneDrag) {
      const zd = zoneDrag;
      zoneDrag = null;
      const r = { l: Math.min(zd.x, e.clientX), t: Math.min(zd.y, e.clientY), r: Math.max(zd.x, e.clientX), b: Math.max(zd.y, e.clientY) };
      if (!zd.moved || (r.r - r.l < 8 && r.b - r.t < 8)) {
        zb.style.display = 'none';
        const t = zd.target;
        if (t && !isApexNode(t)) {
          const br = t.getBoundingClientRect();
          pendingPin = { s: api.getTargetSelector(t), el: t, dx: zd.x - br.left, dy: zd.y - br.top };
          pop.querySelector('strong').textContent = PIN_TITLE;
          placePop(e.clientX, e.clientY);
          pop.querySelector('textarea').focus();
        }
        return;
      }
      const zoneW = Math.max(1, r.r - r.l), zoneH = Math.max(1, r.b - r.t);
      const zoneArea = zoneW * zoneH;
      const all = [...document.body.querySelectorAll('*')].filter(n => {
        if (isApexNode(n) || /^(SCRIPT|STYLE|LINK|BR|HTML|BODY)$/.test(n.tagName)) return false;
        const b = n.getBoundingClientRect();
        if (b.width <= 0 || b.height <= 0) return false;
        const ix = Math.max(0, Math.min(r.r, b.right) - Math.max(r.l, b.left));
        const iy = Math.max(0, Math.min(r.b, b.bottom) - Math.max(r.t, b.top));
        if (ix <= 0 || iy <= 0) return false;
        const enclosed = b.left >= r.l - 4 && b.right <= r.r + 4 && b.top >= r.t - 4 && b.bottom <= r.b + 4;
        if (enclosed) return true;
        const interArea = ix * iy;
        const elArea = b.width * b.height;
        return elArea <= zoneArea * 3.5 && (interArea / elArea >= 0.25 || interArea / zoneArea >= 0.2);
      });
      const setAll = new Set(all);
      let g = all.filter(n => { for (let p = n.parentElement; p; p = p.parentElement) if (setAll.has(p)) return false; return true; });
      if (!g.length) {
        const c = document.elementFromPoint((r.l + r.r) / 2, (r.t + r.b) / 2);
        if (c && !isApexNode(c)) g = [c];
      }
      if (!g.length) { zb.style.display = 'none'; return; }
      const zoneBox = { x: r.l + window.scrollX, y: r.t + window.scrollY, w: Math.round(zoneW), h: Math.round(zoneH) };
      Object.assign(zb.style, { display: 'block', left: r.l + 'px', top: r.t + 'px', width: zoneW + 'px', height: zoneH + 'px' });
      pendingPin = { s: g.map(api.getTargetSelector).join(' + '), group: g, zoneBox };
      pop.querySelector('strong').textContent = `Comment · Zone (${g.length} element${g.length > 1 ? 's' : ''})`;
      placePop(e.clientX, e.clientY);
      pop.querySelector('textarea').focus();

      // Auto-capture PNG snapshot of the selected zone for AI & Copy PNG
      const draftId = popDraftSeq;
      const attachZoneImg = dataUrl => {
        if (!dataUrl || draftId !== popDraftSeq || !pendingPin) return;
        if (pendingImgs.length >= 6) return;
        pendingImgs.push(dataUrl);
        const img = document.createElement('img');
        img.className = 'ax-th';
        img.onload = () => placePop();
        img.src = dataUrl;
        img.title = 'Zone capture (auto-attached)';
        pop.querySelector('[data-th]').appendChild(img);
        placePop();
        requestAnimationFrame(() => placePop());
      };
      const cropFromFullDataUrl = fullUrl => {
        const img = new Image();
        img.onload = () => {
          try {
            const dpr = img.naturalWidth / (window.innerWidth || 1);
            const sx = Math.max(0, Math.round(r.l * dpr));
            const sy = Math.max(0, Math.round(r.t * dpr));
            const sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.round(zoneW * dpr)));
            const sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.round(zoneH * dpr)));
            const scale = Math.min(1, 1200 / sw);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(sw * scale));
            c.height = Math.max(1, Math.round(sh * scale));
            c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
            attachZoneImg(c.toDataURL('image/png'));
          } catch (_) {}
        };
        img.src = fullUrl;
      };
      const renderFallbackZoneCanvas = () => {
        try {
          const scale = Math.min(2, 1000 / Math.max(1, zoneW));
          const cw = Math.max(1, Math.round(zoneW * scale));
          const ch = Math.max(1, Math.round(zoneH * scale));
          const c = document.createElement('canvas');
          c.width = cw; c.height = ch;
          const ctx = c.getContext('2d');
          const isOpaque = col => col && col !== 'transparent' && !/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(?:\.0+)?\s*\)$/.test(col);
          const roundRectPath = (x, y, w, h, rad) => {
            const rr = Math.max(0, Math.min(rad, w / 2, h / 2));
            ctx.beginPath();
            if (rr <= 0.5) { ctx.rect(x, y, w, h); return; }
            ctx.moveTo(x + rr, y);
            ctx.arcTo(x + w, y, x + w, y + h, rr);
            ctx.arcTo(x + w, y + h, x, y + h, rr);
            ctx.arcTo(x, y + h, x, y, rr);
            ctx.arcTo(x, y, x + w, y, rr);
            ctx.closePath();
          };
          const fillBg = (cs, x, y, w, h, rad) => {
            const bgImg = cs.backgroundImage || '';
            const bgCol = cs.backgroundColor || '';
            let painted = false;
            if (isOpaque(bgCol)) {
              roundRectPath(x, y, w, h, rad);
              ctx.fillStyle = bgCol;
              ctx.fill();
              painted = true;
            }
            if (/gradient\(/i.test(bgImg)) {
              const stops = bgImg.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}\b/gi);
              if (stops && stops.length >= 2) {
                const grad = ctx.createLinearGradient(x, y, x + w, y + h);
                stops.forEach((col, i) => grad.addColorStop(i / (stops.length - 1), col));
                roundRectPath(x, y, w, h, rad);
                ctx.fillStyle = grad;
                ctx.fill();
                painted = true;
              }
            }
            return painted;
          };

          // Base page background
          const bodyCs = getComputedStyle(document.body);
          const htmlCs = getComputedStyle(document.documentElement);
          ctx.fillStyle = isOpaque(bodyCs.backgroundColor) ? bodyCs.backgroundColor : isOpaque(htmlCs.backgroundColor) ? htmlCs.backgroundColor : '#0f172a';
          ctx.fillRect(0, 0, cw, ch);

          // Paint all visible intersecting elements in DOM order (ancestors first, then children)
          const visibleEls = [...document.body.querySelectorAll('*')].filter(el => {
            if (isApexNode(el) || /^(SCRIPT|STYLE|LINK|META|NOSCRIPT|BR|HEAD)$/i.test(el.tagName)) return false;
            const b = el.getBoundingClientRect();
            if (b.width <= 0 || b.height <= 0) return false;
            if (b.right <= r.l || b.left >= r.r || b.bottom <= r.t || b.top >= r.b) return false;
            const cs = getComputedStyle(el);
            return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0;
          });

          visibleEls.forEach(el => {
            const b = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const x = (b.left - r.l) * scale, y = (b.top - r.t) * scale;
            const w = b.width * scale, h = b.height * scale;
            const rad = (parseFloat(cs.borderTopLeftRadius) || 0) * scale;
            const op = parseFloat(cs.opacity || '1');

            ctx.save();
            ctx.globalAlpha = Number.isFinite(op) ? op : 1;
            fillBg(cs, x, y, w, h, rad);

            if (el.tagName === 'IMG' && el.complete && el.naturalWidth > 0) {
              try {
                ctx.save();
                roundRectPath(x, y, w, h, rad);
                ctx.clip();
                ctx.drawImage(el, x, y, w, h);
                ctx.restore();
              } catch (_) {}
            }

            const bw = parseFloat(cs.borderTopWidth) || 0;
            if (bw > 0 && cs.borderTopStyle !== 'none' && isOpaque(cs.borderTopColor)) {
              roundRectPath(x, y, w, h, rad);
              ctx.strokeStyle = cs.borderTopColor;
              ctx.lineWidth = Math.max(1, bw * scale);
              ctx.stroke();
            }

            // Paint direct text nodes at their exact Range bounding rects
            const fSize = Math.max(8, (parseFloat(cs.fontSize) || 14) * scale);
            const fWeight = cs.fontWeight || '400';
            const fFam = cs.fontFamily || 'system-ui, sans-serif';
            ctx.font = `${fWeight} ${Math.round(fSize)}px ${fFam}`;
            ctx.fillStyle = cs.color || '#f8fafc';
            ctx.textBaseline = 'middle';
            for (const node of el.childNodes) {
              if (node.nodeType !== 3) continue;
              const txt = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
              if (!txt) continue;
              try {
                const range = document.createRange();
                range.selectNodeContents(node);
                const tr = range.getBoundingClientRect();
                if (tr.width <= 0 || tr.height <= 0) continue;
                if (tr.right < r.l || tr.left > r.r || tr.bottom < r.t || tr.top > r.b) continue;
                const tx = (tr.left - r.l) * scale;
                const ty = (tr.top - r.t + tr.height / 2) * scale;
                ctx.fillText(txt, tx, ty, Math.max(10, tr.width * scale + 8));
              } catch (_) {}
            }
            ctx.restore();
          });

          ctx.strokeStyle = '#0d99ff';
          ctx.lineWidth = Math.max(2, 2 * scale);
          ctx.setLineDash([6 * scale, 4 * scale]);
          ctx.strokeRect(1, 1, cw - 2, ch - 2);
          attachZoneImg(c.toDataURL('image/png'));
        } catch (_) {}
      };
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        host.style.visibility = 'hidden';
        setTimeout(() => {
          try {
            chrome.runtime.sendMessage({ type: 'APEXUI_CAPTURE_TAB' }, res => {
              host.style.visibility = '';
              if (res?.dataUrl) cropFromFullDataUrl(res.dataUrl);
              else renderFallbackZoneCanvas();
            });
          } catch (_) {
            host.style.visibility = '';
            renderFallbackZoneCanvas();
          }
        }, 35);
      } else {
        renderFallbackZoneCanvas();
      }
    }

    if (shapeDrag) {
      const sd = shapeDrag;
      shapeDrag = null;
      const w = Math.abs(sd.x2 - sd.x1), h = Math.abs(sd.y2 - sd.y1);
      if (w < 8 && h < 8) { renderShapesOverlay(); return; }
      const el = sd.target && !isApexNode(sd.target) ? sd.target : null;
      const br = el ? el.getBoundingClientRect() : { left: 0, top: 0 };
      const shape = {
        kind: st.shapeKind, role: st.shapeRole, label: '', el, sel: el ? api.getTargetSelector(el) : '',
        x1: sd.x1, y1: sd.y1, x2: sd.x2, y2: sd.y2,
        ox1: sd.x1 - br.left, oy1: sd.y1 - br.top, ox2: sd.x2 - br.left, oy2: sd.y2 - br.top,
        rw: w, rh: h
      };
      pendingPin = { isShape: true, shape };
      pop.querySelector('strong').textContent = `${st.shapeRole === 'real' ? 'Real' : 'Guide'} Shape (${st.shapeKind}) · Label (optional)`;
      placePop(e.clientX, e.clientY);
      pop.classList.add('show');
      pop.querySelector('textarea').focus();
      renderShapesOverlay();
    }
  });

  document.addEventListener(
    'click',
    e => {
      if (!isInteractive()) return;
      if (justDragged) { justDragged = false; e.preventDefault(); e.stopPropagation(); return; }
      const t = targetFromEvent(e);
      if (!t || isApexNode(t)) return;
      e.preventDefault();
      e.stopPropagation();
      if (st.mode === 'pin' || st.mode === 'zone' || st.mode === 'shape' || st.mode === 'pen') return;
      select(t);
      if (st.mode === 'text') editText(t);
    },
    true
  );

  document.addEventListener(
    'dblclick',
    e => {
      if (!isInteractive()) return;
      const t = targetFromEvent(e);
      if (!t || isApexNode(t)) return;
      e.preventDefault();
      select(t);
      editText(t);
    },
    true
  );

  // Keyboard shortcuts (capture phase so host page listeners cannot swallow Ctrl+Z)
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    // composedPath() reaches inputs inside the host page's own shadow roots (web components).
    const active = shadow.activeElement || e.composedPath()[0] || document.activeElement;
    const isTextInput = active && (
      active.tagName === 'TEXTAREA' ||
      active.tagName === 'SELECT' ||
      active.isContentEditable ||
      (active.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit|reset|file|color)$/i.test(active.type || 'text'))
    );
    if ((e.altKey && e.shiftKey && k === 'm') || (e.altKey && !e.shiftKey && k === 'e')) { e.preventDefault(); toggle(); return; }
    if (!st.on) return;
    if (k === 'escape' && st.openDropdown) { st.openDropdown = null; renderPanel(pan, api); return; }
    if (k === 'escape' && dsModalEl.classList.contains('show')) { dsModalEl.classList.remove('show'); return; }
    if (k === 'escape' && mod.classList.contains('show')) { mod.classList.remove('show'); return; }
    if (k === 'escape' && edpop.classList.contains('show')) { edpop.classList.remove('show'); updateToolbar(); return; }
    if (k === 'escape' && gridPop.classList.contains('show')) { gridPop.classList.remove('show'); updateToolbar(); return; }
    if (k === 'escape' && darkPop.classList.contains('show')) { darkPop.classList.remove('show'); updateToolbar(); return; }
    if (k === 'escape' && st.cpop) { api.setLivePreview(null, ''); st.cpop = null; renderShapesOverlay(); syncPanel(); return; }
    if (st.mode === 'pen' && k === 'enter') { e.preventDefault(); finishPenPolygon(); return; }
    if (st.mode === 'pen' && k === 'escape') { setMode('select'); renderPanel(pan, api); return; }
    if (isTextInput) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && k === 'z') { e.preventDefault(); e.stopPropagation(); e.shiftKey ? api.redo() : api.undo(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && k === 'y') { e.preventDefault(); e.stopPropagation(); api.redo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' && !spacePreview) { e.preventDefault(); spacePreview = true; hov.style.display = 'none'; updateToolbar(); syncOverlays(); return; }
    if (k === 'v') setMode('select');
    if (k === 'm') {
      const order = ['both', 'grid', 'elements', 'off'];
      const nxt = order[(order.indexOf(st.magneticSnap || 'off') + 1) % order.length];
      st.magneticSnap = nxt;
      if (nxt !== 'off') st._lastMagMode = nxt;
      renderPanel(pan, api);
      showToast(nxt === 'off' ? 'Magnetic Snap OFF' : `Magnetic Snap: ${nxt === 'both' ? 'Grid & Blocks' : nxt === 'grid' ? 'Grid' : 'Blocks'}`);
    }
    if (k === 't') setMode(st.mode === 'text' ? 'select' : 'text');
    // Comment tool: click = pin, drag = zone, so Z opens the same mode as C
    if (k === 'c' || k === 'z') setMode(st.mode === 'pin' ? 'select' : 'pin');
    if (k === 's') setMode(st.mode === 'shape' ? 'select' : 'shape');
    if (k === 'g') { st.grid.on = !st.grid.on; renderGridOverlay(); updateToolbar(); }
    if (k === 'd') { api.toggleDarkMode(); }
    if (k === 'h') { st.hideOutline = !st.hideOutline; syncOverlays(); renderPanel(pan, api); }
    if (k === 'p') { st.preview = !st.preview; updateToolbar(); syncOverlays(); }
    if (k === 'escape') { api.setLivePreview(null, ''); st.sel = null; st.cpop = null; st.shPop = false; st.openDropdown = null; syncOverlays(); syncPanel(); }
    if (!isInteractive()) return;
    if (st.sel && e.altKey && k.startsWith('arrow')) { e.preventDefault(); api.moveSibling(st.sel, k === 'arrowleft' || k === 'arrowup' ? -1 : 1); return; }
    if (st.sel && k.startsWith('arrow')) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const m = (st.sel.style.transform || '').match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/);
      let x = m ? +m[1] : 0, y = m ? +m[2] : 0;
      if (k === 'arrowleft') x -= step;
      if (k === 'arrowright') x += step;
      if (k === 'arrowup') y -= step;
      if (k === 'arrowdown') y += step;
      api.withTx(() => {
        if (getComputedStyle(st.sel).display === 'inline') api.setStyle(st.sel, 'display', 'inline-block');
        api.setStyle(st.sel, 'transform', composeTranslate(st.sel.style.transform, x, y));
      });
    }
  }, true);

  const endSpacePreview = () => {
    if (!spacePreview) return;
    spacePreview = false; updateToolbar(); syncOverlays();
  };
  document.addEventListener('keyup', e => { if (e.key === ' ') endSpacePreview(); });
  // keyup never arrives if the window loses focus while Space is held
  window.addEventListener('blur', endSpacePreview);

  const onWindowScroll = () => {
    hov.style.display = 'none';
    syncOverlays();
    if (!st.on || !st.motionBlocks.size) return;
    const vh = innerHeight || 800;
    st.motionBlocks.forEach((m, el) => {
      if (!m.parallax || !document.contains(el)) return;
      const r = el.getBoundingClientRect();
      const center = (r.top + r.height / 2 - vh / 2) / vh;
      const dy = Math.round(center * m.parallax * -90);
      el.style.transform = `translate3d(0, ${dy}px, 0)`;
    });
  };
  window.addEventListener('scroll', onWindowScroll, { passive: true, capture: true });
  window.addEventListener('resize', syncOverlays, { passive: true });
}
