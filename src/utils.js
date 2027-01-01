export const NOISE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.18'/%3E%3C/svg%3E")`;

export const FUNNEL_FONT_URL = 'https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600;700;800&display=swap';

export const FONTS = [
  ['Funnel Display (Sans)', "'Funnel Display', system-ui, sans-serif"],
  ['Inter (Sans)', "'Inter', system-ui, sans-serif"],
  ['Plus Jakarta Sans (Sans)', "'Plus Jakarta Sans', system-ui, sans-serif"],
  ['DM Sans (Sans)', "'DM Sans', system-ui, sans-serif"],
  ['Space Grotesk (Display)', "'Space Grotesk', system-ui, sans-serif"],
  ['Poppins (Sans)', "'Poppins', system-ui, sans-serif"],
  ['Montserrat (Sans)', "'Montserrat', system-ui, sans-serif"],
  ['Playfair Display (Serif)', "'Playfair Display', Georgia, serif"],
  ['Merriweather (Serif)', "'Merriweather', Georgia, serif"],
  ['Lora (Serif)', "'Lora', Georgia, serif"],
  ['Instrument Serif (Serif)', "'Instrument Serif', Georgia, serif"],
  ['Noto Sans Arabic', "'Noto Sans Arabic', sans-serif"],
  ['Noto Sans Tifinagh', "'Noto Sans Tifinagh', sans-serif"],
  ['JetBrains Mono (Mono)', "'JetBrains Mono', ui-monospace, monospace"],
  ['Georgia (System Serif)', 'Georgia, serif'],
  ['Times New Roman (Serif)', "'Times New Roman', Times, serif"],
  ['System UI', 'system-ui, -apple-system, sans-serif']
];

const BRAND_FONT_MAP = [
  [/paypal/i, 'Plus Jakarta Sans', 'sans-serif'],
  [/sf\s*pro|san\s*francisco|apple-system|helvetica\s*neue|neue\s*haas|sego(e)?\s*ui/i, 'Inter', 'sans-serif'],
  [/circular|cereal|graphik|uber\s*move|airbnb|spotify/i, 'DM Sans', 'sans-serif'],
  [/sohne|söhne|styrene|gt\s*walsheim|euclid|gilroy|avenir|proxima|gotham/i, 'Space Grotesk', 'sans-serif'],
  [/product\s*sans|google\s*sans|manrope|jakarta/i, 'Plus Jakarta Sans', 'sans-serif'],
  [/canela|editorial\s*new|garamond|didot|bodoni|baskerville|caslon/i, 'Playfair Display', 'serif'],
  [/tiempos|charter|freight|newsreader|recife/i, 'Lora', 'serif'],
  [/mono|fira\s*code|sf\s*mono|consolas|menlo|berkeley/i, 'JetBrains Mono', 'monospace']
];

const SYSTEM_ONLY_FONTS = /^(system-ui|-apple-system|arial|helvetica|verdana|tahoma|georgia|times new roman|times|courier new|ui-monospace|ui-sans-serif|ui-serif|sans-serif|serif|monospace|inherit)$/i;

