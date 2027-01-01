import {
  esc,
  icon,
  isApexNode,
  getUniqueSelector,
  getFriendlyName,
  readRootTokens,
  normalizeColor,
  parseShadow,
  hexToHsv,
  hexToRgba,
  buildGradientString,
  groupPaletteByCategory,
  prettyTokenName,
  FONTS,
  LUCIDE,
  MASK_PRESETS,
  MOTION_CATEGORIES,
  MOTION_PRESETS,
  CUSTOM_CSS_EXAMPLES,
  VIDEO_BG_PRESETS,
  GRID_PRESETS,
  DESIGN_STYLE_PRESETS,
  BLOCK_CATEGORIES,
  BLOCK_TEMPLATES
} from './utils.js';

const SECTION_ICONS = {
  Layout: LUCIDE.layout,
  Alignment: LUCIDE.alignCenter,
  Typography: LUCIDE.type,
  'Fill & Border': LUCIDE.palette,
  Media: LUCIDE.image,
  'Shapes & Masks': LUCIDE.shapes,
  Effects: LUCIDE.sparkles,
  'Motion & Code': LUCIDE.activity,
  'Style Reference': LUCIDE.image,
  'Accessibility (WCAG)': LUCIDE.shieldCheck,
  'Layout Grid': LUCIDE.columnsGrid,
  'Theme (Light / Dark)': LUCIDE.sunMoon,
  'Design Styles': LUCIDE.wand,
  Layer: LUCIDE.layers
};

const CH = icon(LUCIDE.chevronDown);
const PL = icon(LUCIDE.plus);

const INPUT_GLYPHS = {
  width: 'W', height: 'H', gap: 'G', scale: '%',
  paddingTop: '↑', paddingRight: '→', paddingBottom: '↓', paddingLeft: '←',
  marginTop: '↑', marginRight: '→', marginBottom: '↓', marginLeft: '←',
  fontSize: 'A', lineHeight: '↕', letterSpacing: '↔', borderWidth: '□'
};

const field = (label, prop, val, type = 'text', scrub = false, dirty = false, extraAttr = '') => {
  const glyph = INPUT_GLYPHS[prop] || '·';
  return `<label class="ax-f">${label ? esc(label) : ''}<div class="ax-iw"><span class="ax-iw-ic">${esc(glyph)}</span><input class="ax-i${scrub ? ' ax-scrub' : ''}${dirty ? ' ax-dirty' : ''}" data-p="${esc(prop)}" type="${esc(type)}" value="${esc(val)}" ${extraAttr}></div></label>`;
};

export const toggleSwitch = (label, attr, checked, infoTip = '') =>
  `<label class="ax-tog-row"><span class="ax-tog-lbl">${infoTip ? `<span class="ax-info-ic" data-tip="${esc(infoTip)}">${icon(LUCIDE.info)}</span>` : ''}<span>${esc(label)}</span></span><span class="ax-sw-tog"><input type="checkbox" ${attr} ${checked ? 'checked' : ''}><span class="ax-sw-track"></span></span></label>`;

const swatchBtn = (c, prop, active) =>
  `<button type="button" class="ax-c${active ? ' act' : ''}${c.c ? ' cu' : ''}" draggable="true" data-tip="${esc(c.n)}: ${esc(c.v)}${c.c ? ' (right-click delete)' : ''}" data-sp="${esc(prop)}" data-sv="${esc(c.v)}" data-shx="${esc(c.h)}" data-st="${esc(c.n)}"${c.g ? ' data-g="1"' : ''} style="background:${esc(c.v)}"></button>`;

export function renderDropdown(openId, id, value, options, { dirty = false, placeholder = 'Select…', compact = false } = {}) {
  const isOpen = openId === id;
  const activeOpt = options.find(o => o.value === value);
  const label = activeOpt ? activeOpt.label : placeholder;
  const activeIc = activeOpt?.icon ? icon(activeOpt.icon) : '';
  return `<div class="ax-dd${isOpen ? ' open' : ''}" data-dd="${esc(id)}"${compact ? ' style="width:auto;min-width:136px"' : ''}>
    <button type="button" class="ax-dd-btn${dirty ? ' ax-dirty' : ''}" data-dd-toggle="${esc(id)}">
      <span class="ax-dd-val">${activeIc}<span>${esc(label)}</span></span>
      <svg class="ax-ic ax-dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LUCIDE.chevronDown}</svg>
    </button>
    <div class="ax-dd-menu" role="listbox">
      ${options
        .map(o => {
          const isAct = o.value === value && value !== '';
          const sty = o.style ? ` style="${esc(o.style)}"` : '';
          return `<button type="button" class="ax-dd-opt${isAct ? ' act' : ''}" data-dd-pick="${esc(id)}" data-dd-val="${esc(o.value)}"${sty}>
            ${o.icon ? icon(o.icon) : ''}
            <span>${esc(o.label)}</span>
            ${isAct ? `<svg class="ax-ic ax-dd-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${LUCIDE.check}</svg>` : ''}
          </button>`;
        })
        .join('')}
    </div>
  </div>`;
}

function renderAccordion(st, title, bodyHtml, extraCls = '') {
  const shut = st.shut.has(title) ? ' shut' : '';
  const ic = SECTION_ICONS[title] || LUCIDE.sparkles;
  return `<div class="ax-s ax-acc${shut}${extraCls ? ' ' + extraCls : ''}">
    <button type="button" class="ax-ah" data-acc="${esc(title)}">${icon(ic)}<span>${esc(title)}</span><svg class="ax-ic ax-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${LUCIDE.chevronDown}</svg></button>
    <div class="ax-ab-wrap"><div class="ax-ab-inner"><div class="ax-ab">${bodyHtml}</div></div></div>
  </div>`;
}

function renderSvHuePicker(hex, dataPrefix = 'cp') {
  const hsv = hexToHsv(hex);
  const dotX = Math.round(hsv.s * 100);
  const dotY = Math.round((1 - hsv.v) * 100);
  return `
    <div class="ax-sv" data-${dataPrefix}-sv style="background:hsl(${hsv.h},100%,50%)">
      <div class="ax-sv-w"></div>
      <div class="ax-sv-b"></div>
      <div class="ax-sv-dot" data-${dataPrefix}-dot style="left:${dotX}%;top:${dotY}%;background:${esc(hex)}"></div>
    </div>
    <input class="ax-hue" type="range" min="0" max="360" value="${hsv.h}" data-${dataPrefix}-hue aria-label="Hue">
  `;
}

function renderLibrariesBody(st, pl) {
  const groups = groupPaletteByCategory(pl);
  const isList = st.libView === 'list';
  return `
    <div class="ax-row">
      <span style="font-size:11px;color:#a1a1aa">Color Scheme (:root &amp; Custom)</span>
      <div class="ax-unit">
        <button type="button" class="${!isList ? 'act' : ''}" data-lib-view="grid" data-tip="Grid view" style="padding:4px 6px">${icon(LUCIDE.gridView)}</button>
        <button type="button" class="${isList ? 'act' : ''}" data-lib-view="list" data-tip="List view" style="padding:4px 6px">${icon(LUCIDE.listView)}</button>
      </div>
    </div>
    <div style="max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:4px">
      ${groups
        .map(g => {
          const itemsHtml = isList
            ? `<div class="ax-lib-list">${g.items
                .map(
                  c => `<button type="button" class="ax-lib-row" data-cp-sw="${esc(c.h)}" data-cp-swval="${esc(c.v)}" data-cp-swg="${c.g ? '1' : '0'}">
                    <i style="background:${esc(c.v)}"></i>
                    <span>${esc(prettyTokenName(c.n))}</span>
                    <em>${esc(c.g ? 'Gradient' : c.h)}</em>
                  </button>`
                )
                .join('')}</div>`
            : `<div class="ax-lib-grid">${g.items
                .map(
                  c => `<button type="button" class="ax-lib-tile" data-cp-sw="${esc(c.h)}" data-cp-swval="${esc(c.v)}" data-cp-swg="${c.g ? '1' : '0'}" data-tip="${esc(prettyTokenName(c.n))}: ${esc(c.v)}" style="background:${esc(c.v)}"></button>`
                )
                .join('')}</div>`;
          return `<div class="ax-lib-cat">${esc(g.name)}</div>${itemsHtml}`;
        })
        .join('')}
    </div>
  `;
}

