export const PAGE_CSS = `
html.apexui-on[data-apexm="pin"] body *:not(#apexui-host):not(#apexui-host *){cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E%3Cpath d='M4 24V13a9 9 0 119 9H4z' fill='%230d99ff' stroke='%23fff' stroke-width='1.5' stroke-linejoin='round'/%3E%3Cpath d='M13 9.5v7M9.5 13h7' stroke='%23fff' stroke-width='1.8' stroke-linecap='round'/%3E%3C/svg%3E") 4 24,crosshair!important}
html.apexui-on[data-apexm="zone"] body *:not(#apexui-host):not(#apexui-host *),
html.apexui-on[data-apexm="shape"] body *:not(#apexui-host):not(#apexui-host *),
html.apexui-on[data-apexm="pen"] body *:not(#apexui-host):not(#apexui-host *){cursor:crosshair!important}
html.apexui-on[data-apexm="text"] body *:not(#apexui-host):not(#apexui-host *){cursor:text!important}
@keyframes ax-locate-pulse{0%{outline:3px solid #0d99ff;outline-offset:4px}70%{outline:3px solid rgba(13,153,255,.35);outline-offset:10px}100%{outline:3px solid transparent;outline-offset:12px}}
[data-apex-locate="1"]{animation:ax-locate-pulse .85s ease-out 1}
@keyframes ax-bgvid-shift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
[data-apexui-bgvid]{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:0;border-radius:inherit}
[data-apexui-bgvid] video{width:100%;height:100%;object-fit:cover;display:block}
[data-apexui-bgvid] .ax-bgvid-anim{position:absolute;inset:-20%;background-size:200% 200%;animation:ax-bgvid-shift 9s ease-in-out infinite}
[data-apexui-bgvid] .ax-bgvid-ov{position:absolute;inset:0}
@keyframes ax-skel-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes ax-spin{to{transform:rotate(360deg)}}
@keyframes ax-pdot{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1.1);opacity:1}}
@keyframes ax-prog{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}
[data-apexui-loader]{width:100%;display:flex;align-items:center;justify-content:center}
.ax-skel{background:linear-gradient(90deg,rgba(148,163,184,.16) 25%,rgba(148,163,184,.34) 50%,rgba(148,163,184,.16) 75%);background-size:200% 100%;animation:ax-skel-shimmer 1.4s ease-in-out infinite}
.ax-spin-ring{width:34px;height:34px;border-radius:50%;border:3px solid rgba(148,163,184,.25);border-top-color:#0d99ff;animation:ax-spin .75s linear infinite}
.ax-pdot{width:10px;height:10px;border-radius:50%;background:#0d99ff;display:inline-block;animation:ax-pdot 1.1s ease-in-out infinite}
.ax-prog-track{width:100%;height:6px;border-radius:999px;background:rgba(148,163,184,.22);overflow:hidden}
.ax-prog-bar{width:42%;height:100%;border-radius:999px;background:linear-gradient(90deg,#0d99ff,#38bdf8);animation:ax-prog 1.3s ease-in-out infinite}
html.ax-bp-active{background:#0b0b0f!important;overflow:hidden!important}
html.ax-bp-active body{margin:60px auto 16px!important;width:var(--ax-bp-w,390px)!important;max-width:var(--ax-bp-w,390px)!important;height:min(var(--ax-bp-h,844px),calc(100vh - 80px))!important;max-height:calc(100vh - 80px)!important;overflow-y:auto!important;overflow-x:hidden!important;box-shadow:0 0 0 1px rgba(13,153,255,.45),0 24px 72px rgba(0,0,0,.75)!important;border-radius:16px!important;transition:width .22s cubic-bezier(.22,1,.36,1),height .22s cubic-bezier(.22,1,.36,1)}
`;