export const resolveAndLoadGoogleFont = rawFont => {
  const clean = String(rawFont || '').trim();
  if (!clean) return '';
  const first = clean.split(',')[0].replace(/['"]/g, '').trim();
  if (!first || SYSTEM_ONLY_FONTS.test(first)) return clean;

  let googleName = first;
  let generic = /serif/i.test(clean) && !/sans-serif/i.test(clean) ? 'serif' : /mono/i.test(clean) ? 'monospace' : 'sans-serif';
  let mapped = false;
  for (const [re, gName, gen] of BRAND_FONT_MAP) {
    if (re.test(first)) {
      googleName = gName;
      generic = gen;
      mapped = true;
      break;
    }
  }
  const safeG = googleName.replace(/[^A-Za-z0-9 ]/g, '').trim();
  if (safeG && !SYSTEM_ONLY_FONTS.test(safeG) && typeof document !== 'undefined') {
    const key = safeG.toLowerCase();
    if (!document.querySelector(`link[data-apexui-gfont="${key}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.setAttribute('data-apexui', '');
      link.setAttribute('data-apexui-gfont', key);
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(safeG).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`;
      document.head.appendChild(link);
    }
  }
  if (mapped) return `'${safeG}', '${first}', ${generic}`;
  const restStack = clean.includes(',') ? clean.split(',').slice(1).map(s => s.trim()).filter(Boolean).join(', ') : generic;
  return `'${safeG}', ${restStack || generic}`;
};

export const TEXT_STYLES = {
  h1: ['48px', '700', '1.15', '-0.02em'],
  h2: ['28px', '700', '1.2', '-0.015em'],
  h3: ['18px', '600', '1.3', '0'],
  body: ['16px', '400', '1.5', '0'],
  small: ['14px', '400', '1.5', '0'],
  cap: ['12px', '500', '1.4', '0.02em']
};

export const GLOBAL_INSTRUCTION_PRESETS = [
  { id: 'auto', label: 'Auto (Smart summary from my edits)', text: '' },
  { id: 'minimal', label: 'Clean & Minimal (Linear / Apple style)', text: 'Refine spacing, hierarchy, and visual polish toward a clean, minimal aesthetic (8px grid, generous breathing room, crisp contrast).' },
  { id: 'ds', label: 'Strict Design System (Zero new colors)', text: 'Apply all changes strictly using existing :root design tokens, typography scale, and reusable component classes — do not introduce hardcoded colors.' },
  { id: 'a11y', label: 'High Contrast & Accessibility (WCAG AA)', text: 'Ensure all modified states, buttons, text, and borders meet WCAG 2.1 AA contrast ratios and include clear keyboard focus-visible states.' },
  { id: 'mobile', label: 'Mobile-First Responsive Polish', text: 'Ensure every layout, mask, spacing, and typography adjustment adapts cleanly from 375px mobile viewports up to desktop.' },
  { id: 'none', label: 'None (leave empty)', text: '' }
];

// Unified Lucide SVG icon paths (24x24, stroke-width 1.8)
export const LUCIDE = {
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  pointer: '<path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/>',
  type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
  pin: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  zone: '<path d="M5 3a2 2 0 0 0-2 2"/><path d="M19 3a2 2 0 0 1 2 2"/><path d="M21 19a2 2 0 0 1-2 2"/><path d="M5 21a2 2 0 0 1-2-2"/><path d="M9 3h1"/><path d="M9 21h1"/><path d="M14 3h1"/><path d="M14 21h1"/><path d="M3 9v1"/><path d="M21 9v1"/><path d="M3 14v1"/><path d="M21 14v1"/>',
  shapes: '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
  reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  panelRight: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  penTool: '<path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  layout: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  // Border line styles & Effects icons for Custom Dropdown (PJ 3 Note 3)
  bNone: '<circle cx="12" cy="12" r="9"/><path d="m4.9 4.9 14.2 14.2"/>',
  bSolid: '<line x1="3" y1="12" x2="21" y2="12" stroke-width="2.4"/>',
  bDashed: '<line x1="3" y1="12" x2="8" y2="12" stroke-width="2.4"/><line x1="10.5" y1="12" x2="14.5" y2="12" stroke-width="2.4"/><line x1="17" y1="12" x2="21" y2="12" stroke-width="2.4"/>',
  bDotted: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="10" cy="12" r="1.4" fill="currentColor"/><circle cx="15" cy="12" r="1.4" fill="currentColor"/><circle cx="20" cy="12" r="1.4" fill="currentColor"/>',
  shadow: '<rect x="3" y="3" width="13" height="13" rx="2"/><path d="M9 19h9a2 2 0 0 0 2-2V9"/>',
  blur: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="4"/>',
  glass: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 15 15 7"/><path d="M11 17 17 11"/>',
  grain: '<circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="12" cy="8" r="1" fill="currentColor"/><circle cx="18" cy="6" r="1" fill="currentColor"/><circle cx="8" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="13" r="1" fill="currentColor"/><circle cx="6" cy="19" r="1" fill="currentColor"/><circle cx="13" cy="19" r="1" fill="currentColor"/><circle cx="19" cy="18" r="1" fill="currentColor"/>',
  crosshair: '<circle cx="12" cy="12" r="8"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
  // Figma Fill Studio & Blocks icons
  solidFill: '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" opacity=".85"/>',
  gradFill: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 16 16 4"/><path d="M9 20 20 9"/>',
  video: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
  gridView: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  listView: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>',
  blocks: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  // Lot 2: Layout Grid, Dark Mode & WCAG Accessibility icons
  columnsGrid: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sunMoon: '<path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  shieldCheck: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  alertTri: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  wand: '<path d="m15 4-1 1 4 4 1-1a2.83 2.83 0 1 0-4-4z"/><path d="m13 6-9 9a2.83 2.83 0 1 0 4 4l9-9"/><path d="M2 22l5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  alignCenter: '<line x1="21" y1="6" x2="3" y2="6"/><line x1="17" y1="12" x2="7" y2="12"/><line x1="19" y1="18" x2="5" y2="18"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  sync: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  tablet: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><line x1="12" x2="12.01" y1="18" y2="18"/>',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  rotateCw: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>'
};

export const THEME_PALETTES = {
  dark: { label: 'Dark', bg: '#09090b', surface: '#141419', text: '#f4f4f5', muted: '#a1a1aa', border: '#27272f', header: 'rgba(15, 15, 20, 0.92)', scheme: 'dark' },
  light: { label: 'Light', bg: '#ffffff', surface: '#f4f4f5', text: '#09090b', muted: '#52525b', border: '#e4e4e7', header: 'rgba(255, 255, 255, 0.92)', scheme: 'light' }
};

export const DESIGN_STYLE_PRESETS = [
  {
    id: 'flat-minimal',
    name: 'Flat Minimal',
    tag: 'Inter · Clean',
    colors: ['#ffffff', '#f8fafc', '#2563eb', '#0f172a'],
    md: `# Flat Minimal Design System\n- Primary: #2563eb\n- Background: #ffffff\n- Surface: #f8fafc\n- Text: #0f172a\n- Muted: #64748b\n- Border: #e2e8f0\n- font-family: 'Inter', system-ui, sans-serif\n- border-radius: 8px\n- box-shadow: 0px 0px 0px 0px rgba(0,0,0,0)`
  },
  {
    id: 'neo-brutal',
    name: 'Neo-Brutalism',
    tag: 'Space Grotesk · Bold',
    colors: ['#fef9c3', '#ffffff', '#f97316', '#000000'],
    md: `# Neo-Brutalism Design System\n- Primary: #f97316\n- Background: #fef9c3\n- Surface: #ffffff\n- Text: #000000\n- Muted: #27272a\n- Border: #000000\n- font-family: 'Space Grotesk', system-ui, sans-serif\n- border-radius: 2px\n- box-shadow: 4px 4px 0px 0px #000000`
  },
  {
    id: 'corporate-pro',
    name: 'Corporate Pro',
    tag: 'Jakarta · Executive',
    colors: ['#f8fafc', '#ffffff', '#1e40af', '#0f172a'],
    md: `# Corporate Pro Design System\n- Primary: #1e40af\n- Background: #f8fafc\n- Surface: #ffffff\n- Text: #0f172a\n- Muted: #475569\n- Border: #cbd5e1\n- font-family: 'Plus Jakarta Sans', system-ui, sans-serif\n- border-radius: 10px\n- box-shadow: 0px 2px 10px 0px rgba(15,23,42,0.06)`
  },
  {
    id: 'dark-glass-saas',
    name: 'Dark Glass SaaS',
    tag: 'Funnel · Modern',
    colors: ['#09090b', '#14141b', '#0d99ff', '#f4f4f5'],
    md: `# Dark Glass SaaS Design System\n- Primary: #0d99ff\n- Background: #09090b\n- Surface: #14141b\n- Text: #f4f4f5\n- Muted: #a1a1aa\n- Border: #272733\n- font-family: 'Funnel Display', system-ui, sans-serif\n- border-radius: 16px\n- box-shadow: 0px 12px 32px 0px rgba(0,0,0,0.45)`
  },
  {
    id: 'editorial-serif',
    name: 'Editorial Serif',
    tag: 'Playfair · Luxury',
    colors: ['#faf7f2', '#ffffff', '#b45309', '#1c1917'],
    md: `# Editorial Serif Design System\n- Primary: #b45309\n- Background: #faf7f2\n- Surface: #ffffff\n- Text: #1c1917\n- Muted: #57534e\n- Border: #e7e5e4\n- font-family: 'Playfair Display', Georgia, serif\n- border-radius: 4px\n- box-shadow: 0px 4px 16px 0px rgba(28,25,23,0.05)`
  },
  {
    id: 'soft-bento',
    name: 'Soft Bento',
    tag: 'DM Sans · Rounded',
    colors: ['#f4f4f7', '#ffffff', '#7c3aed', '#18181b'],
    md: `# Soft Bento Design System\n- Primary: #7c3aed\n- Background: #f4f4f7\n- Surface: #ffffff\n- Text: #18181b\n- Muted: #71717a\n- Border: #e4e4e7\n- font-family: 'DM Sans', system-ui, sans-serif\n- border-radius: 20px\n- box-shadow: 0px 8px 24px 0px rgba(15,23,42,0.07)`
  }
];

export const GRID_PRESETS = {
  desktop: { id: 'desktop', label: 'Desktop 12', cols: 12, gutter: 24, margin: 32, maxWidth: 1200 },
  tablet: { id: 'tablet', label: 'Tablet 8', cols: 8, gutter: 20, margin: 24, maxWidth: 768 },
  mobile: { id: 'mobile', label: 'Mobile 4', cols: 4, gutter: 16, margin: 16, maxWidth: 420 }
};

export const MOTION_CATEGORIES = ['All', 'Entrance', 'Text', 'Scroll', 'Shapes', 'Hover'];

export const CUSTOM_CSS_EXAMPLES = [
  { id: 'glass', label: 'Glass Card', css: 'background: rgba(255, 255, 255, 0.08);\nbackdrop-filter: blur(14px);\nborder: 1px solid rgba(255, 255, 255, 0.18);' },
  { id: 'gradtext', label: 'Gradient Text', css: 'background: linear-gradient(135deg, #0d99ff, #38bdf8, #a855f7);\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;' },
  { id: 'glow', label: 'Glow Hover', css: 'transition: box-shadow 220ms ease, transform 220ms ease;\n&:hover { box-shadow: 0 0 28px rgba(13, 153, 255, 0.55); transform: translateY(-2px); }' },
  { id: 'sticky', label: 'Sticky Bar', css: 'position: sticky;\ntop: 12px;\nz-index: 40;\nbackdrop-filter: blur(12px);' },
  { id: 'lift', label: 'Smooth Lift', css: 'transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease;\n&:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25); }' }
];

export const VIDEO_BG_PRESETS = [
  { id: 'aurora', name: 'Aurora Mesh', cssBg: 'radial-gradient(60% 60% at 20% 25%, rgba(13,153,255,.55), transparent 65%), radial-gradient(55% 55% at 80% 70%, rgba(139,92,246,.5), transparent 65%), #09090b', desc: 'Ambient animated blue/violet aurora mesh loop' },
  { id: 'ocean', name: 'Deep Pulse', cssBg: 'radial-gradient(65% 65% at 30% 70%, rgba(16,185,129,.45), transparent 65%), radial-gradient(60% 60% at 75% 25%, rgba(56,189,248,.5), transparent 65%), #07111a', desc: 'Smooth emerald-to-cyan deep gradient wave loop' }
];

export const BLOCK_CATEGORIES = ['Hero', 'Navbar', 'Features', 'Patterns', 'Pricing', 'Loaders', 'Testimonials', 'Stats', 'FAQ', 'CTA', 'Footer'];

export const BLOCK_TEMPLATES = [
  // HERO
  {
    id: 'hero-split-right',
    cat: 'Hero',
    name: 'Split · Img Right',
    desc: '2-column split: headline + CTA left, visual/card right',
    svg: '<rect x="3" y="5" width="18" height="3" rx="1" fill="currentColor"/><rect x="3" y="10" width="14" height="2" rx="1" fill="currentColor" opacity=".55"/><rect x="3" y="15" width="9" height="4" rx="1.5" fill="#0d99ff"/><rect x="25" y="4" width="19" height="16" rx="2.5" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', alignItems: 'center', gap: '36px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'hero-split-left',
    cat: 'Hero',
    name: 'Split · Img Left',
    desc: '2-column split reversed: visual left, headline + CTA right',
    svg: '<rect x="3" y="4" width="19" height="16" rx="2.5" fill="currentColor" opacity=".32"/><rect x="26" y="5" width="18" height="3" rx="1" fill="currentColor"/><rect x="26" y="10" width="14" height="2" rx="1" fill="currentColor" opacity=".55"/><rect x="26" y="15" width="9" height="4" rx="1.5" fill="#0d99ff"/>',
    layout: { display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', alignItems: 'center', gap: '36px', textAlign: 'left', reverseKids: true }
  },
  {
    id: 'hero-centered',
    cat: 'Hero',
    name: 'Centered Stack',
    desc: 'Centered headline + CTA stacked cleanly above visual',
    svg: '<rect x="11" y="3" width="26" height="3" rx="1" fill="currentColor"/><rect x="16" y="8" width="16" height="2" rx="1" fill="currentColor" opacity=".55"/><rect x="19" y="12" width="10" height="3.5" rx="1.5" fill="#0d99ff"/><rect x="8" y="17.5" width="32" height="5.5" rx="2" fill="currentColor" opacity=".3"/>',
    layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '28px', textAlign: 'center', reverseKids: false }
  },
  {
    id: 'hero-bento',
    cat: 'Hero',
    name: 'Editorial Wide',
    desc: 'Asymmetric 1.4fr / 0.6fr editorial hero with tight visual card',
    svg: '<rect x="3" y="4" width="24" height="3.5" rx="1" fill="currentColor"/><rect x="3" y="10" width="20" height="2" rx="1" fill="currentColor" opacity=".55"/><rect x="3" y="15" width="11" height="4" rx="1.5" fill="#0d99ff"/><rect x="31" y="4" width="14" height="16" rx="2.5" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: '1.4fr 0.6fr', alignItems: 'center', gap: '28px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'hero-spotlight',
    cat: 'Hero',
    name: 'Spotlight Glow',
    desc: 'Centered dark spotlight hero with ambient top glow & deep vertical breathing room',
    svg: '<ellipse cx="24" cy="4" rx="18" ry="8" fill="#0d99ff" opacity=".28"/><rect x="10" y="6" width="28" height="3.5" rx="1" fill="currentColor"/><rect x="15" y="12" width="18" height="2" rx="1" fill="currentColor" opacity=".5"/><rect x="17" y="16.5" width="14" height="4" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', textAlign: 'center', padding: '72px 32px', reverseKids: false },
    sectionStyle: { backgroundImage: 'radial-gradient(65% 55% at 50% 0%, rgba(13,153,255,0.28), transparent 72%), linear-gradient(180deg, #09090b 0%, #111827 100%)', color: '#f8fafc', borderRadius: '0px' }
  },
  {
    id: 'hero-framed',
    cat: 'Hero',
    name: 'Framed Card Hero',
    desc: 'Rounded inset hero frame with glass border & elevated shadow',
    svg: '<rect x="4" y="3" width="40" height="18" rx="4" fill="currentColor" opacity=".14" stroke="#0d99ff" stroke-width="1"/><rect x="8" y="7" width="16" height="3" rx="1" fill="currentColor"/><rect x="8" y="12" width="11" height="3.5" rx="1.5" fill="#0d99ff"/><rect x="27" y="6" width="13" height="12" rx="2" fill="currentColor" opacity=".35"/>',
    layout: { display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', alignItems: 'center', gap: '32px', textAlign: 'left', reverseKids: false },
    sectionStyle: { maxWidth: '1120px', margin: '20px auto', borderRadius: '28px', padding: '48px 36px', border: '1px solid rgba(148,163,184,0.28)', boxShadow: '0 24px 60px rgba(0,0,0,0.28)' }
  },
  // FEATURES
  {
    id: 'feat-3col',
    cat: 'Features',
    name: '3-Column Grid',
    desc: 'Classic balanced 3-column feature cards grid',
    svg: '<rect x="3" y="4" width="12" height="16" rx="2" fill="currentColor" opacity=".32"/><rect x="18" y="4" width="12" height="16" rx="2" fill="currentColor" opacity=".32"/><rect x="33" y="4" width="12" height="16" rx="2" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', alignItems: 'stretch', gap: '20px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'feat-2col',
    cat: 'Features',
    name: '2-Column Cards',
    desc: 'Spacious 2-column feature cards with larger breathing room',
    svg: '<rect x="3" y="4" width="19" height="16" rx="2" fill="currentColor" opacity=".32"/><rect x="26" y="4" width="19" height="16" rx="2" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', alignItems: 'stretch', gap: '24px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'feat-bento',
    cat: 'Features',
    name: 'Bento Asymmetric',
    desc: 'Spotlight 1.45fr lead card paired with compact secondary column',
    svg: '<rect x="3" y="4" width="24" height="16" rx="2" fill="#0d99ff" opacity=".45"/><rect x="30" y="4" width="15" height="7" rx="2" fill="currentColor" opacity=".32"/><rect x="30" y="13" width="15" height="7" rx="2" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: '1.45fr 1fr', alignItems: 'stretch', gap: '18px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'feat-stack',
    cat: 'Features',
    name: 'Vertical Rows',
    desc: 'Single-column editorial feature rows stacked cleanly',
    svg: '<rect x="4" y="3" width="40" height="5" rx="1.5" fill="currentColor" opacity=".32"/><rect x="4" y="10" width="40" height="5" rx="1.5" fill="currentColor" opacity=".32"/><rect x="4" y="17" width="40" height="5" rx="1.5" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: '1fr', alignItems: 'stretch', gap: '14px', textAlign: 'left', reverseKids: false }
  },
  // PRICING
  {
    id: 'price-2col',
    cat: 'Pricing',
    name: '2-Tier Compare',
    desc: 'Side-by-side Free vs Pro pricing comparison grid',
    svg: '<rect x="5" y="4" width="17" height="16" rx="2.5" fill="currentColor" opacity=".28"/><rect x="26" y="3" width="17" height="18" rx="2.5" fill="#0d99ff" opacity=".45"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', alignItems: 'stretch', gap: '22px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'price-3col',
    cat: 'Pricing',
    name: '3-Tier SaaS',
    desc: '3-column Starter / Pro / Enterprise pricing layout',
    svg: '<rect x="3" y="5" width="12" height="14" rx="2" fill="currentColor" opacity=".28"/><rect x="18" y="3" width="12" height="18" rx="2" fill="#0d99ff" opacity=".48"/><rect x="33" y="5" width="12" height="14" rx="2" fill="currentColor" opacity=".28"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', alignItems: 'stretch', gap: '18px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'price-single',
    cat: 'Pricing',
    name: 'Single Spotlight',
    desc: 'Focused centered single pricing plan card',
    svg: '<rect x="12" y="3" width="24" height="18" rx="3" fill="#0d99ff" opacity=".45"/>',
    layout: { display: 'grid', gridTemplateColumns: 'minmax(0, 520px)', justifyContent: 'center', alignItems: 'stretch', gap: '18px', textAlign: 'center', reverseKids: false }
  },
  // NAVBAR
  {
    id: 'nav-split',
    cat: 'Navbar',
    name: 'Split Classic',
    desc: 'Brand left, links center, primary CTA right',
    svg: '<rect x="3" y="9" width="10" height="4" rx="1" fill="currentColor"/><rect x="17" y="10" width="14" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="35" y="8" width="10" height="6" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '18px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'nav-center',
    cat: 'Navbar',
    name: 'Centered Nav',
    desc: 'Centered minimal brand and navigation row',
    svg: '<rect x="16" y="5" width="16" height="3.5" rx="1" fill="currentColor"/><rect x="10" y="12" width="28" height="2.5" rx="1" fill="currentColor" opacity=".45"/>',
    layout: { display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '10px', textAlign: 'center', reverseKids: false }
  },
  {
    id: 'nav-pill',
    cat: 'Navbar',
    name: 'Floating Pill',
    desc: 'Full rounded floating pill navbar with glass blur, border & elevation',
    svg: '<rect x="4" y="6" width="40" height="12" rx="6" fill="currentColor" opacity=".22" stroke="#0d99ff" stroke-width="1"/><rect x="9" y="10" width="8" height="4" rx="1.5" fill="currentColor"/><rect x="20" y="11" width="10" height="2" rx="1" fill="currentColor" opacity=".5"/><rect x="33" y="9.5" width="8" height="5" rx="2.5" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '16px', reverseKids: false },
    sectionStyle: { position: 'fixed', top: '14px', left: '0px', right: '0px', zIndex: '900', width: 'calc(100% - 32px)', maxWidth: '980px', margin: '0px auto', borderRadius: '999px', padding: '6px 22px', backgroundColor: 'rgba(255,255,255,0.78)', border: '1px solid rgba(148,163,184,0.32)', boxShadow: '0 12px 32px rgba(0,0,0,0.16)', backdropFilter: 'blur(14px)' }
  },
  {
    id: 'nav-glass',
    cat: 'Navbar',
    name: 'Glass Dock',
    desc: 'Rounded translucent sticky header bar with crisp bottom hairline',
    svg: '<rect x="2" y="6" width="44" height="12" rx="3" fill="currentColor" opacity=".16" stroke="currentColor" stroke-opacity=".35"/><rect x="6" y="10" width="9" height="4" rx="1" fill="currentColor"/><rect x="34" y="9" width="9" height="6" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '20px', reverseKids: false },
    sectionStyle: { position: 'fixed', top: '10px', left: '0px', right: '0px', zIndex: '900', width: 'calc(100% - 24px)', maxWidth: '1120px', margin: '0px auto', borderRadius: '16px', padding: '6px 20px', backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)', border: '1px solid rgba(148,163,184,0.22)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }
  },
  // LOADERS & SKELETONS (Live previewable loading UI blocks!)
  {
    id: 'loader-card-skel',
    cat: 'Loaders',
    name: 'Card Skeleton',
    desc: 'Animated shimmer skeleton for media + title + body cards',
    svg: '<rect x="6" y="3" width="36" height="9" rx="2" fill="currentColor" opacity=".35"/><rect x="6" y="14" width="24" height="2.5" rx="1" fill="#0d99ff" opacity=".6"/><rect x="6" y="18.5" width="32" height="2" rx="1" fill="currentColor" opacity=".25"/>',
    loaderHtml: '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;width:100%"><div style="padding:16px;border-radius:14px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.18)"><div class="ax-skel" style="height:110px;border-radius:10px;margin-bottom:12px"></div><div class="ax-skel" style="height:16px;width:72%;border-radius:6px;margin-bottom:8px"></div><div class="ax-skel" style="height:12px;width:92%;border-radius:6px"></div></div><div style="padding:16px;border-radius:14px;background:rgba(148,163,184,.12);border:1px solid rgba(148,163,184,.18)"><div class="ax-skel" style="height:110px;border-radius:10px;margin-bottom:12px"></div><div class="ax-skel" style="height:16px;width:64%;border-radius:6px;margin-bottom:8px"></div><div class="ax-skel" style="height:12px;width:85%;border-radius:6px"></div></div></div>'
  },
  {
    id: 'loader-list-skel',
    cat: 'Loaders',
    name: 'List Skeleton',
    desc: 'Avatar + 2-line shimmer rows for feeds, tables & menus',
    svg: '<circle cx="10" cy="8" r="3" fill="#0d99ff" opacity=".65"/><rect x="16" y="6" width="24" height="2" rx="1" fill="currentColor" opacity=".4"/><rect x="16" y="9.5" width="16" height="1.8" rx="1" fill="currentColor" opacity=".25"/><circle cx="10" cy="17" r="3" fill="currentColor" opacity=".35"/><rect x="16" y="15" width="22" height="2" rx="1" fill="currentColor" opacity=".35"/><rect x="16" y="18.5" width="14" height="1.8" rx="1" fill="currentColor" opacity=".2"/>',
    loaderHtml: '<div style="display:flex;flex-direction:column;gap:12px;width:100%">' + [1, 2, 3].map(() => '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;background:rgba(148,163,184,.1)"><div class="ax-skel" style="width:36px;height:36px;border-radius:999px;flex:none"></div><div style="flex:1;display:flex;flex-direction:column;gap:6px"><div class="ax-skel" style="height:13px;width:55%;border-radius:5px"></div><div class="ax-skel" style="height:10px;width:82%;border-radius:5px"></div></div></div>').join('') + '</div>'
  },
  {
    id: 'loader-spinner',
    cat: 'Loaders',
    name: 'Spinner Ring',
    desc: 'Minimal centered circular spinner with loading label',
    svg: '<circle cx="24" cy="12" r="7" stroke="currentColor" stroke-width="2.5" opacity=".2"/><path d="M24 5a7 7 0 0 1 7 7" stroke="#0d99ff" stroke-width="2.5" stroke-linecap="round"/>',
    loaderHtml: '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px;width:100%"><div class="ax-spin-ring"></div><span style="font-size:12.5px;opacity:.75;font-weight:600">Loading content…</span></div>'
  },
  {
    id: 'loader-dots',
    cat: 'Loaders',
    name: 'Pulse Dots',
    desc: '3 rhythmic bouncing dots ideal for AI chat & async actions',
    svg: '<circle cx="15" cy="12" r="3" fill="#0d99ff"/><circle cx="24" cy="12" r="3" fill="#0d99ff" opacity=".65"/><circle cx="33" cy="12" r="3" fill="#0d99ff" opacity=".35"/>',
    loaderHtml: '<div style="display:flex;align-items:center;justify-content:center;gap:8px;padding:28px;width:100%"><i class="ax-pdot"></i><i class="ax-pdot" style="animation-delay:.16s"></i><i class="ax-pdot" style="animation-delay:.32s"></i></div>'
  },
  {
    id: 'loader-progress',
    cat: 'Loaders',
    name: 'Shimmer Bar',
    desc: 'Indeterminate glowing top progress bar for page/section transitions',
    svg: '<rect x="5" y="10" width="38" height="4" rx="2" fill="currentColor" opacity=".22"/><rect x="11" y="10" width="18" height="4" rx="2" fill="#0d99ff"/>',
    loaderHtml: '<div style="display:flex;flex-direction:column;gap:8px;padding:24px;width:100%;max-width:420px;margin:0 auto"><div class="ax-prog-track"><div class="ax-prog-bar"></div></div><span style="font-size:11.5px;opacity:.7;text-align:center">Syncing workspace…</span></div>'
  },
  // TESTIMONIALS
  {
    id: 'test-3col',
    cat: 'Testimonials',
    name: '3-Col Quotes',
    desc: 'Balanced 3-column social proof cards with soft elevation',
    svg: '<rect x="3" y="4" width="12" height="16" rx="2" fill="currentColor" opacity=".25"/><rect x="18" y="4" width="12" height="16" rx="2" fill="#0d99ff" opacity=".35"/><rect x="33" y="4" width="12" height="16" rx="2" fill="currentColor" opacity=".25"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', alignItems: 'stretch', gap: '20px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'test-featured',
    cat: 'Testimonials',
    name: 'Featured Quote',
    desc: 'Centered large editorial quote spotlight with generous padding',
    svg: '<rect x="8" y="4" width="32" height="16" rx="3" fill="currentColor" opacity=".2" stroke="#0d99ff" stroke-width="1"/><rect x="14" y="8" width="20" height="2.5" rx="1" fill="currentColor"/><rect x="18" y="13" width="12" height="2" rx="1" fill="currentColor" opacity=".5"/>',
    layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', textAlign: 'center', padding: '48px 32px', reverseKids: false },
    sectionStyle: { borderRadius: '20px', border: '1px solid rgba(148,163,184,0.22)' }
  },
  // STATS
  {
    id: 'stats-4bar',
    cat: 'Stats',
    name: '4-Metric Bar',
    desc: 'Horizontal 4-column KPI strip with crisp centered metrics',
    svg: '<rect x="3" y="6" width="9" height="12" rx="2" fill="#0d99ff" opacity=".4"/><rect x="14" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/><rect x="25" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/><rect x="36" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', alignItems: 'center', gap: '16px', textAlign: 'center', reverseKids: false }
  },
  {
    id: 'stats-2x2',
    cat: 'Stats',
    name: '2×2 KPI Grid',
    desc: 'Compact 2×2 dashboard telemetry grid',
    svg: '<rect x="5" y="3" width="18" height="8" rx="2" fill="currentColor" opacity=".32"/><rect x="25" y="3" width="18" height="8" rx="2" fill="#0d99ff" opacity=".4"/><rect x="5" y="13" width="18" height="8" rx="2" fill="currentColor" opacity=".32"/><rect x="25" y="13" width="18" height="8" rx="2" fill="currentColor" opacity=".32"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', alignItems: 'stretch', gap: '14px', textAlign: 'left', reverseKids: false }
  },
  // FAQ
  {
    id: 'faq-stack',
    cat: 'FAQ',
    name: 'Accordion Stack',
    desc: 'Single centered column FAQ stack (max 760px width)',
    svg: '<rect x="8" y="3" width="32" height="4.5" rx="1.5" fill="currentColor" opacity=".35"/><rect x="8" y="9.5" width="32" height="4.5" rx="1.5" fill="currentColor" opacity=".25"/><rect x="8" y="16" width="32" height="4.5" rx="1.5" fill="currentColor" opacity=".25"/>',
    layout: { display: 'grid', gridTemplateColumns: 'minmax(0, 760px)', justifyContent: 'center', gap: '12px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'faq-2col',
    cat: 'FAQ',
    name: '2-Col FAQ Grid',
    desc: 'Two-column scannable Q&A layout',
    svg: '<rect x="4" y="4" width="18" height="7" rx="1.5" fill="currentColor" opacity=".3"/><rect x="26" y="4" width="18" height="7" rx="1.5" fill="currentColor" opacity=".3"/><rect x="4" y="13" width="18" height="7" rx="1.5" fill="currentColor" opacity=".3"/><rect x="26" y="13" width="18" height="7" rx="1.5" fill="currentColor" opacity=".3"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '20px', textAlign: 'left', reverseKids: false }
  },
  // CTA
  {
    id: 'cta-center',
    cat: 'CTA',
    name: 'Centered Banner',
    desc: 'High-impact centered CTA banner with generous vertical padding',
    svg: '<rect x="10" y="5" width="28" height="3.5" rx="1" fill="currentColor"/><rect x="15" y="10" width="18" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="18" y="14.5" width="12" height="4.5" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', textAlign: 'center', padding: '56px 28px', reverseKids: false }
  },
  {
    id: 'cta-split',
    cat: 'CTA',
    name: 'Split Action Bar',
    desc: 'Horizontal banner with headline left and CTA buttons right',
    svg: '<rect x="4" y="7" width="22" height="3.5" rx="1" fill="currentColor"/><rect x="4" y="13" width="16" height="2" rx="1" fill="currentColor" opacity=".45"/><rect x="32" y="8" width="12" height="6" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '24px', textAlign: 'left', padding: '36px 28px', reverseKids: false }
  },
  {
    id: 'cta-glow',
    cat: 'CTA',
    name: 'Gradient Glow Card',
    desc: 'High-conversion rounded gradient CTA card with crisp border',
    svg: '<rect x="4" y="3" width="40" height="18" rx="4" fill="#0d99ff" opacity=".25" stroke="#0d99ff"/><rect x="12" y="7" width="24" height="3" rx="1" fill="currentColor"/><rect x="18" y="13" width="12" height="4.5" rx="2" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', textAlign: 'center', padding: '52px 32px', reverseKids: false },
    sectionStyle: { borderRadius: '24px', backgroundImage: 'linear-gradient(135deg, rgba(13,153,255,0.22), rgba(139,92,246,0.22))', border: '1px solid rgba(13,153,255,0.4)', maxWidth: '1040px', margin: '24px auto' }
  },
  // FOOTER
  {
    id: 'foot-cols',
    cat: 'Footer',
    name: 'Multi-Column',
    desc: 'Structured 4-column SaaS footer layout',
    svg: '<rect x="3" y="5" width="8" height="12" rx="1.5" fill="currentColor" opacity=".4"/><rect x="14" y="5" width="8" height="12" rx="1.5" fill="currentColor" opacity=".25"/><rect x="25" y="5" width="8" height="12" rx="1.5" fill="currentColor" opacity=".25"/><rect x="36" y="5" width="9" height="12" rx="1.5" fill="currentColor" opacity=".25"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', alignItems: 'start', gap: '24px', textAlign: 'left', reverseKids: false }
  },
  {
    id: 'foot-minimal',
    cat: 'Footer',
    name: 'Minimal Row',
    desc: 'Clean single-row footer with brand left and links right',
    svg: '<rect x="4" y="10" width="12" height="3" rx="1" fill="currentColor" opacity=".5"/><rect x="28" y="10" width="16" height="3" rx="1" fill="currentColor" opacity=".3"/>',
    layout: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '16px', textAlign: 'left', reverseKids: false }
  },
  // EXTRA STYLED COMPONENT PATTERNS (Real visual component swaps!)
  {
    id: 'nav-dark-neon',
    cat: 'Navbar',
    name: 'Dark Glass Pill',
    desc: 'Dark floating glass pill navbar with subtle neon border glow over Hero',
    svg: '<rect x="4" y="6" width="40" height="12" rx="6" fill="#09090b" stroke="#0d99ff" stroke-width="1.2"/><rect x="9" y="10" width="8" height="4" rx="1.5" fill="#fff"/><rect x="20" y="11" width="10" height="2" rx="1" fill="#fff" opacity=".6"/><rect x="33" y="9.5" width="8" height="5" rx="2.5" fill="#0d99ff"/>',
    layout: { display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: '16px', reverseKids: false },
    sectionStyle: { position: 'fixed', top: '14px', left: '0px', right: '0px', zIndex: '900', width: 'calc(100% - 32px)', maxWidth: '980px', margin: '0px auto', borderRadius: '999px', padding: '6px 22px', backgroundColor: 'rgba(9,9,11,0.82)', color: '#f8fafc', border: '1px solid rgba(13,153,255,0.45)', boxShadow: '0 14px 36px rgba(0,0,0,0.42)', backdropFilter: 'blur(16px)' }
  },
  {
    id: 'feat-glass-cards',
    cat: 'Features',
    name: 'Glass Bento Cards',
    desc: 'Frosted dark glass cards with subtle luminous border & generous depth',
    svg: '<rect x="3" y="4" width="12" height="16" rx="3" fill="#0d99ff" opacity=".2" stroke="#0d99ff"/><rect x="18" y="4" width="12" height="16" rx="3" fill="#0d99ff" opacity=".2" stroke="#0d99ff"/><rect x="33" y="4" width="12" height="16" rx="3" fill="#0d99ff" opacity=".2" stroke="#0d99ff"/>',
    layout: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', alignItems: 'stretch', gap: '20px', textAlign: 'left', reverseKids: false },
    sectionStyle: { padding: '24px', borderRadius: '22px', backgroundImage: 'linear-gradient(135deg, rgba(13,153,255,0.12), rgba(139,92,246,0.10))', border: '1px solid rgba(13,153,255,0.28)', backdropFilter: 'blur(12px)' }
  },
  {
    id: 'pat-kpi-strip',
    cat: 'Patterns',
    name: 'KPI Metrics Strip',
    desc: 'Live 4-stat KPI dashboard strip with accent badges & clean dividers',
    svg: '<rect x="3" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/><rect x="14" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/><rect x="25" y="6" width="9" height="12" rx="2" fill="currentColor" opacity=".28"/><rect x="36" y="6" width="9" height="12" rx="2" fill="#0d99ff" opacity=".55"/>',
    loaderHtml: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;width:100%"><div style="padding:16px;border-radius:14px;background:rgba(15,23,42,.06);border:1px solid rgba(148,163,184,.25)"><div style="font-size:11px;opacity:.7;font-weight:600">CONVERSION</div><div style="font-size:26px;font-weight:800;margin-top:4px">+42.8%</div><div style="font-size:11px;color:#10b981;font-weight:600;margin-top:2px">▲ +6.4% this week</div></div><div style="padding:16px;border-radius:14px;background:rgba(15,23,42,.06);border:1px solid rgba(148,163,184,.25)"><div style="font-size:11px;opacity:.7;font-weight:600">ACTIVE USERS</div><div style="font-size:26px;font-weight:800;margin-top:4px">18.4k</div><div style="font-size:11px;color:#0d99ff;font-weight:600;margin-top:2px">● Live telemetry</div></div><div style="padding:16px;border-radius:14px;background:rgba(15,23,42,.06);border:1px solid rgba(148,163,184,.25)"><div style="font-size:11px;opacity:.7;font-weight:600">RESPONSE TIME</div><div style="font-size:26px;font-weight:800;margin-top:4px">38ms</div><div style="font-size:11px;color:#10b981;font-weight:600;margin-top:2px">99.98% uptime</div></div></div>`
  },
  {
    id: 'pat-callout-glass',
    cat: 'Patterns',
    name: 'Feature Callout Banner',
    desc: 'High-contrast announcement banner with badge, copy & primary CTA',
    svg: '<rect x="3" y="5" width="42" height="14" rx="4" fill="#0d99ff" opacity=".22" stroke="#0d99ff"/><rect x="7" y="9" width="20" height="3" rx="1" fill="currentColor"/><rect x="7" y="13.5" width="14" height="2" rx="1" fill="currentColor" opacity=".5"/><rect x="33" y="9" width="9" height="6" rx="3" fill="#0d99ff"/>',
    loaderHtml: `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:20px 24px;border-radius:16px;background:linear-gradient(135deg,rgba(13,153,255,.16),rgba(139,92,246,.14));border:1px solid rgba(13,153,255,.4);width:100%"><div><span style="display:inline-block;padding:2px 8px;border-radius:999px;background:#0d99ff;color:#fff;font-size:10px;font-weight:700;margin-bottom:6px">NEW PATTERN</span><div style="font-size:17px;font-weight:800">Ship pixel-perfect components 3× faster</div><div style="font-size:13px;opacity:.78;margin-top:2px">Replace this container with a clean announcement callout using your :root tokens.</div></div><span style="padding:9px 16px;border-radius:10px;background:#0d99ff;color:#fff;font-size:13px;font-weight:700">Get Started →</span></div>`
  },
  {
    id: 'pat-cmd-bar',
    cat: 'Patterns',
    name: 'Command Search Bar',
    desc: 'Spotlight / Cmd+K quick search & action bar component',
    svg: '<rect x="4" y="6" width="40" height="12" rx="6" fill="currentColor" opacity=".18" stroke="currentColor" stroke-opacity=".4"/><circle cx="10" cy="12" r="2.2" stroke="#0d99ff" stroke-width="1.2"/><rect x="15" y="11" width="16" height="2" rx="1" fill="currentColor" opacity=".6"/><rect x="35" y="9.5" width="6" height="5" rx="1.5" fill="currentColor" opacity=".3"/>',
    loaderHtml: `<div style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:14px;background:rgba(15,23,42,.08);border:1px solid rgba(148,163,184,.35);box-shadow:0 10px 28px rgba(0,0,0,.1);width:100%"><span style="color:#0d99ff;font-weight:800;font-size:15px">⌘</span><span style="flex:1;font-size:14px;opacity:.65">Search components, actions, or jump to page…</span><kbd style="padding:3px 7px;border-radius:6px;border:1px solid rgba(148,163,184,.4);font-size:11px;font-weight:700">⌘K</kbd></div>`
  },
  {
    id: 'pat-tabs-card',
    cat: 'Patterns',
    name: 'Segmented Tabs Card',
    desc: 'Clean tabbed content card with pill tab bar & active panel',
    svg: '<rect x="4" y="3" width="40" height="18" rx="3" fill="currentColor" opacity=".14" stroke="currentColor" stroke-opacity=".3"/><rect x="7" y="5.5" width="10" height="3.5" rx="1.5" fill="#0d99ff"/><rect x="19" y="5.5" width="10" height="3.5" rx="1.5" fill="currentColor" opacity=".3"/><rect x="7" y="12" width="32" height="2" rx="1" fill="currentColor" opacity=".5"/><rect x="7" y="15.5" width="22" height="2" rx="1" fill="currentColor" opacity=".35"/>',
    loaderHtml: `<div style="padding:18px;border-radius:16px;border:1px solid rgba(148,163,184,.28);background:rgba(15,23,42,.04);width:100%"><div style="display:inline-flex;gap:4px;padding:4px;border-radius:10px;background:rgba(148,163,184,.16);margin-bottom:14px"><span style="padding:5px 12px;border-radius:7px;background:#0d99ff;color:#fff;font-size:12px;font-weight:700">Overview</span><span style="padding:5px 12px;font-size:12px;opacity:.7;font-weight:600">Analytics</span><span style="padding:5px 12px;font-size:12px;opacity:.7;font-weight:600">Settings</span></div><div style="font-size:15px;font-weight:700;margin-bottom:4px">Structured Tabbed Pattern</div><div style="font-size:13px;opacity:.75">Clean segmented tabs ready to be wired into your React / Tailwind component.</div></div>`
  },
  {
    id: 'pat-empty-state',
    cat: 'Patterns',
    name: 'Empty State Card',
    desc: 'Dashed empty state pattern with icon badge, copy & primary CTA',
    svg: '<rect x="4" y="3" width="40" height="18" rx="3" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="2 2"/><circle cx="24" cy="9" r="2.5" fill="#0d99ff" opacity=".7"/><rect x="15" y="13.5" width="18" height="2" rx="1" fill="currentColor" opacity=".55"/><rect x="19" y="17" width="10" height="2.5" rx="1.2" fill="#0d99ff"/>',
    loaderHtml: `<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:28px 20px;border-radius:16px;border:1.5px dashed rgba(148,163,184,.45);width:100%"><div style="width:40px;height:40px;border-radius:12px;background:rgba(13,153,255,.15);color:#0d99ff;display:grid;place-items:center;font-weight:800;font-size:18px">+</div><div style="font-size:15px;font-weight:700">No items created yet</div><div style="font-size:12.5px;opacity:.72;max-width:280px">Start by creating your first item or importing an existing template.</div><span style="margin-top:4px;padding:7px 14px;border-radius:9px;background:#0d99ff;color:#fff;font-size:12px;font-weight:700">+ Create First Item</span></div>`
  },
  {
    id: 'pat-toast-bar',
    cat: 'Patterns',
    name: 'Status Alert Banner',
    desc: 'Compact inline status / notification strip with action link',
    svg: '<rect x="3" y="8" width="42" height="8" rx="4" fill="#10b981" opacity=".22" stroke="#10b981"/><circle cx="8" cy="12" r="1.8" fill="#10b981"/><rect x="12" y="11" width="20" height="2" rx="1" fill="currentColor" opacity=".7"/><rect x="36" y="10.5" width="6" height="3" rx="1" fill="#10b981"/>',
    loaderHtml: `<div style="display:flex;align-items:center;gap:10px;padding:11px 16px;border-radius:12px;background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.4);width:100%"><span style="width:8px;height:8px;border-radius:50%;background:#10b981;flex:none"></span><span style="flex:1;font-size:13px;font-weight:600">All systems operational — Design System synced cleanly.</span><span style="font-size:12px;font-weight:700;color:#10b981">Details →</span></div>`
  }
];