// Floating Figma-style Fill & Gradient Studio rendered OUTSIDE the right panel (Fixes PJ 2 & PJ 3!)
export function renderColorStudioFloat(cpopEl, api) {
  const { st, getPalette } = api;
  if (!st.on || !st.cpop || !st.sel || !document.contains(st.sel)) {
    cpopEl.classList.remove('show');
    cpopEl.innerHTML = '';
    return;
  }
  const cp = st.cpop;
  const prop = cp.prop;
  const isBg = prop === 'backgroundColor';
  const curMedia = isBg ? st.bgMedia.get(st.sel) : null;
  const pl = getPalette().filter(c => !c.g || (prop !== 'borderColor' && prop !== 'shadowColor'));
  const activeTab = cp.tab || 'custom';
  const mode = prop === 'borderColor' || prop === 'shadowColor' ? 'solid' : cp.mode || 'solid';
  const curStop = cp.stops[cp.activeStop] || cp.stops[0];
  const activeHex = mode === 'grad' ? curStop.c : cp.stops[0].c;
  const previewGradCss = buildGradientString({ ...cp, stops: cp.stops.map(s => ({ ...s, a: cp.alpha })) });

  const typeIconsHtml = isBg
    ? `<div class="ax-ftypes">
        <button type="button" class="ax-ftype${mode === 'solid' ? ' act' : ''}" data-cp-mode="solid" data-tip="Solid color">${icon(LUCIDE.solidFill)}Solid</button>
        <button type="button" class="ax-ftype${mode === 'grad' ? ' act' : ''}" data-cp-mode="grad" data-tip="Gradient (Linear / Radial / Conic)">${icon(LUCIDE.gradFill)}Grad</button>
        <button type="button" class="ax-ftype${mode === 'image' ? ' act' : ''}" data-cp-mode="image" data-tip="Background Image (URL / Upload)">${icon(LUCIDE.image)}Image</button>
        <button type="button" class="ax-ftype${mode === 'video' ? ' act' : ''}" data-cp-mode="video" data-tip="Background Video / Animated Mesh">${icon(LUCIDE.video)}Video</button>
      </div>`
    : prop === 'color'
      ? `<div class="ax-seg"><button type="button" class="ax-b${mode === 'solid' ? ' act' : ''}" data-cp-mode="solid">Solid</button><button type="button" class="ax-b${mode === 'grad' ? ' act' : ''}" data-cp-mode="grad">Gradient</button></div>`
      : '';

  let bodyContent = '';
  if (activeTab === 'libraries') {
    bodyContent = renderLibrariesBody(st, pl);
  } else if (mode === 'image') {
    const img = cp.img || { url: '', size: 'cover', pos: 'center', overlay: 0.25, exportMode: 'url' };
    bodyContent = `
      <div class="ax-f">
        <span>Image URL (live preview on this component)</span>
        <input class="ax-i" data-bgimg-url type="url" placeholder="https://images.unsplash.com/..." value="${esc(img.url || '')}">
      </div>
      <div class="ax-row">
        <label class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 8px;font-size:11px;cursor:pointer">
          ${icon(LUCIDE.upload)}Upload Image<input type="file" accept="image/png,image/jpeg,image/webp" data-bgimg-file style="display:none">
        </label>
        <div class="ax-unit">
          <button type="button" class="${img.size === 'cover' ? 'act' : ''}" data-bgimg-size="cover">Cover</button>
          <button type="button" class="${img.size === 'contain' ? 'act' : ''}" data-bgimg-size="contain">Contain</button>
        </div>
      </div>
      <div class="ax-f">
        <div class="ax-row"><span>Readability Overlay Darken</span><span data-bgimg-ov-lbl style="color:#7dd3fc">${Math.round((img.overlay ?? 0.25) * 100)}%</span></div>
        <input class="ax-i" type="range" min="0" max="0.8" step="0.05" value="${img.overlay ?? 0.25}" data-bgimg-ov>
      </div>
      <div class="ax-f">
        <span>In exported # Visual UI Patch</span>
        <div class="ax-seg">
          <button type="button" class="ax-b${img.exportMode !== 'placeholder' ? ' act' : ''}" data-bgimg-exp="url">Keep exact URL</button>
          <button type="button" class="ax-b${img.exportMode === 'placeholder' ? ' act' : ''}" data-bgimg-exp="placeholder">Asset slot</button>
        </div>
      </div>
      <div class="ax-row" style="gap:5px">
        ${curMedia ? `<button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-bgmedia-clear>${icon(LUCIDE.trash)}Remove</button>` : ''}
        <button type="button" class="ax-b pri" style="flex:1;padding:6px 10px;font-size:11.5px" data-bgimg-apply>Apply BG Image</button>
      </div>
    `;
  } else if (mode === 'video') {
    const vid = cp.vid || { url: '', preset: 'aurora', overlay: 0.35, blur: 0, loop: true, muted: true, exportMode: 'url' };
    bodyContent = `
      <div class="ax-f">
        <span>Video URL (.mp4 / .webm) or instant preset</span>
        <input class="ax-i" data-bgvid-url type="url" placeholder="https://.../hero-loop.mp4 (optional)" value="${esc(vid.url || '')}">
      </div>
      <div class="ax-row">
        <label class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 8px;font-size:11px;cursor:pointer">
          ${icon(LUCIDE.upload)}Local .mp4<input type="file" accept="video/mp4,video/webm" data-bgvid-file style="display:none">
        </label>
        <div class="ax-unit">
          ${VIDEO_BG_PRESETS.map(p => `<button type="button" class="${!vid.url && vid.preset === p.id ? 'act' : ''}" data-bgvid-preset="${esc(p.id)}" data-tip="${esc(p.desc)}">${esc(p.name)}</button>`).join('')}
        </div>
      </div>
      <div class="ax-f">
        <div class="ax-row"><span>Overlay Darken</span><span data-bgvid-ov-lbl style="color:#7dd3fc">${Math.round((vid.overlay ?? 0.35) * 100)}%</span></div>
        <input class="ax-i" type="range" min="0" max="0.8" step="0.05" value="${vid.overlay ?? 0.35}" data-bgvid-ov>
      </div>
      <div class="ax-f">
        <div class="ax-row"><span>Soft Blur</span><span data-bgvid-bl-lbl style="color:#7dd3fc">${vid.blur || 0}px</span></div>
        <input class="ax-i" type="range" min="0" max="16" step="1" value="${vid.blur || 0}" data-bgvid-bl>
      </div>
      <div class="ax-hint">Auto-plays muted &amp; looped behind content; exports with <code>prefers-reduced-motion</code> fallback.</div>
      <div class="ax-row" style="gap:5px">
        ${curMedia ? `<button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-bgmedia-clear>${icon(LUCIDE.trash)}Remove</button>` : ''}
        <button type="button" class="ax-b pri" style="flex:1;padding:6px 10px;font-size:11.5px" data-bgvid-apply>Apply BG Video</button>
      </div>
    `;
  } else if (mode === 'grad') {
    bodyContent = `
      <div class="ax-row" style="gap:4px">
        <div class="ax-seg" style="flex:1">
          <button type="button" class="ax-b${cp.gtype === 'linear' ? ' act' : ''}" data-cp-gtype="linear">Linear</button>
          <button type="button" class="ax-b${cp.gtype === 'radial' ? ' act' : ''}" data-cp-gtype="radial">Radial</button>
          <button type="button" class="ax-b${cp.gtype === 'conic' ? ' act' : ''}" data-cp-gtype="conic">Conic</button>
        </div>
        <button type="button" class="ax-b ic" style="padding:5px" data-cp-swap data-tip="Reverse stops">${icon(LUCIDE.swap)}</button>
        <button type="button" class="ax-b ic" style="padding:5px" data-cp-rot data-tip="Rotate +45°">${icon(LUCIDE.rotate)}</button>
      </div>

      <div class="ax-gbar-wrap" data-gbar-wrap>
        ${cp.stops.map((s, idx) => `<div class="ax-gpin${cp.activeStop === idx ? ' act' : ''}" data-gpin="${idx}" data-drop-stop="${idx}" style="left:${s.p}%;background:${esc(s.c)}" data-tip="Drag Stop ${idx + 1} (${s.p}%)"></div>`).join('')}
        <div class="ax-gbar" data-cp-prev style="background:${esc(previewGradCss)}"></div>
      </div>

      <div class="ax-row">
        <span style="font-size:11px;color:#a1a1aa;font-weight:600">Stops (${cp.stops.length}/3)</span>
        ${cp.stops.length < 3 ? `<button type="button" class="ax-b ic" style="padding:3px 6px;font-size:11px;background:#27272a;border-color:#3f3f46" data-cp-addstop data-tip="Add stop">${PL}</button>` : ''}
      </div>
      <div class="ax-stbl">
        ${cp.stops.map((s, idx) => `
          <div class="ax-srow${cp.activeStop === idx ? ' act' : ''}" data-drop-stop="${idx}">
            <input class="ax-i ax-scrub" type="number" min="0" max="100" value="${s.p}" data-stop-pct="${idx}" aria-label="Stop ${idx + 1} %">
            <div style="width:20px;height:20px;border-radius:5px;border:1px solid #52525b;background:${esc(s.c)}" data-stop-chip="${idx}"></div>
            <span style="font-family:ui-monospace,monospace;font-size:11px;color:#e4e4e7" data-stop-hex="${idx}">${esc(s.c)}</span>
            ${cp.stops.length > 2 ? `<button type="button" class="ax-b ic danger" style="padding:2px" data-cp-rmidx="${idx}" data-tip="Remove stop">${icon(LUCIDE.minus)}</button>` : '<span></span>'}
          </div>
        `).join('')}
      </div>

      ${cp.gtype === 'radial' ? `
        <div class="ax-f">
          <div class="ax-row"><span>Radial spread (drag center &amp; ring freely!)</span><span data-cp-radsize-lbl style="color:#7dd3fc">${cp.radialSize ?? 65}%</span></div>
          <input class="ax-i" type="range" min="12" max="250" value="${cp.radialSize ?? 65}" data-cp-radsize>
        </div>
        <div class="ax-hint">Center: <code data-cp-center-lbl>${Math.round(cp.cx ?? 50)}% ${Math.round(cp.cy ?? 50)}%</code> — drag the inner white dot or outer handle anywhere on screen!</div>
      ` : `
        <div class="ax-f">
          <div class="ax-row"><span>Angle (or drag ●━━● on canvas!)</span><span data-cp-ang-lbl style="color:#7dd3fc">${cp.angle}°</span></div>
          <input class="ax-i" type="range" min="0" max="360" value="${cp.angle}" data-cp-ang>
        </div>
      `}

      ${renderSvHuePicker(activeHex, 'cp')}
      <div class="ax-r">
        <div class="ax-stop act" data-cp-curswatch style="background:${esc(activeHex)};cursor:default"></div>
        <input class="ax-i" data-cp-hex type="text" value="${esc(activeHex)}" style="flex:1" data-tip="HEX color for Stop ${cp.activeStop + 1}">
      </div>
      <div class="ax-f">
        <div class="ax-row"><span>Opacity</span><span data-cp-op-lbl style="color:#7dd3fc">${Math.round((cp.alpha ?? 1) * 100)}%</span></div>
        <input class="ax-i" type="range" min="0" max="1" step="0.02" value="${cp.alpha ?? 1}" data-cp-op>
      </div>
      <div class="ax-cgrid" style="margin-top:0;padding:6px">
        ${pl.map(c => `<button type="button" class="ax-c${c.c ? ' cu' : ''}" style="cursor:pointer;background:${esc(c.v)}" data-cp-sw="${esc(c.h)}" data-cp-swval="${esc(c.v)}" data-cp-swg="${c.g ? '1' : '0'}" data-shx="${esc(c.h)}" data-tip="${esc(c.n)}: ${esc(c.v)}"></button>`).join('')}
      </div>
      ${cp.saveMode ? `<input class="ax-i" data-cp-tname type="text" placeholder="Token name (e.g. brand-grad)" value="${esc(cp.tokenName || '')}">` : ''}
      <div class="ax-cpop-foot">
        <button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-cp-reset="${esc(prop)}">${icon(LUCIDE.reset)}Reset</button>
        <button type="button" class="ax-b" style="padding:5px 7px;font-size:11px;margin-left:auto" data-cpop-close>Cancel</button>
        <button type="button" class="ax-b pri" style="padding:5px 10px;font-size:11px" data-cp-apply="${esc(prop)}">${cp.saveMode ? 'Save Token' : 'Apply'}</button>
      </div>
    `;
  } else {
    bodyContent = `
      <div class="ax-prev" data-cp-prev style="background:${esc(hexToRgba(cp.stops[0].c, cp.alpha))}"></div>
      ${renderSvHuePicker(activeHex, 'cp')}
      <div class="ax-r">
        <div class="ax-stop act" data-cp-curswatch style="background:${esc(activeHex)};cursor:default"></div>
        <input class="ax-i" data-cp-hex type="text" value="${esc(activeHex)}" style="flex:1" data-tip="HEX color value">
      </div>
      <div class="ax-f">
        <div class="ax-row"><span>Opacity</span><span data-cp-op-lbl style="color:#7dd3fc">${Math.round((cp.alpha ?? 1) * 100)}%</span></div>
        <input class="ax-i" type="range" min="0" max="1" step="0.02" value="${cp.alpha ?? 1}" data-cp-op>
      </div>
      <div class="ax-cgrid" style="margin-top:0;padding:6px">
        ${pl.map(c => `<button type="button" class="ax-c${c.c ? ' cu' : ''}" style="cursor:pointer;background:${esc(c.v)}" data-cp-sw="${esc(c.h)}" data-cp-swval="${esc(c.v)}" data-cp-swg="${c.g ? '1' : '0'}" data-shx="${esc(c.h)}" data-tip="${esc(c.n)}: ${esc(c.v)}"></button>`).join('')}
      </div>
      ${cp.saveMode ? `<input class="ax-i" data-cp-tname type="text" placeholder="Token name (e.g. brand-accent)" value="${esc(cp.tokenName || '')}">` : ''}
      <div class="ax-cpop-foot">
        <button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-cp-reset="${esc(prop)}">${icon(LUCIDE.reset)}Reset</button>
        <button type="button" class="ax-b" style="padding:5px 7px;font-size:11px;margin-left:auto" data-cpop-close>Cancel</button>
        <button type="button" class="ax-b pri" style="padding:5px 10px;font-size:11px" data-cp-apply="${esc(prop)}">${cp.saveMode ? 'Save Token' : 'Apply'}</button>
      </div>
    `;
  }

  cpopEl.dataset.cpopBox = prop;
  cpopEl.dataset.mode = mode;
  cpopEl.innerHTML = `
    <div class="ax-ftabs" data-cpop-drag>
      <div class="ax-ftabs-l">
        <button type="button" class="ax-ftab${activeTab === 'custom' ? ' act' : ''}" data-cp-tab="custom">Custom</button>
        <button type="button" class="ax-ftab${activeTab === 'libraries' ? ' act' : ''}" data-cp-tab="libraries">Libraries</button>
      </div>
      <button type="button" class="ax-b ic" style="padding:3px" data-cpop-close data-tip="Close">${icon(LUCIDE.x)}</button>
    </div>
    ${activeTab === 'custom' ? typeIconsHtml : ''}
    ${bodyContent}
  `;
  cpopEl.classList.add('show');
}

function renderColorGroup(api, prop, label) {
  const { st, getPalette } = api;
  const sel = st.sel;
  const cs = getComputedStyle(sel);
  const stateRec = st.activeState !== 'default' ? st.stateDiffs.get(sel)?.[st.activeState] : null;
  const raw = stateRec?.[prop]?.raw || (prop === 'borderColor' ? cs.borderTopColor : cs[prop]);
  const m = raw.match(/[\d.]+/g) || [];
  const bi = stateRec?.backgroundImage?.raw || sel.style.backgroundImage || cs.backgroundImage;
  const curMedia = prop === 'backgroundColor' ? st.bgMedia.get(sel) : null;
  const isGrad =
    !curMedia &&
    /gradient/i.test(bi || '') &&
    (prop === 'backgroundColor' || (prop === 'color' && (stateRec?.backgroundClip?.raw === 'text' || sel.style.backgroundClip === 'text')));
  const isTr = !isGrad && !curMedia && (raw === 'transparent' || (m[3] !== undefined && +m[3] === 0));
  const cur = isTr || isGrad || curMedia ? '' : normalizeColor(raw);
  const pl = getPalette().filter(c => !c.g || prop !== 'borderColor');
  const gn = (st.gradMeta.get(sel) || {})[prop];
  const ai = isGrad ? pl.findIndex(c => c.n === gn) : pl.findIndex(c => c.h === cur);
  const open = st.cgx.has(prop);
  const rest = pl.filter((_, i) => i !== ai);
  const isBg = prop === 'backgroundColor';
  const nameLabel = curMedia
    ? (curMedia.kind === 'video' ? 'BG Video' : 'BG Image')
    : isGrad
      ? (gn ? gn + ' · ' : '') + 'Gradient'
      : isTr
        ? 'Transparent'
        : (ai >= 0 ? pl[ai].n + ' · ' : '') + cur;
  const bgStyle = curMedia?.kind === 'image' ? `url("${curMedia.url}") center/cover` : isGrad ? bi : cur;

  return `<div class="ax-cg">
    <div class="ax-ch"><span>${esc(label)}</span><em>${esc(nameLabel)}</em></div>
    <div class="ax-cr">
      <button type="button" class="ax-cur${isTr ? ' tr' : ''}" data-cpop-open="${esc(prop)}" data-tip="Open floating Fill & Gradient Studio"${bgStyle ? ` style="background:${esc(bgStyle)}"` : ''}></button>
      <div class="ax-chips">
        ${isBg ? `<button type="button" class="ax-c ax-none${isTr ? ' act' : ''}" data-tip="Transparent" data-sp="${esc(prop)}" data-sv="transparent" data-st=""></button>` : ''}
        ${(open ? [] : rest.slice(0, isBg ? 3 : 4)).map(c => swatchBtn(c, prop, false)).join('')}
      </div>
      <button type="button" class="ax-cb pl" data-cadd="${esc(prop)}" data-tip="Save new :root color or gradient token">${PL}</button>
      <button type="button" class="ax-cb exp${open ? ' open' : ''}" data-cx="${esc(prop)}" data-tip="${open ? 'Collapse palette' : 'Show all :root colors'}">${CH}</button>
    </div>
    ${open ? `<div class="ax-cgrid">${pl.map((c, i) => swatchBtn(c, prop, i === ai)).join('')}</div>` : ''}
  </div>`;
}

function renderCsMiniPreview(cs) {
  const blocksHtml = (cs.blocks || []).map(b => {
    if (b.type === 'eyebrow') return `<div style="font-size:8.5px;font-weight:700;letter-spacing:.08em;color:#38bdf8;text-transform:uppercase">${esc(b.text || 'TAG')}</div>`;
    if (b.type === 'heading') return `<div style="font-size:14px;font-weight:800;line-height:1.15;color:#f4f4f5">${esc(b.text || 'Heading')}</div>`;
    if (b.type === 'body') return `<div style="font-size:10px;line-height:1.4;color:#a1a1aa">${esc((b.text || '').slice(0, 90))}${(b.text || '').length > 90 ? '…' : ''}</div>`;
    if (b.type === 'image') return `<div class="ax-cs-pvis ${esc(b.shape || 'rounded')}" style="min-height:46px;${b.shape === 'circle' ? 'width:46px;height:46px' : ''}">IMG</div>`;
    if (b.type === 'ctas') {
      const c1 = `<span style="background:#0d99ff;color:#fff;padding:4px 9px;border-radius:6px;font-size:9.5px;font-weight:700">${esc(b.primary || 'Primary')}</span>`;
      const c2 = (b.count || 1) >= 2 ? `<span style="border:1px solid #3f3f46;color:#e4e4e7;padding:4px 9px;border-radius:6px;font-size:9.5px;font-weight:600">${esc(b.secondary || 'Secondary')}</span>` : '';
      return `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px${cs.layout === 'centered' ? ';justify-content:center' : ''}">${c1}${c2}</div>`;
    }
    return '';
  }).join('');
  const textCol = `<div style="display:flex;flex-direction:column;gap:5px;min-width:0;${cs.layout === 'centered' ? 'align-items:center;text-align:center' : ''}">${blocksHtml || '<span style="color:#71717a;font-size:10px">Empty stack</span>'}</div>`;
  if (!cs.hasImage || cs.layout === 'centered') return `<div class="ax-cs-preview">${textCol}</div>`;
  const visCol = `<div class="ax-cs-pvis ${esc(cs.imgShape || 'rounded')}">${esc((cs.imgShape || 'rounded').toUpperCase())}</div>`;
  if (cs.layout === 'stack-top') return `<div class="ax-cs-preview"><div class="ax-cs-pgrid">${visCol}${textCol}</div></div>`;
  if (cs.layout === 'split-left') return `<div class="ax-cs-preview"><div class="ax-cs-pgrid split-left">${visCol}${textCol}</div></div>`;
  return `<div class="ax-cs-preview"><div class="ax-cs-pgrid split">${textCol}${visCol}</div></div>`;
}

