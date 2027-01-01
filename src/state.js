import {
  getUniqueSelector,
  getFriendlyName,
  readRootTokens,
  normalizeColor,
  parseShadow,
  hexToRgba,
  isApexNode,
  parseDesignMd,
  contrastTextFor,
  resolveAndLoadGoogleFont,
  polygonToRoundedSvgPath,
  runWcagAudit,
  MOTION_PRESETS,
  GRID_PRESETS,
  THEME_PALETTES,
  VIDEO_BG_PRESETS
} from './utils.js';

const SKIP_TAGS = /^(SCRIPT|STYLE|LINK)$/;

const SAFE_COLOR_NAME = /^--[a-z0-9-]+$/i;
const SAFE_COLOR_VAL = /^(#[0-9a-f]{3,8}|rgba?\([^;{}<>]+\)|hsla?\([^;{}<>]+\)|(linear|radial|conic)-gradient\([^;{}<>]+\))$/i;
const SAFE_CLIP_POLY = /^polygon\(\s*[0-9.% ,-]+\s*\)$/i;
// Saved shape icons come from localStorage: accept only the markup the pen tool generates
const SAFE_SHAPE_SVG = /^<polygon points="[0-9., ]{1,4000}" fill="currentColor" opacity="\.82"\/>$/;
const SAFE_MEDIA_URL = /^(https?:\/\/[^\s"'<>`]+|blob:[^\s"'<>`]+|data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+)$/i;

export function createState() {
  const customColors = [];
  try {
    const saved = JSON.parse(localStorage.getItem('m84-patch-colors') || '[]');
    if (Array.isArray(saved)) {
      saved.slice(0, 40).forEach(c => {
        if (c && typeof c.n === 'string' && typeof c.v === 'string' && SAFE_COLOR_NAME.test(c.n) && SAFE_COLOR_VAL.test(c.v)) {
          customColors.push({ n: c.n, v: c.v, g: c.g ? 1 : 0 });
        }
      });
    }
  } catch (_) {}

  let savedPages = {};
  try {
    const raw = JSON.parse(localStorage.getItem('m84-patch-session-pages') || '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      Object.entries(raw).slice(0, 10).forEach(([k, v]) => {
        if (typeof k === 'string' && v && typeof v.body === 'string') {
          savedPages[k.slice(0, 160)] = { count: Math.max(1, parseInt(v.count, 10) || 1), body: v.body.slice(0, 12000) };
        }
      });
    }
  } catch (_) {}

  const customShapes = [];
  try {
    const saved = JSON.parse(localStorage.getItem('m84-patch-shapes') || '[]');
    if (Array.isArray(saved)) {
      saved.slice(0, 24).forEach(s => {
        if (s && typeof s.id === 'string' && typeof s.name === 'string' && typeof s.clipPath === 'string' && SAFE_CLIP_POLY.test(s.clipPath)) {
          customShapes.push({ id: s.id.slice(0, 40), name: s.name.slice(0, 24), clipPath: s.clipPath, svg: typeof s.svg === 'string' && SAFE_SHAPE_SVG.test(s.svg) ? s.svg : '' });
        }
      });
    }
  } catch (_) {}

  const favMasks = [];
  try {
    const saved = JSON.parse(localStorage.getItem('m84-patch-fav-masks') || '[]');
    if (Array.isArray(saved)) {
      saved.slice(0, 5).forEach(id => {
        if (typeof id === 'string' && id.length < 48 && !favMasks.includes(id)) favMasks.push(id);
      });
    }
  } catch (_) {}

  const liveStyleEl = document.createElement('style');
  liveStyleEl.setAttribute('data-apexui-live', '');
  document.head.appendChild(liveStyleEl);

  const designMdStyleEl = document.createElement('style');
  designMdStyleEl.setAttribute('data-apexui-designmd', '');
  document.head.appendChild(designMdStyleEl);

  const darkStyleEl = document.createElement('style');
  darkStyleEl.setAttribute('data-apexui-dark', '');
  document.head.appendChild(darkStyleEl);

  const syncStyleEl = document.createElement('style');
  syncStyleEl.setAttribute('data-apexui-sync', '');
  document.head.appendChild(syncStyleEl);

  const simpleStyleEl = document.createElement('style');
  simpleStyleEl.setAttribute('data-apexui-simple', '');
  document.head.appendChild(simpleStyleEl);

  const clipsSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  clipsSvg.setAttribute('data-apexui', '');
  clipsSvg.setAttribute('data-apexui-clips', '');
  clipsSvg.setAttribute('aria-hidden', 'true');
  clipsSvg.setAttribute('width', '0');
  clipsSvg.setAttribute('height', '0');
  clipsSvg.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:0;height:0;pointer-events:none;overflow:hidden';
  const clipsDefs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  clipsSvg.appendChild(clipsDefs);
  document.body.appendChild(clipsSvg);

  let codeIdSeq = 1;
  let shapeIdSeq = 1;
  let refIdSeq = 1;

  const st = {
    on: false,
    preview: false,
    mode: 'select', // select | text | pin | zone | shape | pen
    shapeKind: 'rect',
    shapeRole: 'guide',
    sel: null,
    lock: false,
    hideOutline: false,
    panelTab: 'design', // design | blocks | layers
    uiMode: 'pro', // simple | pro (Designer)
    simple: {
      brandColor: '',
      radius: '', // '' | sharp | balanced | soft | pill
      density: '', // '' | compact | normal | airy
      font: '',
      headingScale: 100,
      bodyScale: 100
    },
    designView: 'grid', // list | grid (2-col visual launcher in Design tab)
    designFilter: '',
    activeGridSec: null,
    blockCat: 'Hero',
    blockTab: 'templates', // templates | builder
    blockMode: 'replace', // replace | insert
    blockKeepContent: true,
    customSection: {
      layout: 'split-right', // split-right | split-left | stack-top | centered
      hasImage: true,
      imgShape: 'circle', // rounded | circle | square | pill
      imgUrl: '',
      openLayout: true,
      openBlockId: null,
      csFloat: false,
      blocks: [
        { id: 'cs1', type: 'eyebrow', text: 'FEATURED' },
        { id: 'cs2', type: 'heading', text: 'Build sections visually' },
        { id: 'cs3', type: 'body', text: 'Compose titles, paragraphs, imagery, and CTAs in any order while keeping your Design System consistent.' },
        { id: 'cs4', type: 'ctas', count: 2, primary: 'Get Started', secondary: 'Learn More' }
      ]
    },
    selectedEdits: new Set(),
    viewport: { mode: 'desktop', landscape: false }, // desktop | tablet | mobile
    libView: 'grid', // grid | list
    layerFilter: '',
    collapsedLayers: new WeakSet(),
    activeState: 'default', // default | hover | focus
    shut: new Set(['Selected Element', 'Alignment', 'Media', 'Effects', 'Motion & Code', 'Style Reference', 'Accessibility (WCAG)', 'Layout Grid', 'Theme (Light / Dark)', 'Design Styles', 'Layer']),
    fxOpen: new Set(['sh']),
    syncSameType: false,
    spacingHighlight: null, // { prop, side } for clean live padding/margin bands (PJ 1 & PJ 8)
    cgx: new Set(),
    cpop: null, // { prop, tab:'custom'|'libraries', mode:'solid'|'grad'|'image'|'video', ... }
    shPop: false,
    openDropdown: null,
    livePreviewCss: '',
    fillTab: 'fill', // fill | border
    codeTab: 'presets',
    motionCat: 'All',
    motionEngine: 'css', // css | gsap | framer
    grid: { on: false, preset: 'desktop', cols: 12, gutter: 24, margin: 32, maxWidth: 1200, opacity: 0.14, color: '#0d99ff', includeInPatch: false },
    darkMode: false,
    themeTarget: 'dark', // dark | light — which theme the Theme Studio simulates
    a11yListOpen: false,
    darkIncludeInPatch: false,
    darkDiffs: new Map(),
    a11yScope: 'section', // section | page
    a11yIncludeInPatch: false,
    a11yReport: null,
    refScope: 'section',
    refTab: 'image',
    refDraft: { url: '', note: '', img: '', extractedColors: [], designMd: '', styleRadius: 'soft', styleSurface: 'elevated' },
    designMdApplied: null,
    maskDepth: 12,
    radiusUnit: 'px',
    borderPos: new WeakMap(),
    gradMeta: new WeakMap(),
    exportPreset: 'auto',

    freezeSiteFx: true,
    dragReparent: false,
    magneticSnap: 'both', // off | grid | elements | both
    pageKey: (typeof location !== 'undefined' ? location.pathname + location.search : '/') || '/',
    savedPages,
    penPoints: [],
    penTarget: null,
    penCursor: null,

    styleDiffs: new Map(),
    stateDiffs: new Map(),
    textDiffs: new Map(),
    domMoves: [],
    pins: [],
    shapes: [],
    masks: new Map(),
    bgMedia: new Map(),
    blockSwaps: new Map(),
    codeBlocks: new Map(),
    motionBlocks: new Map(),
    styleRefs: [],
    customColors,
    customShapes,
    favMasks,
    sessionColors: new Set(),
    origSelectors: new WeakMap(),

    undoStack: [],
    redoStack: [],
    txOps: null,
    suppressRender: false,

    onChange: () => {}
  };

  const getTargetSelector = el => {
    if (!el || el.nodeType !== 1) return '';
    if (!st.origSelectors.has(el)) {
      st.origSelectors.set(el, getUniqueSelector(el));
    }
    return st.origSelectors.get(el);
  };

  const ensureApexId = el => {
    if (!el.dataset.apexId) el.dataset.apexId = 'axc' + codeIdSeq++;
    return el.dataset.apexId;
  };

  const setRoundedClipPath = (el, rawPoly, roundPct) => {
    if (!el || !rawPoly || !rawPoly.startsWith('polygon(') || !roundPct || roundPct <= 0) return rawPoly;
    const d = polygonToRoundedSvgPath(rawPoly, roundPct);
    if (!d) return rawPoly;
    const id = 'ax-clip-' + ensureApexId(el);
    let cp = clipsDefs.querySelector('#' + id);
    if (!cp) {
      cp = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
      cp.setAttribute('id', id);
      cp.setAttribute('clipPathUnits', 'objectBoundingBox');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      cp.appendChild(path);
      clipsDefs.appendChild(cp);
    }
    cp.firstChild.setAttribute('d', d);
    return `url(#${id})`;
  };

  const persistColors = () => {
    try { localStorage.setItem('m84-patch-colors', JSON.stringify(st.customColors)); } catch (_) {}
  };
  const persistShapes = () => {
    try { localStorage.setItem('m84-patch-shapes', JSON.stringify(st.customShapes)); } catch (_) {}
  };
  const persistFavs = () => {
    try { localStorage.setItem('m84-patch-fav-masks', JSON.stringify(st.favMasks)); } catch (_) {}
  };

  const toggleFavMask = id => {
    const idx = st.favMasks.indexOf(id);
    if (idx >= 0) st.favMasks.splice(idx, 1);
    else {
      if (st.favMasks.length >= 5) return false;
      st.favMasks.push(id);
    }
    persistFavs();
    st.onChange();
    return true;
  };

  const saveCustomShape = (name, clipPath, svg) => {
    if (!SAFE_CLIP_POLY.test(clipPath)) return null;
    const id = 'custom-' + Date.now().toString(36);
    const cleanName = (name || 'Custom').trim().slice(0, 22) || 'Custom';
    const item = { id, name: cleanName, clipPath, svg };
    st.customShapes.unshift(item);
    if (st.customShapes.length > 24) st.customShapes.pop();
    persistShapes();
    st.onChange();
    return item;
  };

  const deleteCustomShape = id => {
    const i = st.customShapes.findIndex(s => s.id === id);
    if (i >= 0) {
      st.customShapes.splice(i, 1);
      const fi = st.favMasks.indexOf(id);
      if (fi >= 0) st.favMasks.splice(fi, 1);
      persistShapes();
      persistFavs();
      st.onChange();
    }
  };

  let _paletteCache = null;
  let _paletteTs = 0;
  const getPalette = (force = false) => {
    const now = Date.now();
    if (!force && _paletteCache && now - _paletteTs < 1200) return _paletteCache;
    _paletteCache = readRootTokens()
      .map(([n, v]) => ({ n, v, h: normalizeColor(v), c: 0, g: 0 }))
      .concat(
        st.customColors.map(c => ({
          n: c.n,
          v: c.v,
          h: c.g ? '#gradient' : normalizeColor(c.v),
          c: 1,
          g: c.g ? 1 : 0
        }))
      );
    _paletteTs = now;
    return _paletteCache;
  };

  const syncStatePreviewAttr = () => {
    document.querySelectorAll('[data-apex-state-preview]').forEach(n => n.removeAttribute('data-apex-state-preview'));
    if (st.on && st.sel && st.activeState !== 'default' && document.contains(st.sel)) {
      ensureApexId(st.sel);
      st.sel.setAttribute('data-apex-state-preview', st.activeState);
    }
  };

  const syncLiveCss = () => {
    syncStatePreviewAttr();
    const chunks = [];

    // -1. Neutralize site custom cursors & distracting animations while editing
    if (st.on && !st.preview && st.freezeSiteFx) {
      chunks.push('html, body, body *:not(#apexui-host):not(#apexui-host *) { cursor: default !important; }');
      chunks.push('body *:not(#apexui-host):not(#apexui-host *) { animation-play-state: paused !important; }');
      chunks.push('body [class*="cursor"]:not(#apexui-host):not(#apexui-host *), body [id*="cursor"]:not(#apexui-host):not(#apexui-host *) { pointer-events: none !important; opacity: 0 !important; }');
      chunks.push('body img:not(#apexui-host *):not([aria-hidden="true"]), body picture:not(#apexui-host *):not([aria-hidden="true"]), body [class*="media"]:not(#apexui-host *):not([aria-hidden="true"]), body [class*="badge"]:not(#apexui-host *):not([aria-hidden="true"]) { pointer-events: auto !important; }');
    }

    // 0. Mirror EXISTING stylesheet :hover / :focus rules live when inspecting a state (PJ 6!)
    if (st.on && st.sel && st.activeState !== 'default' && document.contains(st.sel)) {
      const id = ensureApexId(st.sel);
      const stateName = st.activeState;
      const stateRe = stateName === 'focus' ? /:(?:focus-visible|focus-within|focus)\b/g : /:hover\b/g;
      const matchedDecls = [];
      for (const sheet of document.styleSheets) {
        let rules;
        try { rules = sheet.cssRules; } catch (_) { continue; }
        if (!rules) continue;
        for (const r of rules) {
          if (r.type !== 1 || !r.selectorText || !stateRe.test(r.selectorText)) continue;
          stateRe.lastIndex = 0;
          const parts = r.selectorText.split(',');
          for (const part of parts) {
            if (!stateRe.test(part)) continue;
            stateRe.lastIndex = 0;
            const baseSel = part.replace(stateRe, '').trim();
            if (!baseSel || baseSel.includes('data-apex-state-preview')) continue;
            try {
              if (st.sel.matches(baseSel) && r.style?.cssText) {
                matchedDecls.push(r.style.cssText);
              }
            } catch (_) {}
          }
        }
      }
      if (matchedDecls.length) {
        chunks.push(`[data-apex-id="${id}"][data-apex-state-preview="${stateName}"] { ${matchedDecls.join(' ')} }`);
      }
    }

    // 1. Interactive states (:hover / :focus) — works live while editing AND on real mouse hover!
    st.stateDiffs.forEach((statesObj, el) => {
      const id = ensureApexId(el);
      ['hover', 'focus'].forEach(stateName => {
        const props = statesObj[stateName];
        if (!props) return;
        const decls = Object.entries(props)
          .map(([prop, d]) => {
            const cssProp = prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
            return `${cssProp}: ${d.raw ?? d.a} !important;`;
          })
          .join(' ');
        if (decls) {
          chunks.push(`[data-apex-id="${id}"]:${stateName}, [data-apex-id="${id}"][data-apex-state-preview="${stateName}"] { ${decls} }`);
        }
      });
    });

    // 2. Motion presets
    const kfAdded = new Set();
    st.motionBlocks.forEach((m, el) => {
      const id = ensureApexId(el);
      const kfName = `ax-kf-${m.preset}`;
      if (m.keyframes && !kfAdded.has(kfName)) {
        kfAdded.add(kfName);
        chunks.push(`@keyframes ${kfName} { ${m.keyframes} }`);
      }
      if (m.hoverCss) {
        chunks.push(m.hoverCss.replace(/&/g, `[data-apex-id="${id}"]`));
      } else if (m.trigger === 'loop') {
        chunks.push(`[data-apex-id="${id}"] { animation: ${kfName} ${m.duration}ms ${m.easing} infinite; }`);
      }
      chunks.push(`[data-apex-id="${id}"][data-apex-replay="1"] { animation: ${kfName} ${m.duration}ms ${m.easing} 1 both !important; }`);
    });

    // 3. Scoped Custom CSS
    st.codeBlocks.forEach((entry, el) => {
      if (!entry.css.trim()) return;
      const id = ensureApexId(el);
      const scoped = entry.css.split('\n').map(l => l.trim()).filter(Boolean).join(' ');
      if (scoped.includes('{')) chunks.push(scoped.replace(/&/g, `[data-apex-id="${id}"]`));
      else chunks.push(`[data-apex-id="${id}"] { ${scoped} }`);
    });

    // 4. Ephemeral live preview CSS (highest priority so Color Studio previews instantly on Default & :hover/:focus!)
    if (st.livePreviewCss) chunks.push(st.livePreviewCss);

    liveStyleEl.textContent = chunks.join('\n');
    syncDarkCss();
    syncSameTypeCss();
    syncSimpleCss();
  };

  // Simple Mode Global Stylesheet (Smart Optical Radius + Brand Color + Typography Scale + Density)
  const SMART_RADIUS_SCALES = {
    sharp: { btn: '2px', card: '4px', media: '2px', pill: '4px' },
    balanced: { btn: '8px', card: '14px', media: '10px', pill: '999px' },
    soft: { btn: '12px', card: '20px', media: '14px', pill: '999px' },
    pill: { btn: '9999px', card: '26px', media: '18px', pill: '9999px' }
  };
  const DENSITY_SCALES = {
    compact: { sec: '36px 0', card: '16px', gap: '14px' },
    normal: { sec: '64px 0', card: '24px', gap: '22px' },
    airy: { sec: '96px 0', card: '34px', gap: '32px' }
  };
  const hasSimpleChanges = () => {
    const s = st.simple;
    return !!(s.brandColor || s.radius || s.density || s.font || s.headingScale !== 100 || s.bodyScale !== 100);
  };
  const syncSimpleCss = () => {
    const s = st.simple;
    if (!hasSimpleChanges()) {
      simpleStyleEl.textContent = '';
      return;
    }
    const rules = [];
    if (s.brandColor && /^#[0-9a-f]{6}$/i.test(s.brandColor)) {
      const ink = contrastTextFor(s.brandColor);
      rules.push(`.btn-primary:not(#apexui-host *), button.primary:not(#apexui-host *), a.primary:not(#apexui-host *), .btn:not(#apexui-host *):not(.btn-ghost):not(.btn-secondary) { background-color: ${s.brandColor} !important; border-color: ${s.brandColor} !important; color: ${ink} !important; }`);
      rules.push(`.plan.featured:not(#apexui-host *), .pill:not(#apexui-host *), .badge:not(#apexui-host *), .tag:not(#apexui-host *) { border-color: ${s.brandColor} !important; }`);
      rules.push(`.pill:not(#apexui-host *), a:not(.btn):not(.logo):not(#apexui-host *):hover { color: ${s.brandColor} !important; }`);
    }
    if (s.radius && SMART_RADIUS_SCALES[s.radius]) {
      const r = SMART_RADIUS_SCALES[s.radius];
      rules.push(`button:not(#apexui-host *):not(.burger-btn), .btn:not(#apexui-host *), input:not(#apexui-host *), select:not(#apexui-host *) { border-radius: ${r.btn} !important; }`);
      rules.push(`.card:not(#apexui-host *), .plan:not(#apexui-host *), .hero-card:not(#apexui-host *), article:not(#apexui-host *) { border-radius: ${r.card} !important; }`);
      rules.push(`.media:not(#apexui-host *), .kpi:not(#apexui-host *), img:not(#apexui-host *) { border-radius: ${r.media} !important; }`);
      rules.push(`.pill:not(#apexui-host *), .badge:not(#apexui-host *), .tag:not(#apexui-host *) { border-radius: ${r.pill} !important; }`);
    }
    if (s.density && DENSITY_SCALES[s.density]) {
      const d = DENSITY_SCALES[s.density];
      rules.push(`.section:not(#apexui-host *), section:not(#apexui-host *):not(.hero) { padding: ${d.sec} !important; }`);
      rules.push(`.card:not(#apexui-host *), .plan:not(#apexui-host *), .hero-card:not(#apexui-host *) { padding: ${d.card} !important; }`);
      rules.push(`.bento:not(#apexui-host *), .pricing:not(#apexui-host *), .kpi-grid:not(#apexui-host *) { gap: ${d.gap} !important; }`);
    }
    if (s.font) {
      const resolved = resolveAndLoadGoogleFont(s.font);
      if (resolved) {
        rules.push(`body, h1:not(#apexui-host *), h2:not(#apexui-host *), h3:not(#apexui-host *), p:not(#apexui-host *), button:not(#apexui-host *) { font-family: ${resolved} !important; }`);
      }
    }
    if (s.headingScale !== 100) {
      const f = (s.headingScale / 100).toFixed(2);
      rules.push(`h1:not(#apexui-host *) { font-size: calc(46px * ${f}) !important; } h2:not(#apexui-host *) { font-size: calc(30px * ${f}) !important; } h3:not(#apexui-host *) { font-size: calc(18px * ${f}) !important; }`);
    }
    if (s.bodyScale !== 100) {
      const f = (s.bodyScale / 100).toFixed(2);
      rules.push(`p:not(#apexui-host *), li:not(#apexui-host *) { font-size: calc(15.5px * ${f}) !important; }`);
    }
    simpleStyleEl.textContent = rules.join('\n');
  };
  const setSimpleProp = (key, val) => {
    const prev = st.simple[key];
    if (prev === val) return;
    const apply = v => { st.simple[key] = v; syncSimpleCss(); };
    apply(val);
    pushOp({ undo: () => apply(prev), redo: () => apply(val) });
    st.onChange();
  };
  const resetSimple = () => {
    const prev = { ...st.simple };
    const blank = { brandColor: '', radius: '', density: '', font: '', headingScale: 100, bodyScale: 100 };
    const apply = obj => { Object.assign(st.simple, obj); syncSimpleCss(); };
    apply(blank);
    pushOp({ undo: () => apply(prev), redo: () => apply(blank) });
    st.onChange();
  };

  // Visual Design System Sync: preview edits on ALL matching peer components without polluting exported AI prompt!
  const SYNCABLE_PROPS = new Set([
    'borderRadius', 'backgroundColor', 'backgroundImage', 'color',
    'fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'lineHeight',
    'borderWidth', 'borderStyle', 'borderColor', 'boxShadow',
    'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'
  ]);
  const getRoleSyncSelector = el => {
    if (!el || el.nodeType !== 1) return '';
    const tag = el.tagName.toLowerCase();
    const clsList = [...el.classList].filter(c => c && !/^ax-/.test(c) && /^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(c));
    const roleCls = clsList.find(c => /^(btn-primary|btn-secondary|btn|button|card|plan|badge|pill|tag|chip|nav-link|cta)/i.test(c));
    if (roleCls) return `.${roleCls}:not(#apexui-host *)`;
    if (/^h[1-4]$/.test(tag)) return `${tag}:not(#apexui-host *)`;
    if (clsList.length) return `${tag}.${clsList[0]}:not(#apexui-host *)`;
    if (tag === 'button' || tag === 'a') return `${tag}:not(#apexui-host *)`;
    return '';
  };
  const syncSameTypeCss = () => {
    if (!st.syncSameType || !st.styleDiffs.size) {
      syncStyleEl.textContent = '';
      return;
    }
    const rules = [];
    st.styleDiffs.forEach((ps, el) => {
      const sel = getRoleSyncSelector(el);
      if (!sel) return;
      const decls = [];
      Object.entries(ps).forEach(([prop, d]) => {
        if (!SYNCABLE_PROPS.has(prop)) return;
        const val = el.style[prop] || d.raw || d.a;
        if (!val || /var\(.+\)\s*\(/.test(val)) return;
        const cssProp = prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
        decls.push(`${cssProp}: ${val} !important;`);
      });
      if (decls.length) rules.push(`${sel} { ${decls.join(' ')} }`);
    });
    syncStyleEl.textContent = rules.join('\n');
  };

  const syncDarkCss = () => {
    if (!st.darkMode) {
      darkStyleEl.textContent = '';
      return;
    }
    const P = THEME_PALETTES[st.themeTarget] || THEME_PALETTES.dark;
    const existing = readRootTokens().map(([n]) => n);
    const rootOverrides = [];
    existing.forEach(n => {
      if (/(bg-page|canvas|^--bg$)/i.test(n)) rootOverrides.push(`${n}: ${P.bg} !important;`);
      else if (/(surface|card|panel)/i.test(n)) rootOverrides.push(`${n}: ${P.surface} !important;`);
      else if (/(text-main|ink|foreground|^--text$)/i.test(n)) rootOverrides.push(`${n}: ${P.text} !important;`);
      else if (/(text-muted|muted|subtle)/i.test(n)) rootOverrides.push(`${n}: ${P.muted} !important;`);
      else if (/(border-soft|border|stroke)/i.test(n)) rootOverrides.push(`${n}: ${P.border} !important;`);
    });
    const baseDark = [
      rootOverrides.length ? `:root { ${rootOverrides.join(' ')} }` : '',
      `html, body { background-color: ${P.bg} !important; color: ${P.text} !important; color-scheme: ${P.scheme}; }`,
      `header:not(#apexui-host *), nav:not(#apexui-host *), main:not(#apexui-host *), section:not(#apexui-host *), footer:not(#apexui-host *) { border-color: ${P.border} !important; }`,
      `header:not(#apexui-host *), .topbar:not(#apexui-host *) { background-color: ${P.header} !important; color: ${P.text} !important; }`,
      `.card:not(#apexui-host *), .plan:not(#apexui-host *), article:not(#apexui-host *) { background-color: ${P.surface} !important; border-color: ${P.border} !important; color: ${P.text} !important; }`
    ];
    st.darkDiffs.forEach((props, el) => {
      const id = ensureApexId(el);
      const decls = Object.entries(props)
        .map(([prop, d]) => `${prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}: ${d.raw ?? d.a} !important;`)
        .join(' ');
      if (decls) baseDark.push(`[data-apex-id="${id}"] { ${decls} }`);
    });
    darkStyleEl.textContent = baseDark.filter(Boolean).join('\n');
  };

  const toggleDarkMode = force => {
    st.darkMode = typeof force === 'boolean' ? force : !st.darkMode;
    if (st.darkMode) st.darkIncludeInPatch = true;
    syncDarkCss();
    refreshA11y(false);
    st.onChange();
  };

  const setThemeTarget = target => {
    st.themeTarget = target === 'light' ? 'light' : 'dark';
    syncDarkCss();
    refreshA11y(false);
    st.onChange();
  };

  const clearDarkOverrides = () => {
    st.darkDiffs.clear();
    st.darkMode = false;
    st.darkIncludeInPatch = false;
    syncDarkCss();
    refreshA11y(false);
    st.onChange();
  };

  const refreshA11y = (triggerChange = true) => {
    const scope = st.a11yScope === 'section' && st.sel && document.contains(st.sel) ? st.sel : null;
    st.a11yReport = runWcagAudit(scope);
    if (triggerChange) st.onChange();
    return st.a11yReport;
  };

  const setLivePreview = (el, decls) => {
    if (!el || !decls) {
      st.livePreviewCss = '';
      syncLiveCss();
      return;
    }
    const id = ensureApexId(el);
    st.livePreviewCss = `[data-apex-id="${id}"][data-apex-id="${id}"] { ${decls} }`;
    syncLiveCss();
  };

  const pushOp = op => {
    if (st.txOps) st.txOps.push(op);
    else {
      st.undoStack.push(op);
      st.redoStack.length = 0;
    }
  };

  const withTx = fn => {
    const prevTx = st.txOps;
    const ops = [];
    st.txOps = ops;
    try { fn(); } finally {
      st.txOps = prevTx;
      if (ops.length === 1) pushOp(ops[0]);
      else if (ops.length > 1) {
        pushOp({
          undo: () => { for (let i = ops.length - 1; i >= 0; i--) { try { ops[i].undo(); } catch (_) {} } },
          redo: () => { for (let i = 0; i < ops.length; i++) { try { ops[i].redo(); } catch (_) {} } }
        });
      }
    }
    st.onChange();
  };

  const isValidStyleVal = (prop, val) => {
    if (val === '') return true;
    if (typeof val !== 'string' || /\bNaN\b/i.test(val)) return false;
    if (prop === 'clipPath' && /^url\(#ax-clip-[a-z0-9_-]+\)$/i.test(val)) return true;
    const probe = document.createElement('i');
    probe.style[prop] = val;
    return probe.style[prop] !== '';
  };

  const applyStateStyleRaw = (el, stateName, prop, val, label) => {
    if (!isValidStyleVal(prop, val)) return false;
    getTargetSelector(el);
    if (label && st.customColors.some(c => c.n === label)) st.sessionColors.add(label);
    if (!st.stateDiffs.has(el)) st.stateDiffs.set(el, {});
    const stObj = st.stateDiffs.get(el);
    if (!stObj[stateName]) stObj[stateName] = {};
    const rec = stObj[stateName];
    if (!rec[prop]) rec[prop] = { b: getComputedStyle(el)[prop] };
    const displayVal = label ? `var(${label}) (${val})` : val;
    if (val === '') delete rec[prop];
    else { rec[prop].a = displayVal; rec[prop].raw = val; }
    if (!Object.keys(rec).length) delete stObj[stateName];
    if (!Object.keys(stObj).length) st.stateDiffs.delete(el);
    syncLiveCss();
    return true;
  };

  // Mask-aware Border Contour + Drop Shadow: clip-path clips border & box-shadow on the same node,
  // so wrap with chained CSS filter: drop-shadow() for contour + drop-shadow() for shadow!
  const syncMaskShadow = (el, overrideShadow = null) => {
    if (!el || !el.isConnected) return;
    const cs = getComputedStyle(el);
    const hasMask = st.masks.has(el) || (el.style.clipPath && el.style.clipPath !== 'none') || (cs.clipPath && cs.clipPath !== 'none');
    const shStr = overrideShadow !== null ? overrideShadow : (el.style.boxShadow || cs.boxShadow);
    const hasSh = !!(shStr && shStr !== 'none');
    const bw = cs.borderTopStyle !== 'none' ? Math.round(parseFloat(cs.borderTopWidth) || 0) : 0;
    const bc = cs.borderTopColor || '';
    const hasBorder = bw > 0 && bc && bc !== 'transparent' && !/rgba\([^)]*,\s*0\)/.test(bc);
    const existingWrap = el.parentElement?.hasAttribute('data-apexui-shwrap') ? el.parentElement : null;

    if (hasMask && (hasSh || hasBorder)) {
      const filters = [];
      if (hasBorder) {
        const w = Math.min(4, Math.max(1, bw));
        filters.push(
          `drop-shadow(${w}px 0 0 ${bc})`,
          `drop-shadow(-${w}px 0 0 ${bc})`,
          `drop-shadow(0 ${w}px 0 ${bc})`,
          `drop-shadow(0 -${w}px 0 ${bc})`
        );
      }
      if (hasSh) {
        const sd = parseShadow(shStr);
        const blurPx = Math.max(0, Math.round(sd.b + Math.max(0, sd.s)));
        filters.push(`drop-shadow(${sd.x}px ${sd.y}px ${blurPx}px ${hexToRgba(sd.c, sd.o)})`);
      }
      let wrap = existingWrap;
      if (!wrap && el.parentElement && el.parentElement !== document.documentElement) {
        wrap = document.createElement('div');
        wrap.setAttribute('data-apexui-shwrap', '1');
        const isInline = /^inline/.test(cs.display) || /^(A|BUTTON|SPAN|IMG)$/.test(el.tagName);
        wrap.style.display = isInline ? 'inline-block' : 'block';
        if (!isInline) wrap.style.width = '100%';
        wrap.style.boxSizing = 'border-box';
        if (cs.flex && cs.flex !== '0 1 auto') wrap.style.flex = cs.flex;
        if (cs.alignSelf && cs.alignSelf !== 'auto') wrap.style.alignSelf = cs.alignSelf;
        el.parentElement.insertBefore(wrap, el);
        wrap.appendChild(el);
      }
      if (wrap) wrap.style.filter = filters.join(' ');
    } else if (existingWrap && existingWrap.parentElement) {
      existingWrap.parentElement.insertBefore(el, existingWrap);
      existingWrap.remove();
    }
  };

  const applyStyleRaw = (el, prop, val, label) => {
    if (!isValidStyleVal(prop, val)) return false;
    getTargetSelector(el);
    if (label && st.customColors.some(c => c.n === label)) st.sessionColors.add(label);
    if (!st.styleDiffs.has(el)) st.styleDiffs.set(el, {});
    const rec = st.styleDiffs.get(el);
    if (!rec[prop]) rec[prop] = { b: getComputedStyle(el)[prop] };
    const cssProp = prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    if (val === '') el.style.removeProperty(cssProp);
    else el.style.setProperty(cssProp, val, 'important');
    const displayVal = label
      ? `var(${label}) (${val})`
      : /feTurbulence/.test(val)
        ? 'noise feTurbulence (bruit, opacité .18)'
        : val;
    rec[prop].a = displayVal || rec[prop].b;
    rec[prop].vp = st.viewport?.mode || 'desktop';
    if (rec[prop].a === rec[prop].b || val === '') delete rec[prop];
    if (!Object.keys(rec).length) st.styleDiffs.delete(el);
    if (/^(boxShadow|clipPath|borderWidth|borderColor|borderStyle|border)$/.test(prop)) syncMaskShadow(el);
    syncSameTypeCss();
    return true;
  };

  const applyDarkStyleRaw = (el, prop, val, label) => {
    if (!isValidStyleVal(prop, val)) return false;
    getTargetSelector(el);
    if (label && st.customColors.some(c => c.n === label)) st.sessionColors.add(label);
    if (!st.darkDiffs.has(el)) st.darkDiffs.set(el, {});
    const rec = st.darkDiffs.get(el);
    if (!rec[prop]) rec[prop] = { b: getComputedStyle(el)[prop] };
    const displayVal = label ? `var(${label}) (${val})` : val;
    if (val === '') delete rec[prop];
    else { rec[prop].a = displayVal; rec[prop].raw = val; }
    if (!Object.keys(rec).length) st.darkDiffs.delete(el);
    syncDarkCss();
    return true;
  };

  const setStyle = (el, prop, val, label, record = true) => {
    if (!el || !isValidStyleVal(prop, val)) return false;

    if (st.darkMode && st.activeState === 'default') {
      const prevRec = st.darkDiffs.get(el)?.[prop] ? { ...st.darkDiffs.get(el)[prop] } : null;
      if (!applyDarkStyleRaw(el, prop, val, label)) return false;
      if (record) {
        pushOp({
          undo: () => {
            if (prevRec) {
              if (!st.darkDiffs.has(el)) st.darkDiffs.set(el, {});
              st.darkDiffs.get(el)[prop] = { ...prevRec };
            } else if (st.darkDiffs.has(el)) {
              delete st.darkDiffs.get(el)[prop];
              if (!Object.keys(st.darkDiffs.get(el)).length) st.darkDiffs.delete(el);
            }
            syncDarkCss();
          },
          redo: () => applyDarkStyleRaw(el, prop, val, label)
        });
      }
      if (!st.txOps) st.onChange();
      return true;
    }

    if (st.activeState !== 'default') {
      const stateName = st.activeState;
      const prevRec = st.stateDiffs.get(el)?.[stateName]?.[prop] ? { ...st.stateDiffs.get(el)[stateName][prop] } : null;
      if (!applyStateStyleRaw(el, stateName, prop, val, label)) return false;
      if (record) {
        pushOp({
          undo: () => {
            if (prevRec) {
              if (!st.stateDiffs.has(el)) st.stateDiffs.set(el, {});
              if (!st.stateDiffs.get(el)[stateName]) st.stateDiffs.get(el)[stateName] = {};
              st.stateDiffs.get(el)[stateName][prop] = { ...prevRec };
            } else if (st.stateDiffs.get(el)?.[stateName]) {
              delete st.stateDiffs.get(el)[stateName][prop];
              if (!Object.keys(st.stateDiffs.get(el)[stateName]).length) delete st.stateDiffs.get(el)[stateName];
              if (!Object.keys(st.stateDiffs.get(el)).length) st.stateDiffs.delete(el);
            }
            syncLiveCss();
          },
          redo: () => applyStateStyleRaw(el, stateName, prop, val, label)
        });
      }
      if (!st.txOps) st.onChange();
      return true;
    }

    const needBorderStyle =
      (prop === 'borderWidth' || prop === 'borderColor') &&
      getComputedStyle(el).borderTopStyle === 'none';

    const doOne = (p, v, lab) => {
      const prevInline = el.style[p];
      const prevDiff = st.styleDiffs.get(el)?.[p] ? { ...st.styleDiffs.get(el)[p] } : null;
      if (!applyStyleRaw(el, p, v, lab)) return false;
      if (record) {
        pushOp({
          undo: () => {
            el.style[p] = prevInline;
            if (prevDiff) {
              if (!st.styleDiffs.has(el)) st.styleDiffs.set(el, {});
              st.styleDiffs.get(el)[p] = { ...prevDiff };
            } else if (st.styleDiffs.has(el)) {
              delete st.styleDiffs.get(el)[p];
              if (!Object.keys(st.styleDiffs.get(el)).length) st.styleDiffs.delete(el);
            }
          },
          redo: () => applyStyleRaw(el, p, v, lab)
        });
      }
      return true;
    };

    if (needBorderStyle && record && !st.txOps) {
      withTx(() => {
        doOne('borderStyle', 'solid');
        doOne(prop, val, label);
      });
    } else {
      if (needBorderStyle) doOne('borderStyle', 'solid');
      doOne(prop, val, label);
      if (!st.txOps) st.onChange();
    }
    return true;
  };

  // Border position: Inside | Center | Outside (PJ 3)
  const applyBorderPosition = (el, pos) => {
    if (!el) return;
    const prevPos = st.borderPos.get(el) || 'center';
    const cs = getComputedStyle(el);
    const curW = parseInt(cs.borderTopWidth, 10) || parseInt(cs.outlineWidth, 10) || 2;
    const curStyle = cs.borderTopStyle !== 'none' ? cs.borderTopStyle : (cs.outlineStyle !== 'none' ? cs.outlineStyle : 'solid');
    const curColor = cs.borderTopStyle !== 'none' ? cs.borderTopColor : (cs.outlineStyle !== 'none' ? cs.outlineColor : '#0d99ff');

    withTx(() => {
      if (pos === 'outside') {
        setStyle(el, 'borderWidth', '0px');
        setStyle(el, 'borderStyle', 'none');
        setStyle(el, 'outline', `${curW}px ${curStyle} ${curColor}`);
        setStyle(el, 'outlineOffset', '0px');
      } else if (pos === 'inside') {
        setStyle(el, 'outline', 'none');
        setStyle(el, 'outlineOffset', '0px');
        setStyle(el, 'boxSizing', 'border-box');
        setStyle(el, 'borderWidth', `${curW}px`);
        setStyle(el, 'borderStyle', curStyle);
        setStyle(el, 'borderColor', curColor);
      } else {
        setStyle(el, 'outline', 'none');
        setStyle(el, 'outlineOffset', '0px');
        setStyle(el, 'borderWidth', `${curW}px`);
        setStyle(el, 'borderStyle', curStyle);
        setStyle(el, 'borderColor', curColor);
      }
      st.borderPos.set(el, pos);
      pushOp({
        undo: () => st.borderPos.set(el, prevPos),
        redo: () => st.borderPos.set(el, pos)
      });
    });
  };

  // Upgraded DESIGN.md live theme applicator — maps both --vars AND semantic colors/themes visibly live! (PJ 2)
  const applyDesignMdLive = rawText => {
    const parsed = parseDesignMd(rawText);
    const rootEl = document.documentElement;
    const prevApplied = st.designMdApplied;
    const prevVars = new Map();
    const prevFont = document.body.style.fontFamily;
    const prevCss = designMdStyleEl.textContent;

    const varWrites = new Map();
    parsed.vars.forEach(({ n, v }) => varWrites.set(n, v));

    // Map semantic roles to matching existing :root CSS variables on the page
    const existingVars = readRootTokens().map(([n]) => n);
    const sem = parsed.semantic || {};
    existingVars.forEach(varName => {
      if (varWrites.has(varName)) return;
      if (sem.primary && /(brand|primary|accent|cta)/i.test(varName) && !/soft|bg|light|dark/i.test(varName)) varWrites.set(varName, sem.primary);
      else if (sem.secondary && /(secondary|purple|violet|accent-2)/i.test(varName)) varWrites.set(varName, sem.secondary);
      else if (sem.bg && /(bg-page|bg-dark|canvas|^--bg$)/i.test(varName)) varWrites.set(varName, sem.bg);
      else if (sem.surface && /(surface|card|panel)/i.test(varName)) varWrites.set(varName, sem.surface);
      else if (sem.text && /(ink|text-main|foreground|^--text$)/i.test(varName)) varWrites.set(varName, sem.text);
      else if (sem.muted && /(muted|subtle)/i.test(varName)) varWrites.set(varName, sem.muted);
      else if (sem.border && /(border|stroke|line)/i.test(varName)) varWrites.set(varName, sem.border);
    });

    varWrites.forEach((_, n) => prevVars.set(n, rootEl.style.getPropertyValue(n)));

    // Build visible live preview CSS with strict sanitization against CSS injection
    const safeHex = v => (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v.trim()) ? v.trim() : '');
    const rawSafeFont = typeof parsed.font === 'string' && /^[a-z0-9\s,'"._-]{1,120}$/i.test(parsed.font.trim()) ? parsed.font.trim() : '';
    const safeFont = rawSafeFont ? resolveAndLoadGoogleFont(rawSafeFont) : '';
    const safeRadius = typeof parsed.radius === 'string' && /^\d+(\.\d+)?(px|rem|em|%)$/i.test(parsed.radius.trim()) ? parsed.radius.trim() : '';
    const safeShadow = typeof parsed.shadow === 'string' && /^[a-z0-9\s,().#%_-]{4,100}$/i.test(parsed.shadow.trim()) ? parsed.shadow.trim() : '';
    let sBg = safeHex(sem.bg);
    const sTxt = safeHex(sem.text);
    const sMuted = safeHex(sem.muted);
    const sSurf = safeHex(sem.surface);
    const sBord = safeHex(sem.border);
    const sPri = safeHex(sem.primary);
    // Contrast guard: if sBg and sTxt are both dark or both light (e.g. surface.base=#000000 with text=#333333), pick contrasting surface
    if (sBg && sTxt && contrastTextFor(sBg) === contrastTextFor(sTxt)) {
      const txtIsDark = contrastTextFor(sTxt) === '#ffffff';
      const altLight = [sSurf, ...parsed.hexes].find(h => h && contrastTextFor(h) === '#09090b');
      const altDark = [sSurf, ...parsed.hexes].find(h => h && contrastTextFor(h) === '#ffffff');
      sBg = txtIsDark ? (altLight || '#ffffff') : (altDark || '#09090b');
    }
    const rules = [];
    if (sBg || sTxt || safeFont) {
      rules.push(`html, body { ${sBg ? `background-color: ${sBg} !important;` : ''} ${sTxt ? `color: ${sTxt} !important;` : ''} ${safeFont ? `font-family: ${safeFont} !important;` : ''} }`);
    }
    if (sBg) {
      rules.push(`main:not(#apexui-host *), section:not(#apexui-host *):not(.hero), footer:not(#apexui-host *) { background-color: ${sBg} !important; }`);
    }
    if (sTxt) {
      rules.push(`h1:not(#apexui-host *), h2:not(#apexui-host *), h3:not(#apexui-host *), h4:not(#apexui-host *) { color: ${sTxt} !important; ${safeFont ? `font-family: ${safeFont} !important;` : ''} }`);
    }
    if (sMuted) {
      rules.push(`p:not(#apexui-host *):not(.hero p), .muted:not(#apexui-host *), small:not(#apexui-host *) { color: ${sMuted} !important; }`);
    }
    if (sSurf || sBord || safeShadow) {
      rules.push(`header:not(#apexui-host *), .card:not(#apexui-host *), .plan:not(#apexui-host *), article:not(#apexui-host *) { ${sSurf ? `background-color: ${sSurf} !important;` : ''} ${sBord ? `border-color: ${sBord} !important;` : ''} ${sTxt ? `color: ${sTxt} !important;` : ''} ${safeShadow ? `box-shadow: ${safeShadow} !important;` : ''} }`);
    }
    if (sPri) {
      const priInk = contrastTextFor(sPri);
      rules.push(`.btn-primary:not(#apexui-host *), button.primary:not(#apexui-host *), a.primary:not(#apexui-host *), .btn:not(#apexui-host *):not(.btn-secondary) { background-color: ${sPri} !important; border-color: ${sPri} !important; color: ${priInk} !important; }`);
      rules.push(`.badge:not(#apexui-host *), .pill:not(#apexui-host *), .tag:not(#apexui-host *) { border-color: ${sPri} !important; color: ${sPri} !important; }`);
    }
    if (safeRadius) {
      rules.push(`.card:not(#apexui-host *), .plan:not(#apexui-host *), .btn:not(#apexui-host *), button:not(#apexui-host *), input:not(#apexui-host *), article:not(#apexui-host *) { border-radius: ${safeRadius} !important; }`);
    }
    const cssText = rules.join('\n');
    const appliedCount = varWrites.size + (Object.keys(sem).length && !varWrites.size ? Object.keys(sem).length : 0) + (parsed.font ? 1 : 0) + (parsed.radius ? 1 : 0);

    const applyFn = () => {
      // Cleanly reset any previous DESIGN.md :root vars & font so ZERO old styles leak (PJ 4!)
      if (prevApplied?.prevVars) {
        prevApplied.prevVars.forEach((v, k) => {
          if (v) rootEl.style.setProperty(k, v);
          else rootEl.style.removeProperty(k);
        });
        document.body.style.fontFamily = prevApplied.prevFont || '';
      }
      varWrites.forEach((v, n) => { try { rootEl.style.setProperty(n, v); } catch (_) {} });
      if (safeFont) document.body.style.fontFamily = safeFont;
      designMdStyleEl.textContent = cssText;
      st.designMdApplied = {
        raw: rawText.trim().slice(0, 3000),
        parsed,
        varWrites,
        prevVars: prevApplied?.prevVars ? new Map([...prevApplied.prevVars, ...prevVars]) : prevVars,
        prevFont: prevApplied ? prevApplied.prevFont : prevFont,
        prevCss,
        cssText,
        appliedCount: Math.max(appliedCount, Object.keys(sem).length)
      };
      getPalette(true);
    };
    const revertFn = () => {
      varWrites.forEach((_, k) => {
        const orig = prevVars.get(k);
        if (orig) rootEl.style.setProperty(k, orig);
        else rootEl.style.removeProperty(k);
      });
      if (prevApplied?.varWrites) {
        prevApplied.varWrites.forEach((v, n) => { try { rootEl.style.setProperty(n, v); } catch (_) {} });
      }
      document.body.style.fontFamily = prevApplied?.parsed?.font || prevFont;
      designMdStyleEl.textContent = prevCss;
      st.designMdApplied = prevApplied;
      getPalette(true);
    };

    applyFn();
    pushOp({ undo: revertFn, redo: applyFn });
    st.onChange();
    return st.designMdApplied;
  };

  const clearDesignMd = () => {
    if (!st.designMdApplied) return;
    const cur = st.designMdApplied;
    const rootEl = document.documentElement;
    const doClear = () => {
      cur.prevVars.forEach((v, k) => {
        if (v) rootEl.style.setProperty(k, v);
        else rootEl.style.removeProperty(k);
      });
      document.body.style.fontFamily = cur.prevFont;
      designMdStyleEl.textContent = '';
      st.designMdApplied = null;
      getPalette(true);
    };
    const doRestore = () => {
      cur.varWrites.forEach((v, n) => { try { rootEl.style.setProperty(n, v); } catch (_) {} });
      if (cur.parsed.font) document.body.style.fontFamily = cur.parsed.font;
      designMdStyleEl.textContent = cur.cssText;
      st.designMdApplied = cur;
      getPalette(true);
    };
    doClear();
    pushOp({ undo: doRestore, redo: doClear });
    st.onChange();
  };

  // Responsive Breakpoint Preview (Desktop 12 / Tablet 8 / Mobile 4 + Portrait/Landscape)
  const applyViewport = (mode = 'desktop', landscape = false) => {
    st.viewport = { mode, landscape: mode === 'desktop' ? false : !!landscape };
    const gp = GRID_PRESETS[mode];
    if (gp) {
      Object.assign(st.grid, { preset: gp.id, cols: gp.cols, gutter: gp.gutter, margin: gp.margin, maxWidth: gp.maxWidth });
    }
    const html = document.documentElement;
    if (mode === 'desktop') {
      html.classList.remove('ax-bp-active');
      delete html.dataset.axVp;
      html.style.removeProperty('--ax-bp-w');
      html.style.removeProperty('--ax-bp-h');
      document.querySelectorAll('.fullmenu.open').forEach(n => n.classList.remove('open'));
    } else {
      const dims = mode === 'tablet' ? (landscape ? [1024, 768] : [768, 1024]) : (landscape ? [844, 390] : [390, 844]);
      html.style.setProperty('--ax-bp-w', dims[0] + 'px');
      html.style.setProperty('--ax-bp-h', dims[1] + 'px');
      html.dataset.axVp = mode;
      html.classList.add('ax-bp-active');
    }
    st.onChange();
  };

  // Apply extracted image palette + style specs (radius & surface) LIVE to the page (PJ 5)
  const applyPaletteLive = (hexes, specs = {}) => {
    const clean = (hexes || []).filter(h => /^#[0-9a-f]{6}$/i.test(h));
    if (!clean.length) return 0;
    const radMap = { sharp: '2px', soft: '12px', pill: '24px' };
    const rad = radMap[specs.styleRadius || st.refDraft.styleRadius] || '12px';
    const lines = [
      '# Extracted Image Theme',
      ...clean.map((h, i) => `- Color ${i + 1}: ${h}`),
      `- border-radius: ${rad}`
    ];
    const res = applyDesignMdLive(lines.join('\n'));
    return res ? res.appliedCount : 0;
  };

  // Extract DESIGN.md from Website URL (replaces previous DESIGN.md content cleanly — PJ 6)
  const extractDesignMdFromUrl = async rawUrl => {
    const url = String(rawUrl || '').trim();
    if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url)) return { ok: false, error: 'Enter a valid https:// website URL' };
    let host = url;
    try { host = new URL(url).hostname; } catch (_) {}
    try {
      const ctrl = new AbortController();
      const tId = setTimeout(() => ctrl.abort(), 5000);
      const resp = await fetch(url, { mode: 'cors', signal: ctrl.signal });
      clearTimeout(tId);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const html = await resp.text();
      const vars = [...html.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;}"'`\n]{2,60})/gi)].slice(0, 12);
      const hexes = [...new Set((html.match(/#[0-9a-f]{6}\b/gi) || []).map(h => h.toLowerCase()))].slice(0, 8);
      const fontM = html.match(/fonts\.googleapis\.com\/css2?\?family=([A-Za-z0-9+_-]+)/i);
      const themeM = html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-f]{3,6})["']/i);
      const lines = [`# Design System — ${host}`, `Source URL: ${url}`];
      if (themeM) lines.push(`- Primary: ${themeM[1]}`);
      if (fontM) lines.push(`- font-family: '${fontM[1].replace(/\+/g, ' ')}', system-ui, sans-serif`);
      vars.forEach(m => lines.push(`- ${m[1]}: ${m[2].trim()}`));
      hexes.forEach((h, i) => lines.push(`- Palette ${i + 1}: ${h}`));
      const md = lines.join('\n');
      st.refDraft.designMd = md;
      const applied = applyDesignMdLive(md);
      const syncCustomSectionLive = el => {
    if (!el || !st.blockSwaps.get(el)?.isCustom) return false;
    const prevMode = st.blockMode;
    st.blockMode = 'replace';
    applyCustomSection(el);
    st.blockMode = prevMode;
    return true;
  };

  const saveCurrentPagePatch = body => {
    const localCount = countChanges() - Object.entries(st.savedPages || {}).filter(([k, v]) => k !== st.pageKey && v?.body).reduce((a, [, v]) => a + (v.count || 1), 0);
    if (localCount > 0 && body && body.trim()) {
      st.savedPages[st.pageKey] = { count: localCount, body: body.slice(0, 12000) };
    } else {
      delete st.savedPages[st.pageKey];
    }
    try { localStorage.setItem('m84-patch-session-pages', JSON.stringify(st.savedPages)); } catch (_) {}
  };

  const clearSavedPages = () => {
    st.savedPages = {};
    try { localStorage.removeItem('m84-patch-session-pages'); } catch (_) {}
  };

  const switchPageKey = newKey => {
    st.sel = null;
    st.cpop = null;
    st.shPop = false;
    st.openDropdown = null;
    st.styleDiffs.clear();
    st.stateDiffs.clear();
    st.textDiffs.clear();
    st.domMoves = [];
    st.pins = [];
    st.shapes = [];
    st.masks.clear();
    st.bgMedia.clear();
    st.blockSwaps.clear();
    st.codeBlocks.clear();
    st.motionBlocks.clear();
    st.styleRefs = [];
    st.undoStack = [];
    st.redoStack = [];
    st.selectedEdits.clear();
    st.pageKey = newKey || '/';
  };

  return { ok: true, corsBlocked: false, md, count: applied?.appliedCount || 0 };
    } catch (_) {
      const md = `# Design System — ${host}\nSource URL: ${url}\n# (Browser CORS prevented direct CSS read — your AI coder will clone tokens from this URL when you paste the Patch, or paste CSS/hex tokens below)`;
      st.refDraft.designMd = md;
      const prev = st.designMdApplied;
      st.designMdApplied = {
        raw: md,
        parsed: { vars: [], hexes: [], semantic: {}, font: '', radius: '' },
        varWrites: prev?.varWrites || new Map(),
        prevVars: prev?.prevVars || new Map(),
        prevFont: prev ? prev.prevFont : document.body.style.fontFamily,
        cssText: prev?.cssText || '',
        appliedCount: 1
      };
      st.onChange();
      const syncCustomSectionLive = el => {
    if (!el || !st.blockSwaps.get(el)?.isCustom) return false;
    const prevMode = st.blockMode;
    st.blockMode = 'replace';
    applyCustomSection(el);
    st.blockMode = prevMode;
    return true;
  };

  const saveCurrentPagePatch = body => {
    const localCount = countChanges() - Object.entries(st.savedPages || {}).filter(([k, v]) => k !== st.pageKey && v?.body).reduce((a, [, v]) => a + (v.count || 1), 0);
    if (localCount > 0 && body && body.trim()) {
      st.savedPages[st.pageKey] = { count: localCount, body: body.slice(0, 12000) };
    } else {
      delete st.savedPages[st.pageKey];
    }
    try { localStorage.setItem('m84-patch-session-pages', JSON.stringify(st.savedPages)); } catch (_) {}
  };

  const clearSavedPages = () => {
    st.savedPages = {};
    try { localStorage.removeItem('m84-patch-session-pages'); } catch (_) {}
  };

  const switchPageKey = newKey => {
    st.sel = null;
    st.cpop = null;
    st.shPop = false;
    st.openDropdown = null;
    st.styleDiffs.clear();
    st.stateDiffs.clear();
    st.textDiffs.clear();
    st.domMoves = [];
    st.pins = [];
    st.shapes = [];
    st.masks.clear();
    st.bgMedia.clear();
    st.blockSwaps.clear();
    st.codeBlocks.clear();
    st.motionBlocks.clear();
    st.styleRefs = [];
    st.undoStack = [];
    st.redoStack = [];
    st.selectedEdits.clear();
    st.pageKey = newKey || '/';
  };

  return { ok: true, corsBlocked: true, md, count: 1 };
    }
  };

  // Export / Import Reusable Style Presets (.json Design Reference Packs)
  const exportStylePreset = () => {
    const roleStyles = {};
    st.styleDiffs.forEach((ps, el) => {
      const role = getRoleSyncSelector(el);
      if (!role) return;
      if (!roleStyles[role]) roleStyles[role] = {};
      Object.entries(ps).forEach(([prop, d]) => {
        if (!SYNCABLE_PROPS.has(prop)) return;
        const val = el.style[prop] || d.raw || d.a;
        if (val && !/var\(.+\)\s*\(/.test(val)) roleStyles[role][prop] = val;
      });
    });
    return JSON.stringify({
      type: 'm84-style-preset',
      version: '__M84_VERSION__',
      exportedAt: new Date().toISOString(),
      themeTarget: st.themeTarget,
      darkMode: st.darkMode,
      grid: { preset: st.grid.preset, cols: st.grid.cols, gutter: st.grid.gutter, margin: st.grid.margin, maxWidth: st.grid.maxWidth },
      customColors: st.customColors.slice(0, 40),
      designMd: st.designMdApplied?.raw || '',
      roleStyles
    }, null, 2);
  };

  const importStylePreset = rawJson => {
    let data;
    try { data = JSON.parse(String(rawJson || '')); } catch (_) { return { ok: false, error: 'Invalid JSON file' }; }
    if (!data || data.type !== 'm84-style-preset') return { ok: false, error: 'Not a valid M84 Style Preset (.json)' };
    let applied = 0;
    if (Array.isArray(data.customColors)) {
      data.customColors.slice(0, 40).forEach(c => {
        if (c && typeof c.n === 'string' && typeof c.v === 'string' && SAFE_COLOR_NAME.test(c.n) && SAFE_COLOR_VAL.test(c.v)) {
          if (!st.customColors.some(x => x.n === c.n)) st.customColors.push({ n: c.n, v: c.v, g: c.g ? 1 : 0 });
          st.sessionColors.add(c.n);
          applied++;
        }
      });
      persistColors();
      getPalette(true);
    }
    if (data.grid && typeof data.grid === 'object') {
      const cols = Math.max(1, Math.min(24, parseInt(data.grid.cols, 10) || 12));
      const gutter = Math.max(0, Math.min(80, parseInt(data.grid.gutter, 10) || 24));
      const margin = Math.max(0, Math.min(160, parseInt(data.grid.margin, 10) || 32));
      const maxWidth = Math.max(320, Math.min(1920, parseInt(data.grid.maxWidth, 10) || 1200));
      Object.assign(st.grid, { cols, gutter, margin, maxWidth });
    }
    if (data.themeTarget === 'light' || data.themeTarget === 'dark') {
      st.themeTarget = data.themeTarget;
      if (data.darkMode) { st.darkMode = true; st.darkIncludeInPatch = true; syncDarkCss(); applied++; }
    }
    if (typeof data.designMd === 'string' && data.designMd.trim()) {
      const res = applyDesignMdLive(data.designMd);
      if (res) applied += res.appliedCount || 1;
    }
    if (data.roleStyles && typeof data.roleStyles === 'object') {
      const extraRules = [];
      Object.entries(data.roleStyles).slice(0, 20).forEach(([sel, props]) => {
        if (!/^[a-z0-9._\-\s:*()#>+~[\]="']+$/i.test(sel) || sel.includes('apexui-host') && !sel.includes(':not(#apexui-host')) return;
        const decls = [];
        Object.entries(props || {}).forEach(([prop, val]) => {
          if (!SYNCABLE_PROPS.has(prop) || typeof val !== 'string' || /[;{}<>]/.test(val)) return;
          if (!isValidStyleVal(prop, val)) return;
          const cssProp = prop.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
          decls.push(`${cssProp}: ${val} !important;`);
          applied++;
        });
        if (decls.length) extraRules.push(`${sel} { ${decls.join(' ')} }`);
      });
      if (extraRules.length) {
        st.syncSameType = true;
        syncStyleEl.textContent = (syncStyleEl.textContent ? syncStyleEl.textContent + '\n' : '') + extraRules.join('\n');
      }
    }
    st.onChange();
    const syncCustomSectionLive = el => {
    if (!el || !st.blockSwaps.get(el)?.isCustom) return false;
    const prevMode = st.blockMode;
    st.blockMode = 'replace';
    applyCustomSection(el);
    st.blockMode = prevMode;
    return true;
  };

  const saveCurrentPagePatch = body => {
    const localCount = countChanges() - Object.entries(st.savedPages || {}).filter(([k, v]) => k !== st.pageKey && v?.body).reduce((a, [, v]) => a + (v.count || 1), 0);
    if (localCount > 0 && body && body.trim()) {
      st.savedPages[st.pageKey] = { count: localCount, body: body.slice(0, 12000) };
    } else {
      delete st.savedPages[st.pageKey];
    }
    try { localStorage.setItem('m84-patch-session-pages', JSON.stringify(st.savedPages)); } catch (_) {}
  };

  const clearSavedPages = () => {
    st.savedPages = {};
    try { localStorage.removeItem('m84-patch-session-pages'); } catch (_) {}
  };

  const switchPageKey = newKey => {
    st.sel = null;
    st.cpop = null;
    st.shPop = false;
    st.openDropdown = null;
    st.styleDiffs.clear();
    st.stateDiffs.clear();
    st.textDiffs.clear();
    st.domMoves = [];
    st.pins = [];
    st.shapes = [];
    st.masks.clear();
    st.bgMedia.clear();
    st.blockSwaps.clear();
    st.codeBlocks.clear();
    st.motionBlocks.clear();
    st.styleRefs = [];
    st.undoStack = [];
    st.redoStack = [];
    st.selectedEdits.clear();
    st.pageKey = newKey || '/';
  };

  return { ok: true, applied, summary: `${applied} items` };
  };

  const cloneChildNodes = nodes => nodes.map(n => n.cloneNode(true));
  const setText = (el, before, after, beforeNodes = null, afterNodes = null) => {
    if (before === after) return;
    getTargetSelector(el);
    const origBefore = st.textDiffs.get(el)?.b ?? before;
    const prevEntry = st.textDiffs.get(el) ? { ...st.textDiffs.get(el) } : null;
    const bSnap = beforeNodes ? cloneChildNodes(beforeNodes) : null;
    const aSnap = afterNodes ? cloneChildNodes(afterNodes) : null;
    const origNodes = st.textDiffs.get(el)?.bNodes ?? bSnap;
    const applyT = (val, snap) => {
      if (snap) el.replaceChildren(...cloneChildNodes(snap));
      else el.textContent = val;
      if (val === origBefore) st.textDiffs.delete(el);
      else st.textDiffs.set(el, { b: origBefore, a: val, bNodes: origNodes });
    };
    applyT(after, aSnap);
    pushOp({
      undo: () => {
        if (bSnap) el.replaceChildren(...cloneChildNodes(bSnap));
        else el.textContent = before;
        if (prevEntry) st.textDiffs.set(el, { ...prevEntry });
        else st.textDiffs.delete(el);
      },
      redo: () => applyT(after, aSnap)
    });
    st.onChange();
  };

  const siblings = el =>
    [...(el.parentElement?.children || [])].filter(n => !isApexNode(n) && !SKIP_TAGS.test(n.tagName));

  const moveSibling = (el, delta) => {
    const par = el?.parentElement;
    if (!par) return;
    const list = siblings(el);
    const other = list[list.indexOf(el) + delta];
    if (!other) return;
    list.forEach(getTargetSelector);
    const elSel = getTargetSelector(el);
    const otherSel = getTargetSelector(other);
    const nextRef = el.nextSibling;
    const entry = { el, desc: `\`${elSel}\` moved ${delta < 0 ? 'before' : 'after'} \`${otherSel}\``, active: true };
    const redoFn = () => {
      if (!par.isConnected || !el.isConnected || !other.isConnected) return false;
      delta < 0 ? par.insertBefore(el, other) : par.insertBefore(el, other.nextSibling);
      entry.active = true;
      return true;
    };
    const undoFn = () => {
      if (!par.isConnected || !el.isConnected) return false;
      if (nextRef && nextRef.parentNode !== par) return false;
      par.insertBefore(el, nextRef);
      entry.active = false;
      return true;
    };
    redoFn();
    st.domMoves.push(entry);
    pushOp({ undo: undoFn, redo: redoFn });
    st.onChange();
  };

  const reverseChildren = el => {
    if (!el) return;
    const kids = [...el.children].filter(n => !isApexNode(n) && !SKIP_TAGS.test(n.tagName));
    if (kids.length < 2) return;
    const parentSel = getTargetSelector(el);
    kids.forEach(getTargetSelector);
    const anchor = kids[kids.length - 1].nextSibling;
    const entry = { el, desc: `order of ${kids.length} children inside \`${parentSel}\` reversed`, active: true };
    const redoFn = () => {
      if (!el.isConnected) return false;
      const safeAnchor = anchor && anchor.parentNode === el ? anchor : null;
      [...kids].reverse().forEach(n => { if (n.isConnected) el.insertBefore(n, safeAnchor); });
      entry.active = true;
      return true;
    };
    const undoFn = () => {
      if (!el.isConnected) return false;
      const safeAnchor = anchor && anchor.parentNode === el ? anchor : null;
      kids.forEach(n => { if (n.isConnected) el.insertBefore(n, safeAnchor); });
      entry.active = false;
      return true;
    };
    redoFn();
    st.domMoves.push(entry);
    pushOp({ undo: undoFn, redo: redoFn });
    st.onChange();
  };

  const moveToContainer = (el, targetContainer, refNode = null, posLabel = '') => {
    if (!el || !targetContainer || el === targetContainer || el.contains(targetContainer)) return false;
    const oldPar = el.parentElement;
    if (!oldPar) return false;
    if (oldPar === targetContainer && refNode === el) return false;
    if (oldPar === targetContainer && refNode === el.nextSibling) return false;
    const nextRef = el.nextSibling;
    const elSel = getTargetSelector(el);
    const oldSel = getTargetSelector(oldPar);
    const destSel = getTargetSelector(targetContainer);
    const refSel = refNode && refNode.nodeType === 1 ? getTargetSelector(refNode) : '';
    const desc = oldPar === targetContainer
      ? `\`${elSel}\` moved ${posLabel || 'before'} \`${refSel || destSel}\` inside \`${destSel}\``
      : `\`${elSel}\` moved out of \`${oldSel}\` ${refSel ? `${posLabel || 'before'} \`${refSel}\` in ` : 'into '}\`${destSel}\``;
    const entry = { id: 'mv_' + Date.now().toString(36), el, desc, active: true };
    const redoFn = () => {
      if (!targetContainer.isConnected || !el.isConnected) return false;
      const safeRef = refNode && refNode.parentNode === targetContainer ? refNode : null;
      targetContainer.insertBefore(el, safeRef);
      entry.active = true;
      return true;
    };
    const undoFn = () => {
      if (!oldPar.isConnected || !el.isConnected) return false;
      oldPar.insertBefore(el, nextRef && nextRef.parentNode === oldPar ? nextRef : null);
      entry.active = false;
      return true;
    };
    redoFn();
    st.domMoves.push(entry);
    pushOp({ undo: undoFn, redo: redoFn });
    st.onChange();
    return true;
  };

  const addPin = pin => {
    pin.active = true;
    st.pins.push(pin);
    pushOp({
      undo: () => { pin.active = false; pin.node.style.display = 'none'; if (pin.frame) pin.frame.style.display = 'none'; },
      redo: () => { pin.active = true; }
    });
    st.onChange();
  };

  const applyMask = (el, preset, depth, customClip = null, roundPct = null) => {
    if (!el) return;
    const prevState = st.activeState;
    st.activeState = 'default';
    const prevMask = st.masks.get(el) ? { ...st.masks.get(el) } : null;
    const rawClip = customClip || (preset ? preset.build(depth) : '');
    const round = roundPct !== null
      ? Math.max(0, Math.min(48, Math.round(roundPct)))
      : (preset?.defaultRound ?? (prevMask && preset && prevMask.preset === preset.id ? (prevMask.round || 0) : 0));

    const appliedClip = rawClip && round > 0 && rawClip.startsWith('polygon(')
      ? setRoundedClipPath(el, rawClip, round)
      : rawClip;

    const maskObj = preset
      ? { preset: preset.id, name: preset.name, depth, round, rawClip, clipPath: appliedClip }
      : customClip
        ? { preset: 'custom-pen', name: 'Custom Pen', depth, round, rawClip, clipPath: appliedClip }
        : null;

    withTx(() => {
      setStyle(el, 'clipPath', appliedClip);
      if (maskObj) st.masks.set(el, maskObj);
      else st.masks.delete(el);
      pushOp({
        undo: () => {
          if (prevMask) {
            if (prevMask.round > 0 && prevMask.rawClip?.startsWith('polygon(')) setRoundedClipPath(el, prevMask.rawClip, prevMask.round);
            st.masks.set(el, { ...prevMask });
          } else {
            st.masks.delete(el);
          }
        },
        redo: () => {
          if (maskObj) {
            if (maskObj.round > 0 && maskObj.rawClip?.startsWith('polygon(')) setRoundedClipPath(el, maskObj.rawClip, maskObj.round);
            st.masks.set(el, { ...maskObj });
          } else {
            st.masks.delete(el);
          }
        }
      });
    });
    st.activeState = prevState;
  };

  const addShape = shape => {
    shape.id = 'sh-' + shapeIdSeq++;
    shape.active = true;
    st.shapes.push(shape);
    const applyRole = () => {
      if (shape.role === 'real' && shape.el) {
        shape.prevClip = shape.el.style.clipPath;
        if (shape.kind === 'ellipse') shape.el.style.clipPath = 'ellipse(48% 48% at 50% 50%)';
        else if (shape.kind === 'rect') shape.el.style.clipPath = 'inset(4% round 12px)';
      }
    };
    const revertRole = () => {
      if (shape.role === 'real' && shape.el) shape.el.style.clipPath = shape.prevClip || '';
    };
    applyRole();
    pushOp({
      undo: () => { shape.active = false; revertRole(); },
      redo: () => { shape.active = true; applyRole(); }
    });
    st.onChange();
  };

  const toggleShapeRole = id => {
    const sh = st.shapes.find(s => s.id === id && s.active);
    if (!sh) return;
    const prevRole = sh.role;
    const nextRole = prevRole === 'guide' ? 'real' : 'guide';
    const setRole = r => {
      if (sh.role === 'real' && sh.el && r === 'guide') sh.el.style.clipPath = sh.prevClip || '';
      sh.role = r;
      if (r === 'real' && sh.el) {
        sh.prevClip = sh.el.style.clipPath;
        sh.el.style.clipPath = sh.kind === 'ellipse' ? 'ellipse(48% 48% at 50% 50%)' : 'inset(4% round 12px)';
      }
    };
    setRole(nextRole);
    pushOp({ undo: () => setRole(prevRole), redo: () => setRole(nextRole) });
    st.onChange();
  };

  const removeShape = id => {
    const sh = st.shapes.find(s => s.id === id && s.active);
    if (!sh) return;
    const prevClip = sh.el ? sh.el.style.clipPath : '';
    const deactivate = () => { sh.active = false; if (sh.role === 'real' && sh.el) sh.el.style.clipPath = sh.prevClip || ''; };
    const reactivate = () => { sh.active = true; if (sh.role === 'real' && sh.el) sh.el.style.clipPath = prevClip; };
    deactivate();
    pushOp({ undo: reactivate, redo: deactivate });
    st.onChange();
  };

  const replayMotion = el => {
    if (!el || !st.motionBlocks.has(el)) return;
    ensureApexId(el);
    el.removeAttribute('data-apex-replay');
    void el.offsetWidth;
    el.setAttribute('data-apex-replay', '1');
    const dur = st.motionBlocks.get(el)?.duration || 600;
    setTimeout(() => {
      if (el.getAttribute('data-apex-replay') === '1') el.removeAttribute('data-apex-replay');
    }, Math.min(dur + 120, 3200));
  };

  const setMotion = (el, presetId, customDuration = null) => {
    if (!el) return;
    getTargetSelector(el);
    const prev = st.motionBlocks.get(el) ? { ...st.motionBlocks.get(el) } : null;
    const def = presetId ? MOTION_PRESETS.find(m => m.id === presetId) : null;
    const next = def
      ? {
          id: ensureApexId(el),
          preset: def.id,
          cat: def.cat || 'Entrance',
          name: def.name,
          duration: customDuration || def.duration,
          easing: def.easing,
          trigger: def.trigger,
          parallax: def.parallax || 0,
          gsap: def.gsap || '',
          keyframes: def.keyframes,
          hoverCss: def.hoverCss || '',
          spec: def.spec
        }
      : null;
    const applyM = val => {
      if (val) st.motionBlocks.set(el, { ...val });
      else { st.motionBlocks.delete(el); el.removeAttribute('data-apex-replay'); }
      syncLiveCss();
      if (val) replayMotion(el);
    };
    applyM(next);
    pushOp({ undo: () => applyM(prev), redo: () => applyM(next) });
    st.onChange();
  };

  const setCodeBlock = (el, css, js = '') => {
    if (!el) return;
    getTargetSelector(el);
    const prev = st.codeBlocks.get(el) ? { ...st.codeBlocks.get(el) } : null;
    const id = prev?.id || ensureApexId(el);
    const next = css.trim() || js.trim() ? { id, css, js } : null;
    const applyCode = val => {
      if (val) { el.dataset.apexId = val.id; st.codeBlocks.set(el, { ...val }); }
      else st.codeBlocks.delete(el);
      syncLiveCss();
    };
    applyCode(next);
    pushOp({ undo: () => applyCode(prev), redo: () => applyCode(next) });
    st.onChange();
  };

  const addStyleRef = ref => {
    const item = {
      id: 'ref-' + refIdSeq++,
      scope: ref.scope === 'global' ? 'global' : 'section',
      el: ref.scope === 'global' ? null : ref.el || null,
      sel: ref.scope === 'global' ? 'Full Page' : (ref.el ? getTargetSelector(ref.el) : ''),
      url: (ref.url || '').trim(),
      note: (ref.note || '').trim(),
      img: ref.img || '',
      extractedColors: Array.isArray(ref.extractedColors) ? ref.extractedColors.slice(0, 5) : [],
      active: true
    };
    st.styleRefs.push(item);
    pushOp({ undo: () => { item.active = false; }, redo: () => { item.active = true; } });
    st.onChange();
    return item;
  };

  const removeStyleRef = id => {
    const item = st.styleRefs.find(r => r.id === id && r.active);
    if (!item) return;
    item.active = false;
    pushOp({ undo: () => { item.active = true; }, redo: () => { item.active = false; } });
    st.onChange();
  };

  // Component-Scoped Background Image & Video engine (Figma Fill Tabs #3 & #4)
  const removeBgVidNode = el => {
    if (!el) return;
    el.querySelectorAll(':scope > [data-apexui-bgvid]').forEach(n => n.remove());
  };

  const applyBgImage = (el, cfg) => {
    if (!el || !cfg?.url || !SAFE_MEDIA_URL.test(cfg.url.trim())) return false;
    const rawUrl = cfg.url.trim();
    const url = rawUrl.startsWith('data:') ? rawUrl : rawUrl.replace(/["'\\()\r\n;{}<>]/g, encodeURIComponent);
    const size = cfg.size || 'cover';
    const pos = cfg.pos || 'center';
    const overlay = Math.max(0, Math.min(0.85, Number(cfg.overlay ?? 0)));
    const exportMode = cfg.exportMode === 'placeholder' ? 'placeholder' : 'url';
    const prevRec = st.bgMedia.get(el) ? { ...st.bgMedia.get(el) } : null;
    const bgCss = overlay > 0.01
      ? `linear-gradient(rgba(0,0,0,${overlay.toFixed(2)}), rgba(0,0,0,${overlay.toFixed(2)})), url("${url}")`
      : `url("${url}")`;

    withTx(() => {
      removeBgVidNode(el);
      setStyle(el, 'backgroundImage', bgCss);
      setStyle(el, 'backgroundSize', size);
      setStyle(el, 'backgroundPosition', pos);
      setStyle(el, 'backgroundRepeat', 'no-repeat');
      const nextRec = { kind: 'image', url, size, pos, overlay, exportMode };
      st.bgMedia.set(el, nextRec);
      pushOp({
        undo: () => { if (prevRec) st.bgMedia.set(el, { ...prevRec }); else st.bgMedia.delete(el); },
        redo: () => { removeBgVidNode(el); st.bgMedia.set(el, { ...nextRec }); }
      });
    });
    return true;
  };

  const mountBgVideoNode = (el, cfg) => {
    removeBgVidNode(el);
    const wrap = document.createElement('div');
    wrap.setAttribute('data-apexui', '');
    wrap.setAttribute('data-apexui-bgvid', '');
    const blurPx = Math.max(0, Math.min(20, Number(cfg.blur ?? 0)));
    const ov = Math.max(0, Math.min(0.85, Number(cfg.overlay ?? 0.35)));
    if (cfg.url && SAFE_MEDIA_URL.test(cfg.url.trim())) {
      const vid = document.createElement('video');
      vid.src = cfg.url.trim();
      vid.autoplay = true;
      vid.muted = cfg.muted !== false;
      vid.loop = cfg.loop !== false;
      vid.playsInline = true;
      if (blurPx) vid.style.filter = `blur(${blurPx}px) scale(1.06)`;
      wrap.appendChild(vid);
      vid.play?.().catch(() => {});
    } else {
      const preset = VIDEO_BG_PRESETS.find(p => p.id === cfg.preset) || VIDEO_BG_PRESETS[0];
      const anim = document.createElement('div');
      anim.className = 'ax-bgvid-anim';
      anim.style.background = preset.cssBg;
      if (blurPx) anim.style.filter = `blur(${blurPx}px)`;
      wrap.appendChild(anim);
    }
    if (ov > 0.01) {
      const shade = document.createElement('div');
      shade.className = 'ax-bgvid-ov';
      shade.style.background = `rgba(0,0,0,${ov.toFixed(2)})`;
      wrap.appendChild(shade);
    }
    el.insertBefore(wrap, el.firstChild);
  };

  const applyBgVideo = (el, cfg) => {
    if (!el) return false;
    const url = (cfg.url || '').trim();
    if (url && !SAFE_MEDIA_URL.test(url)) return false;
    const preset = cfg.preset || 'aurora';
    const overlay = Math.max(0, Math.min(0.85, Number(cfg.overlay ?? 0.35)));
    const blur = Math.max(0, Math.min(20, Number(cfg.blur ?? 0)));
    const loop = cfg.loop !== false;
    const muted = cfg.muted !== false;
    const exportMode = cfg.exportMode === 'placeholder' ? 'placeholder' : 'url';
    const prevRec = st.bgMedia.get(el) ? { ...st.bgMedia.get(el) } : null;
    const nextRec = { kind: 'video', url, preset, overlay, blur, loop, muted, exportMode };

    const cs = getComputedStyle(el);
    const needPos = cs.position === 'static';
    const prevOverflow = el.style.overflow;
    const kids = [...el.children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
    const prevKidsPos = kids.map(k => ({ k, pos: k.style.position, z: k.style.zIndex }));

    const doMount = () => {
      if (needPos) el.style.position = 'relative';
      el.style.overflow = 'hidden';
      kids.forEach(k => {
        if (getComputedStyle(k).position === 'static') k.style.position = 'relative';
        if (!k.style.zIndex) k.style.zIndex = '1';
      });
      mountBgVideoNode(el, nextRec);
      st.bgMedia.set(el, { ...nextRec });
    };
    const doUnmount = () => {
      removeBgVidNode(el);
      if (needPos) el.style.position = '';
      el.style.overflow = prevOverflow;
      prevKidsPos.forEach(({ k, pos, z }) => { k.style.position = pos; k.style.zIndex = z; });
      if (prevRec) {
        st.bgMedia.set(el, { ...prevRec });
        if (prevRec.kind === 'video') mountBgVideoNode(el, prevRec);
      } else {
        st.bgMedia.delete(el);
      }
    };

    getTargetSelector(el);
    doMount();
    pushOp({ undo: doUnmount, redo: doMount });
    st.onChange();
    return true;
  };

  const clearBgMedia = el => {
    if (!el || !st.bgMedia.has(el)) return;
    const prev = { ...st.bgMedia.get(el) };
    withTx(() => {
      removeBgVidNode(el);
      if (prev.kind === 'image') {
        setStyle(el, 'backgroundImage', '');
        setStyle(el, 'backgroundSize', '');
        setStyle(el, 'backgroundPosition', '');
        setStyle(el, 'backgroundRepeat', '');
      }
      st.bgMedia.delete(el);
      pushOp({
        undo: () => {
          st.bgMedia.set(el, { ...prev });
          if (prev.kind === 'video') mountBgVideoNode(el, prev);
        },
        redo: () => { removeBgVidNode(el); st.bgMedia.delete(el); }
      });
    });
  };

  // Visual Structural Block Swapper (shadcnblocks.com-inspired, keeps real content & Design System!)
  const resolveBlockContainer = el => {
    if (!el) return el;
    const kids = [...el.children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
    if (kids.length === 1) {
      const innerKids = [...kids[0].children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
      if (innerKids.length >= 2) return kids[0];
    }
    return el;
  };

  const removeLoaderNode = el => {
    if (!el) return;
    el.querySelectorAll(':scope > [data-apexui-loader]').forEach(n => n.remove());
    [...el.children].forEach(c => {
      if (c.dataset?.apexOrigDisplay !== undefined) {
        c.style.display = c.dataset.apexOrigDisplay;
        delete c.dataset.apexOrigDisplay;
      }
    });
  };

  const SECTION_STYLE_PROPS = ['position', 'top', 'left', 'right', 'zIndex', 'width', 'maxWidth', 'margin', 'borderRadius', 'padding', 'backgroundColor', 'border', 'boxShadow', 'backdropFilter', 'backgroundImage', 'color'];

  // Build Design-System-native HTML content for new/replaced pattern blocks
  const buildDsPatternHtml = tpl => {
    const bodyCs = getComputedStyle(document.body);
    const sampleBtn = document.querySelector('button:not([data-apexui]):not(#apexui-host *), .btn-primary, a.btn');
    const accent = sampleBtn ? normalizeColor(getComputedStyle(sampleBtn).backgroundColor) : '#0d99ff';
    const ink = contrastTextFor(accent);
    const textCol = bodyCs.color || '#f4f4f5';
    const font = bodyCs.fontFamily || 'inherit';
    const isDark = contrastTextFor(normalizeColor(bodyCs.backgroundColor || '#ffffff')) === '#ffffff';
    const surf = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.04)';
    const brd = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
    const cardSt = `background:${surf};border:1px solid ${brd};border-radius:14px;padding:18px;color:${textCol};font-family:${font}`;
    const btnSt = `background:${accent};color:${ink};border:0;border-radius:10px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer`;
    const id = tpl.id || '';
    if (id === 'pat-kpi-strip' || tpl.cat === 'Stats') {
      return [['99.9%', 'Uptime SLA'], ['4.8×', 'Faster handoff'], ['12.4K', 'Active teams'], ['0ms', 'Layout shift']]
        .map(([v, l]) => `<div style="${cardSt}"><div style="font-size:26px;font-weight:800;color:${accent};line-height:1.1">${v}</div><div style="font-size:12.5px;opacity:.72;margin-top:6px">${l}</div></div>`).join('');
    }
    if (id === 'pat-cmd-bar') {
      return `<div style="display:flex;align-items:center;gap:10px;flex:1"><span style="opacity:.6">⌘K</span><span style="font-size:14px;opacity:.78">Search components, tokens, or actions…</span></div><button type="button" style="${btnSt}">Run Action</button>`;
    }
    if (id === 'pat-tabs-card') {
      return `<div style="display:flex;gap:6px;flex-wrap:wrap"><span style="${btnSt};padding:6px 12px;font-size:12px">Overview</span><span style="${cardSt};padding:6px 12px;font-size:12px">Tokens</span><span style="${cardSt};padding:6px 12px;font-size:12px">Accessibility</span></div><p style="margin:0;opacity:.8;font-size:14px;line-height:1.55">Switch tabs to inspect live layout tokens, spacing rules, and interactive states matched to your page Design System.</p>`;
    }
    if (id === 'pat-empty-state') {
      return `<div style="width:44px;height:44px;border-radius:12px;background:${accent};color:${ink};display:grid;place-items:center;font-weight:800;font-size:18px">+</div><h3 style="margin:0;font-size:18px">No items added yet</h3><p style="margin:0;opacity:.75;font-size:13.5px;max-width:360px">Create your first item or import a reusable preset to populate this section.</p><button type="button" style="${btnSt}">Create First Item</button>`;
    }
    if (id === 'pat-toast-bar') {
      return `<div style="display:flex;align-items:center;gap:10px"><span style="width:9px;height:9px;border-radius:50%;background:${accent};display:inline-block"></span><strong style="font-size:13.5px">Design System synced</strong><span style="opacity:.75;font-size:13px">All tokens match your active stylesheet.</span></div><button type="button" style="${btnSt};padding:6px 12px;font-size:12px">View Details</button>`;
    }
    return `<div style="display:flex;flex-direction:column;gap:8px;max-width:520px"><span style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${accent}">${tpl.cat} · ${tpl.name}</span><h3 style="margin:0;font-size:22px;line-height:1.2">${tpl.name}</h3><p style="margin:0;opacity:.78;font-size:14px;line-height:1.5">${tpl.desc}</p></div><button type="button" style="${btnSt}">Primary Action</button>`;
  };

  // Insert a brand-new Pattern/Block section directly below anchorEl inheriting page Design System
  const insertBlockAfter = (anchorEl, tpl) => {
    if (!anchorEl || !anchorEl.parentNode || !tpl) return null;
    const sec = document.createElement('section');
    sec.setAttribute('data-m84-inserted', tpl.id);
    const bodyCs = getComputedStyle(document.body);
    const isDark = contrastTextFor(normalizeColor(bodyCs.backgroundColor || '#ffffff')) === '#ffffff';
    const lay = tpl.layout || { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', padding: '24px 28px', borderRadius: '16px' };
    Object.assign(sec.style, {
      width: '100%',
      maxWidth: '1120px',
      margin: '24px auto',
      boxSizing: 'border-box',
      background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)',
      border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
      color: bodyCs.color || 'inherit',
      fontFamily: bodyCs.fontFamily || 'inherit'
    });
    Object.entries(lay).forEach(([k, v]) => {
      if (k !== 'reverseKids' && v !== undefined) sec.style[k] = v;
    });
    if (tpl.sectionStyle) {
      Object.entries(tpl.sectionStyle).forEach(([k, v]) => {
        if (k !== 'position' && k !== 'top' && k !== 'left' && k !== 'right') sec.style[k] = v;
      });
    }
    sec.innerHTML = tpl.loaderHtml || buildDsPatternHtml(tpl);
    const parent = anchorEl.parentNode;
    const nextSib = anchorEl.nextSibling;
    const doInsert = () => {
      if (parent.isConnected) parent.insertBefore(sec, nextSib && nextSib.parentNode === parent ? nextSib : null);
      st.blockSwaps.set(sec, { id: tpl.id, cat: tpl.cat, name: `${tpl.name} (Inserted)`, desc: `Inserted new ${tpl.name} section below ${getFriendlyName(anchorEl)} matching page Design System`, targetEl: sec, isInserted: true });
    };
    const doRemove = () => {
      sec.remove();
      st.blockSwaps.delete(sec);
    };
    doInsert();
    pushOp({ undo: doRemove, redo: doInsert });
    st.onChange();
    return sec;
  };

  const applyBlockTemplate = (el, tpl) => {
    if (!el || (!tpl?.layout && !tpl?.loaderHtml)) return;
    if (st.blockMode === 'insert') {
      const created = insertBlockAfter(el, tpl);
      if (created) st.sel = created;
      return;
    }
    const prevState = st.activeState;
    const prevDark = st.darkMode;
    st.activeState = 'default';
    st.darkMode = false;

    // Case 1: Live Animated Loader / Skeleton Block
    if (tpl.loaderHtml) {
      const prevSwap = st.blockSwaps.get(el) ? { ...st.blockSwaps.get(el) } : null;
      const mountLoader = () => {
        removeLoaderNode(el);
        const kids = [...el.children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
        kids.forEach(c => {
          c.dataset.apexOrigDisplay = c.style.display;
          c.style.display = 'none';
        });
        const wrap = document.createElement('div');
        wrap.setAttribute('data-apexui', '');
        wrap.setAttribute('data-apexui-loader', tpl.id);
        wrap.innerHTML = tpl.loaderHtml;
        el.appendChild(wrap);
        st.blockSwaps.set(el, { id: tpl.id, cat: tpl.cat, name: tpl.name, desc: tpl.desc, targetEl: el, isLoader: true });
      };
      const unmountLoader = () => {
        removeLoaderNode(el);
        if (prevSwap) st.blockSwaps.set(el, { ...prevSwap });
        else st.blockSwaps.delete(el);
      };
      getTargetSelector(el);
      mountLoader();
      pushOp({ undo: unmountLoader, redo: mountLoader });
      st.activeState = prevState;
      st.darkMode = prevDark;
      st.onChange();
      return;
    }

    // Case 2: Structural & Visual Styled Block (Hero, Floating Pill Navbar, Features, Pricing, etc.)
    const container = resolveBlockContainer(el);
    const prevSwap = st.blockSwaps.get(el) ? { ...st.blockSwaps.get(el) } : null;
    const lay = tpl.layout;

    withTx(() => {
      removeLoaderNode(el);
      const props = ['display', 'gridTemplateColumns', 'flexDirection', 'alignItems', 'justifyContent', 'gap', 'textAlign', 'padding', 'borderRadius'];
      props.forEach(p => {
        if (lay[p] !== undefined) setStyle(container, p, lay[p]);
        else if (p === 'gridTemplateColumns' && lay.display === 'flex') setStyle(container, p, '');
        else if (p === 'flexDirection' && lay.display === 'grid') setStyle(container, p, '');
      });

      // Apply optional rich visual styling directly to the section/navbar wrapper (e.g. Floating Pill Navbar!)
      SECTION_STYLE_PROPS.forEach(p => {
        if (tpl.sectionStyle && tpl.sectionStyle[p] !== undefined) {
          setStyle(el, p, tpl.sectionStyle[p]);
        } else if (prevSwap?.hadSectionStyle && el.style[p]) {
          setStyle(el, p, '');
        }
      });

      const wantRev = !!lay.reverseKids;
      const wasRev = !!prevSwap?.reversed;
      if (!st.blockKeepContent) {
        const prevHtml = container.innerHTML;
        const nextHtml = buildDsPatternHtml(tpl);
        container.innerHTML = nextHtml;
        pushOp({ undo: () => { container.innerHTML = prevHtml; }, redo: () => { container.innerHTML = nextHtml; } });
      } else if (wantRev !== wasRev) {
        const kids = [...container.children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
        if (kids.length >= 2) {
          const anchor = kids[kids.length - 1].nextSibling;
          const doFlip = list => {
            const safeAnchor = anchor && anchor.parentNode === container ? anchor : null;
            list.forEach(n => { if (n.isConnected) container.insertBefore(n, safeAnchor); });
          };
          const rev = [...kids].reverse();
          doFlip(rev);
          pushOp({ undo: () => doFlip(kids), redo: () => doFlip(rev) });
        }
      }

      const nextSwap = { id: tpl.id, cat: tpl.cat, name: tpl.name, desc: tpl.desc, targetEl: container, reversed: wantRev, hadSectionStyle: !!tpl.sectionStyle };
      st.blockSwaps.set(el, nextSwap);
      pushOp({
        undo: () => { if (prevSwap) st.blockSwaps.set(el, { ...prevSwap }); else st.blockSwaps.delete(el); },
        redo: () => { st.blockSwaps.set(el, { ...nextSwap }); }
      });
    });

    st.activeState = prevState;
    st.darkMode = prevDark;
  };

  const clearBlockSwap = el => {
    if (!el || !st.blockSwaps.has(el)) return;
    const cur = st.blockSwaps.get(el);
    const container = cur.targetEl || resolveBlockContainer(el);
    const prevState = st.activeState;
    const prevDark = st.darkMode;
    st.activeState = 'default';
    st.darkMode = false;
    withTx(() => {
      if (cur.isLoader) {
        removeLoaderNode(el);
      } else {
        ['display', 'gridTemplateColumns', 'flexDirection', 'alignItems', 'justifyContent', 'gap', 'textAlign', 'padding', 'borderRadius'].forEach(p => {
          if (container.style[p]) setStyle(container, p, '');
        });
        if (cur.hadSectionStyle) {
          SECTION_STYLE_PROPS.forEach(p => { if (el.style[p]) setStyle(el, p, ''); });
        }
        if (cur.reversed) {
          const kids = [...container.children].filter(c => !isApexNode(c) && !SKIP_TAGS.test(c.tagName));
          if (kids.length >= 2) {
            const anchor = kids[kids.length - 1].nextSibling;
            const rev = [...kids].reverse();
            const doFlip = list => {
              const safeAnchor = anchor && anchor.parentNode === container ? anchor : null;
              list.forEach(n => { if (n.isConnected) container.insertBefore(n, safeAnchor); });
            };
            doFlip(rev);
            pushOp({ undo: () => doFlip(kids), redo: () => doFlip(rev) });
          }
        }
      }
      st.blockSwaps.delete(el);
      pushOp({
        undo: () => st.blockSwaps.set(el, { ...cur }),
        redo: () => st.blockSwaps.delete(el)
      });
    });
    st.activeState = prevState;
    st.darkMode = prevDark;
  };

  // Custom Section Builder (manual block-by-block composition)
  const buildCustomSectionHtml = spec => {
    const bodyCs = getComputedStyle(document.body);
    const sampleBtn = document.querySelector('button:not([data-apexui]):not(#apexui-host *), .btn-primary, a.btn');
    const accent = sampleBtn ? normalizeColor(getComputedStyle(sampleBtn).backgroundColor) : '#0d99ff';
    const ink = contrastTextFor(accent);
    const isDark = contrastTextFor(normalizeColor(bodyCs.backgroundColor || '#ffffff')) === '#ffffff';
    const brd = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
    const radius = '10px';
    const btnSt = `background:${accent};color:${ink};border:0;border-radius:${radius};padding:10px 18px;font-weight:700;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center`;
    const ghostSt = `background:transparent;color:inherit;border:1px solid ${brd};border-radius:${radius};padding:10px 18px;font-weight:600;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center`;
    const safeImg = u => (/^(https?:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test((u || '').trim()) ? u.trim() : '');
    const renderVisual = (shape, url, inlineMode) => {
      const clean = safeImg(url);
      const rad = shape === 'circle' ? '50%' : shape === 'pill' ? '999px' : shape === 'square' ? '6px' : '18px';
      const sz = shape === 'circle'
        ? (inlineMode ? 'width:180px;height:180px;aspect-ratio:1/1;' : 'width:min(320px,100%);aspect-ratio:1/1;margin-inline:auto;')
        : (inlineMode ? 'width:100%;height:190px;' : 'width:100%;min-height:240px;height:100%;');
      if (clean) {
        return `<img src="${esc(clean)}" alt="Section visual" style="${sz}border-radius:${rad};object-fit:cover;display:block;border:1px solid ${brd}">`;
      }
      return `<div style="${sz}border-radius:${rad};background:linear-gradient(135deg,${accent}33,${accent}11);border:1px solid ${accent}44;display:grid;place-items:center;color:${accent};font-weight:700;font-size:13px;letter-spacing:.04em">VISUAL (${esc(shape.toUpperCase())})</div>`;
    };
    const contentHtml = (spec.blocks || []).map(b => {
      if (b.type === 'eyebrow') return `<span style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${accent}">${esc(b.text || 'SECTION')}</span>`;
      if (b.type === 'heading') return `<h2 style="margin:0;font-size:clamp(22px,3vw,32px);line-height:1.15;font-weight:800">${esc(b.text || 'Section Heading')}</h2>`;
      if (b.type === 'body') return `<p style="margin:0;font-size:15px;line-height:1.6;opacity:.82">${esc(b.text || '')}</p>`;
      if (b.type === 'image') return `<div style="margin:4px 0">${renderVisual(b.shape || 'rounded', b.text, true)}</div>`;
      if (b.type === 'ctas') {
        const c1 = `<button type="button" style="${btnSt}">${esc(b.primary || 'Get Started')}</button>`;
        const c2 = (b.count || 1) >= 2 ? `<button type="button" style="${ghostSt}">${esc(b.secondary || 'Learn More')}</button>` : '';
        return `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px${spec.layout === 'centered' ? ';justify-content:center' : ''}">${c1}${c2}</div>`;
      }
      return '';
    }).join('');

    const textCol = `<div style="display:flex;flex-direction:column;gap:12px;min-width:0;${spec.layout === 'centered' ? 'align-items:center;text-align:center;max-width:680px;margin-inline:auto;' : ''}">${contentHtml}</div>`;
    if (!spec.hasImage || spec.layout === 'centered') return textCol;
    const visCol = `<div style="min-width:0;display:flex;align-items:center;justify-content:center">${renderVisual(spec.imgShape || 'rounded', spec.imgUrl, false)}</div>`;
    if (spec.layout === 'split-left') return `${visCol}${textCol}`;
    if (spec.layout === 'stack-top') return `${visCol}${textCol}`;
    return `${textCol}${visCol}`;
  };

  const applyCustomSection = el => {
    if (!el) return null;
    const spec = JSON.parse(JSON.stringify(st.customSection));
    const isStack = spec.layout === 'stack-top' || spec.layout === 'centered' || !spec.hasImage;
    const lay = isStack
      ? { display: 'flex', flexDirection: 'column', alignItems: spec.layout === 'centered' ? 'center' : 'stretch', gap: '24px', padding: '36px 28px', borderRadius: '18px' }
      : { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', alignItems: 'center', gap: '32px', padding: '36px 28px', borderRadius: '18px' };
    const blocksSummary = (spec.blocks || []).map(b => b.type === 'ctas' ? `CTA×${b.count || 1}` : b.type).join(' → ');
    const desc = `Custom ${spec.layout}${spec.hasImage ? ` + ${spec.imgShape} visual` : ''} [${blocksSummary}]`;
    const customPayload = {
      id: 'custom-section',
      cat: 'Custom',
      name: 'Custom Section',
      desc,
      layout: lay,
      customSpec: spec
    };

    if (st.blockMode === 'insert') {
      const sec = document.createElement('section');
      sec.setAttribute('data-m84-inserted', 'custom-section');
      const bodyCs = getComputedStyle(document.body);
      const isDark = contrastTextFor(normalizeColor(bodyCs.backgroundColor || '#ffffff')) === '#ffffff';
      Object.assign(sec.style, {
        width: '100%',
        maxWidth: '1120px',
        margin: '24px auto',
        boxSizing: 'border-box',
        background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}`,
        color: bodyCs.color || 'inherit',
        fontFamily: bodyCs.fontFamily || 'inherit'
      });
      Object.entries(lay).forEach(([k, v]) => { sec.style[k] = v; });
      sec.innerHTML = buildCustomSectionHtml(spec);
      const parent = el.parentNode;
      const nextSib = el.nextSibling;
      if (!parent) return null;
      const doInsert = () => {
        if (parent.isConnected) parent.insertBefore(sec, nextSib && nextSib.parentNode === parent ? nextSib : null);
        st.blockSwaps.set(sec, { id: 'custom-section', cat: 'Custom', name: 'Custom Section (Inserted)', desc, targetEl: sec, isInserted: true, isCustom: true, customSpec: spec });
      };
      const doRemove = () => { sec.remove(); st.blockSwaps.delete(sec); };
      doInsert();
      pushOp({ undo: doRemove, redo: doInsert });
      st.sel = sec;
      st.onChange();
      return sec;
    }

    const container = resolveBlockContainer(el);
    const prevSwap = st.blockSwaps.get(el) ? { ...st.blockSwaps.get(el) } : null;
    const prevState = st.activeState;
    const prevDark = st.darkMode;
    st.activeState = 'default';
    st.darkMode = false;
    withTx(() => {
      removeLoaderNode(el);
      Object.entries(lay).forEach(([k, v]) => { setStyle(container, k, v); });
      if (lay.display === 'flex') setStyle(container, 'gridTemplateColumns', '');
      else setStyle(container, 'flexDirection', '');
      const prevHtml = container.innerHTML;
      const nextHtml = buildCustomSectionHtml(spec);
      container.innerHTML = nextHtml;
      pushOp({ undo: () => { container.innerHTML = prevHtml; }, redo: () => { container.innerHTML = nextHtml; } });
      const nextSwap = { ...customPayload, targetEl: container, isCustom: true };
      st.blockSwaps.set(el, nextSwap);
      pushOp({
        undo: () => { if (prevSwap) st.blockSwaps.set(el, { ...prevSwap }); else st.blockSwaps.delete(el); },
        redo: () => { st.blockSwaps.set(el, { ...nextSwap }); }
      });
    });
    st.activeState = prevState;
    st.darkMode = prevDark;
    return el;
  };

  const undo = () => {
    const op = st.undoStack[st.undoStack.length - 1];
    if (!op) return;
    try { if (op.undo() === false) return; } catch (_) { return; }
    st.undoStack.pop();
    st.redoStack.push(op);
    st.onChange();
  };

  const redo = () => {
    const op = st.redoStack[st.redoStack.length - 1];
    if (!op) return;
    try { if (op.redo() === false) return; } catch (_) { return; }
    st.redoStack.pop();
    st.undoStack.push(op);
    st.onChange();
  };

  const resetAll = () => {
    st.livePreviewCss = '';
    while (st.undoStack.length) {
      const op = st.undoStack.pop();
      try { op.undo(); } catch (_) {}
    }
    st.redoStack.length = 0;
    st.selectedEdits.clear();
    clearSavedPages();
    st.pins.forEach(p => { p.node.remove(); p.frame?.remove(); });
    st.pins.length = 0;
    st.shapes.length = 0;
    st.domMoves.length = 0;
    st.styleRefs.length = 0;
    st.styleDiffs.forEach((ps, el) => {
      if (!el || !el.style) return;
      Object.keys(ps).forEach(p => { try { el.style[p] = ''; } catch (_) {} });
    });
    st.styleDiffs.clear();
    st.stateDiffs.clear();
    st.darkDiffs.clear();
    st.darkMode = false;
    st.darkIncludeInPatch = false;
    darkStyleEl.textContent = '';
    st.blockSwaps.forEach((_, el) => removeLoaderNode(el));
    st.a11yIncludeInPatch = false;
    st.a11yReport = null;
    st.grid.on = false;
    st.grid.includeInPatch = false;
    st.textDiffs.clear();
    document.querySelectorAll('[data-apexui-shwrap]').forEach(w => {
      if (w.parentElement) {
        while (w.firstChild) w.parentElement.insertBefore(w.firstChild, w);
        w.remove();
      }
    });
    st.masks.clear();
    st.bgMedia.forEach((_, el) => removeBgVidNode(el));
    st.bgMedia.clear();
    st.blockSwaps.clear();
    st.motionBlocks.clear();
    st.sessionColors.clear();
    st.codeBlocks.forEach((_, el) => delete el.dataset.apexId);
    st.codeBlocks.clear();
    st.designMdApplied = null;
    designMdStyleEl.textContent = '';
    syncStyleEl.textContent = '';
    simpleStyleEl.textContent = '';
    st.simple = { brandColor: '', radius: '', density: '', font: '', headingScale: 100, bodyScale: 100 };
    clipsDefs.innerHTML = '';
    st.activeState = 'default';
    st.penPoints.length = 0;
    st.penTarget = null;
    st.penCursor = null;
    st.cpop = null;
    st.shPop = false;
    st.openDropdown = null;
    st.refDraft = { url: '', note: '', img: '', extractedColors: [], designMd: '', styleRadius: 'soft', styleSurface: 'elevated' };
    applyViewport('desktop', false);
    syncLiveCss();
    st.onChange();
  };

  const countChanges = () => {
    let n = 0;
    st.styleDiffs.forEach(ps => (n += Object.keys(ps).length));
    st.stateDiffs.forEach(obj => { Object.values(obj).forEach(ps => (n += Object.keys(ps).length)); });
    st.darkDiffs.forEach(ps => (n += Object.keys(ps).length));
    if (st.darkIncludeInPatch && !st.darkDiffs.size) n += 1;
    if (st.grid.includeInPatch) n += 1;
    if (st.a11yIncludeInPatch && st.a11yReport?.issues?.length) n += 1;
    n += st.textDiffs.size;
    n += st.pins.filter(p => p.active).length;
    n += st.domMoves.filter(m => m.active).length;
    n += st.shapes.filter(s => s.active).length;
    n += st.motionBlocks.size;
    n += st.bgMedia.size;
    n += st.blockSwaps.size;
    n += st.codeBlocks.size;
    n += st.styleRefs.filter(r => r.active).length;
    if (st.designMdApplied) n += 1;
    if (hasSimpleChanges()) n += 1;
    n += Object.entries(st.savedPages || {}).filter(([k, v]) => k !== st.pageKey && v?.body).reduce((acc, [, v]) => acc + (v.count || 1), 0);
    return n;
  };

  const getAutoGlobalNote = () => {
    const parts = [];
    if (st.styleDiffs.size) parts.push(`${st.styleDiffs.size} styled element${st.styleDiffs.size > 1 ? 's' : ''}`);
    if (st.stateDiffs.size) parts.push(':hover/:focus interactive states');
    if (st.darkIncludeInPatch || st.darkDiffs.size) parts.push('dark mode theme & contrast overrides');
    if (st.grid.includeInPatch) parts.push(`${st.grid.cols}-column layout grid alignment`);
    if (st.a11yIncludeInPatch && st.a11yReport?.issues?.length) parts.push('WCAG 2.1 AA accessibility fixes');
    if (st.textDiffs.size) parts.push('copy updates');
    if (st.masks.size || st.shapes.some(s => s.active)) parts.push('responsive shapes/masks');
    if (st.bgMedia.size) parts.push('background image/video media');
    if (st.blockSwaps.size) parts.push('structural layout block swaps');
    if (st.motionBlocks.size) parts.push('accessible motion presets');
    if (st.codeBlocks.size) parts.push('scoped custom CSS');
    if (st.designMdApplied) parts.push('DESIGN.md theme tokens');
    if (st.styleRefs.some(r => r.active)) parts.push('visual style references');
    if (st.domMoves.some(m => m.active)) parts.push('DOM reordering');
    if (st.pins.some(p => p.active)) parts.push('anchored notes');
    if (Object.entries(st.savedPages || {}).some(([k, v]) => k !== st.pageKey && v?.body)) parts.push('previous page edits in this session');
    if (!parts.length) return 'Apply these UI refinements cleanly using existing :root design tokens, responsive CSS, and reusable classes.';
    return `Apply ${parts.join(', ')} cleanly in source stylesheets and :root tokens while keeping the design system consistent and responsive.`;
  };

  const getEditsList = () => {
    const list = [];
    let seq = 0;
    const pushItem = item => {
      item.key = `${item.type}:${seq++}`;
      list.push(item);
    };
    st.styleDiffs.forEach((ps, el) => {
      const keys = Object.keys(ps);
      if (keys.length) pushItem({ type: 'style', cat: 'Style', label: `${getFriendlyName(el)} (${keys.join(', ')})`, el });
    });
    st.stateDiffs.forEach((obj, el) => {
      Object.entries(obj).forEach(([sn, ps]) => {
        const keys = Object.keys(ps);
        if (keys.length) pushItem({ type: 'state', stateName: sn, cat: `:${sn}`, label: `${getFriendlyName(el)} (${keys.join(', ')})`, el });
      });
    });
    st.darkDiffs.forEach((ps, el) => {
      const keys = Object.keys(ps);
      if (keys.length) pushItem({ type: 'dark', cat: 'Dark', label: `${getFriendlyName(el)} (${keys.join(', ')})`, el });
    });
    if (st.darkIncludeInPatch && !st.darkDiffs.size) pushItem({ type: 'darkFlag', cat: 'Dark', label: 'Dark Mode theme included in patch', el: null });
    if (st.grid.includeInPatch) pushItem({ type: 'gridFlag', cat: 'Grid', label: `${st.grid.cols} cols · ${st.grid.gutter}px gutter (${st.grid.maxWidth}px)`, el: null });
    if (st.a11yIncludeInPatch && st.a11yReport?.issues?.length) pushItem({ type: 'a11yFlag', cat: 'WCAG', label: `${st.a11yReport.issues.length} A11y issues included`, el: null });
    st.textDiffs.forEach((d, el) => {
      pushItem({ type: 'text', cat: 'Copy', label: `${getFriendlyName(el)} → "${d.a.slice(0, 28)}"`, el });
    });
    st.domMoves.filter(m => m.active).forEach(m => {
      pushItem({ type: 'move', move: m, cat: 'Order', label: m.desc.replace(/`/g, ''), el: m.el || null });
    });
    st.masks.forEach((m, el) => {
      pushItem({ type: 'mask', cat: 'Mask', label: `${m.name}${m.round ? ` (${m.round}% round)` : ''} on ${getFriendlyName(el)}`, el });
    });
    st.bgMedia.forEach((m, el) => {
      pushItem({ type: 'bgMedia', cat: m.kind === 'video' ? 'BG Video' : 'BG Image', label: `${m.kind === 'video' ? (m.url ? 'Video URL' : m.preset) : 'Image BG'} on ${getFriendlyName(el)}`, el });
    });
    st.blockSwaps.forEach((b, el) => {
      pushItem({ type: 'block', cat: 'Block', label: `${b.cat} → ${b.name} on ${getFriendlyName(el)}`, el });
    });
    st.shapes.filter(s => s.active).forEach(s => {
      pushItem({ type: 'shape', id: s.id, cat: 'Shape', label: `${s.role} ${s.kind}${s.label ? ' · ' + s.label : ''}`, el: s.el || null });
    });
    st.motionBlocks.forEach((m, el) => {
      pushItem({ type: 'motion', cat: 'Motion', label: `${m.name} (${m.duration}ms) on ${getFriendlyName(el)}`, el });
    });
    st.codeBlocks.forEach((_, el) => {
      pushItem({ type: 'code', cat: 'CSS', label: `Custom CSS on ${getFriendlyName(el)}`, el });
    });
    st.styleRefs.filter(r => r.active).forEach(r => {
      pushItem({ type: 'ref', id: r.id, cat: r.scope === 'global' ? 'Theme' : 'Layout', label: r.note || r.url || 'Visual Reference', el: r.el || null });
    });
    if (st.designMdApplied) {
      pushItem({ type: 'designMd', cat: 'DESIGN.md', label: `${st.designMdApplied.appliedCount} tokens active live`, el: null });
    }
    st.pins.filter(p => p.active).forEach((p, idx) => {
      pushItem({ type: 'pin', id: p.id, cat: `Note #${idx + 1}`, label: p.n.slice(0, 40), el: p.el || null });
    });
    Object.entries(st.savedPages || {}).forEach(([path, entry]) => {
      if (path !== st.pageKey && entry?.body) {
        pushItem({ type: 'savedPage', id: path, cat: 'Page', label: `${path} (${entry.count || 1} edits)`, el: null });
      }
    });
    return list;
  };

  const removeSingleEditItem = it => {
    if (!it) return;
    const prevState = st.activeState;
    const prevDark = st.darkMode;
    if (it.type === 'style' && it.el) {
      st.activeState = 'default';
      st.darkMode = false;
      const ps = st.styleDiffs.get(it.el);
      if (ps) {
        Object.entries(ps).forEach(([p, d]) => {
          setStyle(it.el, p, d?.b ?? '');
        });
      }
      st.activeState = prevState;
      st.darkMode = prevDark;
    } else if (it.type === 'state' && it.el) {
      const obj = st.stateDiffs.get(it.el);
      if (obj && obj[it.stateName]) {
        const snap = { ...obj[it.stateName] };
        delete obj[it.stateName];
        if (!Object.keys(obj).length) st.stateDiffs.delete(it.el);
        syncLiveCss();
        pushOp({
          undo: () => {
            if (!st.stateDiffs.has(it.el)) st.stateDiffs.set(it.el, {});
            st.stateDiffs.get(it.el)[it.stateName] = snap;
            syncLiveCss();
          },
          redo: () => {
            const cur = st.stateDiffs.get(it.el);
            if (cur) { delete cur[it.stateName]; if (!Object.keys(cur).length) st.stateDiffs.delete(it.el); }
            syncLiveCss();
          }
        });
      }
    } else if (it.type === 'dark' && it.el) {
      const snap = { ...(st.darkDiffs.get(it.el) || {}) };
      st.darkDiffs.delete(it.el);
      syncDarkCss();
      pushOp({
        undo: () => { st.darkDiffs.set(it.el, snap); syncDarkCss(); },
        redo: () => { st.darkDiffs.delete(it.el); syncDarkCss(); }
      });
    } else if (it.type === 'darkFlag') {
      st.darkIncludeInPatch = false;
    } else if (it.type === 'gridFlag') {
      st.grid.includeInPatch = false;
    } else if (it.type === 'a11yFlag') {
      st.a11yIncludeInPatch = false;
    } else if (it.type === 'text' && it.el) {
      const d = st.textDiffs.get(it.el);
      if (d) setText(it.el, it.el.textContent, d.b, [...it.el.childNodes], d.bNodes);
    } else if (it.type === 'move') {
      if (it.move) it.move.active = false;
    } else if (it.type === 'mask' && it.el) {
      applyMask(it.el, null);
    } else if (it.type === 'bgMedia' && it.el) {
      clearBgMedia(it.el);
    } else if (it.type === 'block' && it.el) {
      const b = st.blockSwaps.get(it.el);
      if (b?.isInserted && it.el.hasAttribute('data-m84-inserted')) {
        const parent = it.el.parentNode;
        const next = it.el.nextSibling;
        const doRm = () => { it.el.remove(); st.blockSwaps.delete(it.el); if (st.sel === it.el) st.sel = null; };
        const doRestore = () => { if (parent?.isConnected) parent.insertBefore(it.el, next && next.parentNode === parent ? next : null); st.blockSwaps.set(it.el, b); };
        doRm();
        pushOp({ undo: doRestore, redo: doRm });
      } else {
        clearBlockSwap(it.el);
      }
    } else if (it.type === 'shape') {
      removeShape(it.id);
    } else if (it.type === 'motion' && it.el) {
      setMotion(it.el, null);
    } else if (it.type === 'code' && it.el) {
      const prev = st.codeBlocks.get(it.el);
      st.codeBlocks.delete(it.el);
      syncLiveCss();
      pushOp({
        undo: () => { if (prev) st.codeBlocks.set(it.el, prev); syncLiveCss(); },
        redo: () => { st.codeBlocks.delete(it.el); syncLiveCss(); }
      });
    } else if (it.type === 'ref') {
      removeStyleRef(it.id);
    } else if (it.type === 'designMd') {
      clearDesignMd();
    } else if (it.type === 'pin') {
      const p = st.pins.find(x => x.id === it.id);
      if (p) {
        p.active = false;
        if (p.node) p.node.style.display = 'none';
        if (p.frame) p.frame.style.display = 'none';
        pushOp({
          undo: () => { p.active = true; },
          redo: () => { p.active = false; if (p.node) p.node.style.display = 'none'; if (p.frame) p.frame.style.display = 'none'; }
        });
      }
    } else if (it.type === 'savedPage') {
      delete st.savedPages[it.id];
      try { localStorage.setItem('m84-patch-session-pages', JSON.stringify(st.savedPages)); } catch (_) {}
    }
  };

  const removeEditsByKeys = keys => {
    const keySet = new Set(keys || []);
    if (!keySet.size) return 0;
    const items = getEditsList().filter(it => keySet.has(it.key));
    if (!items.length) return 0;
    withTx(() => {
      items.forEach(removeSingleEditItem);
    });
    st.selectedEdits.clear();
    return items.length;
  };

  const syncCustomSectionLive = el => {
    if (!el || !st.blockSwaps.get(el)?.isCustom) return false;
    const prevMode = st.blockMode;
    st.blockMode = 'replace';
    applyCustomSection(el);
    st.blockMode = prevMode;
    return true;
  };

  const saveCurrentPagePatch = body => {
    const localCount = countChanges() - Object.entries(st.savedPages || {}).filter(([k, v]) => k !== st.pageKey && v?.body).reduce((a, [, v]) => a + (v.count || 1), 0);
    if (localCount > 0 && body && body.trim()) {
      st.savedPages[st.pageKey] = { count: localCount, body: body.slice(0, 12000) };
    } else {
      delete st.savedPages[st.pageKey];
    }
    try { localStorage.setItem('m84-patch-session-pages', JSON.stringify(st.savedPages)); } catch (_) {}
  };

  const clearSavedPages = () => {
    st.savedPages = {};
    try { localStorage.removeItem('m84-patch-session-pages'); } catch (_) {}
  };

  const switchPageKey = newKey => {
    st.sel = null;
    st.cpop = null;
    st.shPop = false;
    st.openDropdown = null;
    st.styleDiffs.clear();
    st.stateDiffs.clear();
    st.textDiffs.clear();
    st.domMoves = [];
    st.pins = [];
    st.shapes = [];
    st.masks.clear();
    st.bgMedia.clear();
    st.blockSwaps.clear();
    st.codeBlocks.clear();
    st.motionBlocks.clear();
    st.styleRefs = [];
    st.undoStack = [];
    st.redoStack = [];
    st.selectedEdits.clear();
    st.pageKey = newKey || '/';
  };

  return {
    st,
    getTargetSelector,
    isValidStyleVal,
    setRoundedClipPath,
    persistColors,
    persistShapes,
    persistFavs,
    toggleFavMask,
    saveCustomShape,
    deleteCustomShape,
    getPalette,
    syncLiveCss,
    syncDarkCss,
    syncSameTypeCss,
    syncSimpleCss,
    setSimpleProp,
    resetSimple,
    hasSimpleChanges,
    syncMaskShadow,
    toggleDarkMode,
    setThemeTarget,
    clearDarkOverrides,
    refreshA11y,
    setLivePreview,
    applyBorderPosition,
    applyDesignMdLive,
    clearDesignMd,
    applyPaletteLive,
    extractDesignMdFromUrl,
    applyViewport,
    insertBlockAfter,
    exportStylePreset,
    importStylePreset,
    withTx,
    setStyle,
    setText,
    siblings,
    moveSibling,
    moveToContainer,
    reverseChildren,
    addPin,
    applyMask,
    addShape,
    toggleShapeRole,
    removeShape,
    setMotion,
    replayMotion,
    setCodeBlock,
    addStyleRef,
    removeStyleRef,
    applyBgImage,
    applyBgVideo,
    clearBgMedia,
    applyBlockTemplate,
    applyCustomSection,
    syncCustomSectionLive,
    clearBlockSwap,
    undo,
    redo,
    resetAll,
    countChanges,
    getAutoGlobalNote,
    getEditsList,
    removeEditsByKeys,
    saveCurrentPagePatch,
    clearSavedPages,
    switchPageKey
  };
}
