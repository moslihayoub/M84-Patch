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
  BLOCK_CATEGORIES,
  BLOCK_TEMPLATES
} from './utils.js';

const SECTION_ICONS = {
  Layout: LUCIDE.layout,
  Typography: LUCIDE.type,
  'Fill & Border': LUCIDE.palette,
  'Shapes & Masks': LUCIDE.shapes,
  Effects: LUCIDE.sparkles,
  'Motion & Code': LUCIDE.activity,
  'Style Reference': LUCIDE.image,
  'Accessibility (WCAG)': LUCIDE.shieldCheck,
  Layer: LUCIDE.layers
};

const CH = icon(LUCIDE.chevronDown);
const PL = icon(LUCIDE.plus);

const field = (label, prop, val, type = 'text', scrub = false, dirty = false) =>
  `<label class="ax-f">${esc(label)}<input class="ax-i${scrub ? ' ax-scrub' : ''}${dirty ? ' ax-dirty' : ''}" data-p="${esc(prop)}" type="${esc(type)}" value="${esc(val)}"></label>`;

export const toggleSwitch = (label, attr, checked) =>
  `<label class="ax-tog-row"><span>${esc(label)}</span><span class="ax-sw-tog"><input type="checkbox" ${attr} ${checked ? 'checked' : ''}><span class="ax-sw-track"></span></span></label>`;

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
  const pl = getPalette().filter(c => !c.g || prop !== 'borderColor');
  const activeTab = cp.tab || 'custom';
  const mode = prop === 'borderColor' ? 'solid' : cp.mode || 'solid';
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
      <div class="ax-row" style="gap:5px">
        <button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-cp-reset="${esc(prop)}">${icon(LUCIDE.reset)}Reset</button>
        <button type="button" class="ax-b" style="padding:5px 7px;font-size:11px" data-cpop-close>Cancel</button>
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
      <div class="ax-row" style="gap:5px">
        <button type="button" class="ax-b danger" style="padding:5px 8px;font-size:11px" data-cp-reset="${esc(prop)}">${icon(LUCIDE.reset)}Reset</button>
        <button type="button" class="ax-b" style="padding:5px 7px;font-size:11px" data-cpop-close>Cancel</button>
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

function renderBlocksView(st) {
  const sel = st.sel && document.contains(st.sel) ? st.sel : null;
  const curSwap = sel ? st.blockSwaps.get(sel) : null;
  const tpls = BLOCK_TEMPLATES.filter(t => t.cat === st.blockCat);

  return `
    <div class="ax-s" style="padding-bottom:6px">
      <div class="ax-selcard" style="margin-bottom:0">
        <div class="ax-selname">
          <span>${sel ? esc(getFriendlyName(sel)) : 'Select a section first'}</span>
          ${curSwap ? `<span class="ax-badge real">${esc(curSwap.name)}</span>` : ''}
        </div>
        <div class="ax-hint" style="margin-top:4px">
          ${sel
            ? 'Click any visual layout block below to rearrange this section <strong>live</strong> while keeping your real text, images &amp; Design System.'
            : 'Click any section on the page (Hero, Features, Pricing, Header, Footer) then pick a structure below.'}
        </div>
        ${curSwap ? `<button type="button" class="ax-b danger ax-wide" style="padding:5px 8px;font-size:11px" data-block-clear>${icon(LUCIDE.trash)}Reset Block Layout</button>` : ''}
      </div>
    </div>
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
    </div>
  `;
}