export function renderCustomBuilderFloat(el, st) {
  el.classList.toggle('show', !!(st.on && st.customSection?.csFloat));
  if (!st.on || !st.customSection?.csFloat) return;
  const sel = st.sel && document.contains(st.sel) ? st.sel : null;
  const bodyHtml = renderCustomSectionBuilder(st, sel, true);
  el.innerHTML = `
    <div class="ax-cs-float-hd" data-cs-fdrag>
      <strong style="font-size:12px;display:inline-flex;align-items:center;gap:6px">${icon(LUCIDE.blocks)}Custom Section Studio</strong>
      <button type="button" class="ax-b ic" style="padding:3px" data-cs-fclose>${icon(LUCIDE.x)}</button>
    </div>
    <div class="ax-cs-float-body">
      <div style="min-width:0;display:flex;flex-direction:column;gap:8px">${bodyHtml}</div>
      <div style="display:flex;flex-direction:column;gap:8px;min-width:0">
        <div class="ax-row"><span style="font-size:11px;font-weight:700;color:#a1a1aa">LIVE MINIATURE PREVIEW</span><span style="font-size:10px;color:#7dd3fc">${esc(st.customSection.layout)}</span></div>
        ${renderCsMiniPreview(st.customSection)}
      </div>
    </div>
    <div class="ax-cs-float-ft">
      <button type="button" class="ax-b pri ax-wide" data-cs-apply ${sel ? '' : 'disabled'}>
        ${icon(LUCIDE.blocks)}${st.blockMode === 'insert' ? 'Insert Custom Section Below' : 'Apply Custom Section'}
      </button>
    </div>
  `;
}

function renderCustomSectionBuilder(st, sel, inFloat = false) {
  const cs = st.customSection;
  const layouts = [
    { id: 'split-right', label: 'Text · Img Right', svg: '<rect x="4" y="6" width="18" height="3" rx="1" fill="currentColor"/><rect x="4" y="11" width="14" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="4" y="16" width="10" height="4" rx="2" fill="#0d99ff"/><circle cx="35" cy="12" r="8" fill="#0d99ff" opacity=".32" stroke="#0d99ff" stroke-width="1.2"/>' },
    { id: 'split-left', label: 'Img Left · Text', svg: '<circle cx="13" cy="12" r="8" fill="#0d99ff" opacity=".32" stroke="#0d99ff" stroke-width="1.2"/><rect x="26" y="6" width="18" height="3" rx="1" fill="currentColor"/><rect x="26" y="11" width="14" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="26" y="16" width="10" height="4" rx="2" fill="#0d99ff"/>' },
    { id: 'stack-top', label: 'Img Top · Stack', svg: '<rect x="12" y="2" width="24" height="9" rx="3" fill="#0d99ff" opacity=".32" stroke="#0d99ff" stroke-width="1.2"/><rect x="10" y="13" width="28" height="3" rx="1" fill="currentColor"/><rect x="14" y="18" width="20" height="3" rx="1.5" fill="#0d99ff"/>' },
    { id: 'centered', label: 'Text Centered', svg: '<rect x="12" y="5" width="24" height="3" rx="1" fill="currentColor"/><rect x="8" y="10" width="32" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="16" y="15" width="16" height="4" rx="2" fill="#0d99ff"/>' }
  ];
  const shapes = [['rounded', 'Rounded'], ['circle', 'Circle'], ['square', 'Square'], ['pill', 'Pill']];
  const curLay = layouts.find(l => l.id === cs.layout)?.label || cs.layout;
  const laySummary = cs.layout === 'centered' || !cs.hasImage ? curLay : `${curLay} · ${cs.imgShape}`;
  const gripSvg = '<svg class="ax-ic" viewBox="0 0 16 16" fill="currentColor" width="12" height="12"><circle cx="5.5" cy="3.5" r="1.2"/><circle cx="10.5" cy="3.5" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12.5" r="1.2"/><circle cx="10.5" cy="12.5" r="1.2"/></svg>';
  const tagName = b => ({ eyebrow: 'TAG', heading: 'TITLE', body: 'TEXT', image: 'IMG', ctas: `CTA×${b.count || 1}` }[b.type] || b.type);
  const previewText = b => {
    if (b.type === 'ctas') return (b.count || 1) >= 2 ? `${b.primary || 'Primary'} + ${b.secondary || 'Secondary'}` : (b.primary || 'Primary CTA');
    if (b.type === 'image') return `${b.shape || 'rounded'}${b.text ? ' · ' + b.text : ' placeholder'}`;
    return b.text || '(empty)';
  };
  const tiles = [
    { tp: 'heading', lbl: 'Title', svg: '<svg viewBox="0 0 40 20" fill="none"><rect x="4" y="4" width="28" height="4" rx="1.5" fill="#e4e4e7"/><rect x="4" y="11" width="18" height="2.5" rx="1" fill="#71717a"/></svg>' },
    { tp: 'body', lbl: 'Text', svg: '<svg viewBox="0 0 40 20" fill="none"><rect x="4" y="3" width="32" height="2.5" rx="1" fill="#a1a1aa"/><rect x="4" y="8" width="28" height="2.5" rx="1" fill="#a1a1aa"/><rect x="4" y="13" width="20" height="2.5" rx="1" fill="#71717a"/></svg>' },
    { tp: 'image', lbl: 'Image', svg: '<svg viewBox="0 0 40 20" fill="none"><rect x="6" y="2" width="28" height="16" rx="4" fill="rgba(13,153,255,.2)" stroke="#0d99ff" stroke-width="1.2"/><circle cx="14" cy="8" r="2.2" fill="#7dd3fc"/><path d="M10 15l6-5 5 4 4-3 5 4" stroke="#7dd3fc" stroke-width="1.2" stroke-linecap="round"/></svg>' },
    { tp: 'cta1', lbl: '1 CTA', svg: '<svg viewBox="0 0 40 20" fill="none"><rect x="8" y="5" width="24" height="10" rx="5" fill="#0d99ff"/></svg>' },
    { tp: 'cta2', lbl: '2 CTA', svg: '<svg viewBox="0 0 40 20" fill="none"><rect x="3" y="5" width="16" height="9" rx="4.5" fill="#0d99ff"/><rect x="21" y="5" width="16" height="9" rx="4.5" stroke="#71717a" stroke-width="1.2"/></svg>' }
  ];

  return `
    <div class="ax-cs-wrap" style="${inFloat ? 'padding:0' : ''}">
      ${!inFloat ? `<button type="button" class="ax-cs-float-btn" data-cs-float>${icon(LUCIDE.maximize)}${cs.csFloat ? 'Floating Studio Open (Outside)' : 'Open Floating Studio ⤢'}</button>
      <div class="ax-cs-acc">
        <button type="button" class="ax-cs-acchd" data-cs-acc-lay>
          <span>1. Layout &amp; Visual</span>
          <em>${esc(laySummary)}</em>
          ${icon(cs.openLayout ? LUCIDE.chevronDown : LUCIDE.chevronRight)}
        </button>
        ${cs.openLayout ? `
        <div class="ax-cs-accbody">
          <div class="ax-bgrid" style="padding:0">
            ${layouts.map(l => `<button type="button" class="ax-bcard${cs.layout === l.id ? ' act' : ''}" data-cs-lay="${l.id}" style="padding:6px">
              <svg class="ax-bsvg" viewBox="0 0 48 24" fill="none" style="height:36px">${l.svg}</svg>
              <strong>${l.label}</strong>
            </button>`).join('')}
          </div>
          ${cs.layout !== 'centered' ? `
          ${toggleSwitch('Visual / Image Slot', 'data-cs-img-tog', cs.hasImage, 'Adds an image/visual column in the chosen shape.')}
          ${cs.hasImage ? `
          <div class="ax-seg-sm">${shapes.map(([v, lbl]) => `<button type="button" class="ax-b${cs.imgShape === v ? ' act' : ''}" data-cs-shape="${v}">${lbl}</button>`).join('')}</div>
          <input class="ax-i" type="text" placeholder="Image URL (optional)" value="${esc(cs.imgUrl || '')}" data-cs-imgurl>
          ` : ''}` : ''}
        </div>` : ''}
      </div>` : ''}

      ${!inFloat && cs.csFloat ? `
      <div class="ax-selcard" style="text-align:center;padding:12px;gap:6px;display:flex;flex-direction:column">
        <strong style="font-size:11.5px;color:#7dd3fc">Editing in Floating Studio (Left)</strong>
        <span style="font-size:10.5px;color:#a1a1aa">Content Blocks &amp; Live Preview are detached outside so you can see the full right panel.</span>
        <button type="button" class="ax-b" data-cs-fclose style="margin-top:4px">Dock Back Inside Panel</button>
      </div>` : `
      <div class="ax-cs-add-wrap">
        <div class="ax-row"><span style="font-size:10.5px;font-weight:700;color:#e4e4e7">Add Block to Section</span><span style="font-size:10px;color:#7dd3fc">Click to append</span></div>
        <div class="ax-cs-addbar">
          ${tiles.map(t => `<button type="button" class="ax-cs-tile" data-cs-add="${t.tp}">${t.svg}<span>+ ${t.lbl}</span></button>`).join('')}
        </div>
      </div>

      <div class="ax-f">
        <div class="ax-row"><span>2. Content Blocks (${cs.blocks.length})</span><span style="font-size:10px;color:#71717a">Drag ⠿ · Click to edit</span></div>
        <div class="ax-cs-stack" data-cs-stack>
          ${cs.blocks.map((b, i) => {
            const isOpen = cs.openBlockId === b.id;
            return `
            <div class="ax-cs-item${isOpen ? ' open' : ''}" data-cs-idx="${i}" data-cs-id="${esc(b.id)}">
              <div class="ax-cs-hd" data-cs-tog="${esc(b.id)}">
                <span class="ax-cs-drag" data-cs-drag="${i}" title="Drag to reorder">${gripSvg}</span>
                <span class="ax-cs-tag">${esc(tagName(b))}</span>
                <span class="ax-cs-prev">${esc(previewText(b))}</span>
                <button type="button" class="ax-eddel" data-cs-rm="${i}" title="Remove block" style="width:18px;height:18px">${icon(LUCIDE.x)}</button>
              </div>
              ${isOpen ? `<div class="ax-cs-body">
                ${b.type === 'ctas' ? `
                  <div class="ax-seg-sm">
                    <button type="button" class="ax-b${(b.count || 1) === 1 ? ' act' : ''}" data-cs-ctacnt="${i}:1">1 CTA</button>
                    <button type="button" class="ax-b${(b.count || 1) >= 2 ? ' act' : ''}" data-cs-ctacnt="${i}:2">2 CTAs</button>
                  </div>
                  <div class="ax-g">
                    <input class="ax-i" type="text" placeholder="Primary CTA" value="${esc(b.primary || '')}" data-cs-txt="${i}">
                    ${(b.count || 1) >= 2 ? `<input class="ax-i" type="text" placeholder="Secondary CTA" value="${esc(b.secondary || '')}" data-cs-txt2="${i}">` : ''}
                  </div>
                ` : b.type === 'image' ? `
                  <div class="ax-seg-sm">
                    ${[['rounded', 'Rounded'], ['circle', 'Circle'], ['pill', 'Pill']].map(([v, l]) => `<button type="button" class="ax-b${(b.shape || 'rounded') === v ? ' act' : ''}" data-cs-blkshape="${i}:${v}">${l}</button>`).join('')}
                  </div>
                  <input class="ax-i" type="text" placeholder="Image URL (optional)" value="${esc(b.text || '')}" data-cs-txt="${i}">
                ` : b.type === 'body' ? `
                  <textarea class="ax-i" rows="2" placeholder="Content text..." data-cs-txt="${i}">${esc(b.text || '')}</textarea>
                ` : `
                  <input class="ax-i" type="text" placeholder="${b.type === 'eyebrow' ? 'Badge / Eyebrow' : 'Heading title'}" value="${esc(b.text || '')}" data-cs-txt="${i}">
                `}
              </div>` : ''}
            </div>`;
          }).join('')}
        </div>
      </div>

      ${!inFloat ? `
      ${renderCsMiniPreview(cs)}
      <div class="ax-cs-sticky-ft">
        <button type="button" class="ax-b pri ax-wide" data-cs-apply ${sel ? '' : 'disabled'}>
          ${icon(LUCIDE.blocks)}${st.blockMode === 'insert' ? 'Insert Custom Section Below' : 'Apply Custom Section'}
        </button>
      </div>` : ''}
      `}
    </div>
  `;
}

function renderMagneticSnapControl(st) {
  const cur = st.magneticSnap || 'off';
  const on = cur !== 'off';
  return `<div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">
    ${toggleSwitch('Drag inside & between blocks', 'data-reparent-tog', st.dragReparent, 'ON: dragging onto another container inserts the element inside that block. OFF: pure free/magnetic pixel positioning without reparenting.')}
    ${toggleSwitch('Magnetic Snap (M)', 'data-mag-tog', on, 'Snaps drag & resize magnetically to Grid or Blocks with live alignment guide lines.')}
    ${on ? `<div class="ax-seg-sm" style="margin-top:0">
      <button type="button" class="ax-b${cur === 'grid' ? ' act' : ''}" data-mag-mode="grid" data-tip="Snap magnetically to Grid columns">Grid</button>
      <button type="button" class="ax-b${cur === 'elements' ? ' act' : ''}" data-mag-mode="elements" data-tip="Snap magnetically to sibling & block elements">Blocks</button>
      <button type="button" class="ax-b${cur === 'both' ? ' act' : ''}" data-mag-mode="both" data-tip="Snap magnetically to both Grid & Block elements">Both</button>
    </div>` : ''}
  </div>`;
}

function renderBlocksView(st) {
  const sel = st.sel && document.contains(st.sel) ? st.sel : null;
  const curSwap = sel ? st.blockSwaps.get(sel) : null;
  const tpls = BLOCK_TEMPLATES.filter(t => t.cat === st.blockCat);
  const isBuilder = st.blockTab === 'builder';

  return `
    <div class="ax-s" style="padding-bottom:6px">
      <div class="ax-selcard" style="margin-bottom:0">
        <div class="ax-selname">
          <span>${sel ? esc(getFriendlyName(sel)) : 'Select a section first'}</span>
          ${curSwap ? `<span class="ax-badge real">${esc(curSwap.name)}</span>` : ''}
        </div>
        <div style="margin-top:8px">${toggleSwitch('Insert as new section below', 'data-bmode-tog', st.blockMode === 'insert', 'OFF: replaces the selected section. ON: inserts a brand-new section directly below inheriting your page Design System.')}</div>
        ${renderMagneticSnapControl(st)}
        ${st.blockMode === 'replace' && !isBuilder ? `<div style="margin-top:6px">${toggleSwitch('Keep my existing content', 'data-bkeep', st.blockKeepContent, 'ON: rearranges your real text & images. OFF: replaces with clean pattern content styled to your page Design System.')}</div>` : ''}
        ${curSwap ? `<button type="button" class="ax-b danger ax-wide" style="padding:5px 8px;font-size:11px" data-block-clear>${icon(LUCIDE.trash)}Reset Block Layout</button>` : ''}
      </div>
      <div class="ax-seg" style="margin-top:8px">
        <button type="button" class="ax-b${!isBuilder ? ' act' : ''}" data-btab="templates">Templates</button>
        <button type="button" class="ax-b${isBuilder ? ' act' : ''}" data-btab="builder">Custom Builder</button>
      </div>
    </div>
    ${isBuilder ? renderCustomSectionBuilder(st, sel) : `
    <div class="ax-bcats" style="padding:8px 10px 4px">
      ${renderDropdown(st.openDropdown, 'blockCat', st.blockCat, BLOCK_CATEGORIES.map(c => ({ value: c, label: `${c} (${BLOCK_TEMPLATES.filter(t => t.cat === c).length})`, icon: LUCIDE.blocks })))}
    </div>
    <div class="ax-bgrid">
      ${tpls
        .map(
          t => `<button type="button" class="ax-bcard${curSwap?.id === t.id ? ' act' : ''}" data-block-apply="${esc(t.id)}" ${sel ? '' : 'disabled'} data-tip="${esc(t.desc)}">
            <svg class="ax-bsvg" viewBox="0 0 48 24" fill="none">${t.svg}</svg>
            <strong>${esc(t.name)}</strong>
            <span>${esc(t.desc)}</span>
          </button>`
        )
        .join('')}
    </div>`}
  `;
}