export const MASK_PRESETS = [
  {
    id: 'arc-bottom',
    group: 'section',
    name: 'Bottom Arc',
    svg: '<path d="M2 2h24v12Q14 20 2 14z" fill="currentColor" opacity=".82"/>',
    build: d => `ellipse(${100 + d * 2}% ${100 - Math.min(d, 40)}% at 50% ${Math.min(d, 30)}%)`
  },
  {
    id: 'arc-top',
    group: 'section',
    name: 'Top Arc',
    svg: '<path d="M2 6Q14 0 26 6v12H2z" fill="currentColor" opacity=".82"/>',
    build: d => `ellipse(${100 + d * 2}% ${100 - Math.min(d, 40)}% at 50% ${100 - Math.min(d, 30)}%)`
  },
  {
    id: 'arc-both',
    group: 'section',
    name: 'Double Arc',
    svg: '<path d="M2 5Q14 0 26 5v10Q14 20 2 15z" fill="currentColor" opacity=".82"/>',
    build: d => {
      const c = Math.max(2, Math.min(28, d));
      return `polygon(0 ${c}%, 15% ${Math.round(c * 0.45)}%, 35% ${Math.round(c * 0.12)}%, 50% 0%, 65% ${Math.round(c * 0.12)}%, 85% ${Math.round(c * 0.45)}%, 100% ${c}%, 100% ${100 - c}%, 85% ${100 - Math.round(c * 0.45)}%, 65% ${100 - Math.round(c * 0.12)}%, 50% 100%, 35% ${100 - Math.round(c * 0.12)}%, 15% ${100 - Math.round(c * 0.45)}%, 0 ${100 - c}%)`;
    }
  },
  {
    id: 'diag-bottom',
    group: 'section',
    name: 'Diagonal',
    svg: '<path d="M2 2h24v11L2 18z" fill="currentColor" opacity=".82"/>',
    build: d => `polygon(0 0, 100% 0, 100% ${100 - d}%, 0 100%)`
  },
  {
    id: 'chevron-bottom',
    group: 'section',
    name: 'Chevron',
    svg: '<path d="M2 2h24v11l-12 5-12-5z" fill="currentColor" opacity=".82"/>',
    build: d => `polygon(0 0, 100% 0, 100% ${100 - d}%, 50% 100%, 0 ${100 - d}%)`
  },
  {
    id: 'wave-bottom',
    group: 'section',
    name: 'Wave',
    svg: '<path d="M2 2h24v12q-6 4-12 0T2 14z" fill="currentColor" opacity=".82"/>',
    build: d => {
      const c = Math.max(3, Math.min(30, d));
      const hi = 100 - Math.round(c * 0.25);
      const lo = 100 - c;
      return `polygon(0 0, 100% 0, 100% ${lo}%, 85% ${hi}%, 68% ${100 - Math.round(c * 0.85)}%, 50% ${100 - Math.round(c * 0.4)}%, 32% ${hi}%, 15% ${100 - Math.round(c * 0.85)}%, 0 ${lo}%)`;
    }
  },
  {
    id: 'cube',
    group: 'media',
    name: 'Cube',
    roundable: true,
    svg: '<polygon points="14,1 25,6 25,14 14,19 3,14 3,6" fill="currentColor" opacity=".82"/><path d="M14 1v18M3 6l11 5 11-5" stroke="#18181b" stroke-width="1"/>',
    build: d => {
      const s = Math.max(12, Math.min(36, 16 + Math.round(d * 0.45)));
      return `polygon(50% 0%, 100% ${s}%, 100% ${100 - s}%, 50% 100%, 0% ${100 - s}%, 0% ${s}%)`;
    }
  },
  {
    id: 'circle',
    group: 'media',
    name: 'Circle',
    svg: '<circle cx="14" cy="10" r="8" fill="currentColor" opacity=".82"/>',
    build: d => `circle(${Math.max(20, 50 - Math.round(d / 3))}% at 50% 50%)`
  },
  {
    id: 'pill',
    group: 'media',
    name: 'Pill',
    svg: '<rect x="3" y="4" width="22" height="12" rx="6" fill="currentColor" opacity=".82"/>',
    build: d => `inset(${Math.round(d / 4)}% 0 round 999px)`
  },
  {
    id: 'hexagon',
    group: 'media',
    name: 'Hexagon',
    roundable: true,
    svg: '<polygon points="14,2 24,6 24,14 14,18 4,14 4,6" fill="currentColor" opacity=".82"/>',
    build: () => 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)'
  },
  {
    id: 'diamond',
    group: 'media',
    name: 'Diamond',
    roundable: true,
    svg: '<polygon points="14,1 25,10 14,19 3,10" fill="currentColor" opacity=".82"/>',
    build: () => 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'
  },
  {
    id: 'bevel',
    group: 'media',
    name: 'Bevel',
    roundable: true,
    svg: '<polygon points="6,2 22,2 26,6 26,14 22,18 6,18 2,14 2,6" fill="currentColor" opacity=".82"/>',
    build: d => {
      const c = Math.max(4, Math.min(30, d));
      return `polygon(${c}% 0%, ${100 - c}% 0%, 100% ${c}%, 100% ${100 - c}%, ${100 - c}% 100%, ${c}% 100%, 0% ${100 - c}%, 0% ${c}%)`;
    }
  },
  {
    id: 'blob',
    group: 'media',
    name: 'Blob',
    roundable: true,
    defaultRound: 38,
    svg: '<path d="M14 2c6 0 11 3 10 8s-4 9-10 8-11-3-10-8 4-8 10-8z" fill="currentColor" opacity=".82"/>',
    build: () => 'polygon(18% 6%, 55% 2%, 88% 14%, 97% 48%, 85% 86%, 46% 98%, 12% 84%, 3% 44%)'
  }
];