function renderLayersView(st) {
  const rows = [];
  const q = (st.layerFilter || '').trim().toLowerCase();
  const maxNodes = 220;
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

export function renderPanel(pan, api) {
  const { st, siblings } = api;
  if (!st.on || st.suppressRender) return;
  const scrollTop = pan.scrollTop;

  const header = `<div class="ax-hd">
    <div class="ax-tabs">
      <button type="button" class="${st.panelTab === 'design' ? 'act' : ''}" data-ptab="design" style="padding:5px 7px">${icon(LUCIDE.palette)}Design</button>
      <button type="button" class="${st.panelTab === 'blocks' ? 'act' : ''}" data-ptab="blocks" style="padding:5px 7px">${icon(LUCIDE.blocks)}Blocks</button>
      <button type="button" class="${st.panelTab === 'layers' ? 'act' : ''}" data-ptab="layers" style="padding:5px 7px">${icon(LUCIDE.layers)}Layers</button>
    </div>
    <div style="display:flex;align-items:center;gap:2px">
      <button type="button" class="ax-b ic${st.hideOutline ? ' act' : ''}" data-act="toggle-outline" data-tip="${st.hideOutline ? 'Show selection outline (H)' : 'Hide selection outline (H)'}">${icon(st.hideOutline ? LUCIDE.eyeOff : LUCIDE.eye)}</button>
      <button type="button" class="ax-b ic" data-act="hidepan" data-tip="Hide panel">${icon(LUCIDE.x)}</button>
    </div>
  </div>`;

  if (st.panelTab === 'blocks') {
    pan.innerHTML = header + renderBlocksView(st);
    pan.scrollTop = scrollTop;
    return;
  }

  if (st.panelTab === 'layers') {
    pan.innerHTML = header + renderLayersView(st);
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
      renderAccordion(st, 'Accessibility (WCAG)', renderA11yBody(api), 'ax-a11y-sticky') +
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
  const alignHtml = isFlexGrid
    ? `<div class="ax-mvh" style="margin-top:10px"><span>Align content inside</span><span>${isColDir ? 'column' : 'row'}</span></div>
       <div style="display:flex;flex-direction:column;gap:8px">
         ${alignRow('Horizontal', isColDir ? 'alignItems' : 'justifyContent', ['Left', 'Center', 'Right'])}
         ${alignRow('Vertical', isColDir ? 'justifyContent' : 'alignItems', ['Top', 'Center', 'Bottom'])}
       </div>`
    : `<button type="button" class="ax-b ax-wide" style="margin-top:10px" data-p="display" data-v="flex" data-tip="Switch to flex so you can align children left / center / right & top / center / bottom">${icon(LUCIDE.layout)}Enable alignment (flex)</button>`;

  const layoutHtml = `
    <div class="ax-g">
      ${field('Width', 'width', Math.round(r.width) + 'px', 'text', true, !!diffs.width)}
      ${field('Height', 'height', Math.round(r.height) + 'px', 'text', true, !!diffs.height)}
      ${field('Padding', 'padding', cs.padding, 'text', true, !!diffs.padding)}
      ${field('Margin', 'margin', cs.margin, 'text', true, !!diffs.margin)}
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
    ${alignHtml}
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
    ${renderColorGroup(api, 'backgroundColor', 'Background Fill')}
    <div class="ax-f" style="margin-top:10px">
      <div class="ax-row"><span>Border Radius</span><span data-rad-lbl style="color:#7dd3fc;font-weight:600">${radNum}${radUnit}</span></div>
      <div class="ax-radrow" style="margin-top:3px">
        <input class="ax-i ax-scrub${diffs.borderRadius ? ' ax-dirty' : ''}" data-rad-num type="number" min="0" max="${radUnit === '%' ? 50 : 9999}" value="${radNum}">
        <div class="ax-unit">
          <button type="button" class="${radUnit === 'px' ? 'act' : ''}" data-rad-unit="px">px</button>
          <button type="button" class="${radUnit === '%' ? 'act' : ''}" data-rad-unit="%">%</button>
        </div>
        ${radUnit === 'px' ? `<button type="button" class="ax-b${radNum >= 999 ? ' act' : ''}" style="background:${radNum >= 999 ? '#0d99ff' : '#27272a'};border-color:#3f3f46;padding:5px 7px;font-size:10.5px" data-rad-pill data-tip="Set 9999px pill radius">Pill</button>` : ''}
      </div>
      <input class="ax-i" type="range" min="0" max="${radMax}" value="${radSliderVal}" data-rad-slider style="margin-top:4px">
    </div>
    <div class="ax-g" style="margin-top:8px">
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
    return `<div class="ax-mbtn${isAct ? ' act' : ''}" data-mask="${esc(m.id)}" role="button" tabindex="0" data-tip="${isAct ? 'Click again to remove mask' : 'Apply ' + m.name + ' mask'}">
      <button type="button" class="ax-fav${isFav ? ' on' : ''}" data-fav-mask="${esc(m.id)}" data-tip="${isFav ? 'Unpin favorite' : 'Pin favorite (max 5)'}">${icon(LUCIDE.star)}</button>
      <svg class="ax-msvg" viewBox="0 0 28 20">${m.svg}</svg>
      <span>${esc(m.name)}</span>
    </div>`;
  };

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
        <strong style="font-size:11.5px;color:#f4f4f5;display:inline-flex;align-items:center;gap:5px">${icon(LUCIDE.shapes)}Draw Guide / Real shape</strong>
        <button type="button" class="ax-b ${st.mode === 'shape' ? 'danger' : 'pri'}" style="padding:4px 8px;font-size:11px" data-shape-draw>${st.mode === 'shape' ? `${icon(LUCIDE.x)}Stop` : `${icon(LUCIDE.pointer)}Draw`}</button>
      </div>
      <div class="ax-seg-sm">${['rect:Frame', 'arrow:Arrow', 'line:Line', 'ellipse:Ellipse'].map(s => { const [k, n] = s.split(':'); return `<button type="button" class="ax-b${st.shapeKind === k ? ' act' : ''}" data-sk="${k}">${n}</button>`; }).join('')}</div>
      <div class="ax-seg-sm">${['guide:Guide', 'real:Real'].map(s => { const [k, n] = s.split(':'); return `<button type="button" class="ax-b${st.shapeRole === k ? ' act' : ''}" data-sr="${k}">${n}</button>`; }).join('')}</div>
      ${st.mode === 'shape' ? '<div class="ax-hint">Drag on the page to draw. Press <kbd>S</kbd> or Stop to exit.</div>' : ''}
    </div>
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

  // Effects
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
  const sws = `<div class="ax-sw">${readRootTokens().map(([k, v]) => `<button type="button" class="ax-swb" data-tip="${esc(k)}" data-ssw="${esc(normalizeColor(v))}" style="background:${esc(v)}"></button>`).join('')}</div>`;
  const fxCard = (title, key, body) =>
    `<div class="ax-fx"><div class="ax-row"><strong>${esc(title)}</strong><button type="button" class="ax-b ic danger" style="padding:4px" data-rm="${esc(key)}" data-tip="Remove ${esc(title)}">${icon(LUCIDE.trash)}</button></div>${body}</div>`;

  const effectsHtml = `
    <div class="ax-row">
      <span style="color:#a1a1aa;font-size:11px">Add effect</span>
      ${fxOpts.length ? renderDropdown(st.openDropdown, 'addfx', '', fxOpts, { placeholder: 'Add effect…', compact: true }) : '<span style="font-size:11px;color:#71717a">All active</span>'}
    </div>
    ${hasSh ? fxCard('Drop Shadow', 'sh', `
      <div class="ax-g3" style="margin-top:6px">${['x', 'y', 'b', 's'].map((k, n) => `<label class="ax-f">${['X', 'Y', 'Blur', 'Spread'][n]}<input class="ax-i ax-scrub" data-sh="${k}" type="number" value="${sd[k]}"></label>`).join('')}</div>
      <div class="ax-g" style="margin-top:8px">
        <div class="ax-f">
          <span>Color</span>
          <button type="button" class="ax-stop${st.shPop ? ' act' : ''}" data-sh-toggle data-sh-swatch style="background:${esc(sd.c)};width:100%;height:26px" data-tip="Pick shadow color"></button>
          <input type="hidden" data-sh="c" value="${esc(sd.c)}">
        </div>
        <label class="ax-f">
          <div class="ax-row"><span>Opacity</span><span data-sho-lbl style="color:#7dd3fc">${Math.round(sd.o * 100)}%</span></div>
          <input class="ax-i" data-sh="o" type="range" min="0" max="1" step="0.02" value="${sd.o}">
        </label>
      </div>
      ${st.shPop ? `<div class="ax-cpop" style="margin-top:8px">${renderSvHuePicker(sd.c, 'sh')}</div>` : ''}
      ${sws}
    `) : ''}
    ${bl ? fxCard('Layer Blur', 'bl', `<label class="ax-f" style="margin-top:6px">Blur (px)<input class="ax-i ax-scrub" data-fx="filter" type="number" min="0" value="${bl}"></label>`) : ''}
    ${bb ? fxCard('Backdrop Blur', 'bb', `<label class="ax-f" style="margin-top:6px">Blur (px)<input class="ax-i ax-scrub" data-fx="backdropFilter" type="number" min="0" value="${bb}"></label>`) : ''}
    ${nz ? fxCard('SVG Noise', 'nz', '<span style="color:#a1a1aa;font-size:11px">Subtle SVG grain overlay.</span>') : ''}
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

  // Style Reference
  const activeRefs = st.styleRefs.filter(x => x.active);
  const rd = st.refDraft;
  const dmd = st.designMdApplied;
  const dmdSwatches = dmd ? [...Object.values(dmd.parsed.semantic || {}), ...dmd.parsed.hexes].filter((v, i, a) => /^#/.test(v) && a.indexOf(v) === i).slice(0, 6) : [];
  const styleRefHtml = `
    <div class="ax-seg">
      <button type="button" class="ax-b${st.refScope === 'section' ? ' act' : ''}" data-rscope="section">Section Layout</button>
      <button type="button" class="ax-b${st.refScope === 'global' ? ' act' : ''}" data-rscope="global">Full-Site Restyle</button>
    </div>
    <div class="ax-hint" style="margin-top:6px">
      ${st.refScope === 'section'
        ? 'Reproduce reference architecture on selected section while <strong>keeping your Design System</strong>.'
        : 'Restyle the entire site theme &amp; palette inspired by your reference.'}
    </div>
    <div class="ax-seg" style="margin-top:8px">
      <button type="button" class="ax-b${st.refTab === 'image' ? ' act' : ''}" data-rtab="image" data-tip="Upload or paste screenshot">${icon(LUCIDE.image)}Img</button>
      <button type="button" class="ax-b${st.refTab === 'url' ? ' act' : ''}" data-rtab="url" data-tip="Inspiration website URL">${icon(LUCIDE.link)}URL</button>
      <button type="button" class="ax-b${st.refTab === 'brief' ? ' act' : ''}" data-rtab="brief" data-tip="Text style brief">${icon(LUCIDE.type)}Text</button>
      <button type="button" class="ax-b${st.refTab === 'designmd' ? ' act' : ''}" data-rtab="designmd" data-tip="Apply DESIGN.md tokens live">${icon(LUCIDE.fileText)}MD</button>
    </div>
    <div class="ax-refbox" data-ref-drop>
      ${st.refTab === 'image' ? `
        <div class="ax-row">
          <label class="ax-b" style="background:#27272a;border-color:#3f3f46;padding:5px 9px;font-size:11px;cursor:pointer">
            ${icon(LUCIDE.upload)}Upload / Ctrl+V<input type="file" accept="image/png,image/jpeg,image/webp" data-ref-file style="display:none">
          </label>
          <button type="button" class="ax-b pri" style="padding:5px 10px;font-size:11px" data-ref-add ${rd.img ? '' : 'disabled'}>Add Image</button>
        </div>
        ${rd.img ? `<img class="ax-refimg" src="${esc(rd.img)}" alt="Reference preview">` : '<div class="ax-hint">Press <kbd>Ctrl+V</kbd> here or click Upload. Colors extract locally; your AI coder clones the layout when you paste the patch + image!</div>'}
        ${rd.extractedColors.length ? `<div class="ax-f"><span>Extracted palette (click to apply):</span><div class="ax-sw">${rd.extractedColors.map(hex => `<button type="button" class="ax-swb" data-tip="Apply ${hex}" data-ref-color="${esc(hex)}" style="background:${esc(hex)}"></button>`).join('')}</div><button type="button" class="ax-b pri ax-wide" style="margin-top:6px;padding:5px 8px;font-size:11px" data-ref-savepal>${icon(LUCIDE.plus)}Save palette to :root</button></div>` : ''}
      ` : st.refTab === 'url' ? `
        <input class="ax-i" data-ref-url type="url" placeholder="https://linear.app or reference link…" value="${esc(rd.url)}">
        <button type="button" class="ax-b pri ax-wide" style="margin-top:2px" data-ref-add>Add URL Reference</button>
      ` : st.refTab === 'brief' ? `
        <textarea class="ax-i" data-ref-note rows="3" placeholder="Describe the layout or visual direction…">${esc(rd.note)}</textarea>
        <button type="button" class="ax-b pri ax-wide" style="margin-top:2px" data-ref-add>Add Style Brief</button>
      ` : `
        <div class="ax-hint">Paste any <code>DESIGN.md</code> (CSS <code>--vars</code>, hex palette, or theme brief) — applies <strong>live</strong> to the page!</div>
        <textarea class="ax-i" data-ref-dmd rows="4" placeholder="# Brand Theme\nPrimary: #e11d48\nBackground: #09090b\nSurface: #141418\nFont: Funnel Display">${esc(rd.designMd || dmd?.raw || '')}</textarea>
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

  pan.innerHTML =
    header +
    `<div class="ax-s">
      <div class="ax-selcard">
        <div class="ax-selname">
          <span>${esc(getFriendlyName(sel))}</span>
          <button type="button" class="ax-b" style="padding:2px 6px;font-size:10.5px;background:#27272a;border-color:#3f3f46" data-ptab="blocks" data-tip="Swap section structure">${icon(LUCIDE.blocks)}Blocks</button>
        </div>
        <div class="ax-selpath">${esc(getUniqueSelector(sel))}</div>
        <div class="ax-states">
          <button type="button" class="${st.activeState === 'default' ? 'act' : ''}" data-setstate="default">Default</button>
          <button type="button" class="${st.activeState === 'hover' ? 'act' : ''}" data-setstate="hover">:hover</button>
          <button type="button" class="${st.activeState === 'focus' ? 'act' : ''}" data-setstate="focus">:focus</button>
        </div>
        ${stateHint}
      </div>
      <div class="ax-nav">
        <button type="button" class="ax-b" data-nav="up" data-tip="Select parent">↑ Parent</button>
        <button type="button" class="ax-b" data-nav="down" data-tip="Select first child">↓ Child</button>
        <button type="button" class="ax-b" data-nav="prev" data-tip="Previous sibling">←</button>
        <button type="button" class="ax-b" data-nav="next" data-tip="Next sibling">→</button>
      </div>
    </div>` +
    renderAccordion(st, 'Accessibility (WCAG)', renderA11yBody(api), 'ax-a11y-sticky') +
    renderAccordion(st, 'Layout', layoutHtml) +
    renderAccordion(st, 'Typography', typoHtml) +
    renderAccordion(st, 'Fill & Border', fillHtml) +
    renderAccordion(st, 'Shapes & Masks', shapesHtml) +
    renderAccordion(st, 'Effects', effectsHtml) +
    renderAccordion(st, 'Motion & Code', motionCodeHtml) +
    renderAccordion(st, 'Style Reference', styleRefHtml) +
    renderAccordion(st, 'Layer', layerHtml);

  pan.scrollTop = scrollTop;
}