function renderDesignStylesBody(st) {
  const activeRaw = st.designMdApplied?.raw || '';
  return `
    <div class="ax-hint" style="margin-bottom:8px">Pick a ready-made visual style to restyle the entire page live (loads matching Google Fonts automatically):</div>
    <div class="ax-dsgrid">
      ${DESIGN_STYLE_PRESETS.map(p => {
        const isAct = activeRaw.includes(`# ${p.name}`);
        return `<button type="button" class="ax-dscard${isAct ? ' act' : ''}" data-dstyle="${esc(p.id)}" data-tip="Apply ${esc(p.name)} style live">
          <div class="ax-dsdots">${p.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</div>
          <strong>${esc(p.name)}</strong>
          <span>${esc(p.tag)}</span>
        </button>`;
      }).join('')}
    </div>
    ${st.designMdApplied ? `<button type="button" class="ax-b danger ax-wide" style="margin-top:8px;padding:5px 8px;font-size:11px" data-dmd-clear>${icon(LUCIDE.trash)}Reset Design Style</button>` : ''}
  `;
}

function renderGridBody(st) {
  const g = st.grid;
  return `
    ${toggleSwitch('Show Grid Overlay (G)', 'data-gp-on', g.on, 'Display visual column guides across the page without affecting layout.')}
    <div class="ax-seg" style="margin-top:8px">
      ${Object.values(GRID_PRESETS).map(p => `<button type="button" class="ax-b${g.preset === p.id ? ' act' : ''}" data-gp-preset="${esc(p.id)}">${esc(p.label)}</button>`).join('')}
    </div>
    <div class="ax-g" style="margin-top:8px">
      <label class="ax-f">Columns<div class="ax-iw"><span class="ax-iw-ic">#</span><input class="ax-i ax-scrub" type="number" min="1" max="24" value="${g.cols}" data-gp-num="cols"></div></label>
      <label class="ax-f">Gutter (px)<div class="ax-iw"><span class="ax-iw-ic">↔</span><input class="ax-i ax-scrub" type="number" min="0" max="80" value="${g.gutter}" data-gp-num="gutter"></div></label>
      <label class="ax-f">Margin (px)<div class="ax-iw"><span class="ax-iw-ic">⇤</span><input class="ax-i ax-scrub" type="number" min="0" max="160" value="${g.margin}" data-gp-num="margin"></div></label>
      <label class="ax-f">Max Width<div class="ax-iw"><span class="ax-iw-ic">W</span><input class="ax-i ax-scrub" type="number" min="320" max="1920" value="${g.maxWidth}" data-gp-num="maxWidth"></div></label>
    </div>
    <div class="ax-row" style="margin-top:8px">
      <div class="ax-f" style="flex:1">
        <div class="ax-row"><span>Opacity</span><span style="color:#7dd3fc">${Math.round((g.opacity ?? 0.14) * 100)}%</span></div>
        <input class="ax-i" type="range" min="0.04" max="0.35" step="0.02" value="${g.opacity ?? 0.14}" data-gp-op>
      </div>
      <div style="display:flex;gap:4px;padding-top:14px">
        ${['#0d99ff', '#ef4444', '#10b981'].map(col => `<button type="button" class="ax-c${g.color === col ? ' act' : ''}" style="cursor:pointer;background:${col}" data-gp-col="${col}"></button>`).join('')}
      </div>
    </div>
    <div style="margin-top:8px">${toggleSwitch('Include Grid spec in Patch', 'data-gp-patch', g.includeInPatch, 'Exports your column/gutter/margin system inside the # Visual UI Patch.')}</div>
  `;
}

function renderThemeBody(st) {
  const ovCnt = st.darkDiffs.size;
  const isLight = st.themeTarget === 'light';
  const lbl = isLight ? 'Light Mode' : 'Dark Mode';
  return `
    <div class="ax-seg">
      <button type="button" class="ax-b${!isLight ? ' act' : ''}" data-dp-target="dark">${icon(LUCIDE.moon)}Dark Mode</button>
      <button type="button" class="ax-b${isLight ? ' act' : ''}" data-dp-target="light">${icon(LUCIDE.sun)}Light Mode</button>
    </div>
    <div style="margin-top:8px">${toggleSwitch(`Live ${lbl} preview`, 'data-dp-preview', st.darkMode, 'Simulate Dark or Light mode live on any site. Hide preview anytime without losing your Patch.')}</div>
    <div style="margin-top:6px">${toggleSwitch(`Include ${lbl} in Patch`, 'data-dp-patch', st.darkIncludeInPatch, 'Keeps theme rules and overrides in # Visual UI Patch even when preview is OFF.')}</div>
    ${st.darkIncludeInPatch || ovCnt ? `
      <div class="ax-row" style="margin-top:8px;padding-top:6px;border-top:1px solid #27272a">
        <span style="font-size:11px;color:#a1a1aa">${ovCnt} theme override${ovCnt === 1 ? '' : 's'}</span>
        <button type="button" class="ax-b danger" style="padding:4px 8px;font-size:10.5px" data-dp-clear>${icon(LUCIDE.trash)}Clear Theme</button>
      </div>
    ` : ''}
  `;
}

function renderLayersView(st) {
  const rows = [];
  const q = (st.layerFilter || '').trim().toLowerCase();
  const maxNodes = 800;
  let seq = 0;
  const nodeMap = [];

  const walk = (el, depth) => {
    if (seq >= maxNodes) return;
    if (!el || el.nodeType !== 1 || isApexNode(el) || /^(SCRIPT|STYLE|LINK|NOSCRIPT|META|BR)$/i.test(el.tagName)) return;
    const kids = [...el.children].filter(c => !isApexNode(c) && !/^(SCRIPT|STYLE|LINK|NOSCRIPT|META|BR)$/i.test(c.tagName));
    const name = getFriendlyName(el);
    const tag = el.tagName.toLowerCase();
    const selPath = getUniqueSelector(el);
    const matches = !q || name.toLowerCase().includes(q) || selPath.toLowerCase().includes(q);
    const collapsed = st.collapsedLayers.has(el) && !q;

    if (matches) {
      const idx = nodeMap.length;
      nodeMap.push(el);
      seq++;
      const pad = Math.min(depth, 7) * 12 + 6;
      const act = st.sel === el ? ' act' : '';
      const chev = kids.length
        ? `<button type="button" class="ax-ltog" data-ltog="${idx}" data-tip="Expand / collapse">${icon(collapsed ? LUCIDE.chevronRight : LUCIDE.chevronDown)}</button>`
        : `<span class="ax-ltog"></span>`;
      rows.push(`<div class="ax-lrow${act}" data-layer-idx="${idx}" style="padding-left:${pad}px" data-tip="Jump to & select ${esc(name)}">${chev}<span class="ax-ltag">${esc(tag)}</span><span class="ax-lname">${esc(name)}</span></div>`);
    }
    if (!collapsed) kids.forEach(c => walk(c, depth + 1));
  };

  [...document.body.children].forEach(c => walk(c, 0));
  st._layerNodes = nodeMap;

  return `
    <div class="ax-lsearch">
      <input class="ax-i" data-lsearch type="text" placeholder="Filter layers (e.g. hero, button, card…)" value="${esc(st.layerFilter || '')}">
    </div>
    <div class="ax-ltree">
      ${rows.length ? rows.join('') : '<div class="ax-empty" style="padding:18px">No matching layers.</div>'}
    </div>
  `;
}

function renderA11yBody(api) {
  const { st } = api;
  const rep = st.a11yReport || api.refreshA11y(false);
  const scCls = rep.errors > 0 ? (rep.score < 70 ? ' bad' : ' warn') : '';
  const hasSel = !!(st.sel && document.contains(st.sel));
  const fixableCount = rep.issues.filter(i => i.fixColor && i.el).length;
  return `
    <div class="ax-seg" style="margin-bottom:8px">
      <button type="button" class="ax-b${st.a11yScope === 'section' ? ' act' : ''}" data-a11y-scope="section" ${hasSel ? '' : 'disabled'}>Selected Section</button>
      <button type="button" class="ax-b${st.a11yScope === 'page' || !hasSel ? ' act' : ''}" data-a11y-scope="page">Full Page</button>
    </div>
    <div class="ax-a11y-card">
      <div class="ax-a11y-score${scCls}">${rep.score}%</div>
      <div class="ax-a11y-meta">
        <div class="ax-a11y-lvl">${esc(rep.level)}</div>
        <div class="ax-a11y-counts">
          <span style="color:${rep.errors ? '#fca5a5' : '#6ee7b7'}">${rep.errors} errors</span>
          <span style="color:${rep.warnings ? '#fcd34d' : '#a1a1aa'}">${rep.warnings} warns</span>
          <span>${rep.passed}/${rep.totalChecked} ok</span>
        </div>
      </div>
      <button type="button" class="ax-b ic" style="background:#27272a;border-color:#3f3f46;padding:5px;flex:none" data-a11y-scan data-tip="Re-scan WCAG 2.1">${icon(LUCIDE.reset)}</button>
    </div>
    ${fixableCount ? `<button type="button" class="ax-b pri ax-wide" style="margin-top:8px;padding:6px 10px;font-size:11.5px" data-a11y-fixall data-tip="Auto-fix all ${fixableCount} contrast errors in 1 undoable step">${icon(LUCIDE.wand)}Fix All Contrast Issues (${fixableCount})</button>` : ''}
    ${rep.issues.length ? `
      <button type="button" class="ax-a11y-toggle${st.a11yListOpen ? ' open' : ''}" data-a11y-list aria-expanded="${st.a11yListOpen ? 'true' : 'false'}">
        <span>${st.a11yListOpen ? 'Hide' : 'Show'} issues to fix (${rep.issues.length})</span>${icon(LUCIDE.chevronDown)}
      </button>
      <div class="ax-a11y-list"${st.a11yListOpen ? '' : ' hidden'}>
        ${rep.issues
          .map(
            (iss, idx) => `<div class="ax-a11y-row" data-a11y-jump="${idx}" data-tip="Click to locate element">
              <span class="ax-a11y-sev${iss.severity === 'warn' ? ' warn' : ''}"></span>
              <div class="ax-a11y-info">
                <strong>${esc(iss.title)}</strong>
                <span>${esc(iss.rule)} · ${esc(iss.detail)}</span>
              </div>
              ${iss.fixColor && iss.el ? `<button type="button" class="ax-b pri" style="padding:3px 7px;font-size:10px;flex:none;align-self:center" data-a11y-fix="${idx}" data-tip="Auto-fix text contrast to ${esc(iss.fixColor)}">${icon(LUCIDE.wand)}Fix</button>` : ''}
            </div>`
          )
          .join('')}
      </div>
    ` : '<div class="ax-state-pill" style="margin-top:8px;border-color:rgba(16,185,129,.45);background:rgba(16,185,129,.12);color:#6ee7b7">All scanned WCAG 2.1 AA checks passed!</div>'}
    <div style="margin-top:8px">${toggleSwitch('Include WCAG fixes in Patch', 'data-a11y-patch', st.a11yIncludeInPatch)}</div>
  `;
}

const SECTION_KEYWORDS = {
  'Accessibility (WCAG)': 'accessibility wcag a11y contrast audit fix tap target',
  'Design Styles': 'design styles preset flat minimal brutalism corporate glass editorial serif bento theme',
  'Layout Grid': 'layout grid columns gutter margin overlay 12 8 4 desktop tablet mobile',
  'Theme (Light / Dark)': 'theme dark mode light mode invert colors night',
  Layout: 'layout width height padding margin gap scale aspect ratio order reverse children',
  Alignment: 'alignment align flex horizontal vertical left center right top bottom stretch space',
  Typography: 'typography font family google fonts size weight line height tracking letter spacing text color',
  'Fill & Border': 'fill background color gradient radial linear image video border radius pill stroke outline',
  Media: 'media crop cut trim image video inset clip-path object-fit cover contain',
  'Shapes & Masks': 'shapes masks clip-path arc diagonal wave blob circle hexagon diamond bevel pen polygon roundness',
  Effects: 'effects drop shadow blur backdrop glass noise grain opacity',
  'Motion & Code': 'motion animation hover fade spring slide float parallax custom css code',
  'Style Reference': 'style reference screenshot image url design.md extract tokens export import json preset',
  Layer: 'layer opacity hide show visibility'
};

function renderDesignSections(st, sections, topCardHtml = '') {
  const q = (st.designFilter || '').trim().toLowerCase();
  const filtered = q
    ? sections.filter(([title]) => {
        const hay = `${title} ${SECTION_KEYWORDS[title] || ''}`.toLowerCase();
        return q.split(/\s+/).every(tok => hay.includes(tok));
      })
    : sections;

  const viewBar = `<div class="ax-dview-bar" style="flex-direction:column;align-items:stretch;gap:6px;padding-top:8px">
    <div style="display:flex;align-items:center;gap:6px">
      <div class="ax-iw" style="flex:1"><span class="ax-iw-ic">⌕</span><input class="ax-i" data-dsearch type="text" placeholder="Search options (shadow, padding, font…)" value="${esc(st.designFilter || '')}"></div>
      <div class="ax-dview-sw">
        <button type="button" class="${st.designView !== 'grid' ? 'act' : ''}" data-dview="list" data-tip="Accordion list view">${icon(LUCIDE.listView)}</button>
        <button type="button" class="${st.designView === 'grid' ? 'act' : ''}" data-dview="grid" data-tip="Compact 2-column grid view">${icon(LUCIDE.gridView)}</button>
      </div>
    </div>
  </div>`;

  if (!filtered.length) {
    return viewBar + topCardHtml + `<div class="ax-empty" style="padding:18px">No options match "<strong>${esc(q)}</strong>".</div>`;
  }

  if (st.designView !== 'grid') {
    return viewBar + topCardHtml + filtered.map(([title, body, extraCls]) => {
      if (q && filtered.length <= 2) {
        const ic = SECTION_ICONS[title] || LUCIDE.sparkles;
        return `<div class="ax-s ax-acc"><button type="button" class="ax-ah" data-acc="${esc(title)}">${icon(ic)}<span>${esc(title)}</span><svg class="ax-ic ax-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${LUCIDE.chevronDown}</svg></button><div class="ax-ab-wrap"><div class="ax-ab-inner"><div class="ax-ab">${body}</div></div></div></div>`;
      }
      return renderAccordion(st, title, body, extraCls || '');
    }).join('');
  }

  const activeSec = filtered.find(([t]) => t === st.activeGridSec) || (q && filtered.length === 1 ? filtered[0] : null);
  const gridTiles = activeSec ? filtered.filter(([t]) => t !== activeSec[0]) : filtered;
  const gridHtml = `<div class="ax-dgrid">${gridTiles
    .map(([title]) => {
      const ic = SECTION_ICONS[title] || LUCIDE.sparkles;
      const shortTitle = title === 'Accessibility (WCAG)' ? 'WCAG A11y' : title === 'Theme (Light / Dark)' ? 'Light / Dark' : title;
      return `<button type="button" class="ax-dtile" data-gsec="${esc(title)}" data-tip="Open ${esc(title)}">${icon(ic)}<span>${esc(shortTitle)}</span></button>`;
    })
    .join('')}</div>`;

  const activeCard = activeSec
    ? `<div class="ax-s ax-acc" style="margin-top:2px">
        <div class="ax-ah" style="cursor:default">
          ${icon(SECTION_ICONS[activeSec[0]] || LUCIDE.sparkles)}
          <span>${esc(activeSec[0])}</span>
          <button type="button" class="ax-b ic" style="padding:3px" data-gsec-close data-tip="Close section">${icon(LUCIDE.x)}</button>
        </div>
        <div class="ax-ab">${activeSec[1]}</div>
      </div>`
    : '';

  return viewBar + topCardHtml + activeCard + gridHtml;
}