export const MOTION_PRESETS = [
  // Entrance
  { id: 'fade-up', cat: 'Entrance', name: 'Fade Up', tag: 'Entrance', trigger: 'on-mount', duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{opacity:0;transform:translateY(22px)}100%{opacity:1;transform:translateY(0)}', spec: 'Fade in while translating up 22px on viewport enter.', gsap: 'gsap.from(el, { y: 24, opacity: 0, duration: 0.55, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });' },
  { id: 'spring-scale', cat: 'Entrance', name: 'Spring Pop', tag: 'Entrance', trigger: 'on-mount', duration: 480, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', keyframes: '0%{opacity:0;transform:scale(0.86)}100%{opacity:1;transform:scale(1)}', spec: 'Spring scale entrance from 0.86 to 1.0 with slight overshoot.', gsap: 'gsap.from(el, { scale: 0.86, opacity: 0, duration: 0.5, ease: "back.out(1.7)" });' },
  { id: 'blur-reveal', cat: 'Entrance', name: 'Blur Reveal', tag: 'Entrance', trigger: 'on-mount', duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{opacity:0;filter:blur(10px);transform:translateY(8px)}100%{opacity:1;filter:blur(0);transform:translateY(0)}', spec: 'Apple/Linear-style blur-to-sharp entrance.', gsap: 'gsap.from(el, { opacity: 0, filter: "blur(10px)", y: 8, duration: 0.6, ease: "power3.out" });' },
  { id: 'slide-in', cat: 'Entrance', name: 'Slide Left', tag: 'Entrance', trigger: 'on-mount', duration: 500, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', keyframes: '0%{opacity:0;transform:translateX(-28px)}100%{opacity:1;transform:translateX(0)}', spec: 'Smooth horizontal slide-in from -28px with opacity reveal.', gsap: 'gsap.from(el, { x: -32, opacity: 0, duration: 0.5, ease: "expo.out" });' },
  // Text Motion
  { id: 'split-text', cat: 'Text', name: 'Split Words', tag: 'Text', trigger: 'on-mount', duration: 680, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{opacity:0;clip-path:inset(0 0 100% 0);transform:translateY(18px)}100%{opacity:1;clip-path:inset(0 0 0% 0);transform:translateY(0)}', spec: 'Editorial SplitText masked line/word rise reveal (stagger 0.04s per word).', gsap: 'const split = SplitText.create(el, { type: "words,lines", mask: "lines" }); gsap.from(split.words, { yPercent: 110, stagger: 0.04, duration: 0.65, ease: "power3.out" });' },
  { id: 'typewriter', cat: 'Text', name: 'Type Reveal', tag: 'Text', trigger: 'on-mount', duration: 900, easing: 'steps(24, end)', keyframes: '0%{clip-path:inset(0 100% 0 0)}100%{clip-path:inset(0 0 0 0)}', spec: 'Crisp left-to-right clip typewriter reveal for hero badges & headlines.', gsap: 'gsap.fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power2.inOut" });' },
  { id: 'tracking-expand', cat: 'Text', name: 'Tracking In', tag: 'Text', trigger: 'on-mount', duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{opacity:0;letter-spacing:0.16em;filter:blur(4px)}100%{opacity:1;letter-spacing:normal;filter:blur(0)}', spec: 'Cinematic wide-tracking contraction to normal spacing with fade-in.', gsap: 'gsap.from(el, { opacity: 0, letterSpacing: "0.14em", duration: 0.65, ease: "power3.out" });' },
  // Scroll / Parallax
  { id: 'parallax-slow', cat: 'Scroll', name: 'Parallax Slow', tag: 'Parallax', trigger: 'scroll', parallax: 0.25, duration: 700, easing: 'linear', keyframes: '0%{transform:translateY(18px)}50%{transform:translateY(-18px)}100%{transform:translateY(18px)}', spec: 'Subtle vertical scroll parallax (speed 0.25x scrubbed to viewport scroll).', gsap: 'gsap.to(el, { yPercent: -16, ease: "none", scrollTrigger: { trigger: el, scrub: true } });' },
  { id: 'parallax-fast', cat: 'Scroll', name: 'Parallax Deep', tag: 'Parallax', trigger: 'scroll', parallax: 0.55, duration: 700, easing: 'linear', keyframes: '0%{transform:translateY(28px) scale(0.97)}50%{transform:translateY(-28px) scale(1.02)}100%{transform:translateY(28px) scale(0.97)}', spec: 'Strong foreground depth parallax (speed 0.55x scrubbed to scroll).', gsap: 'gsap.to(el, { yPercent: -32, ease: "none", scrollTrigger: { trigger: el, scrub: 0.6 } });' },
  { id: 'scroll-reveal', cat: 'Scroll', name: 'Scroll Scale', tag: 'Scroll', trigger: 'scroll', duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{opacity:0.2;transform:scale(0.9) translateY(30px)}100%{opacity:1;transform:scale(1) translateY(0)}', spec: 'Scrubbed scale-up reveal as section scrolls into view.', gsap: 'gsap.from(el, { scale: 0.9, y: 36, opacity: 0, scrollTrigger: { trigger: el, start: "top 85%", end: "top 35%", scrub: true } });' },
  // Shapes Motion
  { id: 'shape-morph', cat: 'Shapes', name: 'Blob Morph', tag: 'Shape', trigger: 'loop', duration: 4200, easing: 'ease-in-out', keyframes: '0%,100%{border-radius:42% 58% 64% 36%/46% 40% 60% 54%;transform:rotate(0deg)}50%{border-radius:62% 38% 36% 64%/58% 62% 38% 42%;transform:rotate(2deg)}', spec: 'Organic continuous border-radius / SVG shape morph loop.', gsap: 'gsap.to(el, { borderRadius: "62% 38% 36% 64%", repeat: -1, yoyo: true, duration: 3.5, ease: "sine.inOut" });' },
  { id: 'float', cat: 'Shapes', name: 'Gentle Float', tag: 'Shape', trigger: 'loop', duration: 2800, easing: 'ease-in-out', keyframes: '0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}', spec: 'Continuous ambient vertical float (-8px) for cards/shapes/illustrations.', gsap: 'gsap.to(el, { y: -10, repeat: -1, yoyo: true, duration: 2.2, ease: "sine.inOut" });' },
  // Hover & Micro-interactions
  { id: 'hover-lift', cat: 'Hover', name: 'Hover Lift', tag: 'Hover', trigger: 'hover', duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%{transform:translateY(0)}50%{transform:translateY(-6px) scale(1.015)}100%{transform:translateY(0)}', hoverCss: 'transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 240ms ease; &:hover { transform: translateY(-4px) scale(1.01); box-shadow: 0 14px 32px rgba(0,0,0,.18); }', spec: 'Card/CTA micro-lift (-4px, scale 1.01) with deeper shadow on hover.' },
  { id: 'tilt-3d', cat: 'Hover', name: '3D Card Tilt', tag: 'Hover', trigger: 'hover', duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', keyframes: '0%,100%{transform:perspective(700px) rotateY(0)}50%{transform:perspective(700px) rotateY(-8deg) rotateX(4deg)}', hoverCss: 'transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1); transform-style: preserve-3d; &:hover { transform: perspective(700px) rotateY(-6deg) rotateX(4deg) translateY(-3px); }', spec: 'Subtle 3D perspective card tilt on hover.' },
  { id: 'pulse-cta', cat: 'Hover', name: 'Pulse Glow', tag: 'Loop', trigger: 'loop', duration: 1800, easing: 'ease-in-out', keyframes: '0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.03);filter:brightness(1.08)}', spec: 'Subtle breathing scale & brightness pulse for primary CTAs.' },
  { id: 'press-tactile', cat: 'Hover', name: 'Tactile Press', tag: 'Active', trigger: 'active', duration: 160, easing: 'cubic-bezier(0.2, 0, 0, 1)', keyframes: '0%{transform:scale(1)}50%{transform:scale(0.95)}100%{transform:scale(1)}', hoverCss: 'transition: transform 150ms cubic-bezier(0.2, 0, 0, 1); &:active { transform: scale(0.96); }', spec: 'Tactile 0.96 scale compression on press/active.' }
];

export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export const icon = d =>
  `<svg class="ax-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const isApexNode = el =>
  !el || el === document.body || el === document.documentElement || el.id === 'apexui-host' || !!el.closest?.('#apexui-host,[data-apexui]');

// HSV <-> HEX color math for 100% custom Shadow DOM 2D color picker (zero native OS picker!)
export const hexToHsv = hex => {
  const clean = (hex || '#0d99ff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0');
  const r = (parseInt(full.slice(0, 2), 16) || 0) / 255;
  const g = (parseInt(full.slice(2, 4), 16) || 0) / 255;
  const b = (parseInt(full.slice(4, 6), 16) || 0) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max ? d / max : 0;
  return { h, s, v: max };
};

export const hsvToHex = (h, s, v) => {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return '#' + [r + m, g + m, b + m].map(n => Math.max(0, Math.min(255, Math.round(n * 255))).toString(16).padStart(2, '0')).join('');
};

export const hexToRgba = (hex, alpha = 1) => {
  const clean = (hex || '#0d99ff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const a = Math.max(0, Math.min(1, Number(alpha)));
  return a >= 0.995 ? `#${full.slice(0, 6)}` : `rgba(${r}, ${g}, ${b}, ${Math.round(a * 100) / 100})`;
};

export const buildGradientString = ({ gtype = 'linear', angle = 135, radialSize = 65, cx = 50, cy = 50, stops = [] }) => {
  const validStops = (stops.length ? stops : [{ c: '#0d99ff', p: 0 }, { c: '#38bdf8', p: 100 }])
    .map(s => `${hexToRgba(s.c, s.a ?? 1)} ${Math.max(0, Math.min(100, Math.round(s.p)))}%`)
    .join(', ');
  const px = Math.max(-50, Math.min(150, Math.round(cx ?? 50)));
  const py = Math.max(-50, Math.min(150, Math.round(cy ?? 50)));
  if (gtype === 'radial') {
    const sz = Math.max(12, Math.min(250, Math.round(radialSize || 65)));
    return `radial-gradient(${sz}% ${sz}% at ${px}% ${py}%, ${validStops})`;
  }
  if (gtype === 'conic') return `conic-gradient(from ${Math.round(angle)}deg at ${px}% ${py}%, ${validStops})`;
  return `linear-gradient(${Math.round(angle)}deg, ${validStops})`;
};

// Smooth rounded SVG path (objectBoundingBox 0..1) from CSS polygon(% %) for Blob, Cube, Hexagon, Diamond, Bevel, Pen!
export const polygonToRoundedSvgPath = (polyStr, roundPct = 20) => {
  const pairs = String(polyStr || '').match(/[\d.]+%?\s+[\d.]+%?/g);
  if (!pairs || pairs.length < 3) return '';
  const pts = pairs.map(p => {
    const [x, y] = p.trim().split(/\s+/).map(v => parseFloat(v) / 100);
    return { x: Math.max(0, Math.min(1, x || 0)), y: Math.max(0, Math.min(1, y || 0)) };
  });
  const t = Math.max(0, Math.min(0.48, (Number(roundPct) || 0) / 100));
  if (t <= 0.005) return '';
  const n = pts.length;
  const segs = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const cur = pts[i];
    const next = pts[(i + 1) % n];
    const p1x = cur.x + (prev.x - cur.x) * t;
    const p1y = cur.y + (prev.y - cur.y) * t;
    const p2x = cur.x + (next.x - cur.x) * t;
    const p2y = cur.y + (next.y - cur.y) * t;
    if (i === 0) segs.push(`M ${p1x.toFixed(4)} ${p1y.toFixed(4)}`);
    else segs.push(`L ${p1x.toFixed(4)} ${p1y.toFixed(4)}`);
    segs.push(`Q ${cur.x.toFixed(4)} ${cur.y.toFixed(4)} ${p2x.toFixed(4)} ${p2y.toFixed(4)}`);
  }
  segs.push('Z');
  return segs.join(' ');
};

// Returns #09090b or #ffffff for maximum WCAG legibility on top of any hex background
export const contrastTextFor = hex => {
  const clean = (hex || '#0d99ff').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean.padEnd(6, '0');
  const [r, g, b] = [0, 2, 4].map(i => {
    const c = (parseInt(full.slice(i, i + 2), 16) || 0) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.36 ? '#09090b' : '#ffffff';
};

// Smart DESIGN.md parser — fixes neutral-as-primary bugs (e.g. Orange Maroc), supports --vars & dot-tokens!
export const parseDesignMd = text => {
  const raw = String(text || '');
  const vars = [];
  const seen = new Set();
  for (const m of raw.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;\n`]+)/gi)) {
    const k = m[1].trim();
    const v = m[2].trim().replace(/['"`]+$/g, '');
    if (!seen.has(k) && v && v.length < 120 && !/[{}<>]/.test(v)) {
      seen.add(k);
      vars.push({ n: k, v });
    }
  }
  const dotTokens = {};
  for (const m of raw.matchAll(/`?([a-z][a-z0-9_-]*\.[a-z0-9_.-]+)\s*[:=]\s*([^`,;\n|]+)`?/gi)) {
    const k = m[1].trim().toLowerCase();
    const v = m[2].trim().replace(/['"`]+$/g, '');
    if (v && v.length < 100 && !/[{}<>]/.test(v)) {
      dotTokens[k] = v;
      const cssVar = '--' + k.replace(/\./g, '-');
      if (!seen.has(cssVar)) {
        seen.add(cssVar);
        vars.push({ n: cssVar, v });
      }
    }
  }
  const hexes = [];
  for (const m of raw.matchAll(/#([0-9a-f]{6})\b/gi)) {
    const h = '#' + m[1].toLowerCase();
    if (!hexes.includes(h)) hexes.push(h);
    if (hexes.length >= 16) break;
  }

  const isChromatic = h => {
    const hsv = hexToHsv(h);
    return hsv.s >= 0.28 && hsv.v >= 0.18;
  };
  const semantic = {};
  const semRules = [
    ['primary', /(?<![a-z-])(?:brand|accent|cta|action|primary(?!\s*(?:text|fg|bg|background|surface|ink)))[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, true],
    ['secondary', /(?<![a-z-])(?:secondary(?!\s*(?:text|fg|bg|surface))|accent-2|highlight|hover)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, true],
    ['bg', /(?:background|bg[.\-_ ]?(?:page|canvas|base|primary)|canvas|dark\s*bg|fond)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, false],
    ['surface', /(?:surface|card|panel|elevated|bg[.\-_ ]?secondary)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, false],
    ['text', /(?:text[.\-_ ]?(?:primary|main)?|foreground|ink|body\s*color)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, false],
    ['muted', /(?:muted|subtle|caption|text[.\-_ ]?secondary)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, false],
    ['border', /(?:border|stroke|divider|line)[^#\n]{0,44}(#[0-9a-f]{3,6})\b/gi, false]
  ];
  semRules.forEach(([role, re, requireChromatic]) => {
    for (const m of raw.matchAll(re)) {
      const col = normalizeColor(m[1]);
      if (requireChromatic && !isChromatic(col)) continue;
      semantic[role] = col;
      break;
    }
  });

  // Always prefer vivid chromatic brand color for primary (never white/black!)
  if (!semantic.primary || !isChromatic(semantic.primary)) {
    const vivid = hexes.find(isChromatic);
    if (vivid) semantic.primary = vivid;
  }
  if (!semantic.secondary) {
    const vivid2 = hexes.find(h => isChromatic(h) && h !== semantic.primary);
    if (vivid2) semantic.secondary = vivid2;
  }
  // Ensure bg / surface / text never collide or become invisible
  const neutrals = hexes.filter(h => !isChromatic(h)).sort((a, b) => hexToHsv(a).v - hexToHsv(b).v);
  if (!semantic.bg && neutrals.length >= 2) {
    const wantsDark = /\b(dark\s*mode|dark\s*theme|obsidian|noir|midnight|#000000|#09090b)\b/i.test(raw) && !/\b(light\s*theme|light\s*mode|white\s*background)\b/i.test(raw);
    semantic.bg = wantsDark ? neutrals[0] : neutrals[neutrals.length - 1];
    semantic.text = wantsDark ? neutrals[neutrals.length - 1] : neutrals[0];
    if (!semantic.surface && neutrals.length >= 3) semantic.surface = wantsDark ? neutrals[1] : neutrals[neutrals.length - 2];
  }
  if (semantic.bg && semantic.text && semantic.bg === semantic.text) {
    semantic.text = contrastTextFor(semantic.bg);
  }
  if (semantic.bg && !semantic.text) {
    semantic.text = contrastTextFor(semantic.bg);
  }
  if (!semantic.primary && !vars.length) {
    if (/orange/i.test(raw)) {
      semantic.primary = '#ff7900'; semantic.bg = '#000000'; semantic.surface = '#141414'; semantic.text = '#ffffff';
    } else if (/dexter|crimson|blood|red|rouge|netflix|cinema|thriller/i.test(raw)) {
      semantic.primary = '#e11d48'; semantic.bg = '#09090b'; semantic.surface = '#141418'; semantic.text = '#f4f4f5';
    } else if (/emerald|green|eco|nature|spotify/i.test(raw)) {
      semantic.primary = '#10b981'; semantic.bg = '#07110d'; semantic.surface = '#101d17'; semantic.text = '#ecfdf5';
    } else if (/violet|purple|linear|cyber|neon|ai/i.test(raw)) {
      semantic.primary = '#8b5cf6'; semantic.bg = '#0b0a14'; semantic.surface = '#151324'; semantic.text = '#f5f3ff';
    } else if (/minimal|apple|clean|light|blanc/i.test(raw)) {
      semantic.primary = '#0d99ff'; semantic.bg = '#ffffff'; semantic.surface = '#f4f4f5'; semantic.text = '#09090b';
    }
  }

  const fontMatch =
    raw.match(/font(?:-family|\.family\.(?:primary|stack|base|sans|display)|\.display|\.sans|\.body)?\s*[:=]\s*['"`]?([A-Za-z0-9 ,'-]{3,60})/i) ||
    raw.match(/(?:typography|typeface|police)[^:\n]{0,20}:\s*['"`]?([A-Za-z0-9 ,'-]{3,50})/i);
  const dotFont = dotTokens['font.family.primary'] || dotTokens['font.family.stack'] || dotTokens['font.family.base'] || '';
  const radiusVal =
    dotTokens['radius.md'] ||
    dotTokens['radius.base'] ||
    dotTokens['radius.lg'] ||
    dotTokens['radius.sm'] ||
    dotTokens['radius.xs'] ||
    (raw.match(/(?:border-)?radius(?:\.(?:md|sm|lg|xs|base))?\s*[:=]\s*['"`]?(\d+(?:\.\d+)?(?:px|rem))/i)?.[1] || '');
  const shadowVal =
    dotTokens['shadow.md'] ||
    dotTokens['shadow.card'] ||
    (raw.match(/(?:box-)?shadow(?:\.(?:md|sm|lg|card))?\s*[:=]\s*['"`]?(\d+px\s+\d+px\s+\d+px[^;`\n]{2,60})/i)?.[1] || '');
  return {
    vars: vars.slice(0, 32),
    semantic,
    hexes,
    font: (dotFont || (fontMatch ? fontMatch[1] : '')).trim().replace(/['"`]+$/, ''),
    radius: radiusVal ? radiusVal.trim() : '',
    shadow: shadowVal ? shadowVal.trim() : ''
  };
};

export const getFriendlyName = el => {
  if (!el || el.nodeType !== 1) return 'Element';
  const tag = el.tagName.toLowerCase();
  const map = {
    header: 'Header', nav: 'Navigation', main: 'Main', section: 'Section',
    article: 'Card', footer: 'Footer', button: 'Button', a: 'Link',
    h1: 'Heading H1', h2: 'Heading H2', h3: 'Heading H3', h4: 'Heading H4',
    p: 'Paragraph', img: 'Image', svg: 'Vector', ul: 'List', ol: 'List', li: 'Item',
    form: 'Form', input: 'Input', span: 'Text', div: 'Frame'
  };
  const roleName = map[tag] || tag;
  if (el.id) return `${roleName} · #${el.id}`;
  const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (txt && txt.length <= 28 && !el.children.length) return `${roleName} · "${txt}"`;
  if (txt && /^(h[1-4]|button|a|p|span|strong|label)$/i.test(tag)) {
    return `${roleName} · "${txt.slice(0, 22)}${txt.length > 22 ? '…' : ''}"`;
  }
  const cls = [...el.classList].find(c => !c.startsWith('ax-') && !c.startsWith('apexui-') && c.length > 1 && c.length < 24);
  return cls ? `${roleName} · .${cls}` : roleName;
};

export const getUniqueSelector = el => {
  if (!el || el.nodeType !== 1) return '';
  if (el.id) {
    const escapedId = '#' + CSS.escape(el.id);
    try {
      const matches = document.querySelectorAll(escapedId);
      if (matches.length === 1 && matches[0] === el) return escapedId;
    } catch (_) {}
  }
  const parts = [];
  let cur = el;
  while (cur && cur.nodeType === 1 && cur !== document.body && cur !== document.documentElement) {
    let seg = cur.tagName.toLowerCase();
    const cls = [...cur.classList]
      .filter(c => !c.startsWith('ax-') && !c.startsWith('apexui-') && !c.startsWith('ve-'))
      .slice(0, 2);
    if (cls.length) seg += '.' + cls.map(c => CSS.escape(c)).join('.');
    const parent = cur.parentElement;
    if (parent) {
      const same = [...parent.children].filter(n => n.tagName === cur.tagName);
      if (same.length > 1) seg += `:nth-of-type(${same.indexOf(cur) + 1})`;
    }
    parts.unshift(seg);
    const candidate = parts.join(' > ');
    try {
      const matches = document.querySelectorAll(candidate);
      if (matches.length === 1 && matches[0] === el) return candidate;
    } catch (_) {}
    cur = parent;
  }
  const fallback = parts.join(' > ');
  if (fallback && document.contains(el)) {
    try {
      const matches = document.querySelectorAll(fallback);
      if (matches.length === 1 && matches[0] === el) return fallback;
    } catch (_) {}
  }
  return fallback ? `${fallback} /* non-unique */` : '';
};

export const composeTranslate = (existingTransform, x, y) => {
  const base = (existingTransform || '')
    .replace(/\btranslate\(\s*[-\d.]+px\s*,\s*[-\d.]+px\s*\)/g, '')
    .trim();
  const tr = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  return base && base !== 'none' ? `${tr} ${base}` : tr;
};

export const sanitizeCssUrls = val =>
  String(val ?? '').replace(/url\(\s*(['"]?)(https?:\/\/[^'")]+)\1\s*\)/gi, (_, q, rawUrl) => {
    try {
      const u = new URL(rawUrl);
      u.username = ''; u.password = ''; u.search = ''; u.hash = '';
      return `url(${q}${u.toString()}${q})`;
    } catch (_) {
      return `url(${q}${rawUrl}${q})`;
    }
  });

export const readRootTokens = () => {
  const out = [];
  const seen = new Set();
  const cs = getComputedStyle(document.documentElement);
  const scanRules = rules => {
    for (const rule of rules || []) {
      if (rule.cssRules && rule.cssRules.length) scanRules(rule.cssRules);
      if (rule.selectorText && rule.selectorText.includes(':root') && rule.style) {
        for (const prop of rule.style) {
          if (prop.startsWith('--') && !seen.has(prop)) {
            const val = cs.getPropertyValue(prop).trim();
            if (/^(#|rgb|hsl|oklch|oklab)/i.test(val)) {
              seen.add(prop);
              out.push([prop, val]);
            }
          }
        }
      }
    }
  };
  for (const sheet of document.styleSheets) {
    try { scanRules(sheet.cssRules); } catch (_) {}
  }
  return out.slice(0, 32);
};

const _colorCache = new Map();
export const rgbToHex = c => {
  const m = (c || '').match(/[\d.]+/g);
  if (!m || m.length < 3 || (m[3] !== undefined && +m[3] === 0)) return '#ffffff';
  return '#' + m.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(+x))).toString(16).padStart(2, '0')).join('');
};

export const normalizeColor = v => {
  if (!v) return '#ffffff';
  if (/^#[0-9a-f]{6}$/i.test(v.trim())) return v.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v.trim())) {
    const s = v.trim().slice(1);
    return '#' + s.split('').map(c => c + c).join('').toLowerCase();
  }
  if (_colorCache.has(v)) return _colorCache.get(v);
  try {
    const tmp = document.createElement('i');
    tmp.setAttribute('data-apexui', '');
    tmp.style.color = v;
    document.body.appendChild(tmp);
    const c = getComputedStyle(tmp).color;
    tmp.remove();
    const hex = rgbToHex(c);
    _colorCache.set(v, hex);
    return hex;
  } catch (_) {
    return '#ffffff';
  }
};

export const parseShadow = z => {
  if (!z || z === 'none') return { x: 0, y: 4, b: 12, s: 0, c: '#000000', o: 0.15 };
  const c = z.match(/rgba?\([^)]+\)/);
  const n = z.replace(/rgba?\([^)]+\)/, '').match(/-?[\d.]+/g) || [];
  const m = c ? c[0].match(/[\d.]+/g) : [0, 0, 0];
  return {
    x: +n[0] || 0, y: +n[1] || 0, b: +n[2] || 0, s: +n[3] || 0,
    c: rgbToHex(c ? c[0] : 'rgb(0,0,0)'), o: m[3] !== undefined ? +m[3] : 1
  };
};

export const getUnionRect = nodes => {
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
  nodes.forEach(n => {
    const q = n.getBoundingClientRect();
    l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  });
  return { l, t, r, b };
};

export const slugify = s =>
  String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Auto-group :root & custom tokens for Figma-style Libraries view (Grid / List)
export const groupPaletteByCategory = palette => {
  const groups = [
    { name: 'Accents & Brand', items: [] },
    { name: 'Backgrounds & Surfaces', items: [] },
    { name: 'Text & Borders', items: [] },
    { name: 'Custom Tokens', items: [] }
  ];
  (palette || []).forEach(c => {
    if (c.c) return groups[3].items.push(c);
    const n = (c.n || '').toLowerCase();
    if (/(brand|accent|primary|secondary|warn|purple|emerald|blue|cyan|red|green|orange)/.test(n)) groups[0].items.push(c);
    else if (/(bg|surface|card|dark|panel|canvas)/.test(n)) groups[1].items.push(c);
    else groups[2].items.push(c);
  });
  return groups.filter(g => g.items.length > 0);
};

export const prettyTokenName = name =>
  String(name || '')
    .replace(/^--/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, m => m.toUpperCase());

export const angleToVector = (angle = 135) => {
  const rad = ((angle - 90) * Math.PI) / 180;
  const r = 0.34;
  return {
    x1: 0.5 - Math.cos(rad) * r,
    y1: 0.5 - Math.sin(rad) * r,
    x2: 0.5 + Math.cos(rad) * r,
    y2: 0.5 + Math.sin(rad) * r
  };
};

export const vectorToAngle = (x1, y1, x2, y2) => {
  const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI + 90;
  return ((Math.round(deg) % 360) + 360) % 360;
};

// Zero-dependency WCAG 2.1 Accessibility Validator (Contrast AA/AAA, Tap Targets, Alt, Labels, Headings, Font Size)
const parseRgba = str => {
  const m = String(str || '').match(/[\d.]+/g);
  if (!m || m.length < 3) return { r: 255, g: 255, b: 255, a: 0 };
  return { r: +m[0], g: +m[1], b: +m[2], a: m[3] !== undefined ? +m[3] : 1 };
};

const relLum = ({ r, g, b }) => {
  const [rs, gs, bs] = [r, g, b].map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
};

export const contrastRatio = (fg, bg) => {
  const l1 = relLum(fg), l2 = relLum(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const blendOver = (fg, bg) => {
  const a = Math.max(0, Math.min(1, fg.a ?? 1));
  return {
    r: Math.round(fg.r * a + bg.r * (1 - a)),
    g: Math.round(fg.g * a + bg.g * (1 - a)),
    b: Math.round(fg.b * a + bg.b * (1 - a)),
    a: 1
  };
};

// Extracts opaque gradient base colors from computed backgroundImage (fixes PJ 4 & PJ 5 dark-gradient contrast bug!)
const sampleGradientBg = bgImg => {
  if (!bgImg || !/gradient/i.test(bgImg)) return null;
  const cols = [];
  for (const m of bgImg.matchAll(/rgba?\(\s*[\d.\s,/]+\)/gi)) {
    const c = parseRgba(m[0]);
    if (c.a >= 0.7) cols.push(c);
  }
  if (!cols.length) return null;
  const sum = cols.reduce((acc, c) => ({ r: acc.r + c.r, g: acc.g + c.g, b: acc.b + c.b }), { r: 0, g: 0, b: 0 });
  return { r: Math.round(sum.r / cols.length), g: Math.round(sum.g / cols.length), b: Math.round(sum.b / cols.length), a: 1 };
};

const getEffectiveBg = el => {
  const layers = [];
  let cur = el;
  let base = null;
  while (cur && cur.nodeType === 1) {
    const cs = getComputedStyle(cur);
    const bg = parseRgba(cs.backgroundColor);
    const gradBase = sampleGradientBg(cs.backgroundImage);
    if (bg.a >= 0.95) {
      base = bg;
      break;
    }
    if (gradBase) {
      if (bg.a > 0.02) layers.push(bg);
      base = gradBase;
      break;
    }
    if (bg.a > 0.02) layers.push(bg);
    cur = cur.parentElement;
  }
  if (!base) {
    const bodyBg = parseRgba(getComputedStyle(document.body).backgroundColor);
    base = bodyBg.a >= 0.5 ? bodyBg : { r: 255, g: 255, b: 255, a: 1 };
  }
  let res = base;
  for (let i = layers.length - 1; i >= 0; i--) res = blendOver(layers[i], res);
  return res;
};

export const runWcagAudit = (scopeEl = null) => {
  const root = scopeEl && document.contains(scopeEl) ? scopeEl : document.body;
  const issues = [];
  let checks = 0;
  let passed = 0;
  const nodes = [root, ...root.querySelectorAll('*')].filter(
    n => n && n.nodeType === 1 && !isApexNode(n) && !/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|BR|SVG|PATH)$/i.test(n.tagName)
  );

  // 1. Heading hierarchy (when auditing page or section with headings)
  const headings = nodes.filter(n => /^H[1-6]$/.test(n.tagName) && n.offsetParent !== null);
  let prevLvl = 0;
  headings.forEach(h => {
    checks++;
    const lvl = parseInt(h.tagName[1], 10);
    if (prevLvl && lvl > prevLvl + 1) {
      issues.push({
        severity: 'warn',
        rule: 'WCAG 1.3.1',
        title: `Skipped heading H${prevLvl} → H${lvl}`,
        detail: getFriendlyName(h),
        el: h
      });
    } else {
      passed++;
    }
    prevLvl = lvl;
  });
  if (root === document.body) {
    checks++;
    const h1s = headings.filter(h => h.tagName === 'H1');
    if (h1s.length === 0) {
      issues.push({ severity: 'error', rule: 'WCAG 1.3.1', title: 'Missing main <h1> heading', detail: 'Every page should have one primary H1 landmark.', el: null });
    } else if (h1s.length > 1) {
      issues.push({ severity: 'warn', rule: 'WCAG 1.3.1', title: `Multiple <h1> tags (${h1s.length})`, detail: 'Prefer a single H1 per page.', el: h1s[1] });
    } else {
      passed++;
    }
  }

  for (const el of nodes.slice(0, 180)) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;
    const tag = el.tagName;

    // 2. Images missing alt (WCAG 1.1.1 A)
    if (tag === 'IMG') {
      checks++;
      if (!el.hasAttribute('alt') || (el.getAttribute('alt') === '' && el.getAttribute('role') !== 'presentation' && el.getAttribute('aria-hidden') !== 'true')) {
        issues.push({ severity: 'error', rule: 'WCAG 1.1.1', title: 'Image missing alt text', detail: getFriendlyName(el), el });
      } else passed++;
    }

    // 3. Interactive controls: accessible name (WCAG 4.1.2) + Tap target size (WCAG 2.5.8 AA)
    if (/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(tag)) {
      checks++;
      const txt = (el.textContent || '').trim();
      const aria = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('placeholder') || '';
      const hasLabel = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (!txt && !aria && !hasLabel && tag !== 'INPUT') {
        issues.push({ severity: 'error', rule: 'WCAG 4.1.2', title: `Empty accessible name on <${tag.toLowerCase()}>`, detail: getFriendlyName(el), el });
      } else if (tag === 'INPUT' && el.type !== 'hidden' && !aria && !hasLabel && !el.closest('label')) {
        issues.push({ severity: 'error', rule: 'WCAG 4.1.2', title: 'Form input missing <label>', detail: getFriendlyName(el), el });
      } else {
        passed++;
      }

      checks++;
      if (rect.width < 24 || rect.height < 24) {
        issues.push({ severity: 'warn', rule: 'WCAG 2.5.8', title: `Small tap target (${Math.round(rect.width)}×${Math.round(rect.height)}px)`, detail: `${getFriendlyName(el)} — min 24×24px (44px ideal)`, el });
      } else {
        passed++;
      }
    }

    // 4. Text Color Contrast (WCAG 1.4.3 AA) & Readable Font Size
    const directText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (directText && !/gradient/i.test(cs.backgroundImage) && cs.backgroundClip !== 'text') {
      const fs = parseFloat(cs.fontSize) || 16;
      const fw = parseInt(cs.fontWeight, 10) || 400;
      const isLarge = fs >= 24 || (fs >= 18.66 && fw >= 700);
      const minRatio = isLarge ? 3.0 : 4.5;
      const fg = parseRgba(cs.color);
      const bg = getEffectiveBg(el);
      if (fg.a > 0.2) {
        checks++;
        const ratio = contrastRatio(fg, bg);
        if (ratio < minRatio) {
          const whiteR = contrastRatio({ r: 255, g: 255, b: 255 }, bg);
          const darkR = contrastRatio({ r: 9, g: 9, b: 11 }, bg);
          const fixColor = whiteR >= darkR ? '#ffffff' : '#09090b';
          issues.push({
            severity: 'error',
            rule: 'WCAG 1.4.3 AA',
            title: `Low contrast ${ratio.toFixed(1)}:1 (need ≥ ${minRatio}:1)`,
            detail: getFriendlyName(el),
            el,
            fixColor
          });
        } else {
          passed++;
        }
      }
      if (fs < 11.5) {
        checks++;
        issues.push({ severity: 'warn', rule: 'Readability', title: `Tiny text (${Math.round(fs)}px)`, detail: `${getFriendlyName(el)} — recommend ≥ 12px`, el });
      }
    }
  }

  const errors = issues.filter(i => i.severity === 'error').length;
  const warnings = issues.filter(i => i.severity === 'warn').length;
  const score = checks ? Math.max(0, Math.min(100, Math.round((passed / checks) * 100))) : 100;
  const level = errors === 0 && warnings === 0 ? 'AAA / AA Pass' : errors === 0 ? 'AA Pass (Warnings)' : 'Needs AA Fixes';
  return { score, level, errors, warnings, passed, totalChecked: checks, issues: issues.slice(0, 40) };
};

export const extractPaletteFromImage = (dataUrl, maxColors = 5) =>
  new Promise(resolve => {
    try {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        const sz = 48;
        c.width = sz; c.height = sz;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve([]);
        ctx.drawImage(img, 0, 0, sz, sz);
        const data = ctx.getImageData(0, 0, sz, sz).data;
        const buckets = new Map();
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 180) continue;
          const r = Math.round(data[i] / 24) * 24, g = Math.round(data[i + 1] / 24) * 24, b = Math.round(data[i + 2] / 24) * 24;
          const key = `${r},${g},${b}`;
          buckets.set(key, (buckets.get(key) || 0) + 1);
        }
        const sorted = [...buckets.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k.split(',').map(Number));
        const picked = [];
        for (const rgb of sorted) {
          if (picked.every(p => Math.hypot(p[0] - rgb[0], p[1] - rgb[1], p[2] - rgb[2]) > 55)) picked.push(rgb);
          if (picked.length >= maxColors) break;
        }
        resolve(picked.map(([r, g, b]) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')).join('')));
      };
      img.onerror = () => resolve([]);
      img.src = dataUrl;
    } catch (_) { resolve([]); }
  });