export const SHADOW_CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;font:12px/1.4 'Funnel Display',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#f4f4f5}
*,*::before,*::after{box-sizing:border-box;font-family:'Funnel Display',system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
button,input,select,textarea{font:inherit;color:inherit}

/* Custom Tooltip */
.ax-tip{position:fixed;z-index:2147483647;pointer-events:none;padding:6px 10px;border-radius:7px;background:#09090b;color:#f4f4f5;border:1px solid #3f3f46;font:600 11px/1.35 'Funnel Display',system-ui;box-shadow:0 8px 24px rgba(0,0,0,.6);min-width:110px;max-width:min(240px,calc(100vw - 16px));width:max-content;white-space:normal;word-break:break-word;opacity:0;transform:translateY(3px);transition:opacity .12s ease,transform .12s ease}
.ax-tip.show{opacity:1;transform:translateY(0)}

@keyframes ax-pop-in{from{opacity:0;transform:translateY(-4px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}

.ax-tab{pointer-events:auto;position:fixed;right:0;top:45%;z-index:2147483640;writing-mode:vertical-rl;background:#18181b;color:#fff;border:1px solid #3f3f46;border-right:0;border-radius:10px 0 0 10px;padding:14px 8px;font:600 12px/1 'Funnel Display',system-ui;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35);display:flex;align-items:center;gap:6px;transition:background .15s}
.ax-tab:hover{background:#27272a}
.ax-tab .ax-dot{width:7px;height:7px;border-radius:50%;background:#0d99ff;display:inline-block}
.ax-root.on .ax-tab{display:none}

.ax-top{pointer-events:auto;position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483642;display:none;align-items:center;gap:4px;padding:5px 6px;border-radius:12px;background:rgba(24,24,27,.97);backdrop-filter:blur(10px);color:#f4f4f5;border:1px solid #3f3f46;box-shadow:0 12px 32px rgba(0,0,0,.5);max-width:calc(100vw - 32px);flex-wrap:nowrap;overflow-x:auto}
.ax-root.on .ax-top{display:flex;animation:ax-pop-in .18s cubic-bezier(.22,1,.36,1)}
.ax-brand{font:700 11.5px/1 'Funnel Display',system-ui;letter-spacing:.03em;color:#7dd3fc;padding:0 6px 0 2px;white-space:nowrap;user-select:none}
.ax-grip{cursor:grab;color:#71717a;display:flex;padding:0 3px;align-items:center}
.ax-grip:active{cursor:grabbing}

.ax-subbar{pointer-events:auto;position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:2147483642;display:none;align-items:center;gap:4px;padding:4px 8px;border-radius:10px;background:rgba(24,24,27,.97);border:1px solid #3f3f46;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.ax-subbar.show{display:flex;animation:ax-pop-in .16s ease}

.ax-pan{pointer-events:auto;position:fixed;top:62px;right:12px;bottom:12px;width:302px;z-index:2147483641;display:none;flex-direction:column;background:rgba(20,20,24,.98);backdrop-filter:blur(14px);color:#f4f4f5;border:1px solid #3f3f46;border-radius:16px;box-shadow:0 18px 48px rgba(0,0,0,.55);overflow-y:auto;overflow-x:hidden}
.ax-root.on .ax-pan{display:flex}
.ax-root.on .ax-pan.hid{display:none}
.ax-pan>*{flex:none}

/* Strict Accessible Palette: Blue / Dark / White + Red for Remove */
.ax-b{background:transparent;color:#f4f4f5;border:1px solid transparent;border-radius:7px;padding:6px 9px;cursor:pointer;white-space:nowrap;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .12s,color .12s,border-color .12s,transform .1s}
.ax-b:active:not(:disabled){transform:scale(.97)}
.ax-b:hover:not(:disabled){background:#27272a;color:#fff}
.ax-b.act{background:#0d99ff;color:#fff;border-color:#0d99ff}
.ax-b.act:hover:not(:disabled){background:#2aa6ff;color:#fff}
.ax-b.pri{background:#0d99ff;color:#fff;font-weight:600;border-color:#0d99ff}
.ax-b.pri:hover:not(:disabled){background:#2aa6ff;color:#fff}
.ax-b.danger{background:rgba(239,68,68,.14);border-color:rgba(239,68,68,.5);color:#fca5a5;font-weight:600}
.ax-b.danger:hover:not(:disabled){background:#ef4444;border-color:#ef4444;color:#ffffff}
.ax-b:disabled{opacity:.35;cursor:default}
.ax-b.ic{padding:6px}
.ax-b.pri.ic{gap:6px;padding:6px 11px}
.ax-ic{width:15px;height:15px;display:block;flex:none}
.ax-top .ax-ic{width:16px;height:16px}
.ax-sep{width:1px;height:18px;background:#3f3f46;margin:0 3px;flex:none}

/* High-visibility Edits badge aligned with toolbar buttons (PJ 2) */
.ax-n{height:30px;padding:0 10px;background:#27272a;border:1px solid #3f3f46;border-radius:7px;color:#a1a1aa;font:600 11.5px/1 'Funnel Display',system-ui;white-space:nowrap;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:all .15s}
.ax-n.has{background:rgba(13,153,255,.18);border-color:#0d99ff;color:#7dd3fc;box-shadow:0 0 0 1px rgba(13,153,255,.3)}
.ax-n.has:hover{background:#0d99ff;color:#fff}
.ax-n .ax-ndot{width:6px;height:6px;border-radius:50%;background:currentColor}
/* Input icon wrapper & 4-side split spacing (PJ 1) */
.ax-iw{position:relative;display:flex;align-items:center;width:100%}
.ax-iw-ic{position:absolute;left:7px;top:50%;transform:translateY(-50%);pointer-events:none;color:#71717a;font:700 10px/1 ui-monospace,monospace;display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px}
.ax-iw-ic .ax-ic{width:12px;height:12px}
.ax-iw .ax-i{padding-left:24px}
.ax-sp4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:4px}
/* Collapsible Effects sub-accordions (PJ 5) */
.ax-fx-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;user-select:none}
.ax-fx-hd strong{font-size:12px;font-weight:700;color:#f4f4f5;display:inline-flex;align-items:center;min-width:0;flex:1}
.ax-fx-act{display:inline-flex;align-items:center;gap:4px;flex:none}
.ax-fx-chev{display:inline-flex;color:#7dd3fc;transition:transform .16s ease}
.ax-fx-chev .ax-ic{width:14px;height:14px}
.ax-fx.shut .ax-fx-chev{transform:rotate(-90deg)}
.ax-fx-bd{margin-top:8px}
.ax-fx.shut .ax-fx-bd{display:none}
.ax-bp-dim{font:600 10.5px/1 ui-monospace,monospace;color:#7dd3fc;background:rgba(13,153,255,.14);border:1px solid rgba(13,153,255,.32);border-radius:6px;padding:4px 6px;white-space:nowrap}
/* Info badge & Shadow DOM Toast (PJ 6 & PJ 9) */
.ax-info-ic{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;color:#7dd3fc;cursor:help;flex:none}
.ax-info-ic .ax-ic{width:14px;height:14px}
.ax-toast{pointer-events:none;position:fixed;top:60px;left:50%;transform:translate(-50%,-10px);opacity:0;z-index:2147483647;padding:8px 14px;border-radius:10px;background:rgba(24,24,29,.96);border:1px solid #0d99ff;color:#f4f4f5;font:600 12px/1.3 'Funnel Display',system-ui;box-shadow:0 12px 32px rgba(0,0,0,.6);display:inline-flex;align-items:center;gap:7px;max-width:min(420px,calc(100vw - 24px));transition:opacity .18s ease,transform .18s ease}
.ax-toast.show{opacity:1;transform:translate(-50%,0)}
.ax-toast .ax-ic{width:14px;height:14px;color:#38bdf8}
.ax-edpop{pointer-events:auto;position:fixed;top:56px;left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 24px));max-height:340px;overflow:auto;z-index:2147483644;display:none;flex-direction:column;gap:6px;padding:10px;background:#18181b;border:1px solid #3f3f46;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.6)}
.ax-edpop.show{display:flex;animation:ax-pop-in .16s ease}
.ax-editem{display:flex;align-items:center;gap:7px;padding:6px 8px;background:#232329;border:1px solid #2e2e36;border-radius:8px;font-size:11px;cursor:pointer;transition:border-color .12s,background .12s}
.ax-editem:hover{border-color:#0d99ff}
.ax-editem.sel{border-color:#0d99ff;background:rgba(13,153,255,.12)}
.ax-editem .ax-edcat{padding:2px 6px;border-radius:5px;font:700 9.5px/1 system-ui;text-transform:uppercase;background:rgba(13,153,255,.16);color:#7dd3fc;flex:none}
.ax-editem .ax-edlbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ax-edchk{width:15px;height:15px;border-radius:4px;border:1.5px solid #52525b;background:#18181b;color:#fff;display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer;padding:0;transition:all .12s}
.ax-edchk:hover{border-color:#0d99ff}
.ax-edchk.on{background:#0d99ff;border-color:#0d99ff}
.ax-edchk .ax-ic{width:10px;height:10px}
.ax-eddel{width:22px;height:22px;border-radius:6px;border:1px solid transparent;background:transparent;color:#71717a;display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer;padding:0;transition:all .12s}
.ax-eddel:hover{background:rgba(239,68,68,.16);border-color:rgba(239,68,68,.45);color:#fca5a5}
.ax-eddel .ax-ic{width:12px;height:12px}
.ax-edbar{display:flex;align-items:center;justify-content:space-between;gap:6px;padding-bottom:4px;border-bottom:1px solid #27272a;margin-bottom:2px}

.ax-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:8px 8px 8px 10px;border-bottom:1px solid #27272a;position:sticky;top:0;background:#141418;z-index:5}
.ax-tabs{display:flex;flex:1;background:#202027;border:1px solid #3f3f46;border-radius:9px;padding:3px;gap:3px}
.ax-tabs button{flex:1;border:0;background:transparent;color:#a1a1aa;font:700 12px/1 'Funnel Display',system-ui;padding:7px 10px;border-radius:7px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .15s,color .15s,box-shadow .15s}
.ax-tabs button:hover{color:#fff}
.ax-tabs button.act{background:#0d99ff;color:#fff;box-shadow:0 2px 10px rgba(13,153,255,.35)}
.ax-hide-btn{padding:6px 8px!important;font:600 11px/1 'Funnel Display',system-ui!important;background:#202027!important;border-color:#3f3f46!important}
.ax-hide-btn.act{background:#0d99ff!important;border-color:#0d99ff!important;color:#fff!important}

/* Smooth Animated Open Accordion with Blue Accent Highlight (PJ 9 + Modern Motion) */
.ax-s{padding:10px 12px}
.ax-s.ax-acc{margin:8px 10px 0;padding:0;border:1px solid #32323a;border-radius:12px;background:#1d1d22;overflow:visible;transition:border-color .2s ease,box-shadow .2s ease}
.ax-s.ax-acc:not(.shut){border-color:rgba(13,153,255,.55);box-shadow:0 4px 18px rgba(13,153,255,.08)}
.ax-s.ax-acc:last-child{margin-bottom:12px}
.ax-ah{display:flex;align-items:center;gap:8px;width:100%;background:#25252c;border:0;border-radius:11px;color:#e4e4e7;cursor:pointer;padding:9px 12px;text-align:left;transition:background .18s ease,color .18s ease,border-radius .18s ease}
.ax-ah:hover{background:#2e2e37}
.ax-s.ax-acc:not(.shut) .ax-ah{background:rgba(13,153,255,.16);border-bottom:1px solid rgba(13,153,255,.35);border-radius:11px 11px 0 0;color:#ffffff}
.ax-s.ax-acc:not(.shut) .ax-ah:hover{background:rgba(13,153,255,.22)}
.ax-ah span{flex:1;font:700 12.5px/1.3 'Funnel Display',system-ui}
.ax-ah .ax-ic{width:15px;height:15px;color:#5cb8ff}
.ax-chev{transition:transform .24s cubic-bezier(.22,1,.36,1);color:#a1a1aa!important}
.ax-s.ax-acc:not(.shut) .ax-chev{color:#7dd3fc!important}
.ax-s.shut .ax-chev{transform:rotate(-90deg)}
.ax-ab-wrap{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:1fr;opacity:1;transition:grid-template-rows .24s cubic-bezier(.22,1,.36,1),opacity .2s ease}
.ax-s.shut .ax-ab-wrap{grid-template-rows:0fr;opacity:0}
.ax-ab-inner{overflow:hidden;min-width:0;max-width:100%}
.ax-s.ax-acc:not(.shut) .ax-ab-inner{overflow:visible}
.ax-ab{padding:11px;min-width:0;max-width:100%}
/* Sticky Top WCAG Dashboard Accordion */
.ax-s.ax-a11y-sticky:not(.shut){position:sticky;top:43px;z-index:4;background:#141418;box-shadow:0 10px 26px rgba(0,0,0,.55)}
/* Sleek Toggle Switch replacing all checkboxes — unified translucent blue frame (PJ 1) */
.ax-tog-row{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#e4e4e7;font-size:11.5px;font-weight:500;cursor:pointer;user-select:none;padding:7px 9px;border-radius:9px;background:rgba(13,153,255,.07);border:1px solid rgba(13,153,255,.24);transition:border-color .15s,background .15s}
.ax-tog-row:hover{border-color:rgba(13,153,255,.48);background:rgba(13,153,255,.11)}
.ax-tog-lbl{display:inline-flex;align-items:flex-start;gap:6px;min-width:0;flex:1;line-height:1.3}
.ax-tog-lbl .ax-info-ic{margin-top:1px}
.ax-sw-tog{position:relative;display:inline-flex;align-items:center;flex:none;width:32px;height:18px}
.ax-sw-tog input{position:absolute;opacity:0;width:0;height:0}
.ax-sw-track{width:32px;height:18px;border-radius:999px;background:#32323c;border:1px solid #4b4b58;transition:background .16s,border-color .16s;position:relative}
.ax-sw-track::after{content:'';position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#e4e4e7;transition:transform .16s cubic-bezier(.22,1,.36,1),background .16s}
.ax-sw-tog input:checked+.ax-sw-track{background:#0d99ff;border-color:#0d99ff}
.ax-sw-tog input:checked+.ax-sw-track::after{transform:translateX(14px);background:#ffffff}

/* 100% Custom Shadow DOM Dropdown with Icons (Fixes PJ 3 Notes 1, 2, 3!) */
.ax-dd{position:relative;width:100%}
.ax-dd-btn{width:100%;min-height:29px;padding:5px 8px;background:#27272a;border:1px solid #3f3f46;border-radius:7px;color:#f4f4f5;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;transition:border-color .15s,background .15s,box-shadow .15s}
.ax-dd-btn:hover{border-color:#52525b;background:#2d2d34}
.ax-dd.open .ax-dd-btn{border-color:#0d99ff;box-shadow:0 0 0 2px rgba(13,153,255,.28);background:#1b2330}
.ax-dd-btn.ax-dirty{border-color:rgba(13,153,255,.65)}
.ax-dd-val{display:inline-flex;align-items:center;gap:6px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ax-dd-val .ax-ic{width:14px;height:14px;color:#7dd3fc}
.ax-dd-chev{width:14px;height:14px;color:#a1a1aa;transition:transform .18s ease;flex:none}
.ax-dd.open .ax-dd-chev{transform:rotate(180deg);color:#7dd3fc}
.ax-dd-menu{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;background:#141418;border:1px solid #3f3f4a;border-radius:9px;padding:4px;box-shadow:0 14px 36px rgba(0,0,0,.65);display:none;flex-direction:column;gap:2px;max-height:220px;overflow-y:auto}
.ax-dd.open .ax-dd-menu{display:flex;animation:ax-pop-in .14s cubic-bezier(.22,1,.36,1)}
.ax-dd-opt{width:100%;border:0;background:transparent;color:#e4e4e7;padding:6px 8px;border-radius:6px;font-size:12px;cursor:pointer;display:flex;align-items:center;gap:7px;text-align:left;transition:background .1s,color .1s}
.ax-dd-opt:hover{background:#27272e;color:#fff}
.ax-dd-opt.act{background:rgba(13,153,255,.2);color:#7dd3fc;font-weight:600}
.ax-dd-opt .ax-ic{width:14px;height:14px;color:#7dd3fc;flex:none}
.ax-dd-opt .ax-dd-chk{margin-left:auto;width:13px;height:13px;color:#0d99ff}

.ax-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ax-g3{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ax-f{display:flex;flex-direction:column;gap:3px;color:#a1a1aa;font-size:11px}

.ax-i{width:100%;background:#27272a;border:1px solid #3f3f46;color:#fff;border-radius:7px;padding:5px 7px;min-height:28px;font-size:12px;outline:none;transition:border-color .12s,box-shadow .12s,background .12s}
.ax-i:focus{border-color:#0d99ff;box-shadow:0 0 0 2px rgba(13,153,255,.32);background:#1b2330}
.ax-i.ax-dirty{border-color:rgba(13,153,255,.65)}
textarea.ax-i{font:11.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical}
input[type=range].ax-i{padding:0;min-height:20px;background:transparent;border:0;box-shadow:none;accent-color:#0d99ff;cursor:pointer}
input[type=range].ax-i:focus{box-shadow:none;background:transparent}
input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
input[type=number]{-moz-appearance:textfield}
.ax-scrub{cursor:ns-resize}

/* Selected Target Card + State Switcher */
.ax-selcard{background:#232329;border:1px solid #3f3f46;border-radius:10px;padding:8px 9px;margin-bottom:8px}
.ax-selname{font:700 12.5px/1.25 'Funnel Display',system-ui;color:#f4f4f5;display:flex;align-items:center;justify-content:space-between;gap:6px}
.ax-selpath{font:500 10.5px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace;color:#7dd3fc;word-break:break-all;margin-top:3px;opacity:.85}
.ax-states{display:flex;gap:3px;margin-top:8px;background:#141418;padding:3px;border-radius:7px;border:1px solid #32323a}
.ax-states button{flex:1;border:0;background:transparent;color:#a1a1aa;font:600 11px/1 'Funnel Display',system-ui;padding:6px 4px;border-radius:5px;cursor:pointer;transition:background .12s,color .12s}
.ax-states button:hover{color:#fff}
.ax-states button.act{background:#0d99ff;color:#fff}
.ax-state-pill{font:600 10.5px/1.35 'Funnel Display',system-ui;padding:5px 8px;border-radius:6px;margin-top:6px;background:rgba(13,153,255,.16);border:1px solid rgba(13,153,255,.45);color:#bae6fd}

/* Figma Layers Tree */
.ax-ltree{display:flex;flex-direction:column;gap:2px;padding:8px}
.ax-lsearch{margin:8px 8px 2px}
.ax-lrow{display:flex;align-items:center;gap:5px;padding:5px 7px;border-radius:7px;cursor:pointer;color:#d4d4d8;font-size:11.5px;border:1px solid transparent;user-select:none;transition:background .12s,border-color .12s}
.ax-lrow:hover{background:#27272d}
.ax-lrow.act{background:rgba(13,153,255,.2);border-color:#0d99ff;color:#fff;font-weight:600}
.ax-lrow .ax-ltag{font:700 9.5px/1 ui-monospace,monospace;padding:2px 4px;border-radius:4px;background:#27272a;color:#7dd3fc;flex:none}
.ax-lrow .ax-lname{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ax-lrow .ax-ltog{width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;color:#71717a;flex:none;border:0;background:transparent;padding:0;cursor:pointer}
.ax-lrow .ax-ltog .ax-ic{width:12px;height:12px}

.ax-nav{display:flex;gap:4px}
.ax-nav .ax-b{flex:1;background:#27272a;border-color:#3f3f46;padding:5px;font-size:11px}
.ax-seg{display:flex;background:#27272a;border-radius:7px;overflow:hidden;border:1px solid #3f3f46}
.ax-seg .ax-b{flex:1;border-radius:0;border:0;padding:6px 4px;font-size:11px}
.ax-wide{width:100%;margin-top:8px;background:#27272a;border:1px solid #3f3f46}
.ax-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.ax-mvh{display:flex;justify-content:space-between;color:#a1a1aa;font-size:11px;margin:10px 0 5px}

/* Radius control */
.ax-radrow{display:flex;gap:5px;align-items:center}
.ax-radrow .ax-i{flex:1;min-width:0}
.ax-unit{display:inline-flex;background:#141418;border:1px solid #3f3f46;border-radius:6px;overflow:hidden;flex:none}
.ax-unit button{border:0;background:transparent;color:#a1a1aa;font:700 10.5px/1 'Funnel Display',system-ui;padding:6px 7px;cursor:pointer}
.ax-unit button.act{background:#0d99ff;color:#fff}

.ax-empty{padding:24px 16px;color:#a1a1aa;text-align:center;line-height:1.6}
.ax-empty strong{display:block;color:#f4f4f5;font-size:13px;margin-bottom:6px}
.ax-art{width:144px;height:auto;display:block;margin:0 auto 14px}
.ax-empty kbd{background:#27272a;border:1px solid #3f3f46;border-radius:4px;padding:1px 5px;color:#f4f4f5;font-size:11px}

/* 100% Custom Shadow DOM 2D Color & Gradient Studio (ZERO OS Picker — Fixes PJ 1!) */
.ax-cg{margin-top:10px}.ax-ab>.ax-cg:first-child{margin-top:0}
.ax-ch{display:flex;justify-content:space-between;gap:8px;color:#a1a1aa;font-size:11px;margin-bottom:5px}
.ax-ch em{font-style:normal;color:#71717a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ax-cr{display:flex;align-items:center;gap:5px}
.ax-cur{position:relative;flex:none;width:28px;height:28px;border-radius:7px;border:2px solid #0d99ff;box-shadow:inset 0 0 0 2px #18181b;cursor:pointer;overflow:hidden;padding:0;background:transparent}
.ax-cur.tr,.ax-c.ax-none{background:conic-gradient(#3f3f46 25%,#27272a 0 50%,#3f3f46 0 75%,#27272a 0) 0 0/8px 8px}
.ax-chips{display:flex;align-items:center;gap:5px;flex:1;min-width:0;overflow:visible;padding:3px 2px 3px 6px;margin-left:1px;border-left:1px solid #3f3f46}
.ax-c{width:22px;height:22px;flex:none;border-radius:6px;border:1px solid #52525b;cursor:grab;padding:0;transition:transform .12s,outline-color .12s}
.ax-c:hover{transform:scale(1.08)}
.ax-c.act{outline:2px solid #0d99ff;outline-offset:1px}
.ax-c.cu{border-style:dashed}
.ax-cb{flex:none;width:26px;height:26px;display:flex;align-items:center;justify-content:center;background:#27272a;border:1px solid #52525b;border-radius:7px;color:#f4f4f5;cursor:pointer;padding:0}
.ax-cb:hover{background:#3f3f46;color:#fff}
.ax-cb .ax-ic{width:14px;height:14px;transition:transform .15s}
.ax-cb.open .ax-ic{transform:rotate(180deg)}
.ax-cb.pl{background:#0d99ff;border-color:#0d99ff;color:#fff}
.ax-cb.pl:hover{background:#2aa6ff}
.ax-cgrid,.ax-fx,.ax-cpop{margin-top:8px;padding:9px;background:#23232a;border:1px solid #383842;border-radius:9px}
.ax-cgrid{display:flex;flex-wrap:wrap;gap:6px}
.ax-cpop{display:flex;flex-direction:column;gap:8px;animation:ax-pop-in .16s cubic-bezier(.22,1,.36,1)}
/* Floating Figma-style Fill & Gradient Studio OUTSIDE the right panel (Fixes PJ 2 & PJ 3!) */
.ax-cpop-float{pointer-events:auto;position:fixed;top:auto;bottom:16px;right:324px;width:274px;max-height:calc(100vh - 88px);overflow-y:auto;z-index:2147483644;display:none;flex-direction:column;gap:9px;padding:12px;background:rgba(24,24,29,.98);backdrop-filter:blur(14px);border:1px solid #3f3f4a;border-radius:14px;box-shadow:0 20px 56px rgba(0,0,0,.68);color:#f4f4f5}
.ax-cpop-float.show{display:flex;animation:ax-pop-in .16s cubic-bezier(.22,1,.36,1)}
.ax-cpop-float .ax-ftabs{cursor:grab}
.ax-cpop-float .ax-ftabs:active{cursor:grabbing}
.ax-cpop-float .ax-sv{height:128px;flex:none}
.ax-cpop-float .ax-hue{flex:none;margin:2px 0}
.ax-cpop-foot{position:sticky;bottom:-12px;z-index:5;background:rgba(24,24,29,.98);backdrop-filter:blur(8px);border-top:1px solid #32323a;margin:6px -12px -12px;padding:9px 12px;display:flex;align-items:center;gap:6px}
.ax-mode-sw{display:flex;background:#18181d;border:1px solid #32323a;border-radius:8px;padding:2px;gap:2px;margin:8px 10px 0}
.ax-mode-sw button{flex:1;border:0;background:transparent;color:#a1a1aa;padding:6px 8px;border-radius:6px;cursor:pointer;font:700 11px/1 'Funnel Display',system-ui;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .14s,color .14s}
.ax-mode-sw button:hover{color:#fff}
.ax-mode-sw button.act{background:#0d99ff;color:#fff}
.ax-simple-wrap{padding:10px;display:flex;flex-direction:column;gap:10px}
.ax-simple-card{background:#1d1d24;border:1px solid #32323c;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}
.ax-simple-card h4{margin:0;font:700 11.5px/1.2 'Funnel Display',system-ui;color:#f4f4f5;display:flex;align-items:center;justify-content:space-between;gap:6px}
.ax-simple-card h4 em{font-style:normal;font-weight:600;color:#7dd3fc;font-size:10.5px}
.ax-cpop .ax-r,.ax-cpop-float .ax-r{display:flex;gap:6px;align-items:center}
.ax-prev{height:24px;border-radius:7px;border:1px solid #52525b}
.ax-sv{position:relative;width:100%;height:112px;border-radius:8px;border:1px solid #52525b;cursor:crosshair;overflow:hidden;user-select:none;touch-action:none}
.ax-sv-w{position:absolute;inset:0;background:linear-gradient(90deg,#fff,transparent)}
.ax-sv-b{position:absolute;inset:0;background:linear-gradient(0deg,#000,transparent)}
.ax-sv-dot{position:absolute;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1.5px #09090b,0 2px 6px rgba(0,0,0,.5);transform:translate(-50%,-50%);pointer-events:none}
.ax-hue{width:100%;height:12px;border-radius:999px;-webkit-appearance:none;appearance:none;background:linear-gradient(90deg,#f00 0%,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00 100%);outline:none;cursor:pointer;border:1px solid #3f3f46}
.ax-hue::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #09090b;cursor:pointer}
.ax-stop{position:relative;width:26px;height:26px;border-radius:7px;border:2px solid #52525b;flex:none;cursor:pointer;box-shadow:inset 0 0 0 2px #18181b;transition:border-color .15s,transform .15s}
.ax-stop.act,.ax-stop.over{border-color:#0d99ff;transform:scale(1.08);box-shadow:0 0 0 2px rgba(13,153,255,.35),inset 0 0 0 2px #18181b}
/* Figma-grade Fill Studio: Custom|Libraries, Fill Types, Interactive Stop Bar, Stops Table, Grid/List */
.ax-ftabs{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #32323a;padding-bottom:6px;margin-bottom:2px}
.ax-ftabs-l{display:flex;gap:4px}
.ax-ftab{border:0;background:transparent;color:#a1a1aa;font:600 11.5px/1 'Funnel Display',system-ui;padding:5px 8px;border-radius:6px;cursor:pointer}
.ax-ftab:hover{color:#fff;background:#2b2b34}
.ax-ftab.act{color:#fff;background:#2d2d36;box-shadow:inset 0 0 0 1px #3f3f4a}
.ax-ftypes{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#18181d;border:1px solid #32323a;border-radius:8px;padding:3px}
.ax-ftype{border:0;background:transparent;color:#a1a1aa;padding:6px 4px;border-radius:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font:600 9.5px/1 'Funnel Display',system-ui;transition:background .12s,color .12s}
.ax-ftype:hover{color:#fff;background:#272730}
.ax-ftype.act{background:#0d99ff;color:#fff}
.ax-ftype .ax-ic{width:14px;height:14px}
.ax-gbar-wrap{position:relative;padding-top:16px;padding-bottom:4px;user-select:none;touch-action:none}
.ax-gbar{position:relative;height:20px;border-radius:6px;border:1px solid #52525b;cursor:crosshair}
.ax-gpin{position:absolute;top:0;width:16px;height:16px;border-radius:4px;border:2px solid #a1a1aa;transform:translateX(-50%);cursor:ew-resize;box-shadow:0 2px 6px rgba(0,0,0,.6);transition:border-color .1s,transform .1s}
.ax-gpin::after{content:'';position:absolute;left:50%;top:100%;transform:translateX(-50%);border:4px solid transparent;border-top-color:#a1a1aa}
.ax-gpin.act{border-color:#0d99ff;transform:translateX(-50%) scale(1.12);z-index:3}
.ax-gpin.act::after{border-top-color:#0d99ff}
.ax-stbl{display:flex;flex-direction:column;gap:4px}
.ax-srow{display:grid;grid-template-columns:46px 22px 1fr 22px;gap:5px;align-items:center;padding:4px 5px;border-radius:7px;background:#1b1b22;border:1px solid #2e2e37;cursor:pointer;font-size:11px}
.ax-srow.act{border-color:#0d99ff;background:rgba(13,153,255,.12)}
.ax-srow input{min-height:22px;padding:2px 5px;font-size:11px}
.ax-lib-cat{font:700 10.5px/1 'Funnel Display',system-ui;color:#a1a1aa;margin:6px 0 4px;text-transform:uppercase;letter-spacing:.04em}
.ax-lib-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.ax-lib-tile{width:100%;aspect-ratio:1;border-radius:7px;border:1px solid #52525b;cursor:pointer;padding:0;transition:transform .12s,outline-color .12s}
.ax-lib-tile:hover{transform:scale(1.08);outline:2px solid #0d99ff;outline-offset:1px}
.ax-lib-list{display:flex;flex-direction:column;gap:3px}
.ax-lib-row{width:100%;border:1px solid transparent;background:#1b1b22;color:#e4e4e7;padding:5px 7px;border-radius:7px;display:flex;align-items:center;gap:8px;cursor:pointer;font-size:11.5px;text-align:left;transition:background .12s,border-color .12s}
.ax-lib-row:hover{background:#272732;border-color:#0d99ff;color:#fff}
.ax-lib-row i{width:18px;height:18px;border-radius:5px;border:1px solid #52525b;flex:none;display:inline-block}
.ax-lib-row em{margin-left:auto;font:500 10px ui-monospace,monospace;color:#71717a}
/* Visual Blocks Tab (shadcnblocks style) */
.ax-bcats{display:flex;flex-wrap:wrap;gap:4px;padding:8px 10px 4px}
.ax-bcat{border:1px solid #3f3f46;background:#23232a;color:#a1a1aa;padding:4px 8px;border-radius:999px;font:600 11px/1.1 'Funnel Display',system-ui;cursor:pointer;transition:all .12s}
.ax-bcat:hover{color:#fff;border-color:#71717a}
.ax-bcat.act{background:#0d99ff;border-color:#0d99ff;color:#fff}
.ax-bgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 10px 12px}
.ax-bcard{background:#1d1d24;border:1px solid #32323c;border-radius:10px;padding:8px;cursor:pointer;display:flex;flex-direction:column;gap:6px;text-align:left;color:#e4e4e7;transition:border-color .15s,background .15s,transform .12s}
.ax-bcard:hover{border-color:#0d99ff;background:#252530;transform:translateY(-1px)}
.ax-bcard.act{border-color:#0d99ff;background:rgba(13,153,255,.16);color:#fff}
.ax-bsvg{width:100%;height:46px;background:#121217;border:1px solid #2b2b34;border-radius:6px;padding:4px;color:#e4e4e7}
.ax-bcard strong{font-size:11px;line-height:1.2}
.ax-bcard span{font-size:9.5px;color:#a1a1aa;line-height:1.3}
/* Custom Section Builder (Compact Collapsible + Drag & Drop) */
.ax-cs-wrap{display:flex;flex-direction:column;gap:8px;padding:6px 10px 14px}
.ax-cs-acc{background:#191920;border:1px solid #2e2e38;border-radius:10px;overflow:hidden}
.ax-cs-acchd{width:100%;border:0;background:transparent;color:#e4e4e7;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;font:700 11.5px/1.2 'Funnel Display',system-ui;text-align:left}
.ax-cs-acchd:hover{background:rgba(255,255,255,.03)}
.ax-cs-acchd em{font-style:normal;font-size:10px;font-weight:500;color:#7dd3fc;margin-left:auto;margin-right:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:130px}
.ax-cs-accbody{padding:0 8px 8px;display:flex;flex-direction:column;gap:7px}
.ax-cs-stack{display:flex;flex-direction:column;gap:4px}
.ax-cs-item{background:#1d1d24;border:1px solid #2f2f39;border-radius:8px;overflow:hidden;transition:border-color .12s,opacity .12s,transform .12s}
.ax-cs-item.open{border-color:#0d99ff}
.ax-cs-item.dragging{opacity:.45;border-style:dashed;border-color:#0d99ff}
.ax-cs-item.drop-top{box-shadow:0 -2px 0 0 #0d99ff}
.ax-cs-item.drop-bot{box-shadow:0 2px 0 0 #0d99ff}
.ax-cs-hd{display:flex;align-items:center;gap:5px;padding:5px 6px;cursor:pointer;user-select:none}
.ax-cs-hd:hover{background:rgba(255,255,255,.03)}
.ax-cs-drag{color:#71717a;cursor:grab;display:inline-flex;align-items:center;padding:2px;flex:none;touch-action:none}
.ax-cs-drag:hover{color:#e4e4e7}
.ax-cs-drag:active{cursor:grabbing}
.ax-cs-tag{padding:2px 5px;border-radius:4px;font:700 9px/1 system-ui;text-transform:uppercase;background:rgba(13,153,255,.16);color:#7dd3fc;flex:none}
.ax-cs-prev{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:#d4d4d8}
.ax-cs-body{padding:0 7px 7px;display:flex;flex-direction:column;gap:5px;border-top:1px solid #272730;padding-top:6px}
.ax-cs-add-wrap{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:10px;border:1px dashed rgba(13,153,255,.38);background:rgba(13,153,255,.05)}
.ax-cs-addbar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
.ax-cs-tile{background:#1d1d24;border:1px solid #32323c;border-radius:8px;padding:5px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;color:#d4d4d8;font:600 9px/1 'Funnel Display',system-ui;transition:border-color .12s,background .12s,transform .1s}
.ax-cs-tile:hover{border-color:#0d99ff;background:#24242f;transform:translateY(-1px);color:#fff}
.ax-cs-tile svg{width:100%;height:22px;display:block}
.ax-cs-float-btn{display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:8px;border:1px solid rgba(13,153,255,.45);background:rgba(13,153,255,.12);color:#7dd3fc;font:600 11px/1 'Funnel Display',system-ui;cursor:pointer;transition:all .12s}
.ax-cs-float-btn:hover{background:rgba(13,153,255,.22);color:#fff}
.ax-cs-float{pointer-events:auto;position:fixed;top:60px;right:324px;width:min(580px,calc(100vw - 344px));max-height:calc(100vh - 76px);overflow:hidden;z-index:2147483644;display:none;flex-direction:column;background:rgba(24,24,29,.98);backdrop-filter:blur(14px);border:1px solid #3f3f4a;border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,.72);color:#f4f4f5}
.ax-cs-float.show{display:flex;animation:ax-pop-in .16s cubic-bezier(.22,1,.36,1)}
.ax-cs-float-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-bottom:1px solid #2e2e36;cursor:grab;user-select:none}
.ax-cs-float-hd:active{cursor:grabbing}
.ax-cs-float-body{display:grid;grid-template-columns:250px 1fr;gap:12px;padding:12px;overflow-y:auto;flex:1;min-height:0}
.ax-cs-float-ft{padding:10px 12px;border-top:1px solid #2e2e36;background:#141418;flex:none}
.ax-cs-sticky-ft{position:sticky;bottom:0;z-index:6;padding:10px 10px 10px;margin:6px -10px -10px;background:rgba(20,20,24,.97);backdrop-filter:blur(8px);border-top:1px solid #2e2e36}
.ax-cs-preview{background:#0d0e13;border:1px solid #2d2d37;border-radius:12px;padding:16px;display:flex;flex-direction:column;justify-content:center;min-height:240px;overflow:hidden}
.ax-cs-pgrid{display:grid;gap:14px;align-items:center}
.ax-cs-pgrid.split{grid-template-columns:1.25fr .9fr}
.ax-cs-pgrid.split-left{grid-template-columns:.9fr 1.25fr}
.ax-cs-pvis{background:linear-gradient(135deg,rgba(13,153,255,.28),rgba(13,153,255,.08));border:1px solid rgba(13,153,255,.45);display:grid;place-items:center;color:#7dd3fc;font:700 9px/1 system-ui;letter-spacing:.05em;min-height:92px}
.ax-cs-pvis.circle{width:96px;height:96px;border-radius:50%;margin-inline:auto}
.ax-cs-pvis.rounded{border-radius:12px;width:100%}
.ax-cs-pvis.square{border-radius:4px;width:100%}
.ax-cs-pvis.pill{border-radius:999px;width:100%;min-height:70px}
.ax-dsgrid{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.ax-dscard{position:relative;background:#1d1d24;border:1px solid #32323c;border-radius:10px;padding:7px;cursor:pointer;display:flex;flex-direction:column;gap:5px;text-align:left;color:#e4e4e7;transition:border-color .15s,background .15s,transform .12s}
.ax-dscard:hover{border-color:#0d99ff;background:#252530;transform:translateY(-1px)}
.ax-dscard.act{border-color:#0d99ff;background:rgba(13,153,255,.16);color:#fff}
.ax-ds-thumb{position:relative;width:100%;height:56px;border-radius:7px;padding:7px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(255,255,255,.1)}
.ax-ds-zoom{position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:5px;border:1px solid rgba(255,255,255,.18);background:rgba(9,9,11,.72);color:#f4f4f5;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;opacity:.78;transition:opacity .12s,background .12s;padding:0;z-index:2}
.ax-ds-zoom:hover{opacity:1;background:#0d99ff;border-color:#0d99ff}
.ax-ds-zoom .ax-ic{width:11px;height:11px}
.ax-dsdots{display:flex;gap:4px;align-items:center}
.ax-dsdots i{width:10px;height:10px;border-radius:3px;border:1px solid rgba(255,255,255,.18);display:inline-block}
.ax-dscard strong{font-size:11.5px;line-height:1.2}
.ax-dscard span{font-size:9.5px;color:#a1a1aa;line-height:1.2}
.ax-ds-modal{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.72);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:20px;pointer-events:auto}
.ax-ds-modal.show{display:flex;animation:ax-pop-in .16s ease}
.ax-ds-mcard{width:min(440px,100%);background:#18181c;border:1px solid #3f3f4a;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 24px 64px rgba(0,0,0,.75);color:#f4f4f5}
/* Design Tab List / Grid View Switcher & 2-col Tool Grid */
.ax-dview-bar{display:flex;align-items:center;justify-content:space-between;padding:6px 10px 0;gap:6px}
.ax-dview-bar span{font:600 10.5px/1 'Funnel Display',system-ui;color:#71717a;text-transform:uppercase;letter-spacing:.04em}
.ax-dview-sw{display:inline-flex;background:#23232a;border:1px solid #383842;border-radius:7px;padding:2px;gap:2px}
.ax-dview-sw button{border:0;background:transparent;color:#a1a1aa;padding:4px 7px;border-radius:5px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;font:600 10.5px/1 'Funnel Display',system-ui;transition:background .12s,color .12s}
.ax-dview-sw button .ax-ic{width:13px;height:13px}
.ax-dview-sw button:hover{color:#fff}
.ax-dview-sw button.act{background:#0d99ff;color:#fff}
.ax-dgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 10px 10px}
.ax-dtile{background:#1d1d24;border:1px solid #32323c;border-radius:10px;padding:9px 9px;cursor:pointer;display:flex;align-items:center;gap:7px;color:#e4e4e7;font:600 11.5px/1.2 'Funnel Display',system-ui;text-align:left;transition:border-color .14s,background .14s,transform .1s}
.ax-dtile:hover{border-color:#0d99ff;background:#252530;transform:translateY(-1px);color:#fff}
.ax-dtile.act{border-color:#0d99ff;background:rgba(13,153,255,.18);color:#fff;box-shadow:0 0 0 1px rgba(13,153,255,.3)}
.ax-dtile .ax-ic{width:15px;height:15px;color:#5cb8ff;flex:none}
.ax-dtile span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Custom CSS 1-click example chips */
.ax-css-chips{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:7px}
.ax-css-chip{border:1px solid #3f3f46;background:#23232a;color:#7dd3fc;padding:3px 7px;border-radius:6px;font:600 10.5px/1.2 'Funnel Display',system-ui;cursor:pointer;transition:all .12s}
.ax-css-chip:hover{background:#0d99ff;border-color:#0d99ff;color:#fff}
.ax-gvec-pt{pointer-events:auto;cursor:grab}
.ax-gvec-pt:active{cursor:grabbing}
.ax-hint{font-size:10.5px;color:#a1a1aa;line-height:1.4}
.ax-sw{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;align-items:center}
.ax-sw .ax-swb{width:20px;height:20px;border-radius:6px;border:1px solid #52525b;cursor:pointer;padding:0;flex:none}

/* Shapes, Favorites & Pen */
.ax-mgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:6px}
.ax-mbtn{position:relative;background:#27272a;border:1px solid #3f3f46;border-radius:8px;padding:7px 4px;color:#e4e4e7;font-size:10.5px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;transition:border-color .12s,background .12s}
.ax-mbtn:hover{border-color:#71717a;background:#303038}
.ax-mbtn.act{border-color:#0d99ff;background:rgba(13,153,255,.22);color:#fff}
.ax-mbtn svg.ax-msvg{width:28px;height:20px;display:block}
.ax-fav{position:absolute;top:3px;right:3px;color:#71717a;background:transparent;border:0;padding:1px;cursor:pointer;display:inline-flex}
.ax-fav .ax-ic{width:11px;height:11px}
.ax-fav.on{color:#0d99ff}
.ax-fav.on svg{fill:#0d99ff}
.ax-shitem{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#2a2a30;border-radius:7px;margin-top:6px;font-size:11px}
.ax-shitem span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ax-badge{font-size:10px;padding:2px 7px;border-radius:999px;font-weight:600;cursor:pointer;border:1px solid #3f3f46;background:#27272a;color:#e4e4e7}
.ax-badge.real{background:rgba(13,153,255,.22);border-color:#0d99ff;color:#7dd3fc}

/* Visual Motion Cards */
.ax-motgrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:6px}
.ax-motcard{background:#23232a;border:1px solid #3f3f46;border-radius:9px;padding:7px;color:#e4e4e7;cursor:pointer;display:flex;flex-direction:column;gap:6px;text-align:left;transition:border-color .15s,background .15s}
.ax-motcard:hover{border-color:#71717a;background:#2a2a33}
.ax-motcard.act{border-color:#0d99ff;background:rgba(13,153,255,.16);color:#fff}
.ax-motstage{height:44px;border-radius:6px;background:radial-gradient(circle at 30% 20%,#1e293b,#09090b);border:1px solid #2e2e36;display:grid;place-items:center;overflow:hidden;position:relative}
.ax-motpill{width:44px;height:18px;border-radius:5px;background:linear-gradient(135deg,#0d99ff,#38bdf8);box-shadow:0 4px 12px rgba(13,153,255,.35)}
.ax-motcard:hover .ax-mp-fade-up,.ax-motcard.act .ax-mp-fade-up{animation:axp-fade-up 1.1s cubic-bezier(.22,1,.36,1) infinite}
.ax-motcard:hover .ax-mp-spring-scale,.ax-motcard.act .ax-mp-spring-scale{animation:axp-spring 1.1s cubic-bezier(.34,1.56,.64,1) infinite}
.ax-motcard:hover .ax-mp-slide-in,.ax-motcard.act .ax-mp-slide-in{animation:axp-slide 1.1s cubic-bezier(.16,1,.3,1) infinite}
.ax-motcard:hover .ax-mp-hover-lift,.ax-motcard.act .ax-mp-hover-lift{animation:axp-lift 1s ease-in-out infinite}
.ax-motcard:hover .ax-mp-pulse-cta,.ax-motcard.act .ax-mp-pulse-cta{animation:axp-pulse 1.1s ease-in-out infinite}
.ax-motcard:hover .ax-mp-float,.ax-motcard.act .ax-mp-float{animation:axp-float 1.4s ease-in-out infinite}
.ax-motcard:hover .ax-mp-blur-reveal,.ax-motcard.act .ax-mp-blur-reveal{animation:axp-blur 1.2s ease infinite}
.ax-motcard:hover .ax-mp-press-tactile,.ax-motcard.act .ax-mp-press-tactile{animation:axp-press .9s ease infinite}
.ax-motcard:hover .ax-mp-split-text,.ax-motcard.act .ax-mp-split-text{animation:axp-split 1.2s cubic-bezier(.22,1,.36,1) infinite}
.ax-motcard:hover .ax-mp-typewriter,.ax-motcard.act .ax-mp-typewriter{animation:axp-type 1.3s steps(14,end) infinite}
.ax-motcard:hover .ax-mp-tracking-expand,.ax-motcard.act .ax-mp-tracking-expand{animation:axp-track 1.2s ease infinite}
.ax-motcard:hover .ax-mp-parallax-slow,.ax-motcard.act .ax-mp-parallax-slow{animation:axp-par1 1.6s ease-in-out infinite}
.ax-motcard:hover .ax-mp-parallax-fast,.ax-motcard.act .ax-mp-parallax-fast{animation:axp-par2 1.2s ease-in-out infinite}
.ax-motcard:hover .ax-mp-scroll-reveal,.ax-motcard.act .ax-mp-scroll-reveal{animation:axp-spring 1.2s ease infinite}
.ax-motcard:hover .ax-mp-shape-morph,.ax-motcard.act .ax-mp-shape-morph{animation:axp-morph 1.8s ease-in-out infinite}
.ax-motcard:hover .ax-mp-tilt-3d,.ax-motcard.act .ax-mp-tilt-3d{animation:axp-tilt 1.2s ease-in-out infinite}
@keyframes axp-fade-up{0%{opacity:0;transform:translateY(10px)}65%,100%{opacity:1;transform:translateY(0)}}
@keyframes axp-spring{0%{opacity:.2;transform:scale(.65)}65%,100%{opacity:1;transform:scale(1)}}
@keyframes axp-slide{0%{opacity:0;transform:translateX(-16px)}65%,100%{opacity:1;transform:translateX(0)}}
@keyframes axp-lift{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px) scale(1.06)}}
@keyframes axp-pulse{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.1);filter:brightness(1.25)}}
@keyframes axp-float{0%,100%{transform:translateY(3px)}50%{transform:translateY(-5px)}}
@keyframes axp-blur{0%{opacity:.2;filter:blur(5px)}65%,100%{opacity:1;filter:blur(0)}}
@keyframes axp-press{0%,100%{transform:scale(1)}45%{transform:scale(.82)}}
@keyframes axp-split{0%{opacity:0;clip-path:inset(0 0 100% 0);transform:translateY(10px)}65%,100%{opacity:1;clip-path:inset(0 0 0 0);transform:translateY(0)}}
@keyframes axp-type{0%{clip-path:inset(0 100% 0 0)}70%,100%{clip-path:inset(0 0 0 0)}}
@keyframes axp-track{0%{transform:scaleX(1.35);opacity:.3}65%,100%{transform:scaleX(1);opacity:1}}
@keyframes axp-par1{0%,100%{transform:translateY(7px)}50%{transform:translateY(-7px)}}
@keyframes axp-par2{0%,100%{transform:translateY(12px) scale(.92)}50%{transform:translateY(-12px) scale(1.08)}}
@keyframes axp-morph{0%,100%{border-radius:5px}50%{border-radius:14px 4px 14px 4px;transform:rotate(5deg)}}
@keyframes axp-tilt{0%,100%{transform:perspective(200px) rotateY(0)}50%{transform:perspective(200px) rotateY(-24deg) rotateX(10deg)}}
/* Layout Grid Overlay & Popover (Lot 2) */
.ax-grid-ov{position:fixed;inset:0;z-index:2147483635;pointer-events:none;display:none;justify-content:center}
.ax-grid-ov.show{display:flex}
.ax-grid-inner{height:100%;width:100%;display:grid}
.ax-grid-col{height:100%}
.ax-gridpop,.ax-darkpop{pointer-events:auto;position:fixed;top:56px;left:50%;transform:translateX(-50%);width:min(320px,calc(100vw - 24px));z-index:2147483644;display:none;flex-direction:column;gap:8px;padding:11px;background:#18181b;border:1px solid #3f3f46;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.6)}
.ax-gridpop.show,.ax-darkpop.show{display:flex;animation:ax-pop-in .16s ease}
/* WCAG 2.1 Accessibility Validator Panel (Lot 2) */
.ax-a11y-card{background:#1b1b22;border:1px solid #32323c;border-radius:10px;padding:9px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.ax-a11y-score{font:800 22px/1 'Funnel Display',system-ui;color:#10b981}
.ax-a11y-score.warn{color:#f59e0b}
.ax-a11y-score.bad{color:#ef4444}
.ax-a11y-meta{flex:1;min-width:0}
.ax-a11y-lvl{font:700 11.5px/1.2 'Funnel Display',system-ui;color:#f4f4f5}
.ax-a11y-counts{font-size:10.5px;color:#a1a1aa;margin-top:3px;display:flex;gap:8px}
.ax-a11y-list{display:flex;flex-direction:column;gap:6px;max-height:260px;overflow-y:auto;overflow-x:hidden;margin-top:6px;width:100%;padding-right:2px}
.ax-a11y-list[hidden]{display:none}
.ax-a11y-toggle{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:8px;padding:7px 10px;background:#23232b;border:1px solid #3f3f46;border-radius:9px;color:#e4e4e7;font:600 11.5px/1.2 'Funnel Display',system-ui;cursor:pointer}
.ax-a11y-toggle:hover{border-color:#0d99ff;color:#fff}
.ax-a11y-toggle .ax-ic{width:14px;height:14px;transition:transform .2s ease}
.ax-a11y-toggle.open{border-color:#0d99ff;background:rgba(13,153,255,.14);color:#fff}
.ax-a11y-toggle.open .ax-ic{transform:rotate(180deg)}
.ax-a11y-row{flex:none;display:flex;align-items:center;gap:8px;padding:9px 10px;background:#23232b;border:1px solid #32323c;border-radius:9px;cursor:pointer;transition:border-color .12s;width:100%;min-width:0;max-width:100%}
.ax-a11y-row:hover{border-color:#0d99ff}
.ax-a11y-sev{width:8px;height:8px;border-radius:50%;flex:none;background:#ef4444}
.ax-a11y-sev.warn{background:#f59e0b}
.ax-a11y-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.ax-a11y-info strong{display:block;font-size:11.5px;color:#f4f4f5;line-height:1.35;font-weight:700;white-space:normal;overflow-wrap:anywhere}
.ax-a11y-info span{display:block;font-size:10.5px;color:#a1a1aa;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
.ax-n.open{box-shadow:0 0 0 1px #0d99ff;background:rgba(13,153,255,.22);color:#7dd3fc}
.ax-seg-sm{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;background:#18181d;border:1px solid #32323a;border-radius:8px;padding:2px}
.ax-seg-sm .ax-b{padding:5px 4px;font-size:10.5px;justify-content:center;background:transparent;border-color:transparent}
.ax-seg-sm .ax-b:hover{background:#27272f}
.ax-seg-sm .ax-b.act{background:#0d99ff;border-color:#0d99ff;color:#fff}
.ax-motmeta{display:flex;align-items:center;justify-content:space-between;gap:4px;font-size:11px;font-weight:600}
.ax-mottag{font-size:9.5px;color:#7dd3fc;opacity:.85;font-weight:500}

.ax-refbox{margin-top:8px;padding:9px;background:#23232a;border:1px dashed #52525b;border-radius:9px;display:flex;flex-direction:column;gap:8px}
.ax-refimg-wrap{position:relative;width:100%}
.ax-refimg{width:100%;max-height:110px;object-fit:cover;border-radius:6px;border:1px solid #3f3f46;display:block}
.ax-refimg-rm{position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:6px;border:1px solid rgba(239,68,68,.65);background:rgba(24,24,27,.9);color:#fca5a5;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background .12s,color .12s}
.ax-refimg-rm:hover{background:#ef4444;color:#fff}
.ax-refimg-rm .ax-ic{width:13px;height:13px}

/* Selection & Smart Auto-Hide Outline */
.ax-hov,.ax-box,.ax-zone,.ax-frame{position:fixed;pointer-events:none;display:none}
.ax-hov{border:1.5px dashed #0d99ff;z-index:2147483638}
.ax-drop-ov{position:fixed;display:none;pointer-events:none;z-index:2147483643;border:2px dashed #10b981;background:rgba(16,185,129,.12);border-radius:8px;box-shadow:0 0 0 2px rgba(16,185,129,.25);transition:all .08s ease}
.ax-drop-ov span{position:absolute;left:6px;top:-22px;background:#10b981;color:#052e16;font:700 10.5px/1 'Funnel Display',system-ui;padding:4px 8px;border-radius:5px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,.35)}
.ax-drop-line{position:fixed;display:none;pointer-events:none;z-index:2147483644;background:#10b981;border-radius:999px;box-shadow:0 0 10px rgba(16,185,129,.7)}
.ax-drop-line span{position:absolute;left:6px;top:-20px;background:#10b981;color:#052e16;font:700 10px/1 'Funnel Display',system-ui;padding:3px 7px;border-radius:4px;white-space:nowrap}
.ax-snap-line{pointer-events:none;position:fixed;z-index:2147483645;display:none;background:#f43f5e;box-shadow:0 0 6px rgba(244,63,94,.65)}
.ax-snap-line.v{top:0;bottom:0;width:1px}
.ax-snap-line.h{left:0;right:0;height:1px}
.ax-box{border:2px solid #0d99ff;z-index:2147483639;transition:opacity .16s ease}
.ax-box.dim{opacity:0!important}
.ax-tag{position:absolute;top:-22px;left:-2px;background:#0d99ff;color:#fff;font:600 10px ui-monospace,monospace;padding:3px 6px;border-radius:4px;white-space:nowrap}
.ax-h{position:absolute;width:9px;height:9px;background:#fff;border:2px solid #0d99ff;pointer-events:auto;border-radius:2px}
.ax-zone{border:1.5px dashed #0d99ff;background:rgba(13,153,255,.1);z-index:2147483639}
.ax-frame{border:1.5px dashed #0d99ff;background:rgba(13,153,255,.08);border-radius:4px;z-index:2147483637}
.ax-pin{pointer-events:auto;position:fixed;z-index:2147483639;width:24px;height:24px;border-radius:12px 12px 12px 2px;background:#0d99ff;color:#fff;font:700 12px/24px system-ui;text-align:center;transform:translate(-4px,-24px);box-shadow:0 4px 10px rgba(0,0,0,.4);cursor:pointer;user-select:none}

.ax-svg{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483638;overflow:visible}

.ax-pop,.ax-mod{pointer-events:auto;position:fixed;z-index:2147483645;display:none;background:#18181b;color:#f4f4f5;border:1px solid #3f3f46;box-shadow:0 16px 40px rgba(0,0,0,.55)}
.ax-pop{width:264px;max-height:calc(100vh - 24px);overflow-y:auto;padding:10px;border-radius:11px;flex-direction:column;gap:8px}
.ax-pop.show{display:flex;animation:ax-pop-in .15s ease}
.ax-mod{inset:0;background:rgba(0,0,0,.68);align-items:center;justify-content:center;padding:20px;border:0}
.ax-mod.show{display:flex}
.ax-card{width:min(740px,100%);max-height:92vh;overflow:auto;background:#18181b;border:1px solid #3f3f46;border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;animation:ax-pop-in .18s cubic-bezier(.22,1,.36,1)}
.ax-card textarea{width:100%;background:#0b0b0d;color:#f4f4f5;border:1px solid #3f3f46;border-radius:8px;padding:10px;font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;outline:none}
.ax-card textarea:focus{border-color:#0d99ff;box-shadow:0 0 0 2px rgba(13,153,255,.3)}
.ax-th{max-width:100%;max-height:80px;object-fit:contain;border-radius:6px;display:block;margin-top:4px;border:1px solid #3f3f46}

.ax-pan,.ax-card,.ax-card textarea,.ax-top,.ax-edpop,.ax-dd-menu,.ax-cpop-float,.ax-a11y-list{scrollbar-width:thin;scrollbar-color:#71717a transparent}
@media(max-width:1180px){.ax-lbl{display:none}}
@media(min-width:600px) and (max-width:899px){.ax-pan{width:264px}}
@media(max-width:599px){.ax-top{max-width:calc(100vw - 16px)}.ax-pan{top:auto;left:8px;right:8px;bottom:8px;width:auto;height:auto;max-height:46vh}}
`;