function renderStylePresetThumb(p, large = false) {
  const [bg, surf, pri, txt] = p.colors || ['#09090b', '#14141b', '#0d99ff', '#f4f4f5'];
  const radM = (p.md || '').match(/border-radius:\s*([^;\n]+)/i);
  const shM = (p.md || '').match(/box-shadow:\s*([^;\n]+)/i);
  const rad = radM ? radM[1].trim() : '8px';
  const sh = shM ? shM[1].trim() : 'none';
  const pad = large ? '18px' : '7px';
  const cardPad = large ? '14px' : '6px';
  return `<div class="ax-ds-thumb" style="background:${esc(bg)};color:${esc(txt)};${large ? 'height:auto;min-height:170px;padding:' + pad + ';border-radius:12px' : ''}">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:${large ? '12px' : '4px'}">
      <span style="display:inline-block;width:${large ? '46px' : '22px'};height:${large ? '7px' : '4px'};border-radius:999px;background:${esc(txt)};opacity:.85"></span>
      <span style="display:inline-block;width:${large ? '22px' : '12px'};height:${large ? '7px' : '4px'};border-radius:999px;background:${esc(pri)}"></span>
    </div>
    <div style="background:${esc(surf)};border:1px solid ${esc(txt)}22;border-radius:${esc(rad)};box-shadow:${esc(sh)};padding:${cardPad};display:flex;flex-direction:column;gap:${large ? '8px' : '4px'}">
      ${large ? `<div style="font-size:15px;font-weight:700;color:${esc(txt)}">${esc(p.name)}</div>
      <div style="font-size:11.5px;opacity:.72;color:${esc(txt)}">Clean UI hierarchy, surface depth, radius (${esc(rad)}) &amp; palette tokens.</div>` : `
      <span style="display:block;width:72%;height:4px;border-radius:2px;background:${esc(txt)};opacity:.82"></span>
      <span style="display:block;width:48%;height:3px;border-radius:2px;background:${esc(txt)};opacity:.38"></span>`}
      <div style="display:flex;gap:${large ? '8px' : '4px'};margin-top:${large ? '4px' : '1px'}">
        <span style="display:inline-flex;align-items:center;justify-content:center;padding:${large ? '6px 14px' : '0'};${large ? 'font-size:11px;font-weight:700;color:#fff;' : 'width:26px;height:7px;'}border-radius:${esc(rad)};background:${esc(pri)}">${large ? 'Primary CTA' : ''}</span>
        <span style="display:inline-flex;align-items:center;justify-content:center;padding:${large ? '6px 12px' : '0'};${large ? 'font-size:11px;font-weight:600;color:' + esc(txt) + ';' : 'width:20px;height:7px;'}border-radius:${esc(rad)};border:1px solid ${esc(txt)}44">${large ? 'Secondary' : ''}</span>
      </div>
    </div>
  </div>`;
}

export function renderStylePresetModal(p) {
  if (!p) return '';
  return `<div class="ax-ds-mcard" role="dialog" aria-modal="true" aria-label="${esc(p.name)} Preview">
    <div class="ax-row">
      <div><strong style="font-size:14px">${esc(p.name)}</strong><div style="font-size:11px;color:#a1a1aa">${esc(p.tag)}</div></div>
      <button type="button" class="ax-b ic" data-ds-mclose aria-label="Close">${icon(LUCIDE.x)}</button>
    </div>
    ${renderStylePresetThumb(p, true)}
    <div class="ax-row" style="justify-content:flex-start;gap:6px;flex-wrap:wrap">
      ${(p.colors || []).map(c => `<span style="display:inline-flex;align-items:center;gap:4px;font:600 10.5px/1 ui-monospace,monospace;background:#23232a;border:1px solid #32323c;padding:4px 7px;border-radius:6px"><i style="width:10px;height:10px;border-radius:3px;background:${esc(c)};display:inline-block;border:1px solid rgba(255,255,255,.2)"></i>${esc(c)}</span>`).join('')}
    </div>
    <div class="ax-row">
      <button type="button" class="ax-b" data-ds-mclose>Close</button>
      <button type="button" class="ax-b pri" data-ds-mapply="${esc(p.id)}">${icon(LUCIDE.check)}Apply ${esc(p.name)}</button>
    </div>
  </div>`;
}

function renderSimpleModeView(api) {
  const { st } = api;
  const s = st.simple;
  const brandSwatches = ['#0d99ff', '#2563eb', '#7c3aed', '#10b981', '#f97316', '#e11d48', '#18181b', '#eab308'];
  const radHints = {
    sharp: 'Buttons 2px · Cards 4px · Media 2px',
    balanced: 'Buttons 8px · Cards 14px · Media 10px',
    soft: 'Buttons 12px · Cards 20px · Media 14px',
    pill: 'Buttons Pill (999px) · Cards 26px · Media 18px'
  };
  const fontOpts = [{ value: '', label: 'Original site font', icon: LUCIDE.type }, ...FONTS.map(([n, v]) => ({ value: v, label: n, icon: LUCIDE.type, style: `font-family:${v}` }))];
  const themeState = !st.darkMode ? 'orig' : (st.themeTarget === 'light' ? 'light' : 'dark');

  return `<div class="ax-simple-wrap">
    <div class="ax-simple-card">
      <h4><span>Quick Style Presets</span><em>1-click</em></h4>
      <div class="ax-dsgrid">
        ${DESIGN_STYLE_PRESETS.map(p => {
          const isAct = (st.designMdApplied?.raw || '').includes(`# ${p.name}`);
          return `<div class="ax-dscard${isAct ? ' act' : ''}" data-dstyle="${esc(p.id)}" role="button" tabindex="0">
            <div style="position:relative">
              ${renderStylePresetThumb(p, false)}
              <button type="button" class="ax-ds-zoom" data-ds-preview="${esc(p.id)}" data-tip="Preview larger">${icon(LUCIDE.maximize)}</button>
            </div>
            <div class="ax-dsdots">${p.colors.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</div>
            <strong>${esc(p.name)}</strong>
            <span>${esc(p.tag)}</span>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="ax-simple-card">
      <h4><span>Brand Color</span><em>${s.brandColor || 'Default'}</em></h4>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
        ${brandSwatches.map(hex => `<button type="button" class="ax-c${s.brandColor === hex ? ' act' : ''}" style="width:24px;height:24px;cursor:pointer;background:${hex}" data-sm-col="${hex}" data-tip="Apply ${hex} across all buttons & accents"></button>`).join('')}
      </div>
    </div>

    <div class="ax-simple-card">
      <h4><span>Appearance</span><em>${themeState === 'orig' ? 'Original' : themeState === 'light' ? 'Light' : 'Dark'}</em></h4>
      <div class="ax-seg">
        <button type="button" class="ax-b${themeState === 'orig' ? ' act' : ''}" data-sm-theme="orig">Original</button>
        <button type="button" class="ax-b${themeState === 'light' ? ' act' : ''}" data-sm-theme="light">${icon(LUCIDE.sun)}Light</button>
        <button type="button" class="ax-b${themeState === 'dark' ? ' act' : ''}" data-sm-theme="dark">${icon(LUCIDE.moon)}Dark</button>
      </div>
    </div>

    <div class="ax-simple-card">
      <h4><span>Smart Corners (Radius)</span><em>${s.radius || 'Original'}</em></h4>
      <div class="ax-seg-sm">
        ${[['sharp', 'Sharp'], ['balanced', 'Balanced'], ['soft', 'Soft'], ['pill', 'Pill']].map(([k, lbl]) => `<button type="button" class="ax-b${s.radius === k ? ' act' : ''}" data-sm-rad="${k}">${lbl}</button>`).join('')}
      </div>
      <div class="ax-hint">${s.radius ? radHints[s.radius] : 'Optically harmonizes Buttons, Inputs, Cards & Media automatically.'}</div>
    </div>

    <div class="ax-simple-card">
      <h4><span>Typography</span><em>Global</em></h4>
      ${renderDropdown(st.openDropdown, 'simpleFont', s.font || '', fontOpts, { placeholder: 'Original site font' })}
      <label class="ax-f" style="margin-top:4px">
        <div class="ax-row"><span>Headings (H1–H3)</span><span data-sm-hlbl style="color:#7dd3fc">${s.headingScale}%</span></div>
        <input class="ax-i" type="range" min="75" max="135" step="5" value="${s.headingScale}" data-sm-hscale>
      </label>
      <label class="ax-f">
        <div class="ax-row"><span>Body &amp; Subtext</span><span data-sm-blbl style="color:#7dd3fc">${s.bodyScale}%</span></div>
        <input class="ax-i" type="range" min="80" max="125" step="5" value="${s.bodyScale}" data-sm-bscale>
      </label>
    </div>

    <div class="ax-simple-card">
      <h4><span>Site Spacing &amp; Density</span><em>${s.density || 'Default'}</em></h4>
      <div class="ax-seg">
        ${[['compact', 'Compact'], ['normal', 'Balanced'], ['airy', 'Airy']].map(([k, lbl]) => `<button type="button" class="ax-b${s.density === k ? ' act' : ''}" data-sm-den="${k}">${lbl}</button>`).join('')}
      </div>
    </div>

    ${api.hasSimpleChanges() || st.designMdApplied ? `<button type="button" class="ax-b danger ax-wide" style="margin-top:0" data-sm-reset>${icon(LUCIDE.reset)}Reset Swift Styles</button>` : ''}
  </div>`;
}

export function renderPanel(pan, api) {
  const { st, siblings } = api;
  if (!st.on || st.suppressRender) return;
  const scrollTop = pan.scrollTop;

  const isSimple = st.uiMode === 'simple';
  const header = `<div class="ax-hd">
    <span class="ax-grip" data-pan-grip data-tip="Drag inspector panel">${icon(LUCIDE.grip)}</span>
    <div class="ax-tabs">
      <button type="button" class="${isSimple ? 'act' : ''}" data-uimode="simple" data-tip="Swift Mode — Fast global styling (colors, radius, fonts & spacing) for rapid iteration">${icon(LUCIDE.wand)}Swift</button>
      <button type="button" class="${!isSimple ? 'act' : ''}" data-uimode="pro" data-tip="Master Mode — Full Designer inspector with element-level CSS, Blocks, Layers & Masks">${icon(LUCIDE.palette)}Master</button>
    </div>
    <div style="display:flex;align-items:center;gap:3px;flex:none">
      <button type="button" class="ax-b ic" data-act="hidepan" data-tip="Close inspector panel">${icon(LUCIDE.x)}</button>
    </div>
  </div>`;

  if (isSimple) {
    pan.innerHTML = header + renderSimpleModeView(api);
    pan.scrollTop = scrollTop;
    return;
  }

  const modeSw = `<div class="ax-mode-sw">
    <button type="button" class="${st.panelTab === 'design' ? 'act' : ''}" data-ptab="design">${icon(LUCIDE.palette)}Design</button>
    <button type="button" class="${st.panelTab === 'blocks' ? 'act' : ''}" data-ptab="blocks">${icon(LUCIDE.blocks)}Blocks</button>
    <button type="button" class="${st.panelTab === 'layers' ? 'act' : ''}" data-ptab="layers">${icon(LUCIDE.layers)}Layers</button>
  </div>`;

  if (st.panelTab === 'blocks') {
    pan.innerHTML = header + modeSw + renderBlocksView(st);
    pan.scrollTop = scrollTop;
    return;
  }

  if (st.panelTab === 'layers') {
    pan.innerHTML = header + modeSw + renderLayersView(st);
    if (st._scrollLayerToSel && st.sel) {
      st._scrollLayerToSel = false;
      let actRow = pan.querySelector('.ax-lrow.act');
      if (!actRow && st.layerFilter) {
        st.layerFilter = '';
        pan.innerHTML = header + modeSw + renderLayersView(st);
        actRow = pan.querySelector('.ax-lrow.act');
      }
      if (actRow) {
        actRow.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
    }
    pan.scrollTop = scrollTop;
    return;
  }

  if (!st.sel || !document.contains(st.sel)) {
    const activeShapes = st.shapes.filter(s => s.active);
    const shapesList = activeShapes.length
      ? `<div class="ax-s" style="text-align:left;border-top:1px solid #27272a"><strong style="font-size:11px;color:#a1a1aa">DRAWN SHAPES (${activeShapes.length})</strong>${activeShapes
          .map(
            (sh, idx) => `<div class="ax-shitem"><span>#${idx + 1} ${esc(sh.kind)}${sh.label ? ' · ' + esc(sh.label) : ''}</span><button type="button" class="ax-badge ${esc(sh.role)}" data-shrole="${esc(sh.id)}" data-tip="Toggle Guide / Real">${sh.role === 'real' ? 'Real' : 'Guide'}</button><button type="button" class="ax-b ic danger" style="padding:4px" data-shrm="${esc(sh.id)}" data-tip="Remove shape">${icon(LUCIDE.trash)}</button></div>`
          )
          .join('')}</div>`
      : '';
    pan.innerHTML =
      header +
      modeSw +
      renderDesignSections(st, [
        ['Accessibility (WCAG)', renderA11yBody(api), 'ax-a11y-sticky'],
        ['Design Styles', renderDesignStylesBody(st)],
        ['Layout Grid', renderGridBody(st)],
        ['Theme (Light / Dark)', renderThemeBody(st)]
      ]) +
      `<div class="ax-empty">
        <svg class="ax-art" viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <rect x="34" y="26" width="92" height="62" rx="10" stroke="#52525b" stroke-width="1.5" stroke-dasharray="4 4"/>
          <rect x="34" y="26" width="92" height="62" rx="10" fill="#27272a" opacity=".55"/>
          <path d="M48 44h44M48 56h28" stroke="#52525b" stroke-width="3" stroke-linecap="round"/>
          <rect x="30" y="22" width="8" height="8" rx="2" fill="#18181b" stroke="#0d99ff" stroke-width="1.5"/>
          <rect x="122" y="22" width="8" height="8" rx="2" fill="#18181b" stroke="#0d99ff" stroke-width="1.5"/>
          <rect x="30" y="84" width="8" height="8" rx="2" fill="#18181b" stroke="#0d99ff" stroke-width="1.5"/>
          <rect x="122" y="84" width="8" height="8" rx="2" fill="#18181b" stroke="#0d99ff" stroke-width="1.5"/>
          <path d="M100 62l24 11-10 3-4 10z" fill="#0d99ff" stroke="#18181b" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>
        <strong>No element selected</strong>
        Click any element or open <strong>Blocks</strong> / <strong>Layers</strong>.<br><br>
        <kbd>V</kbd> select · <kbd>T</kbd> text · <kbd>C</kbd> pin<br>
        <kbd>Z</kbd> zone · <kbd>S</kbd> shapes · <kbd>G</kbd> grid<br>
        <kbd>D</kbd> dark mode · <kbd>P</kbd> preview · <kbd>H</kbd> hide box
      </div>` +
      shapesList;
    return;
  }

  const sel = st.sel;
  const cs = getComputedStyle(sel);
  const r = sel.getBoundingClientRect();
  const diffs = st.activeState === 'default' ? (st.styleDiffs.get(sel) || {}) : (st.stateDiffs.get(sel)?.[st.activeState] || {});
  const weight = cs.fontWeight >= 700 ? '700' : cs.fontWeight >= 600 ? '600' : cs.fontWeight >= 500 ? '500' : '400';
  const isFlexGrid = /flex|grid/.test(cs.display);

  // Layout
  const sibs = siblings(sel);
  const sibIdx = sibs.indexOf(sel);
  const parCs = sel.parentElement ? getComputedStyle(sel.parentElement) : null;
  const isHoriz =
    parCs &&
    ((/flex/.test(parCs.display) && /^row/.test(parCs.flexDirection)) ||
      (/grid/.test(parCs.display) && parCs.gridTemplateColumns.split(' ').length > 1));
  const kidCount = [...sel.children].filter(c => !c.closest?.('#apexui-host,[data-apexui]') && !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)).length;

  const isColDir = /flex/.test(cs.display) && /^column/.test(cs.flexDirection);
  const alignRow = (label, prop, names) => {
    const norm = v => ({ start: 'flex-start', end: 'flex-end', normal: prop === 'alignItems' ? 'stretch' : 'flex-start', 'flex-start': 'flex-start', 'flex-end': 'flex-end' }[v] || v);
    const cur = norm(cs[prop]);
    const opts = [[names[0], 'flex-start'], [names[1], 'center'], [names[2], 'flex-end'], prop === 'justifyContent' ? ['Space', 'space-between'] : ['Stretch', 'stretch']];
    return `<div class="ax-f"><span>${esc(label)}</span><div class="ax-seg-sm">${opts.map(([n, v]) => `<button type="button" class="ax-b${cur === v ? ' act' : ''}" data-p="${prop}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
  };
  const alignHtml = `
    <div class="ax-mvh" style="margin-top:0">
      <span>Align content inside</span>
      <span>${isFlexGrid ? (isColDir ? 'flex · column' : 'flex · row') : 'auto-flex on click'}</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${alignRow('Horizontal', isColDir ? 'alignItems' : 'justifyContent', ['Left', 'Center', 'Right'])}
      ${alignRow('Vertical', isColDir ? 'justifyContent' : 'alignItems', ['Top', 'Center', 'Bottom'])}
    </div>`;

  const spField = (glyph, prop, val, hlKey, tip, isDirty) =>
    `<div class="ax-iw" data-tip="${esc(tip)}"><span class="ax-iw-ic">${glyph}</span><input class="ax-i ax-scrub${isDirty ? ' ax-dirty' : ''}" data-p="${prop}" data-sp-hl="${hlKey}" type="text" value="${esc(val)}"></div>`;

  const layoutHtml = `
    <div class="ax-g">
      ${field('Width', 'width', Math.round(r.width) + 'px', 'text', true, !!diffs.width)}
      ${field('Height', 'height', Math.round(r.height) + 'px', 'text', true, !!diffs.height)}
    </div>
    <div class="ax-f" style="margin-top:8px">
      <span>Padding (T · R · B · L)</span>
      <div class="ax-sp4">
        ${spField('↑', 'paddingTop', cs.paddingTop, 'padding-top', 'Padding Top (drag up/down)', !!diffs.paddingTop || !!diffs.padding)}
        ${spField('→', 'paddingRight', cs.paddingRight, 'padding-right', 'Padding Right (drag up/down)', !!diffs.paddingRight || !!diffs.padding)}
        ${spField('↓', 'paddingBottom', cs.paddingBottom, 'padding-bottom', 'Padding Bottom (drag up/down)', !!diffs.paddingBottom || !!diffs.padding)}
        ${spField('←', 'paddingLeft', cs.paddingLeft, 'padding-left', 'Padding Left (drag up/down)', !!diffs.paddingLeft || !!diffs.padding)}
      </div>
    </div>
    <div class="ax-f" style="margin-top:8px">
      <span>Margin (T · R · B · L)</span>
      <div class="ax-sp4">
        ${spField('↑', 'marginTop', cs.marginTop, 'margin-top', 'Margin Top (drag up/down)', !!diffs.marginTop || !!diffs.margin)}
        ${spField('→', 'marginRight', cs.marginRight, 'margin-right', 'Margin Right (drag up/down)', !!diffs.marginRight || !!diffs.margin)}
        ${spField('↓', 'marginBottom', cs.marginBottom, 'margin-bottom', 'Margin Bottom (drag up/down)', !!diffs.marginBottom || !!diffs.margin)}
        ${spField('←', 'marginLeft', cs.marginLeft, 'margin-left', 'Margin Left (drag up/down)', !!diffs.marginLeft || !!diffs.margin)}
      </div>
    </div>
    <div class="ax-g" style="margin-top:8px">
      ${isFlexGrid ? field('Gap', 'gap', cs.gap, 'text', true, !!diffs.gap) : ''}
      ${field('Scale (%)', 'scale', cs.scale === 'none' ? 100 : Math.round(parseFloat(cs.scale) * 100), 'number', true, !!diffs.scale)}
    </div>
    <div style="margin-top:8px">${toggleSwitch('Lock aspect ratio', 'data-lock', st.lock)}</div>
    <div class="ax-mvh"><span>Order in parent</span><span>${sibIdx + 1}/${sibs.length}</span></div>
    <div class="ax-seg">
      <button type="button" class="ax-b" data-mv="-1" ${sibIdx < 1 ? 'disabled' : ''} data-tip="Move before (Alt+${isHoriz ? '←' : '↑'})">${isHoriz ? '←' : '↑'} Before</button>
      <button type="button" class="ax-b" data-mv="1" ${sibIdx >= sibs.length - 1 ? 'disabled' : ''} data-tip="Move after (Alt+${isHoriz ? '→' : '↓'})">After ${isHoriz ? '→' : '↓'}</button>
    </div>
    <button type="button" class="ax-b ax-wide" data-mvf ${kidCount < 2 ? 'disabled' : ''}>${icon(LUCIDE.swap)}Reverse ${kidCount} children</button>
  `;

  // Typography
  const ff = cs.fontFamily.replace(/["']/g, '');
  const activeFont = FONTS.find(([, v]) => ff.startsWith(v.replace(/["']/g, '').split(',')[0]))?.[1] || FONTS[0][1];
  const fontOpts = FONTS.map(([n, v]) => ({ value: v, label: n, icon: LUCIDE.type, style: `font-family:${v}` }));
  const textStyleOpts = [
    { value: 'h1', label: 'Heading H1 · 48px', icon: LUCIDE.type },
    { value: 'h2', label: 'Heading H2 · 28px', icon: LUCIDE.type },
    { value: 'h3', label: 'Heading H3 · 18px', icon: LUCIDE.type },
    { value: 'body', label: 'Body · 16px', icon: LUCIDE.type },
    { value: 'small', label: 'Small · 14px', icon: LUCIDE.type },
    { value: 'cap', label: 'Caption · 12px', icon: LUCIDE.type }
  ];
  const weightOpts = [
    { value: '400', label: 'Regular', icon: LUCIDE.type, style: 'font-weight:400' },
    { value: '500', label: 'Medium', icon: LUCIDE.type, style: 'font-weight:500' },
    { value: '600', label: 'Semibold', icon: LUCIDE.type, style: 'font-weight:600' },
    { value: '700', label: 'Bold', icon: LUCIDE.type, style: 'font-weight:700' }
  ];

  const typoHtml = `
    <div class="ax-f" style="margin-bottom:8px"><span>Font Family</span>${renderDropdown(st.openDropdown, 'fontFamily', activeFont, fontOpts, { dirty: !!diffs.fontFamily })}</div>
    <div class="ax-f" style="margin-bottom:8px"><span>Text Style</span>${renderDropdown(st.openDropdown, 'textStyle', '', textStyleOpts, { placeholder: 'Custom preset…' })}</div>
    <div class="ax-g">
      ${field('Size (px)', 'fontSize', parseInt(cs.fontSize, 10) || 16, 'number', true, !!diffs.fontSize)}
      ${field('Line Height', 'lineHeight', cs.lineHeight === 'normal' ? '1.4' : cs.lineHeight, 'text', true, !!diffs.lineHeight)}
      ${field('Tracking', 'letterSpacing', cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing, 'text', true, !!diffs.letterSpacing)}
      <div class="ax-f"><span>Weight</span>${renderDropdown(st.openDropdown, 'fontWeight', weight, weightOpts, { dirty: !!diffs.fontWeight })}</div>
    </div>
    <div class="ax-seg" style="margin:8px 0">
      ${['left', 'center', 'right'].map(a => `<button type="button" class="ax-b${cs.textAlign === a ? ' act' : ''}" data-p="textAlign" data-v="${a}">${{ left: 'Left', center: 'Center', right: 'Right' }[a]}</button>`).join('')}
    </div>
    ${renderColorGroup(api, 'color', 'Text Color')}
  `;

  // Fill & Border
  const rawRad = sel.style.borderRadius || cs.borderRadius || '0px';
  const radUnit = rawRad.includes('%') ? '%' : st.radiusUnit || 'px';
  const radNum = Math.max(0, Math.round(parseFloat(rawRad) || 0));
  const radMax = radUnit === '%' ? 50 : 128;
  const radSliderVal = Math.min(radMax, radNum);
  const bPos = st.borderPos.get(sel) || (cs.outlineStyle !== 'none' && cs.borderTopStyle === 'none' ? 'outside' : 'center');
  const bStyleVal = bPos === 'outside' ? (cs.outlineStyle || 'solid') : (cs.borderTopStyle || 'none');
  const bWidthVal = bPos === 'outside' ? (parseInt(cs.outlineWidth, 10) || 0) : (parseInt(cs.borderTopWidth, 10) || 0);
  const borderStyleOpts = [
    { value: 'none', label: 'None', icon: LUCIDE.bNone },
    { value: 'solid', label: 'Solid', icon: LUCIDE.bSolid },
    { value: 'dashed', label: 'Dashed', icon: LUCIDE.bDashed },
    { value: 'dotted', label: 'Dotted', icon: LUCIDE.bDotted }
  ];

  const fillHtml = `
    <div class="ax-seg" style="margin-bottom:8px">
      <button type="button" class="ax-b${st.fillTab !== 'border' ? ' act' : ''}" data-ftab="fill">Fill</button>
      <button type="button" class="ax-b${st.fillTab === 'border' ? ' act' : ''}" data-ftab="border">Border</button>
    </div>
    ${st.fillTab !== 'border' ? `
      ${renderColorGroup(api, 'backgroundColor', 'Background Fill')}
      <div class="ax-f" style="margin-top:10px">
        <div class="ax-row"><span>Border Radius</span><span data-rad-lbl style="color:#7dd3fc;font-weight:600">${radNum}${radUnit}</span></div>
        <div class="ax-radrow" style="margin-top:3px">
          <div class="ax-iw" style="flex:1"><span class="ax-iw-ic">╭</span><input class="ax-i ax-scrub${diffs.borderRadius ? ' ax-dirty' : ''}" data-rad-num type="number" min="0" max="${radUnit === '%' ? 50 : 9999}" value="${radNum}"></div>
          <div class="ax-unit">
            <button type="button" class="${radUnit === 'px' ? 'act' : ''}" data-rad-unit="px">px</button>
            <button type="button" class="${radUnit === '%' ? 'act' : ''}" data-rad-unit="%">%</button>
          </div>
          ${radUnit === 'px' ? `<button type="button" class="ax-b${radNum >= 999 ? ' act' : ''}" style="background:${radNum >= 999 ? '#0d99ff' : '#27272a'};border-color:#3f3f46;padding:5px 7px;font-size:10.5px" data-rad-pill data-tip="Set 9999px pill radius">Pill</button>` : ''}
        </div>
        <input class="ax-i" type="range" min="0" max="${radMax}" value="${radSliderVal}" data-rad-slider style="margin-top:4px">
      </div>
    ` : `
      <div class="ax-g">
        ${field('Border (px)', 'borderWidth', bWidthVal, 'number', true, !!diffs.borderWidth || !!diffs.outline)}
        <div class="ax-f"><span>Border Style</span>${renderDropdown(st.openDropdown, 'borderStyle', bStyleVal, borderStyleOpts, { dirty: !!diffs.borderStyle || !!diffs.outline })}</div>
      </div>
      <div class="ax-f" style="margin-top:8px">
        <span>Border Position</span>
        <div class="ax-seg">
          ${[
            ['inside', 'Inside', 'Border inside box (border-box)'],
            ['center', 'Center', 'Standard centered border'],
            ['outside', 'Outside', 'Outer stroke (zero layout shift)']
          ]
            .map(([k, lbl, tip]) => `<button type="button" class="ax-b${bPos === k ? ' act' : ''}" data-bpos="${k}" data-tip="${tip}">${lbl}</button>`)
            .join('')}
        </div>
      </div>
      ${renderColorGroup(api, 'borderColor', 'Border Color')}
    `}
  `;

  // Shapes & Masks
  const curMask = st.masks.get(sel);
  const depth = curMask ? curMask.depth : st.maskDepth;
  const curRound = curMask ? (curMask.round || 0) : 0;
  const canRound = !!(curMask && (curMask.rawClip || curMask.clipPath || '').startsWith('polygon('));
  const activeShapes = st.shapes.filter(s => s.active);
  const allMasks = [
    ...MASK_PRESETS,
    ...st.customShapes.map(csItem => ({
      id: csItem.id,
      group: 'custom',
      name: csItem.name,
      roundable: true,
      svg: csItem.svg || '<polygon points="4,4 24,4 20,16 8,16" fill="currentColor" opacity=".82"/>',
      clipPath: csItem.clipPath
    }))
  ];
  const favItems = st.favMasks.map(id => allMasks.find(m => m.id === id)).filter(Boolean);
  const maskBtnHtml = m => {
    const isFav = st.favMasks.includes(m.id);
    const isAct = curMask?.preset === m.id;
    return `<div class="ax-mbtn${isAct ? ' act' : ''}" data-mask="${esc(m.id)}" role="button" tabindex="0" data-tip="${isAct ? 'Click again to remove mask' : 'Apply ' + esc(m.name) + ' mask'}">
      <button type="button" class="ax-fav${isFav ? ' on' : ''}" data-fav-mask="${esc(m.id)}" data-tip="${isFav ? 'Unpin favorite' : 'Pin favorite (max 5)'}">${icon(LUCIDE.star)}</button>
      <svg class="ax-msvg" viewBox="0 0 28 20">${m.svg}</svg>
      <span>${esc(m.name)}</span>
    </div>`;
  };

  const mediaHtml = `
    <div class="ax-hint" style="margin-bottom:6px">Crop / trim edges of any <code>&lt;img&gt;</code>, <code>&lt;video&gt;</code>, or box via <code>clip-path: inset()</code>.</div>
    ${(() => {
      const im = (cs.clipPath || '').match(/inset\(([\d.]+)%\s+([\d.]+)%\s+([\d.]+)%\s+([\d.]+)%/);
      const ct = im ? Math.round(+im[1]) : 0, cr = im ? Math.round(+im[2]) : 0, cb = im ? Math.round(+im[3]) : 0, cl = im ? Math.round(+im[4]) : 0;
      const row = (lbl, k, v) => `<label class="ax-f"><div class="ax-row"><span>${lbl}</span><span style="color:#7dd3fc">${v}%</span></div><input class="ax-i" type="range" min="0" max="45" value="${v}" data-crop="${k}"></label>`;
      return `<div class="ax-g" style="gap:6px">${row('Top', 't', ct)}${row('Right', 'r', cr)}${row('Bottom', 'b', cb)}${row('Left', 'l', cl)}</div>` +
        (im ? `<button type="button" class="ax-b danger ax-wide" style="margin-top:8px;padding:5px 8px;font-size:11px" data-crop-reset>${icon(LUCIDE.trash)}Reset Crop</button>` : '');
    })()}
    ${/^(IMG|VIDEO)$/.test(sel.tagName) ? `
    <div class="ax-f" style="margin-top:8px">
      <span>Object Fit</span>
      <div class="ax-seg-sm">
        ${[['cover', 'Cover'], ['contain', 'Contain'], ['fill', 'Fill']].map(([v, l]) => `<button type="button" class="ax-b${cs.objectFit === v ? ' act' : ''}" data-p="objectFit" data-v="${v}">${l}</button>`).join('')}
      </div>
    </div>` : ''}
  `;

  const isPenActive = st.mode === 'pen';
  const shapesHtml = `
    ${favItems.length ? `<div class="ax-row"><span class="ax-f">Favorites (${favItems.length}/5)</span></div><div class="ax-mgrid">${favItems.map(maskBtnHtml).join('')}</div>` : ''}
    <div class="ax-f" style="margin-top:${favItems.length ? '10px' : '0'}">Section masks (responsive %)</div>
    <div class="ax-mgrid">${MASK_PRESETS.filter(m => m.group === 'section').map(maskBtnHtml).join('')}</div>
    <div class="ax-f" style="margin-top:10px">Media / Card masks</div>
    <div class="ax-mgrid">${MASK_PRESETS.filter(m => m.group === 'media').map(maskBtnHtml).join('')}</div>
    ${st.customShapes.length ? `<div class="ax-f" style="margin-top:10px">Saved Pen Shapes (right-click delete)</div><div class="ax-mgrid">${allMasks.filter(m => m.group === 'custom').map(maskBtnHtml).join('')}</div>` : ''}
    ${curMask && curMask.preset !== 'custom-pen' && !String(curMask.preset).startsWith('custom-') ? `<div class="ax-f" style="margin-top:10px"><div class="ax-row"><span>Depth / Curve</span><span data-mdepth-lbl style="color:#7dd3fc;font-weight:600">${depth}%</span></div><input class="ax-i" type="range" min="2" max="45" value="${depth}" data-mdepth></div>` : ''}
    ${canRound ? `<div class="ax-f" style="margin-top:8px"><div class="ax-row"><span>Corner Roundness</span><span data-mround-lbl style="color:#7dd3fc;font-weight:600">${curRound}%</span></div><input class="ax-i" type="range" min="0" max="48" value="${curRound}" data-mround></div>` : ''}
    <div class="ax-refbox" style="margin-top:10px">
      <div class="ax-row">
        <strong style="font-size:11.5px;color:#f4f4f5;display:inline-flex;align-items:center;gap:5px">${icon(LUCIDE.penTool)}Pen Polygon (%)</strong>
        <button type="button" class="ax-b ${isPenActive ? 'danger' : 'pri'}" style="padding:4px 8px;font-size:11px" data-pen-toggle>${isPenActive ? `${icon(LUCIDE.x)}Stop (${st.penPoints.length})` : `${icon(LUCIDE.penTool)}Draw Shape`}</button>
      </div>
      ${isPenActive ? `<div class="ax-hint">Click points on any element (live trace + 5% snap). Click the 1st green point or press <kbd>Enter</kbd> to apply.</div>` : `<div class="ax-hint">Trace a custom responsive <code>clip-path: polygon()</code> point by point and save it.</div>`}
      ${curMask && curMask.preset === 'custom-pen' ? `<div class="ax-row"><input class="ax-i" data-pen-name placeholder="Name custom shape…"><button type="button" class="ax-b pri" data-pen-save>Save</button></div>` : ''}
    </div>
    ${curMask ? `<button type="button" class="ax-b danger ax-wide" data-mask-clear>${icon(LUCIDE.trash)}Remove Mask</button>` : ''}
    ${activeShapes.length ? `<div class="ax-mvh" style="margin-top:12px"><span>Drawn overlays (${activeShapes.length})</span><span>Guide / Real</span></div>${activeShapes.map((sh, i) => `<div class="ax-shitem"><span>#${i + 1} ${esc(sh.kind)}${sh.label ? ' · ' + esc(sh.label) : ''}</span><button type="button" class="ax-badge ${esc(sh.role)}" data-shrole="${esc(sh.id)}" data-tip="Toggle Guide / Real">${sh.role === 'real' ? 'Real' : 'Guide'}</button><button type="button" class="ax-b ic danger" style="padding:4px" data-shrm="${esc(sh.id)}" data-tip="Remove shape">${icon(LUCIDE.trash)}</button></div>`).join('')}` : ''}
  `;

  // Effects (collapsible sub-accordions + shared Floating Color Studio for Drop Shadow)
  const hasSh = cs.boxShadow !== 'none';
  const bl = parseFloat((cs.filter.match(/blur\(([\d.]+)/) || [0, 0])[1]);
  const bb = parseFloat(((cs.backdropFilter || '').match(/blur\(([\d.]+)/) || [0, 0])[1]);
  const nz = /feTurbulence/.test(sel.style.backgroundImage);
  const sd = parseShadow(cs.boxShadow);
  const fxOpts = [
    ...(hasSh ? [] : [{ value: 'sh', label: 'Drop Shadow', icon: LUCIDE.shadow }]),
    ...(bl ? [] : [{ value: 'bl', label: 'Layer Blur', icon: LUCIDE.blur }]),
    ...(bb ? [] : [{ value: 'bb', label: 'Backdrop Blur', icon: LUCIDE.glass }]),
    ...(nz ? [] : [{ value: 'nz', label: 'SVG Noise', icon: LUCIDE.grain }])
  ];
  const shTokens = [
    ...readRootTokens(),
    ...st.customColors.filter(c => !c.g && !/^linear-|^radial-|^conic-/i.test(c.v || '')).map(c => [c.n, c.v])
  ];
  const shOpen = st.cpop && st.cpop.prop === 'shadowColor';
  const shExpanded = st.cgx.has('shadowColor');
  const shShown = shExpanded ? [] : shTokens.slice(0, 4);
  const shColorHtml = `
    <div class="ax-cg" style="margin-top:8px">
      <div class="ax-ch"><span>Shadow Color</span><em>${esc(sd.c)} · ${Math.round(sd.o * 100)}%</em></div>
      <div class="ax-cr">
        <button type="button" class="ax-cur${shOpen ? ' act' : ''}" style="background:${esc(sd.c)}" data-cpop-open="shadowColor" data-tip="Open Floating Color Studio (outside panel)"></button>
        <div class="ax-chips">
          ${shShown.map(([k, v]) => `<button type="button" class="ax-c${normalizeColor(v) === normalizeColor(sd.c) ? ' act' : ''}" data-tip="${esc(k)}: ${esc(v)}" data-ssw="${esc(normalizeColor(v))}" style="background:${esc(v)}"></button>`).join('')}
        </div>
        <button type="button" class="ax-cb pl" data-cadd="shadowColor" data-tip="Pick & save custom shadow color">${PL}</button>
        ${shTokens.length > 4 ? `<button type="button" class="ax-cb${shExpanded ? ' open' : ''}" data-cx="shadowColor" data-tip="${shExpanded ? 'Collapse palette' : 'Show all colors'}">${CH}</button>` : ''}
      </div>
      ${shExpanded ? `<div class="ax-cgrid">${shTokens.map(([k, v]) => `<button type="button" class="ax-c${normalizeColor(v) === normalizeColor(sd.c) ? ' act' : ''}" data-tip="${esc(k)}: ${esc(v)}" data-ssw="${esc(normalizeColor(v))}" style="background:${esc(v)}"></button>`).join('')}</div>` : ''}
    </div>
  `;
  const fxCard = (title, key, summary, body) => {
    const isOpen = st.fxOpen.has(key);
    return `<div class="ax-fx${isOpen ? '' : ' shut'}">
      <div class="ax-fx-hd" data-fx-tog="${esc(key)}">
        <strong>${esc(title)}${!isOpen && summary ? `<span style="color:#71717a;font-weight:400;font-size:10.5px;margin-left:5px">${esc(summary)}</span>` : ''}</strong>
        <div class="ax-fx-act">
          <button type="button" class="ax-b ic danger" style="padding:3px" data-rm="${esc(key)}" data-tip="Remove ${esc(title)}">${icon(LUCIDE.trash)}</button>
          <span class="ax-fx-chev">${icon(LUCIDE.chevronDown)}</span>
        </div>
      </div>
      <div class="ax-fx-bd">
        ${body}
        <div class="ax-row" style="margin-top:10px;padding-top:8px;border-top:1px solid #32323a">
          <button type="button" class="ax-b danger" style="padding:4px 8px;font-size:11px" data-rm="${esc(key)}">${icon(LUCIDE.trash)}Remove</button>
          <button type="button" class="ax-b pri" style="padding:4px 10px;font-size:11px" data-fx-done="${esc(key)}" data-tip="Validate & collapse this effect">${icon(LUCIDE.check)}Done</button>
        </div>
      </div>
    </div>`;
  };
  const shGlyphs = ['X', 'Y', '◎', '↔'];

  const effectsHtml = `
    <div class="ax-row">
      <span style="color:#a1a1aa;font-size:11px">Add effect</span>
      ${fxOpts.length ? renderDropdown(st.openDropdown, 'addfx', '', fxOpts, { placeholder: 'Add effect…', compact: true }) : '<span style="font-size:11px;color:#71717a">All active</span>'}
    </div>
    ${hasSh ? fxCard('Drop Shadow', 'sh', `${sd.x} ${sd.y} ${sd.b}px`, `
      <div class="ax-g3">${['x', 'y', 'b', 's'].map((k, n) => `<label class="ax-f">${['X', 'Y', 'Blur', 'Spread'][n]}<div class="ax-iw"><span class="ax-iw-ic">${shGlyphs[n]}</span><input class="ax-i ax-scrub" data-sh="${k}" type="number" value="${sd[k]}"></div></label>`).join('')}</div>
      <input type="hidden" data-sh="c" value="${esc(sd.c)}">
      ${shColorHtml}
      <label class="ax-f" style="margin-top:8px">
        <div class="ax-row"><span>Opacity</span><span data-sho-lbl style="color:#7dd3fc">${Math.round(sd.o * 100)}%</span></div>
        <input class="ax-i" data-sh="o" type="range" min="0" max="1" step="0.02" value="${sd.o}">
      </label>
    `) : ''}
    ${bl ? fxCard('Layer Blur', 'bl', `${bl}px`, `<label class="ax-f">Blur (px)<div class="ax-iw"><span class="ax-iw-ic">◎</span><input class="ax-i ax-scrub" data-fx="filter" type="number" min="0" value="${bl}"></div></label>`) : ''}
    ${bb ? fxCard('Backdrop Blur', 'bb', `${bb}px`, `<label class="ax-f">Blur (px)<div class="ax-iw"><span class="ax-iw-ic">◎</span><input class="ax-i ax-scrub" data-fx="backdropFilter" type="number" min="0" value="${bb}"></div></label>`) : ''}
    ${nz ? fxCard('SVG Noise', 'nz', 'Active', '<span style="color:#a1a1aa;font-size:11px">Subtle SVG grain overlay active on this element.</span>') : ''}
    <div class="ax-refbox" style="margin-top:8px">
      <div class="ax-row">
        <strong style="font-size:11.5px;color:#f4f4f5">Edge Fade (Transparent)</strong>
        ${sel.style.maskImage ? `<button type="button" class="ax-b danger" style="padding:2px 6px;font-size:10px" data-efade="none">Reset</button>` : ''}
      </div>
      <div class="ax-seg-sm" style="margin-top:6px;flex-wrap:wrap">
        ${[['bottom', 'Bottom'], ['top', 'Top'], ['tb', 'Top+Bot'], ['lr', 'L+R'], ['rad', 'Vignette']].map(([k, lbl]) => `<button type="button" class="ax-b${sel.dataset.m84Fade === k ? ' act' : ''}" data-efade="${k}">${lbl}</button>`).join('')}
      </div>
      ${sel.dataset.m84Fade ? `<div class="ax-f" style="margin-top:6px"><div class="ax-row"><span>Fade Edge Size</span><span style="color:#7dd3fc">${sel.dataset.m84FadePct || 25}%</span></div><input class="ax-i" type="range" min="10" max="50" value="${sel.dataset.m84FadePct || 25}" data-efade-pct></div>` : ''}
    </div>
  `;

  // Motion & Code (Category Filters + Target Library CSS/GSAP/Framer + 1-click Custom CSS Examples!)
  const curMotion = st.motionBlocks.get(sel);
  const codeEntry = st.codeBlocks.get(sel) || { css: '', js: '' };
  const filteredMotions = st.motionCat === 'All' ? MOTION_PRESETS : MOTION_PRESETS.filter(m => m.cat === st.motionCat);
  const motionCodeHtml = `
    <div class="ax-seg" style="margin-bottom:8px">
      <button type="button" class="ax-b${st.codeTab === 'presets' ? ' act' : ''}" data-ctab="presets">Motion Studio</button>
      <button type="button" class="ax-b${st.codeTab === 'css' ? ' act' : ''}" data-ctab="css">Custom CSS</button>
    </div>
    ${st.codeTab === 'presets' ? `
      <div class="ax-f" style="margin-bottom:8px">${renderDropdown(st.openDropdown, 'motionCat', st.motionCat, MOTION_CATEGORIES.map(c => ({ value: c, label: c, icon: LUCIDE.activity })))}</div>
      <div class="ax-motgrid">
        ${filteredMotions.map(m => `<button type="button" class="ax-motcard${curMotion?.preset === m.id ? ' act' : ''}" data-mot="${esc(m.id)}" data-tip="${esc(m.spec)}">
          <div class="ax-motstage"><div class="ax-motpill ax-mp-${esc(m.id)}"></div></div>
          <div class="ax-motmeta"><span>${esc(m.name)}</span><span class="ax-mottag">${esc(m.tag)}</span></div>
        </button>`).join('')}
      </div>
      ${curMotion ? `
        <div class="ax-f" style="margin-top:8px">
          <div class="ax-row"><span>Duration</span><span data-motdur-lbl style="color:#7dd3fc">${curMotion.duration}ms</span></div>
          <input class="ax-i" type="range" min="150" max="2400" step="50" value="${curMotion.duration}" data-motdur>
        </div>
        <div class="ax-row" style="margin-top:8px">
          <button type="button" class="ax-b danger" data-mot-clear>${icon(LUCIDE.trash)}Remove</button>
          <button type="button" class="ax-b pri" data-mot-replay>${icon(LUCIDE.play)}Replay Live</button>
        </div>
      ` : '<div class="ax-hint" style="margin-top:6px">Hover any card to preview motion, click to apply live (exports with <code>prefers-reduced-motion</code>).</div>'}
    ` : `
      <div class="ax-hint" style="margin-bottom:6px">Apply any advanced CSS live on this element — or click a ready-made snippet:</div>
      <div class="ax-css-chips">
        ${CUSTOM_CSS_EXAMPLES.map(ex => `<button type="button" class="ax-css-chip" data-css-ex="${esc(ex.id)}" data-tip="Insert & preview ${esc(ex.label)}">${esc(ex.label)}</button>`).join('')}
      </div>
      <label class="ax-f">Live Scoped CSS
        <textarea class="ax-i" data-code-css rows="4" placeholder="transition: transform .2s ease;\n&:hover { transform: translateY(-2px); }">${esc(codeEntry.css)}</textarea>
      </label>
      <div class="ax-row" style="margin-top:8px">
        ${codeEntry.css.trim() ? `<button type="button" class="ax-b danger" data-code-clear>${icon(LUCIDE.trash)}Clear</button>` : '<span></span>'}
        <button type="button" class="ax-b pri" data-code-save>Apply &amp; Include</button>
      </div>
    `}
  `;

  // Style Reference (Unified Toggle + Info, 2 Sources: Screenshot/Image or DESIGN.md + Website URL)
  const activeRefs = st.styleRefs.filter(x => x.active);
  const rd = st.refDraft;
  const dmd = st.designMdApplied;
  const dmdSwatches = dmd ? [...Object.values(dmd.parsed.semantic || {}), ...dmd.parsed.hexes].filter((v, i, a) => /^#/.test(v) && a.indexOf(v) === i).slice(0, 6) : [];
  if (st.refTab !== 'image' && st.refTab !== 'designmd') st.refTab = 'designmd';
  const refTabOpts = [
    { value: 'image', label: 'Screenshot / Image', icon: LUCIDE.image },
    { value: 'designmd', label: 'DESIGN.md / Website URL', icon: LUCIDE.fileText }
  ];
  const styleRefHtml = `
    ${toggleSwitch('Full-Site Restyle', 'data-rscope-tog', st.refScope === 'global', 'OFF: Keep your Design System and restyle only the selected section. ON: Restyle the entire page theme & palette.')}
    <div class="ax-f" style="margin-top:8px">
      <span>Reference Source</span>
      ${renderDropdown(st.openDropdown, 'refTab', st.refTab, refTabOpts)}
    </div>
    <div class="ax-refbox" data-ref-drop>
      ${st.refTab === 'image' ? `
        <div class="ax-row">
          <label class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 9px;font-size:11px;cursor:pointer">
            ${icon(LUCIDE.upload)}Upload / Ctrl+V<input type="file" accept="image/png,image/jpeg,image/webp" data-ref-file style="display:none">
          </label>
          <button type="button" class="ax-b pri" style="padding:5px 10px;font-size:11px" data-ref-add ${rd.img ? '' : 'disabled'}>Add to Patch</button>
        </div>
        ${rd.img ? `<div class="ax-refimg-wrap"><img class="ax-refimg" src="${esc(rd.img)}" alt="Reference preview"><button type="button" class="ax-refimg-rm" data-ref-img-clear data-tip="Remove image to try another style">${icon(LUCIDE.x)}</button></div>` : '<div class="ax-hint">Press <kbd>Ctrl+V</kbd> or click Upload. Extracts colors locally &amp; lets you apply radius/theme live; attach to Patch so AI clones exact shapes &amp; typography.</div>'}
        ${rd.extractedColors.length ? `
          <div class="ax-f">
            <span>Extracted palette (click swatch for element):</span>
            <div class="ax-sw">${rd.extractedColors.map(hex => `<button type="button" class="ax-swb" data-tip="Apply ${hex} to element" data-ref-color="${esc(hex)}" style="background:${esc(hex)}"></button>`).join('')}</div>
            <div class="ax-f" style="margin-top:6px">
              <span>Corner Style</span>
              <div class="ax-seg-sm">
                ${[['sharp', 'Sharp'], ['soft', 'Rounded'], ['pill', 'Pill']].map(([k, l]) => `<button type="button" class="ax-b${(rd.styleRadius || 'soft') === k ? ' act' : ''}" data-ref-rad="${k}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="ax-row" style="margin-top:7px;gap:5px">
              <button type="button" class="ax-b pri" style="flex:1;padding:5px 8px;font-size:11px" data-ref-applypal data-tip="Preview extracted colors & corner style live across the page">${icon(LUCIDE.wand)}Apply Style Live</button>
              <button type="button" class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 8px;font-size:11px" data-ref-savepal data-tip="Save swatches to your custom palette">${icon(LUCIDE.plus)}Save</button>
            </div>
          </div>` : ''}
      ` : `
        <div class="ax-f">
          <span>Extract from Website URL (replaces DESIGN.md below)</span>
          <div class="ax-row" style="gap:5px">
            <div class="ax-iw" style="flex:1"><span class="ax-iw-ic">${icon(LUCIDE.link)}</span><input class="ax-i" data-dmd-url type="url" placeholder="https://example.com" value="${esc(rd.url)}"></div>
            <button type="button" class="ax-b pri" style="padding:5px 9px;font-size:11px" data-dmd-extract>Extract</button>
          </div>
        </div>
        <div class="ax-hint">Or paste any <code>DESIGN.md</code> directly (CSS <code>--vars</code>, hex palette, font, radius) — applies <strong>live</strong>!</div>
        <textarea class="ax-i" data-ref-dmd rows="4" placeholder="# Brand Theme\nPrimary: #ff7900\nBackground: #09090b\nSurface: #141418\nFont: Funnel Display">${esc(rd.designMd || dmd?.raw || '')}</textarea>
        <div class="ax-row" style="gap:4px">
          <label class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 7px;font-size:11px;cursor:pointer" data-tip="Upload local .md file">
            ${icon(LUCIDE.upload)}.md<input type="file" accept=".md,.txt,text/markdown,text/plain" data-ref-mdfile style="display:none">
          </label>
          <button type="button" class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 7px;font-size:11px" data-dmd-sample data-tip="Load sample DESIGN.md">Sample</button>
          <button type="button" class="ax-b pri" style="padding:5px 10px;font-size:11px;flex:1" data-dmd-apply>Apply Live</button>
        </div>
        ${dmd ? `
          <div class="ax-row" style="padding-top:6px;border-top:1px solid #32323a">
            <span style="font-size:11px;color:#7dd3fc;font-weight:600">${dmd.appliedCount} tokens active live</span>
            <button type="button" class="ax-b danger" style="padding:3px 7px;font-size:10.5px" data-dmd-clear>${icon(LUCIDE.trash)}Remove</button>
          </div>
          ${dmdSwatches.length ? `<div class="ax-sw" style="margin-top:0">${dmdSwatches.map(h => `<span class="ax-swb" style="background:${esc(h)};cursor:default" data-tip="${esc(h)}"></span>`).join('')}</div>` : ''}
        ` : ''}
      `}
    </div>
    ${activeRefs.length ? activeRefs.map((ref, idx) => `<div class="ax-shitem"><span>#${idx + 1} [${ref.scope === 'global' ? 'Theme' : 'Layout'}] ${esc(ref.note || ref.url || 'Image')}</span><button type="button" class="ax-b ic danger" style="padding:4px" data-ref-rm="${esc(ref.id)}" data-tip="Remove reference">${icon(LUCIDE.trash)}</button></div>`).join('') : ''}
    <div class="ax-refbox" style="margin-top:10px">
      <div class="ax-row">
        <span class="ax-tog-lbl" style="font-size:11.5px;color:#e4e4e7;font-weight:600"><span class="ax-info-ic" data-tip="Export your current palette, theme, grid, DESIGN.md & button/text styles to .json and import into any other project!">${icon(LUCIDE.info)}</span><span>Reusable Style Preset</span></span>
      </div>
      <div class="ax-row" style="gap:5px">
        <button type="button" class="ax-b" style="flex:1;background:#27272a;border-color:#3f3f46;padding:5px 8px;font-size:11px" data-style-export>${icon(LUCIDE.download)}Export .json</button>
        <label class="ax-b pri" style="flex:1;padding:5px 8px;font-size:11px;cursor:pointer">
          ${icon(LUCIDE.upload)}Import .json<input type="file" accept=".json,application/json" data-style-import style="display:none">
        </label>
      </div>
    </div>
  `;

  // Layer
  const layerHtml = `
    <label class="ax-f">
      <div class="ax-row"><span>Opacity</span><span data-op-lbl style="color:#7dd3fc">${Math.round((parseFloat(cs.opacity) || 1) * 100)}%</span></div>
      <input class="ax-i" data-p="opacity" data-op-slider type="range" min="0" max="1" step="0.02" value="${esc(cs.opacity)}">
    </label>
    <button type="button" class="ax-b ${sel.style.display === 'none' ? 'pri' : 'danger'} ax-wide" data-act="hide">${icon(sel.style.display === 'none' ? LUCIDE.eye : LUCIDE.eyeOff)}${sel.style.display === 'none' ? 'Show element' : 'Hide element'}</button>
  `;

  const stateHint = st.activeState !== 'default'
    ? `<div class="ax-state-pill">Editing <strong>:${esc(st.activeState)}</strong> live — edits preview &amp; apply only to this state.</div>`
    : st.darkMode
      ? `<div class="ax-state-pill"><strong>${st.themeTarget === 'light' ? 'Light' : 'Dark'} theme</strong> preview active — style edits save as theme overrides!</div>`
      : '';

  const selAccShut = st.shut.has('Selected Element') ? ' shut' : '';
  const selStateBadge = st.activeState !== 'default' ? ` · :${st.activeState}` : '';
  const selCardAcc = `<div class="ax-s ax-acc${selAccShut}">
    <button type="button" class="ax-ah" data-acc="Selected Element">
      ${icon(LUCIDE.pointer)}
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(getFriendlyName(sel))}${esc(selStateBadge)}</span>
      <svg class="ax-ic ax-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${LUCIDE.chevronDown}</svg>
    </button>
    <div class="ax-ab-wrap"><div class="ax-ab-inner"><div class="ax-ab">
      <div class="ax-selpath" style="margin-top:0">${esc(getUniqueSelector(sel))}</div>
      <div class="ax-states">
        <button type="button" class="${st.activeState === 'default' ? 'act' : ''}" data-setstate="default">Default</button>
        <button type="button" class="${st.activeState === 'hover' ? 'act' : ''}" data-setstate="hover">:hover</button>
        <button type="button" class="${st.activeState === 'focus' ? 'act' : ''}" data-setstate="focus">:focus</button>
      </div>
      <div style="margin-top:8px">${toggleSwitch('Preview on all matching', 'data-sync-same', st.syncSameType, 'Visually mirrors your edits across all matching buttons/headings on the page without repeating them in the AI Patch prompt.')}</div>
      ${renderMagneticSnapControl(st)}
      ${stateHint}
      <div class="ax-nav" style="margin-top:8px">
        <button type="button" class="ax-b" data-nav="up" data-tip="Select parent">↑ Parent</button>
        <button type="button" class="ax-b" data-nav="down" data-tip="Select first child">↓ Child</button>
        <button type="button" class="ax-b" data-nav="prev" data-tip="Previous sibling">←</button>
        <button type="button" class="ax-b" data-nav="next" data-tip="Next sibling">→</button>
      </div>
    </div></div></div>
  </div>`;

  pan.innerHTML =
    header +
    modeSw +
    renderDesignSections(
      st,
      [
        ['Accessibility (WCAG)', renderA11yBody(api), 'ax-a11y-sticky'],
        ['Design Styles', renderDesignStylesBody(st)],
        ['Layout Grid', renderGridBody(st)],
        ['Theme (Light / Dark)', renderThemeBody(st)],
        ['Layout', layoutHtml],
        ['Alignment', alignHtml],
        ['Typography', typoHtml],
        ['Fill & Border', fillHtml],
        ['Media', mediaHtml],
        ['Shapes & Masks', shapesHtml],
        ['Effects', effectsHtml],
        ['Motion & Code', motionCodeHtml],
        ['Style Reference', styleRefHtml],
        ['Layer', layerHtml]
      ],
      selCardAcc
    );

  pan.scrollTop = scrollTop;
}
