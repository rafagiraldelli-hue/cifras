/* Página de apresentação: o que vê quem ainda não entrou. O acesso.js carrega só nessa hora e chama window.entrada(caixa).
   Os botões com data-a="entrar" são do acesso.js. A letra de exemplo é nossa, não é de música de ninguém.
   Os estilos começam com rf- porque a página divide a tela com os do app.
   O palco (.rf-pc) é uma cena só, conduzida pela rolagem: T vai de 0 (violão) a FIM (nota da galera), em telas. */
'use strict';
(() => {
  const CSS = `
#pt.ld { display: block; padding: 0; background: #1c0d07; color: #fbeed3; color-scheme: dark; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: #8a5a2c #1c0d07; font: 450 18px/1.5 'Mona Sans', system-ui, sans-serif; }
#pt.ld > div { width: 100%; text-align: left; }
/* desfaz o que o app põe em todo svg e em todo botão */
:where(#pt.ld) svg { width: auto; height: auto; fill: #000; stroke: none; stroke-width: 1; stroke-linecap: butt; stroke-linejoin: miter; }
#pt.ld h1, #pt.ld h2, #pt.ld h3 { font-family: 'Alfa Slab One', serif; font-weight: 400; margin: 0; text-wrap: balance; letter-spacing: 0; }
#pt.ld h2 { font-size: clamp(32px, 4.6vw, 66px); line-height: 1.03; }
#pt.ld p { margin: 0; color: inherit; line-height: 1.5; text-wrap: pretty; }
#pt.ld :focus-visible { outline-color: #ffd23f; }
#pt.ld .rf-cta { font-size: 18px; min-height: 60px; padding: 0 30px; background: #ffd23f; color: #21170f; box-shadow: 0 10px 34px rgb(255 170 30 / 0.28); }
#pt.ld .rf-cta:hover { background: #ffdf70; }
#pt.ld .rf-st { min-height: 1.5em; margin-top: 10px; font-size: 16px; }
.rf-lado { padding-left: clamp(20px, 5.4vw, 88px); padding-right: clamp(20px, 5.4vw, 88px); }

/* menu */
.rf-menu { position: sticky; top: 0; z-index: 20; height: 0; }
.rf-menu > div { height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 16px; background: rgb(20 8 4 / 0.95); }
.rf-menu b { font: 400 21px/1 'Alfa Slab One', serif; color: #ffd23f; white-space: nowrap; }
.rf-menu nav { display: flex; gap: 2px; align-items: center; }
#pt.ld .rf-menu button { min-height: 44px; padding: 0 14px; font-size: 16px; background: none; color: #fbeed3; }
#pt.ld .rf-menu button:hover { color: #ffd23f; }
#pt.ld .rf-menu .rf-ent { background: #ffd23f; color: #21170f; padding: 0 20px; margin-left: 8px; }
#pt.ld .rf-menu .rf-ent:hover { color: #21170f; background: #ffdf70; }
.rf-menu i { position: absolute; left: 0; top: 66px; height: 2px; width: 100%; background: #ffd23f; transform: scaleX(0); transform-origin: 0 0; }

/* ---- o palco ---- */
.rf-pc { position: relative; }
.rf-ce { position: sticky; top: 0; height: 100svh; overflow: hidden; background: #1c0d07; perspective: 1500px; }
.rf-ce > * { position: absolute; }
.rf-luz { inset: 0; opacity: 0; }
.rf-l0 { background: radial-gradient(60% 75% at var(--ox) var(--oy), #a4531c, #4c1f0c 55%, transparent 100%); }
.rf-l1 { background: radial-gradient(65% 80% at var(--ox) var(--oy), #93274f, #3b1030 55%, #1d0a16 100%); }
.rf-l2 { background: radial-gradient(70% 85% at var(--ox) 38%, #16745a, #0c3a30 55%, #071d19 100%); }
.rf-fx { inset: 0; opacity: 0; }
.rf-fx i { position: absolute; top: -12%; left: var(--ox); width: 34vmax; height: 130%; margin-left: -17vmax; transform-origin: 50% 0; clip-path: polygon(47% 0, 53% 0, 100% 100%, 0 100%); background: linear-gradient(rgb(255 226 150 / 0.42), transparent 82%); }
.rf-var { left: 0; right: 0; top: 60px; width: 100%; height: 150px; opacity: 0; -webkit-mask: linear-gradient(90deg, transparent 40%, #000 54%); mask: linear-gradient(90deg, transparent 40%, #000 54%); }
.rf-gal { left: 0; right: 0; bottom: 0; width: 100%; height: 25%; fill: #04100d; -webkit-mask: linear-gradient(90deg, transparent 36%, #000 56%); mask: linear-gradient(90deg, transparent 36%, #000 56%); }

/* a tampa do violão: um furo de verdade na boca, e a página entra por ele */
.rf-tp { inset: 0; will-change: transform; transform-origin: var(--ox) var(--oy); cursor: pointer; touch-action: pan-y; -webkit-mask: radial-gradient(circle at var(--ox) var(--oy), transparent calc(var(--r) - 0.5px), #000 var(--r)); mask: radial-gradient(circle at var(--ox) var(--oy), transparent calc(var(--r) - 0.5px), #000 var(--r)); }
.rf-tp > * { position: absolute; }
.rf-md { inset: 0; background: radial-gradient(75% 95% at var(--ox) var(--oy), #d98a3d, #a85a20 42%, #612c0f 78%, #371607); }
.rf-md::after { content: ''; position: absolute; inset: 0; mix-blend-mode: multiply; opacity: 0.75; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='900'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.085 .0022' numOctaves='4' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .13 0 0 0 0 .04 1.9 0 0 0 -.72'/%3E%3C/filter%3E%3Crect width='900' height='900' filter='url(%23a)'/%3E%3C/svg%3E") 0 0 / 900px 100%; }
.rf-ro { left: var(--ox); top: var(--oy); border-radius: 50%; transform: translate(-50%, -50%); }
.rf-ro:nth-of-type(2) { width: calc(var(--r) * 2.5); height: calc(var(--r) * 2.5); background: #2a1006; box-shadow: 0 0 0 3px #efcf92, 0 0 0 6px #2a1006; }
.rf-ro:nth-of-type(3) { width: calc(var(--r) * 2.42); height: calc(var(--r) * 2.42); background: repeating-conic-gradient(#efcf92 0 1deg, #2a1006 1deg 2deg); box-shadow: inset 0 0 0 2px #efcf92; }
.rf-ro:nth-of-type(4) { width: calc(var(--r) * 2.34); height: calc(var(--r) * 2.34); background: #9c2a18; box-shadow: 0 0 0 2px #efcf92, inset 0 0 calc(var(--r) * 0.07) #4b0f07; }
.rf-ro:nth-of-type(5) { width: calc(var(--r) * 2.13); height: calc(var(--r) * 2.13); background: repeating-conic-gradient(#efcf92 0 0.9deg, #2a1006 0.9deg 1.8deg); box-shadow: 0 0 0 2px #efcf92, inset 0 0 0 calc(var(--r) * 0.035) #2a1006; }
.rf-br { left: var(--ox); top: 0; height: calc(var(--oy) - var(--r) * 1.12); width: calc(var(--g) * 6.1); transform: translateX(-50%); background: repeating-linear-gradient(0deg, transparent 0 34px, #d9c79c 34px 37px, #53401f 37px 38px), linear-gradient(90deg, #170a05, #3a1f12 30%, #2b150b 70%, #120703); box-shadow: 0 6px 16px rgb(20 6 0 / 0.6); border-radius: 0 0 5px 5px; }
.rf-ce canvas { inset: 0; width: 100%; height: 100%; pointer-events: none; }
.rf-som { inset: 0; pointer-events: none; }
.rf-ac { left: var(--ox); top: var(--oy); font: 400 clamp(100px, 13vw, 190px)/1 'Alfa Slab One', serif; color: #ffd23f; text-shadow: 0 6px 40px rgb(20 6 0 / 0.9); pointer-events: none; opacity: 0; transform: translate(-50%, -50%); }
.rf-ac.rf-ba { animation: rf-ba 1.1s cubic-bezier(0.2, 0.9, 0.3, 1); }
@keyframes rf-ba { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.7); } 25%, 55% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(1.12); } }
.rf-sb { inset: 0; background: linear-gradient(90deg, rgb(28 11 4 / 0.9), rgb(28 11 4 / 0.62) 38%, transparent 60%); pointer-events: none; }
.rf-ab { left: 0; top: 0; bottom: 0; width: min(58vw, 860px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; box-sizing: border-box; padding-top: 68px; pointer-events: none; }
.rf-ab button { pointer-events: auto; }
#pt.ld .rf-ab h1 { font-size: clamp(44px, min(6.6vw, 13svh), 108px); line-height: 0.97; color: #fff5dc; }
#pt.ld .rf-ab p { margin: 22px 0 28px; font-size: clamp(18px, 1.4vw, 21px); max-width: 38ch; }
#pt.ld .rf-ab .rf-st { margin: 8px 0 0; font-size: 16px; }
.rf-dica { left: var(--ox); bottom: 26px; transform: translateX(-50%); padding: 9px 18px; border-radius: 99px; background: rgb(28 11 4 / 0.88); font-weight: 650; font-size: 16px; white-space: nowrap; pointer-events: none; }

/* textos de cada ato */
.rf-at { left: 0; top: 68px; bottom: 0; width: min(43vw, 660px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; box-sizing: border-box; opacity: 0; }
#pt.ld .rf-at h2 { font-size: clamp(30px, min(3.75vw, 7.8svh), 60px); }
#pt.ld .rf-at h2 + p { margin-top: 18px; max-width: 42ch; font-size: clamp(17px, 1.25vw, 20px); }
#pt.ld .rf-at .rf-liga { margin-top: 24px; background: #fbeed3; color: #3b1030; padding: 0 24px; }
#pt.ld .rf-at .rf-liga[aria-pressed=true] { background: #ffd23f; }
.rf-ps { list-style: none; margin: 26px 0 0; padding: 0; }
.rf-ps li { --p: 0; position: relative; padding: 9px 0 9px 24px; opacity: calc(0.62 + var(--on, 0) * 0.38); }
.rf-ps li::before, .rf-ps li::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: rgb(251 238 211 / 0.22); }
.rf-ps li::after { background: #ffd23f; transform: scaleY(var(--p)); transform-origin: 0 0; }
.rf-ps b { display: block; font-size: 20px; line-height: 1.3; font-weight: 750; }
#pt.ld .rf-ps p { font-size: 17px; line-height: 1.4; }

/* aparelhos: tudo em cqw, para servir em qualquer tamanho */
.rf-ap { left: 0; top: 0; width: var(--w); height: var(--h); margin: calc(var(--h) / -2) 0 0 calc(var(--w) / -2); border-radius: calc(var(--w) * 0.13); background: linear-gradient(135deg, #59483d, #17100c 30%, #0a0605 70%, #4a3b31); padding: calc(var(--w) * 0.028); box-sizing: border-box; box-shadow: 0 40px 70px rgb(8 2 0 / 0.55), inset 0 0 0 1.5px rgb(255 230 190 / 0.3); will-change: transform; }
.rf-vd { position: relative; width: 100%; height: 100%; border-radius: calc(var(--w) * 0.105); overflow: hidden; background: #1e1610; container-type: size; }
.rf-vd > div { position: absolute; inset: 0; box-sizing: border-box; }
.rf-cf { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; background: radial-gradient(120% 34% at 50% 0, #7c451d, transparent), #1e1610; }
.rf-cf .rf-hd { padding: 9cqw 7cqw 4cqw; }
.rf-cf .rf-hd b { display: block; font: 400 9cqw/1.1 'Alfa Slab One', serif; }
.rf-cf .rf-hd span { font-size: 5.4cqw; opacity: 0.8; }
.rf-ro2 { overflow: hidden; padding: 0 0 0 7cqw; -webkit-mask: linear-gradient(transparent, #000 8%, #000 84%, transparent); mask: linear-gradient(transparent, #000 8%, #000 84%, transparent); }
.rf-ro2 > div { will-change: transform; padding: 4cqw 0 34cqw; }
.rf-ln { white-space: nowrap; font-size: 5.35cqw; font-weight: 600; line-height: 1.25; margin-bottom: 7.5cqw; }
.rf-ln span { display: inline-block; white-space: pre; }
.rf-ln b { display: block; min-height: 1.25em; font-weight: 850; color: #ffb950; }
.rf-ln b.rf-vi { animation: rf-vi 0.35s ease-out; }
@keyframes rf-vi { from { transform: translateY(0.45em) rotateX(80deg); opacity: 0; } }
.rf-tm { display: flex; align-items: center; justify-content: space-between; padding: 3cqw 4cqw 6cqw; background: #2b1e14; }
#pt.ld .rf-tm button { width: 46px; min-height: 46px; padding: 0; font-size: 25px; background: #4a3524; color: #fbeed3; }
#pt.ld .rf-tm .rf-ou { width: auto; padding: 0 15px; font-size: 16px; background: #ffd23f; color: #21170f; }
.rf-tm output { font: 400 24px/1 'Alfa Slab One', serif; min-width: 44px; text-align: center; }

.rf-kr { opacity: 0; background: #170a18; }
.rf-kr > div { position: absolute; left: 50%; top: 50%; width: 100cqh; height: 100cqw; transform: translate(-50%, -50%) rotate(90deg); display: grid; grid-template-columns: 27% 1fr; align-items: center; gap: 4cqw; padding: 7cqw 12cqw; box-sizing: border-box; background: radial-gradient(70% 100% at 60% 115%, #7d2c5f, transparent), #170a18; }
.rf-kd { display: grid; grid-template-columns: 1fr 1fr; gap: 3cqw 6cqw; text-align: center; font: 400 7cqw/1.2 'Alfa Slab One', serif; }
.rf-kd > div { opacity: 0.6; }
.rf-kd > div:first-child { grid-column: 1 / -1; font-size: 12cqw; color: #ffd23f; opacity: 1; }
.rf-kd > div:first-child svg { width: 58%; }
.rf-kd svg { display: block; width: 100%; margin: 1cqw auto 0; }
.rf-kl { font-size: 8cqw; font-weight: 800; line-height: 1.25; }
.rf-kl div { opacity: 0.42; padding: 1.5cqw 0; transform-origin: 0 50%; transition: opacity 0.25s, transform 0.25s; white-space: nowrap; }
.rf-kl div.rf-on { opacity: 1; transform: scale(1.07); }
.rf-em { font-style: normal; background: linear-gradient(90deg, #ffd23f 50%, #fff5dc 50%) 100% 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; white-space: pre; }

.rf-qr, .rf-pd { background: #fbeed3; color: #2a1a10; text-align: center; padding: 20cqw 9cqw; display: grid; align-content: start; gap: 6cqw; }
.rf-qr { opacity: 0; }
.rf-qr b, .rf-pd b { font: 400 11cqw/1.1 'Alfa Slab One', serif; }
.rf-qr span { font-size: 8cqw; line-height: 1.25; font-weight: 600; }
.rf-qr svg { width: 100%; }
.rf-pd i { font-style: normal; font-weight: 700; font-size: 9cqw; line-height: 1.2; text-align: left; padding: 5cqw 6cqw; border-radius: 5cqw; background: #ead7b3; }
.rf-pd i.rf-eu { background: #ffd23f; }
.rf-et { display: flex; justify-content: center; gap: 1cqw; }
.rf-et svg { width: 15cqw; fill: #d8c196; }
.rf-et svg.rf-on { fill: #d0461f; }

.rf-tv { left: 0; top: 0; width: var(--tw); height: calc(var(--tw) * 0.5625); margin: calc(var(--tw) * -0.28125) 0 0 calc(var(--tw) / -2); border-radius: calc(var(--tw) * 0.018); padding: calc(var(--tw) * 0.012); box-sizing: border-box; background: linear-gradient(#2c2521, #090605); box-shadow: 0 0 120px rgb(255 190 80 / 0.22), 0 40px 80px rgb(0 10 8 / 0.6); opacity: 0; will-change: transform; }
.rf-tl { position: relative; width: 100%; height: 100%; border-radius: calc(var(--tw) * 0.009); overflow: hidden; background: #0d0708; container-type: size; }
.rf-tl > div { position: absolute; inset: 0; box-sizing: border-box; opacity: 0; padding: 5cqw; font-size: 3cqw; font-weight: 650; line-height: 1.3; }
.rf-tl big { display: block; font: 400 6.4cqw/1.12 'Alfa Slab One', serif; }
.rf-t0, .rf-t1 { display: grid; grid-template-columns: 1fr 30cqw; gap: 5cqw; align-items: center; background: radial-gradient(80% 110% at 80% 0, #7c451d, transparent), #1e1610; }
.rf-t0 > svg { background: #fbeed3; padding: 2.4cqw; border-radius: 2cqw; box-sizing: border-box; width: 100%; }
.rf-t1 { grid-template-columns: 1fr; align-content: center; gap: 2.2cqw; }
.rf-t1 span { display: flex; justify-content: space-between; padding: 1.7cqw 2.6cqw; border-radius: 1.4cqw; background: #3a2819; font-size: 3.1cqw; }
.rf-t1 span b { color: #ffd23f; }
.rf-t2 { display: grid; place-content: center; text-align: center; background: radial-gradient(45% 80% at 22% 0, rgb(255 90 140 / 0.55), transparent), radial-gradient(45% 80% at 78% 0, rgb(255 180 60 / 0.5), transparent), linear-gradient(#3a0f2c, #12040f); }
.rf-t2 big { font-size: 5.1cqw; line-height: 1.42; white-space: nowrap; }
.rf-t2 small { position: absolute; left: 4cqw; top: 3.4cqw; font-size: 3cqw; font-weight: 750; padding: 0.8cqw 2.2cqw; border-radius: 99px; background: #ffd23f; color: #21170f; }
.rf-t3 { display: grid; grid-template-columns: 1fr 1fr; gap: 5cqw; align-items: center; background: radial-gradient(70% 110% at 20% 100%, #a3301c, transparent), #1e0c0a; }
.rf-t3 output { display: block; font: 400 21cqw/1 'Alfa Slab One', serif; color: #ffd23f; font-variant-numeric: tabular-nums; }
.rf-t3 ol { margin: 0; padding: 0; list-style: none; }
.rf-t3 li { display: flex; justify-content: space-between; padding: 1.5cqw 0; border-bottom: 0.3cqw solid rgb(251 238 211 / 0.25); font-size: 3.2cqw; }
.rf-bl { left: 0; top: 0; padding: 8px 18px; border-radius: 10px; background: #ffd23f; color: #21170f; font-weight: 750; font-size: 17px; white-space: nowrap; opacity: 0; box-shadow: 0 10px 24px rgb(0 10 8 / 0.5); pointer-events: none; }

/* ---- para quem: três painéis que se empilham ---- */
.rf-pq { position: relative; background: #071d19; padding-bottom: 1px; }
.rf-pq > .rf-hd { padding-top: clamp(80px, 11vw, 150px); padding-bottom: clamp(36px, 5vw, 70px); }
#pt.ld .rf-pq > .rf-hd p { margin-top: 18px; font-size: 20px; max-width: 46ch; }
.rf-qm { position: sticky; top: 68px; min-height: calc(100svh - 68px); box-sizing: border-box; border-radius: 40px 40px 0 0; padding-top: clamp(38px, 6svh, 80px); padding-bottom: clamp(38px, 6svh, 80px); display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: clamp(28px, 6vw, 110px); align-items: center; overflow: hidden; }
.rf-q1 { background: radial-gradient(70% 90% at 88% 30%, #e0632e, #a32c1c 60%, #7e1e17); }
.rf-q2 { background: radial-gradient(70% 90% at 85% 25%, #f6e3b8, #e8c98a 70%); color: #2a1509; }
.rf-q3 { background: radial-gradient(70% 90% at 85% 30%, #7a2c74, #3f1448 60%, #2a0d33); }
#pt.ld .rf-qm h3 { font-size: clamp(32px, min(4.7vw, 9.4svh), 70px); line-height: 1.02; }
.rf-qm .rf-qp { font-weight: 750; font-size: 19px; }
#pt.ld .rf-qm .rf-qp { margin-bottom: 12px; }
#pt.ld .rf-qm h3 + p { margin-top: 18px; font-size: clamp(18px, 1.35vw, 21px); max-width: 44ch; }
.rf-qm ul { margin: 20px 0 0; padding: 0; list-style: none; font-size: 18px; font-weight: 600; }
.rf-qm li { padding: 8px 0 8px 30px; position: relative; line-height: 1.4; }
.rf-qm li::before { content: ''; position: absolute; left: 3px; top: 0.95em; width: 13px; height: 7px; border: solid #ffd23f; border-width: 0 0 4px 4px; transform: rotate(-45deg); }
.rf-q2 li::before { border-color: #a32c1c; }
.rf-ar { position: relative; min-width: 0; }

.rf-mc { display: grid; place-items: center; cursor: pointer; }
.rf-mc svg { width: min(100%, 440px); height: auto; max-height: 62svh; overflow: visible; }
.rf-mc text { font: 400 25px 'Alfa Slab One', serif; fill: #fff5dc; }
.rf-ond { fill: none; stroke: #ffd23f; stroke-width: 5; stroke-linecap: round; opacity: 0; transform-origin: 150px 118px; animation: rf-ond 2.4s linear infinite; }
@keyframes rf-ond { 0% { opacity: 0; transform: scale(0.8); } 25% { opacity: 0.9; } 100% { opacity: 0; transform: scale(1.35); } }

.rf-pp { background: #fffaf0; color: #2a1509; border-radius: 4px; padding: clamp(20px, 2.4vw, 34px); max-width: 480px; margin: auto; transform: rotate(2deg); box-shadow: 0 26px 50px rgb(80 40 5 / 0.35); }
.rf-pp > b { display: block; font: 400 25px/1.15 'Alfa Slab One', serif; margin-bottom: 8px; }
.rf-pp div { display: flex; align-items: center; gap: 12px; min-height: 58px; border-top: 2px solid #ead7b3; font-weight: 700; font-size: 18px; }
.rf-pp span { flex: 1; min-width: 0; }
.rf-pp span small { display: block; font-size: 15px; font-weight: 500; }
#pt.ld .rf-pp button { min-width: 66px; min-height: 44px; padding: 0 12px; background: #a32c1c; color: #fff5dc; font: 400 18px 'Alfa Slab One', serif; }
.rf-pp .rf-no { background: #ffe58c; margin: 0 -14px; padding: 0 14px; }

.rf-fl { max-width: 460px; margin: auto; display: grid; gap: 10px; }
.rf-fl div { display: flex; align-items: center; gap: 14px; padding: 12px 18px; border-radius: 18px; background: rgb(255 240 215 / 0.12); font-weight: 700; font-size: 18px; transition: transform 0.45s cubic-bezier(0.2, 0.9, 0.25, 1), opacity 0.35s; }
.rf-fl div:first-of-type { background: #ffd23f; color: #21170f; }
.rf-fl i { flex: none; width: 42px; height: 42px; border-radius: 50%; background: var(--c); color: #fff5dc; display: grid; place-items: center; font: 400 19px 'Alfa Slab One', serif; }
.rf-fl span { flex: 1; min-width: 0; line-height: 1.25; }
.rf-fl small { display: block; font-size: 15px; font-weight: 500; }
.rf-fl .rf-ch { opacity: 0; transform: translateY(26px); }
#pt.ld .rf-fl button { justify-self: center; margin-top: 8px; background: #fbeed3; color: #3f1448; padding: 0 26px; }

/* ---- a busca ---- */
.rf-bu { position: relative; background: #ffcb38; color: #21170f; padding-bottom: clamp(76px, 9vw, 130px); }
.rf-fa { overflow: hidden; padding: 40px 0 clamp(40px, 5vw, 76px); }
.rf-fa div { display: flex; gap: 0.55em; width: max-content; font: 400 clamp(46px, 8.6vw, 132px)/1.1 'Alfa Slab One', serif; white-space: nowrap; will-change: transform; }
.rf-fa span:nth-child(even) { color: #a32c1c; }
.rf-bg { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(28px, 6vw, 100px); align-items: start; }
#pt.ld .rf-bg p { margin-top: 16px; max-width: 40ch; }
.rf-bg input { width: 100%; box-sizing: border-box; margin-top: 24px; min-height: 66px; padding: 0 26px; border: 3px solid #21170f; border-radius: 99px; background: #fff6d6; color: #21170f; color-scheme: light; font: 650 20px 'Mona Sans', sans-serif; }
.rf-bg input::placeholder { color: #6b5a35; opacity: 1; }
#pt.ld .rf-bu :focus-visible { outline-color: #a32c1c; }
.rf-bg ul { list-style: none; margin: 0; padding: 0; min-height: 456px; }
.rf-bg li { display: flex; align-items: center; gap: 10px; min-height: 76px; box-sizing: border-box; padding: 9px 0; border-bottom: 2px solid rgb(33 23 15 / 0.22); animation: rf-cai 0.32s cubic-bezier(0.2, 0.9, 0.3, 1) backwards; animation-delay: calc(var(--i) * 35ms); }
@keyframes rf-cai { from { opacity: 0; transform: translateX(26px); } }
.rf-bg li span { flex: 1; min-width: 0; font-weight: 750; font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
.rf-bg li small { display: block; font-weight: 500; font-size: 16px; }
.rf-bg li b { font-weight: 700; font-size: 14px; padding: 4px 11px; border-radius: 99px; background: #0c3a30; color: #fff6d6; }
.rf-bg li b.rf-sk { background: #a32c1c; }

/* ---- onde tocar, extras e dúvidas ---- */
.rf-nt { overflow: clip; background: linear-gradient(#2a0d33, #3b1030 30%, #5a2410 68%, #371607); }
.rf-nt > section { padding-top: clamp(84px, 10vw, 150px); }
#pt.ld .rf-on2 h2 { max-width: 19ch; }
.rf-op { display: flex; flex-wrap: wrap; gap: 8px; margin: 32px 0 46px; }
#pt.ld .rf-op button { background: rgb(255 240 215 / 0.14); color: #fbeed3; }
#pt.ld .rf-op [aria-pressed=true] { background: #ffd23f; color: #21170f; }
.rf-lg { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr); gap: 6vw; align-items: center; }
#pt.ld .rf-lg p { font-size: 20px; overflow-wrap: anywhere; }
.rf-fg { position: relative; aspect-ratio: 1.75; max-width: 720px; container-type: inline-size; }
.rf-fg > * { position: absolute; transition: transform 0.7s cubic-bezier(0.2, 0.9, 0.25, 1), opacity 0.4s; }
.rf-fg .rf-a { right: 0; top: 0; width: 76cqw; aspect-ratio: 16 / 9; border-radius: 1.6cqw; border: 1.1cqw solid #0c0508; box-sizing: border-box; overflow: hidden; box-shadow: 0 0 9cqw rgb(255 150 90 / 0.25); }
.rf-fg .rf-c { left: 2cqw; bottom: 0; width: 20cqw; height: 40cqw; border-radius: 3cqw; border: 0.9cqw solid #0c0508; box-sizing: border-box; overflow: hidden; background: #fbeed3; color: #2a1a10; box-shadow: 0 3cqw 6cqw rgb(10 0 8 / 0.5); }
.rf-fg .rf-c > div { position: absolute; inset: 0; transition: opacity 0.4s; }
.rf-fl2 { padding: 2cqw 1.6cqw; box-sizing: border-box; font-weight: 700; font-size: 2.1cqw; line-height: 1.3; display: grid; align-content: start; gap: 1cqw; }
.rf-fl2 i { font-style: normal; background: #ead7b3; padding: 1cqw 1.2cqw; border-radius: 1cqw; }
.rf-fl2 i:nth-of-type(1) { background: #ffd23f; }
.rf-cl { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; font: 400 4.2cqw/1.4 'Alfa Slab One', serif; background: radial-gradient(50% 80% at 20% 0, rgb(255 90 140 / 0.6), transparent), radial-gradient(50% 80% at 80% 0, rgb(255 180 60 / 0.55), transparent), linear-gradient(#4a1337, #17050f); color: #fff5dc; }
.rf-cl em { display: block; font-style: normal; background: linear-gradient(90deg, #ffd23f 50%, #fff5dc 50%) 100% 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: rf-ln 6s linear infinite; }
.rf-cl em + em { animation-name: rf-ln2; }
@keyframes rf-ln { 45%, 100% { background-position: 0 0; } }
@keyframes rf-ln2 { 0%, 45% { background-position: 100% 0; } 92%, 100% { background-position: 0 0; } }
.rf-c .rf-dt { opacity: 0; }
.rf-c .rf-dt > div { position: absolute; left: 50%; top: 50%; width: 38.2cqw; height: 18.2cqw; transform: translate(-50%, -50%) rotate(90deg); font-size: 2.2cqw; }
.rf-c .rf-dt .rf-cl { font-size: 1.85cqw; }
.rf-c .rf-so .rf-cl { font-size: 0.95cqw; }
.rf-c .rf-so { opacity: 0; background: #1e1610; }
.rf-c .rf-so > div { position: relative; height: 13cqw; font-size: 1.35cqw; }
.rf-c .rf-so i { display: block; margin: 1cqw; height: 4cqw; border-radius: 1cqw; background: #3a2819; }
.rf-cx { left: 52cqw; bottom: 3cqw; width: 34cqw; height: 15cqw; border-radius: 7.5cqw; background: repeating-radial-gradient(circle at 50% 50%, #35201a 0 0.45cqw, #120907 0.45cqw 0.95cqw); box-shadow: inset 0 0 0 0.7cqw #6b4b3b; opacity: 0; transform: translateY(8cqw); }
.rf-lg[data-m='1'] .rf-c { transform: translate(8cqw, 8.5cqw) rotate(-90deg); }
.rf-lg[data-m='1'] .rf-dt { opacity: 1; }
.rf-lg[data-m='2'] .rf-a { opacity: 0; transform: translateX(14cqw); }
.rf-lg[data-m='2'] .rf-c { transform: translate(18cqw, -4cqw) scale(1.22); }
.rf-lg[data-m='2'] .rf-so { opacity: 1; }
.rf-lg[data-m='2'] .rf-cx { opacity: 1; transform: none; }

.rf-ex { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 18px; margin-top: clamp(30px, 4vw, 56px); }
.rf-ex > div { border-radius: 26px; padding: clamp(22px, 2.6vw, 38px); box-sizing: border-box; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.rf-ex h3 { font-size: clamp(23px, 2.1vw, 31px); line-height: 1.12; }
.rf-ex > div > svg, .rf-ex > div > .rf-v { margin-bottom: auto; }
.rf-e1 { grid-column: span 7; background: #0c3a30; }
.rf-e2 { grid-column: span 5; background: #fbeed3; color: #2a1509; cursor: pointer; }
.rf-e3 { grid-column: span 5; background: #a32c1c; }
.rf-e4 { grid-column: span 7; background: #25110a; }
.rf-e1 svg { width: 100%; max-width: 520px; align-self: center; display: block; }
.rf-ag { transform-origin: 200px 170px; transition: transform 0.5s cubic-bezier(0.3, 1.6, 0.5, 1); }
.rf-co { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 6px 0 14px; }
#pt.ld .rf-co button { min-width: 52px; min-height: 52px; padding: 0; background: #165a49; color: #fbeed3; font: 400 19px 'Alfa Slab One', serif; }
#pt.ld .rf-co button.rf-on { background: #ffd23f; color: #21170f; }
.rf-e2 .rf-v { display: grid; justify-items: center; font: 400 50px/1 'Alfa Slab One', serif; color: #a32c1c; padding-bottom: 14px; }
.rf-e2 svg { width: 170px; margin-top: 10px; color: #2a1509; }
.rf-e3 .rf-v { display: grid; gap: 7px; padding-bottom: 18px; }
.rf-e3 .rf-v span { padding: 9px 16px; border-radius: 12px; background: rgb(255 240 215 / 0.16); font-weight: 700; width: max-content; max-width: 100%; box-sizing: border-box; }
.rf-e3 .rf-v span:nth-child(2) { margin-left: 9%; background: #ffd23f; color: #21170f; }
.rf-e3 .rf-v span:nth-child(3) { margin-left: 18%; }
.rf-e4 svg { width: 100%; max-width: 560px; align-self: center; display: block; }
.rf-pul { animation: rf-pul 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes rf-pul { 50% { transform: scale(1.22); } }

.rf-du { display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); gap: 5vw; padding-bottom: clamp(84px, 10vw, 150px); }
.rf-du details { border-bottom: 2px solid rgb(251 238 211 / 0.25); interpolate-size: allow-keywords; }
.rf-du summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; gap: 18px; align-items: center; min-height: 72px; font-weight: 700; font-size: 21px; line-height: 1.25; }
.rf-du summary::-webkit-details-marker { display: none; }
.rf-du summary::after { content: '+'; font: 400 30px/1 'Alfa Slab One', serif; color: #ffd23f; transition: transform 0.25s; }
.rf-du [open] summary::after { transform: rotate(45deg); }
.rf-du details::details-content { height: 0; overflow: clip; transition: height 0.3s, content-visibility 0.3s allow-discrete; }
.rf-du details[open]::details-content { height: auto; }
#pt.ld .rf-du details p { padding: 0 0 24px; max-width: 58ch; }

/* ---- fecho ---- */
.rf-fi { position: relative; overflow: hidden; min-height: 92svh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding-top: 150px; padding-bottom: 80px; background: radial-gradient(70% 80% at 50% 110%, #d98a3d, #7c3d14 45%, #371607 85%); }
.rf-fi > svg { position: absolute; left: 0; top: 0; width: 100%; height: 150px; overflow: visible; }
#pt.ld .rf-fi h2 { font-size: clamp(40px, 7.4vw, 116px); line-height: 0.98; max-width: 13ch; }
#pt.ld .rf-fi p { margin: 24px 0 32px; font-size: 20px; max-width: 48ch; }
#pt.ld .rf-fi .rf-st { margin: 10px 0 0; }

@media (max-width: 900px) {
  #pt.ld .rf-menu button:not(.rf-ent) { display: none; }
  .rf-menu > div { height: 60px; } .rf-menu i { top: 58px; }
  .rf-sb { background: linear-gradient(rgb(28 11 4 / 0.92), rgb(28 11 4 / 0.66) 40%, transparent 56%); }
  .rf-ab { width: 100%; justify-content: flex-start; padding-top: 80px; }
  #pt.ld .rf-ab h1 { font-size: clamp(36px, min(11.4vw, 6.4svh), 54px); }
  #pt.ld .rf-ab p { margin: 12px 0 16px; font-size: 17px; line-height: 1.42; }
  #pt.ld .rf-ab .rf-cta { min-height: 54px; }
  .rf-dica { bottom: 14px; }
  .rf-br { display: none; }
  .rf-at { width: 100%; top: 60px; bottom: auto; padding-top: 18px; justify-content: flex-start; }
  #pt.ld .rf-at h2 { font-size: clamp(25px, min(7.6vw, 4.2svh), 34px); }
  #pt.ld .rf-at h2 + p { margin-top: 8px; font-size: 16px; line-height: 1.4; }
  #pt.ld .rf-at .rf-liga { margin-top: 10px; min-height: 44px; }
  .rf-ps { margin-top: 12px; display: grid; width: 100%; }
  .rf-ps li { grid-area: 1 / 1; opacity: var(--on, 0); padding: 2px 0 2px 18px; }
  .rf-kr > div { width: 100cqw; height: 100cqh; transform: translate(-50%, -50%); grid-template-columns: 1fr; align-content: center; gap: 9cqw; padding: 8cqw 7cqw; }
  .rf-kd { grid-template-columns: 1.5fr 1fr 1fr; align-items: end; gap: 5cqw; font-size: 9cqw; }
  .rf-kd > div:first-child { grid-column: auto; font-size: 15cqw; }
  .rf-kd > div:first-child svg { width: 100%; }
  .rf-kl { font-size: 5.1cqw; text-align: center; }
  .rf-kl div { padding: 2.4cqw 0; transform-origin: 50% 50%; }
  .rf-var { height: 90px; top: 27%; -webkit-mask: none; mask: none; }
  .rf-gal { height: 12%; -webkit-mask: none; mask: none; }
  .rf-qm { top: 60px; grid-template-columns: minmax(0, 1fr); align-content: start; border-radius: 28px 28px 0 0; padding-top: 34px; padding-bottom: 46px; gap: 26px; position: relative; top: 0; min-height: 0; }
  .rf-qm + .rf-qm { margin-top: -24px; }
  .rf-mc svg { max-height: 270px; }
  .rf-bg, .rf-lg, .rf-du { grid-template-columns: minmax(0, 1fr); }
  .rf-ex > div { grid-column: 1 / -1; }
  .rf-co { gap: 5px; }
  #pt.ld .rf-co button { min-width: 44px; min-height: 48px; }
  #pt.ld .rf-lg p { font-size: 18px; }
}
@media (max-width: 1080px) and (min-width: 901px) { #pt.ld .rf-menu button:not(.rf-ent) { padding: 0 8px; } }
@media (max-width: 900px) and (max-height: 720px) { .rf-lo, .rf-var { display: none; } #pt.ld .rf-tm button { width: 40px; font-size: 22px; } #pt.ld .rf-tm .rf-ou { padding: 0 11px; } }
@media (prefers-reduced-motion: reduce) { #pt.ld *, #pt.ld *::before, #pt.ld *::after { animation: none !important; transition: none !important; } }`;

  const FIM = 6.3,
    LETRA = [
      [['G', 'Acende a luz, '], ['D', 'puxa a cadeira']],
      [['Em', 'que hoje a viola '], ['C', 'não quer parar']],
      [['G', 'Chama a vizinha, '], ['D', 'traz a família']],
      [['Em', 'tem cantoria '], ['C', 'até clarear']],
      [['C', 'Canta comigo, '], ['G', 'bate na mesa,']],
      [['D', 'quem sabe a letra '], ['Em', 'puxa o refrão']],
      [['C', 'Noite de festa, '], ['G', 'lua na janela']],
      [['D', 'e a casa cheia '], ['G', 'de coração']],
    ],
    FORMA = { G: [3, 2, 0, 0, 0, 3], D: [null, null, 0, 2, 3, 2], Em: [0, 2, 2, 0, 0, 0], C: [null, 3, 2, 0, 1, 0], Am: [null, 0, 2, 2, 1, 0], E: [0, 2, 2, 1, 0, 0] },
    SOLTA = [40, 45, 50, 55, 59, 64];

  /* desenho que lembra um QR, sem levar a lugar nenhum */
  const qr = (() => {
    const N = 17,
      olho = (x, y) => [[0, 0], [N - 5, 0], [0, N - 5]].some(([a, b]) => x >= a && x < a + 5 && y >= b && y < b + 5);
    let s = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!olho(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) s += `M${x} ${y}h1v1h-1z`;
    for (const [a, b] of [[0, 0], [N - 5, 0], [0, N - 5]]) s += `M${a} ${b}h5v5h-5zM${a + 1} ${b + 1}v3h3v-3zM${a + 2} ${b + 2}h1v1h-1z`;
    return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><path fill="#2a1a10" fill-rule="evenodd" d="${s}"/></svg>`;
  })();
  const estrelas = '<div class="rf-et">' + '<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7 .8-5.2 4.9 1.4 7.1-6.2-3.5-6.2 3.5 1.4-7.1L2 9.4l7-.8z"/></svg>'.repeat(5) + '</div>';
  const desenho = (c) => {
    let s = '<svg viewBox="0 0 60 62" aria-hidden="true"><path d="M7 12h46" stroke="currentColor" stroke-width="4"/><path d="' + [0, 1, 2, 3, 4, 5].map((i) => `M${8 + i * 8.8} 12v46`).join('') + [1, 2, 3, 4].map((i) => `M8 ${12 + i * 11.5}h44`).join('') + '" stroke="currentColor" stroke-width="1" opacity="0.7"/>';
    FORMA[c].forEach((n, i) => {
      const x = 8 + i * 8.8;
      s += n ? `<circle cx="${x}" cy="${12 + (n - 0.5) * 11.5}" r="4.2" fill="currentColor"/>` : `<text x="${x}" y="7" font-size="8" font-family="sans-serif" text-anchor="middle" fill="currentColor">${n == null ? '×' : '○'}</text>`;
    });
    return s + '</svg>';
  };
  /* varal de luzes: o fio em arcos, com uma lâmpada a cada passo */
  const varal = (classe) => {
    const L = 1600,
      vaos = 4,
      v = L / vaos;
    let fio = '',
      luz = '';
    for (let k = 0; k < vaos; k++) {
      fio += `M${k * v} 8Q${(k + 0.5) * v} 128 ${(k + 1) * v} 8`;
      for (let j = 1; j < 6; j++) {
        const t = j / 6,
          x = k * v + t * v,
          y = 8 + 2 * t * (1 - t) * 120;
        luz += `<g class="rf-lp"><circle cx="${x}" cy="${y + 15}" r="34" fill="url(#${classe}g)"/><path d="M${x - 5} ${y - 2}h10v9h-10z" fill="#2a1509"/><circle cx="${x}" cy="${y + 15}" r="9" fill="#ffe9a8"/></g>`;
      }
    }
    return `<svg class="${classe}" viewBox="0 0 ${L} 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><radialGradient id="${classe}g"><stop stop-color="#ffc84a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient></defs><path d="${fio}" fill="none" stroke="#140804" stroke-width="3"/>${luz}</svg>`;
  };
  /* a galera na frente do palco, de costas */
  const galera = (() => {
    let s = '';
    for (let i = 0; i < 17; i++) {
      const x = 20 + i * 98 + ((i * 37) % 30),
        y = 92 + ((i * 53) % 46),
        r = 25 + ((i * 11) % 7);
      s += `<g class="rf-gt"><circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x - 60} 260V${y + 62}q4-34 60-34t60 34V260z"/>${i % 3 == 1 ? `<path d="M${x + 40} ${y + 62}L${x + 58} ${y - 28}" stroke="#04100d" stroke-width="17" stroke-linecap="round"/>` : ''}${i % 4 == 2 ? `<path d="M${x - 42} ${y + 62}L${x - 60} ${y - 34}" stroke="#04100d" stroke-width="17" stroke-linecap="round"/>` : ''}</g>`;
    }
    return `<svg class="rf-gal" viewBox="0 0 1600 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  })();
  const partes = (l, tag, cl = '') => l.map(([c, t]) => (tag == 'span' ? `<span><b data-c="${c}">${c}</b>${t}</span>` : `<em class="rf-em ${cl}">${t}</em>`)).join('');
  const verso = `<div class="rf-cl"><em>Acende a luz, puxa a cadeira</em><em>que hoje a viola não quer parar</em></div>`;
  const PESSOAS = [['Bia', 'Sertanejo', '#a32c1c'], ['Tio Beto', 'Samba', '#0c6a52'], ['Duda', 'MPB', '#93274f'], ['Léo', 'Rock', '#8a5200'], ['Vó Nena', 'Forró', '#3b4fa0']];

  const HTML = `
<div class="rf-menu"><div class="rf-lado"><b>Rafesta Music</b><nav aria-label="Nesta página"><button data-t="1.35">Cifras</button><button data-t="2.75">Karaokê</button><button data-t="4.6">Na festa</button><button data-vai=".rf-pq">Para quem</button><button data-vai=".rf-bu">Músicas</button><button data-vai=".rf-du">Dúvidas</button><button class="rf-ent" data-a="entrar">Entrar</button></nav></div><i></i></div>
<section class="rf-pc"><div class="rf-ce">
  <div class="rf-luz rf-l0"></div><div class="rf-luz rf-l1"></div><div class="rf-luz rf-l2"></div>
  <div class="rf-fx"><i></i><i></i><i></i></div>
  ${varal('rf-var')}
  <div class="rf-tv" aria-hidden="true"><div class="rf-tl">
    <div class="rf-t0"><div><big>A festa está aberta</big>Aponte a câmera e peça a sua música</div>${qr}</div>
    <div class="rf-t1"><big>Próximas da fila</big><span><b>Tio Beto</b>Samba</span><span><b>Duda</b>MPB</span><span class="rf-nv"><b>Bia</b>Sertanejo</span></div>
    <div class="rf-t2"><small>Bia está cantando</small>${LETRA.slice(4, 6).map((l) => `<big>${partes(l, 'em', 'rf-tm2')}</big>`).join('')}</div>
    <div class="rf-t3"><div>Nota da galera<output>0</output></div><ol><li><span>1. Bia</span><b>96</b></li><li><span>2. Tio Beto</span><b>91</b></li><li><span>3. Duda</span><b>88</b></li></ol></div></div></div>
  ${galera}
  <div class="rf-ap rf-g2" aria-hidden="true"><div class="rf-vd"><div class="rf-pd"><b>Dê a sua nota</b>${estrelas}</div></div></div>
  <div class="rf-ap rf-g1" aria-hidden="true"><div class="rf-vd"><div class="rf-pd"><b>Peça a sua</b><i>Samba</i><i class="rf-es">Sertanejo</i><i>Forró</i>${estrelas}</div></div></div>
  <div class="rf-ap rf-eu1"><div class="rf-vd">
    <div class="rf-cf"><div class="rf-hd"><b>Acende a Luz</b><span>Música de exemplo</span></div><div class="rf-ro2"><div>${LETRA.map((l) => `<div class="rf-ln">${partes(l, 'span')}</div>`).join('')}</div></div>
      <div class="rf-tm"><button data-tom="-1" aria-label="Meio tom abaixo">−</button><output aria-live="polite" aria-label="Tom">G</output><button data-tom="1" aria-label="Meio tom acima">+</button><button class="rf-ou">Ouvir</button></div></div>
    <div class="rf-kr" aria-hidden="true"><div><div class="rf-kd"></div><div class="rf-kl"></div></div></div>
    <div class="rf-qr" aria-hidden="true"><b>Sua festa</b>${qr}<span>Mostre para os convidados</span></div></div></div>
  <div class="rf-bl" aria-hidden="true">Pedido da Bia</div>
  <div class="rf-tp" role="button" tabindex="0" aria-label="Violão: toque para ouvir o próximo acorde"><div class="rf-md"></div><div class="rf-ro"></div><div class="rf-ro"></div><div class="rf-ro"></div><div class="rf-ro"></div><div class="rf-br"></div></div>
  <canvas aria-hidden="true"></canvas><div class="rf-ac" aria-hidden="true">G</div><div class="rf-sb"></div>
  <div class="rf-ab rf-lado"><h1>A festa inteira canta junto</h1><p>Mais de 5 mil cifras para o violão e 9 mil karaokês para a TV, no mesmo app. Os convidados pedem a música pelo celular e você aproveita a noite.</p><button class="rf-cta" data-a="entrar">Pedir acesso com Google</button><p class="rf-st" role="status"></p></div>
  <div class="rf-dica">Passe o dedo nas cordas</div>
  <div class="rf-at rf-lado"><h2>Cifras: o repertório inteiro no seu tom</h2><p>Ficou alto para a sua voz? Um toque muda o tom e todos os acordes acompanham. <span class="rf-lo">A letra rola sozinha, e os acordes difíceis ganham uma versão simples. </span>Experimente no celular aqui na tela.</p></div>
  <div class="rf-at rf-lado"><h2>Karaokê da cifra: toque e cante sem se perder</h2><p>A palavra acende na hora de cantar, com o acorde de agora e os dois próximos à vista. <span class="rf-lo">Se preferir, a letra espera o seu toque. </span>Aqui, quem conduz é a sua rolagem.</p><button class="rf-liga" aria-pressed="false">Ligar o som e rolar</button></div>
  <div class="rf-at rf-lado"><h2>Karaokê profissional: a sua sala vira palco</h2><ol class="rf-ps">
    <li><b>Abra a festa</b><p>A TV mostra um QR code para a galera.</p></li>
    <li><b>Eles pedem, você relaxa</b><p>O convidado escolhe a música sem baixar app e sem criar conta.</p></li>
    <li><b>Microfone na mão</b><p>O vídeo toca na TV, e a fila anda sozinha.</p></li>
    <li><b>Que nota a galera dá?</b><p>Cada um vota do próprio celular, e sai o ranking da noite.</p></li></ol></div>
</div></section>

<section class="rf-pq"><div class="rf-hd rf-lado"><h2>Feito para quem não deixa a música acabar</h2><p>Da sala de casa ao palco do evento, cada um usa do seu jeito.</p></div>
  <div class="rf-qm rf-q1 rf-lado"><div><p class="rf-qp">Para quem ama cantar</p><h3>Você já canta no chuveiro. Agora ganhou um palco.</h3><p>Lembrou da música? Escreva o nome e solte a voz, no celular ou na TV da sala.</p><ul><li>Mais de 9 mil karaokês, do sertanejo ao rock</li><li>As suas favoritas e as que você já cantou, sempre à mão</li><li>Nota da galera para tirar a prova</li></ul></div>
    <div class="rf-ar rf-mc" role="button" tabindex="0" aria-label="Microfone: toque para ouvir um acorde"><svg viewBox="0 0 300 330" aria-hidden="true"><defs><linearGradient id="rf-cb" x2="1"><stop stop-color="#3b2017"/><stop offset=".45" stop-color="#7a4a35"/><stop offset="1" stop-color="#1e0d08"/></linearGradient><radialGradient id="rf-gl" cx=".36" cy=".3"><stop stop-color="#fff5dc"/><stop offset=".5" stop-color="#d9b779"/><stop offset="1" stop-color="#6b431b"/></radialGradient><pattern id="rf-gd" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h9M0 0v9" stroke="#5a3212" stroke-width="2.4"/></pattern></defs><path class="rf-ond" d="M50 60a116 116 0 0 1 200 0"/><path class="rf-ond" style="animation-delay:.8s" d="M50 60a116 116 0 0 1 200 0"/><path class="rf-ond" style="animation-delay:1.6s" d="M50 60a116 116 0 0 1 200 0"/><g transform="rotate(16 150 118)"><path d="M116 176h68l-13 148q-21 9-42 0z" fill="url(#rf-cb)"/><rect x="103" y="162" width="94" height="22" rx="8" fill="#ffd23f"/><circle cx="150" cy="104" r="66" fill="url(#rf-gl)"/><circle cx="150" cy="104" r="66" fill="url(#rf-gd)"/><rect x="83" y="96" width="134" height="13" rx="5" fill="#8a5a2c"/><rect x="143" y="206" width="14" height="30" rx="7" fill="#ffd23f"/></g></svg></div></div>
  <div class="rf-qm rf-q2 rf-lado"><div><p class="rf-qp">Para quem toca em eventos</p><h3>Pediram aquela? Já está na sua tela.</h3><p>Barzinho, casamento, missa ou confraternização: menos pasta, menos papel e mais tempo olhando para o público.</p><ul><li>Uma playlist para cada evento, na ordem do show</li><li>Tom trocado na hora e guardado por música</li><li>Pedidos do público pelo QR code, direto no seu celular</li><li>Depois de abertas uma vez, as cifras funcionam sem internet</li></ul></div>
    <div class="rf-ar"><div class="rf-pp"><b>Casamento, sábado</b>${[['Entrada', 'tom do cantor', 'D'], ['Valsa', 'versão simples', 'G'], ['Bloco sertanejo', 'letra rolando', 'A'], ['Pedido da mesa 4', 'chegou agora', 'E']].map(([a, b, c], i) => `<div class="${i == 3 ? 'rf-no' : ''}"><span>${a}<small>${b}</small></span><button data-mt="${c}" aria-label="Subir meio tom em ${a}">${c}</button></div>`).join('')}</div></div></div>
  <div class="rf-qm rf-q3 rf-lado"><div><p class="rf-qp">Para quem dá a festa</p><h3>Menos “coloca aquela”, mais gente cantando.</h3><p>Churrasco, aniversário ou domingo em família: ligue a TV, mostre o QR code e deixe a galera montar a noite.</p><ul><li>Cada convidado pede do próprio celular</li><li>A fila mostra quem canta agora e quem vem depois</li><li>O som pode sair da TV ou da sua caixa Bluetooth</li></ul></div>
    <div class="rf-ar"><div class="rf-fl"></div></div></div>
</section>

<section class="rf-bu"><div class="rf-fa" aria-hidden="true"><div>${['Sertanejo', 'Samba e pagode', 'Forró', 'MPB', 'Rock', 'Católica', 'Gospel', 'Internacional'].map((x) => `<span>${x}</span>`).join('').repeat(2)}</div></div>
  <div class="rf-bg rf-lado"><div><h2>Aposto que a sua está aqui</h2><p>Faça o teste. Esta busca é a do catálogo de verdade.</p><input type="search" aria-label="Título ou cantor" placeholder="Título ou cantor" autocomplete="off" enterkeyhint="search"><p class="rf-qt" role="note"></p></div><ul></ul></div></section>

<div class="rf-nt">
<section class="rf-on2 rf-lado"><h2>Funciona com o que você já tem em casa</h2>
  <div class="rf-op" role="group" aria-label="Onde você vai cantar"><button data-tv="0" aria-pressed="true">TV com navegador</button><button data-tv="1" aria-pressed="false">Espelhar o celular</button><button data-tv="2" aria-pressed="false">Só o celular</button></div>
  <div class="rf-lg" data-m="0"><div class="rf-fg" aria-hidden="true"><div class="rf-a">${verso}</div><div class="rf-cx"></div><div class="rf-c"><div class="rf-fl2">Na fila<i>Bia</i><i>Tio Beto</i><i>Duda</i></div><div class="rf-dt"><div>${verso}</div></div><div class="rf-so"><div>${verso}</div><i></i><i></i><i></i></div></div></div><p aria-live="polite"></p></div></section>
<section class="rf-lado"><h2>E ainda vem com tudo isto</h2><div class="rf-ex">
  <div class="rf-e1"><svg viewBox="0 0 400 190" aria-hidden="true"><path d="M40 170A160 160 0 0 1 360 170" fill="none" stroke="#165a49" stroke-width="22"/><path d="M178 12A160 160 0 0 1 222 12" fill="none" stroke="#ffd23f" stroke-width="22"/><g class="rf-ag"><path d="M196 170L200 34l4 136z" fill="#fbeed3"/><circle cx="200" cy="170" r="13" fill="#fbeed3"/></g></svg><div class="rf-co" role="group" aria-label="Cordas do violão">${['E', 'A', 'D', 'G', 'B', 'E'].map((x, i) => `<button data-co="${i}" aria-label="Ouvir a corda ${6 - i}, ${x}">${x}</button>`).join('')}</div><h3>Afinador</h3><p>Afine o violão pelo microfone do celular. Toque nas cordas para ouvir como elas soam.</p></div>
  <div class="rf-e2" role="button" tabindex="0" aria-label="Desenho de acorde: toque para ver e ouvir outro"><div class="rf-v"></div><h3>Desenho de cada acorde</h3><p>Esqueceu a posição? Toque no acorde, veja os dedos e ouça o som.</p></div>
  <div class="rf-e3"><div class="rf-v"><span>Roda de viola</span><span>Churrasco</span><span>Missa</span></div><h3>Mais de cem repertórios</h3><p>Prontos para abrir e tocar. Você também monta os seus.</p></div>
  <div class="rf-e4"><svg viewBox="0 0 560 190" aria-hidden="true"><path d="M95 105H465" stroke="#ffd23f" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/><g fill="#1c0d07" stroke="#c98a4b" stroke-width="6"><rect x="60" y="42" width="70" height="128" rx="13"/><rect x="398" y="48" width="134" height="92" rx="9"/><path d="M382 152h166l-10 14H392z"/></g><g class="rf-pul" fill="#ffd23f"><path d="m280 62 13 28 31 4-23 21 6 31-27-15-27 15 6-31-23-21 31-4z"/></g><g fill="#ffd23f"><path d="m95 84 6 13 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2zM465 72l6 13 15 2-11 10 3 15-13-7-13 7 3-15-11-10 15-2z"/></g></svg><h3>As suas coisas em todo aparelho</h3><p>Favoritas, tons e playlists acompanham a sua conta, no celular, no tablet e no computador.</p></div></div></section>
<section class="rf-du rf-lado"><h2>Antes de entrar</h2><div>
  <details name="ld"><summary>Como consigo o acesso?</summary><p>Entre com a sua conta Google. O pedido chega para quem administra o app e, quando for liberado, o app abre para você. Não há outra senha para criar.</p></details>
  <details name="ld"><summary>Preciso pagar?</summary><p>Não. O acesso é por convite.</p></details>
  <details name="ld"><summary>Preciso instalar alguma coisa?</summary><p>Não. O app abre no navegador do celular, do tablet ou do computador. Se quiser, adicione à tela inicial e ele abre como os outros aplicativos.</p></details>
  <details name="ld"><summary>Os convidados precisam de conta?</summary><p>Não. Eles apontam a câmera para o QR code da festa, escolhem a música e dão a nota. Cada festa tem a própria fila.</p></details>
  <details name="ld"><summary>Funciona sem internet?</summary><p>As cifras, sim, depois da primeira vez que o app abrir no aparelho. O karaokê precisa de internet.</p></details>
  <details name="ld"><summary>De onde vêm os vídeos do karaokê?</summary><p>Do YouTube, no player do próprio YouTube. Por isso pode aparecer anúncio.</p></details>
  <details name="ld"><summary>O que fica guardado da minha conta?</summary><p>Seu nome e e-mail, para liberar o acesso, e o que você marca no app: favoritas, tons, playlists e o que já cantou. O app não vê a sua senha do Google.</p></details></div></section>
</div>
<section class="rf-fi rf-lado">${varal('rf-va2')}<h2>Quem puxa a primeira?</h2><p>Peça o seu acesso com a conta Google. Assim que for liberado, o app abre e a festa começa.</p><button class="rf-cta" data-a="entrar">Pedir acesso com Google</button><p class="rf-st" role="status"></p></section>`;

  window.entrada = (pt) => {
    if (!document.getElementById('ld-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'ld-css', textContent: CSS }));
    pt.innerHTML = `<div>${HTML}</div>`;
    const q = (s) => pt.querySelector(s),
      qa = (s) => [...pt.querySelectorAll(s)],
      calmo = matchMedia('(prefers-reduced-motion: reduce)').matches,
      esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
      viva = () => ce.isConnected && pt.open,
      vai01 = (x) => Math.max(0, Math.min(1, x)),
      suave = (x) => x * x * (3 - 2 * x),
      mix = (a, b, p) => a + (b - a) * p;

    /* ---- som: corda dedilhada (Karplus-Strong), um sopro de ruído que vai se apagando ---- */
    let som = null;
    const ligar = () => {
      som ||= new (window.AudioContext || window.webkitAudioContext)();
      return som.state == 'running' ? Promise.resolve() : som.resume();
    };
    const guardadas = {};
    const nota = (midi, atraso = 0) => {
      if (som?.state != 'running') return;
      const sr = som.sampleRate,
        quando = som.currentTime + atraso;
      if (!guardadas[midi]) {
        const n = Math.round(sr / (440 * 2 ** ((midi - 69) / 12))),
          b = (guardadas[midi] = som.createBuffer(1, sr * 2, sr)),
          d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + 1]) * 0.498;
      }
      const s = som.createBufferSource(),
        v = som.createGain(),
        p = som.createBiquadFilter();
      s.buffer = guardadas[midi];
      p.type = 'lowpass';
      p.frequency.value = 2600;
      v.gain.setValueAtTime(0.22, quando);
      v.gain.linearRampToValueAtTime(0, quando + 1.95);
      s.connect(p).connect(v).connect(som.destination);
      s.start(quando);
    };
    const acorde = (c, sobe = 0) => FORMA[c].forEach((n, i) => n != null && nota(SOLTA[i] + n + sobe, i * 0.032));

    /* ---- medidas do palco ---- */
    const pc = q('.rf-pc'),
      ce = q('.rf-ce'),
      tp = q('.rf-tp'),
      cv = q('.rf-ce canvas'),
      g = cv.getContext('2d'),
      eu = q('.rf-eu1'),
      g1 = q('.rf-g1'),
      g2 = q('.rf-g2'),
      tv = q('.rf-tv'),
      at = qa('.rf-at'),
      K = 0.8;
    let vw = 1,
      vh = 1,
      m = false,
      ox = 0,
      oy = 0,
      R = 0,
      gap = 0,
      Hb = 0,
      Wb = 0,
      Tw = 0,
      zoom = 6,
      dpr = 1,
      T = -1,
      alvo = 0,
      raf = 0;
    const medir = () => {
      vw = ce.clientWidth;
      vh = ce.clientHeight;
      m = vw <= 900;
      pc.style.height = `calc(${FIM * K * 100}svh + 100svh)`;
      ox = vw * (m ? 0.5 : 0.72);
      oy = vh * (m ? 0.72 : 0.54);
      R = m ? Math.min(vw * 0.31, vh * 0.155) : Math.min(vw * 0.15, vh * 0.31, 260);
      gap = R * 0.2;
      const baixo = m && vh <= 720;
      if (baixo) oy = vh * 0.755;
      Hb = baixo ? vh * 0.49 : m ? Math.min(vh * 0.56, vw * 1.36) : Math.min(vh * 0.8, 680);
      Wb = Math.max(Hb * 0.49, baixo ? 204 : 0);
      Tw = m ? vw * 0.88 : Math.min(vw * 0.47, vh * 0.98, 860);
      zoom = (Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy)) / R) * 1.04;
      for (const [k, v] of Object.entries({ '--ox': ox, '--oy': oy, '--r': R, '--g': gap, '--w': Wb, '--h': Hb, '--tw': Tw })) ce.style.setProperty(k, v + 'px');
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = vw * dpr;
      cv.height = vh * dpr;
      T = -1;
      ler();
    };

    /* ---- as cordas ---- */
    const SEQ = LETRA.flat().map((x) => x[0]),
      amp = [0, 0, 0, 0, 0, 0],
      hora = [0, 0, 0, 0, 0, 0],
      ac = q('.rf-ac');
    let passo = -1,
      ultimo = 0,
      esc0 = 1;
    const xis = (i) => ox + (i - 2.5) * gap * esc0;
    const cordas = (t) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, vw, vh);
      if (T >= 1) return false;
      let mexe = false;
      g.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const d = (t - hora[i]) / 1000,
          a = calmo || d < 0 ? 0 : amp[i] * Math.exp(-d * 2.6),
          x = xis(i),
          b = x + Math.sin(d * (62 + i * 9)) * a,
          l = (4.2 - i * 0.5) * Math.min(esc0, 3);
        if (a > 0.25) mexe = true;
        if (x < -20 || x > vw + 20) continue;
        for (const [cor, larg, dx] of [['rgb(20 6 0 / 0.5)', l + 1, 4 * esc0], [i < 3 ? '#cf9c55' : '#f1e6d2', l, 0], ['rgb(255 255 255 / 0.55)', l * 0.3, -l * 0.18]]) {
          g.strokeStyle = cor;
          g.lineWidth = larg;
          g.beginPath();
          g.moveTo(x + dx, -5);
          g.quadraticCurveTo(b * 2 - x + dx, vh / 2, x + dx, vh + 5);
          g.stroke();
        }
      }
      return mexe;
    };
    const corda = (i, atraso = 0) => {
      const t = performance.now();
      /* depois de uma pausa, é outra batida: vem o próximo acorde */
      if (t - ultimo > 260) {
        passo = (passo + 1) % SEQ.length;
        ac.textContent = SEQ[passo];
        ac.classList.remove('rf-ba');
        void ac.offsetWidth;
        ac.classList.add('rf-ba');
      }
      ultimo = t;
      amp[i] = 11 - i;
      hora[i] = t + atraso * 1000;
      const casa = FORMA[SEQ[passo]][i];
      if (casa != null) nota(SOLTA[i] + casa, atraso);
      pedir();
    };
    const batida = () => [0, 1, 2, 3, 4, 5].forEach((i) => corda(i, i * 0.035));
    let px = null,
      arrastou = false;
    const lado = (e) => e.clientX - ce.getBoundingClientRect().left;
    tp.addEventListener('pointerdown', (e) => {
      px = lado(e);
      arrastou = false;
      ligar().catch(() => {});
    });
    /* pela cena toda: a boca é um furo, e o dedo passa por cima dela também */
    ce.addEventListener('pointermove', (e) => {
      const x = lado(e);
      if (px != null && T < 0.45)
        for (let i = 0; i < 6; i++)
          if ((px - xis(i)) * (x - xis(i)) < 0) {
            corda(i);
            arrastou = true;
          }
      px = x;
    });
    ce.addEventListener('pointerleave', () => (px = null));
    tp.addEventListener('click', () => {
      if (!arrastou && T < 0.6) ligar().then(batida, batida);
      arrastou = false;
    });
    const tecla = (el, f) =>
      el.addEventListener('keydown', (e) => {
        if (e.target != el || (e.key != 'Enter' && e.key != ' ')) return;
        e.preventDefault();
        f();
      });
    tecla(tp, () => ligar().then(batida, batida));

    /* ---- a cena, conduzida pela rolagem ---- */
    const rolo = q('.rf-ro2 > div'),
      cf = q('.rf-cf'),
      kr = q('.rf-kr'),
      kd = q('.rf-kd'),
      kl = q('.rf-kl'),
      tq = q('.rf-qr'),
      luz = qa('.rf-luz'),
      fx = q('.rf-fx'),
      raios = qa('.rf-fx i'),
      vr = q('.rf-var'),
      lamp = qa('.rf-var .rf-lp'),
      gal = q('.rf-gal'),
      gente = qa('.rf-gt'),
      ab = q('.rf-ab'),
      sb = q('.rf-sb'),
      dica = q('.rf-dica'),
      telas = [0, 1, 2, 3].map((i) => q('.rf-t' + i)),
      novo = q('.rf-nv'),
      tem = qa('.rf-tm2'),
      bl = q('.rf-bl'),
      es = q('.rf-es'),
      nt = q('.rf-t3 output'),
      pas = qa('.rf-ps li'),
      astros = [...g1.querySelectorAll('.rf-et svg'), ...g2.querySelectorAll('.rf-et svg')],
      liga = q('.rf-liga'),
      B = [3.65, 4.3, 4.95, 5.65, FIM];
    kl.innerHTML = LETRA.slice(0, 4).map((l) => `<div>${partes(l, 'em')}</div>`).join('');
    const kem = [...kl.querySelectorAll('em')],
      kli = [...kl.children];
    let kn = -1;
    const op = (el, v) => {
      el.style.opacity = v;
      el.style.visibility = v < 0.01 ? 'hidden' : 'visible';
    };
    const pose = (el, x, y, s, rz = 0, ry = 0, rx = 0) => (el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`);
    const acende = (el, p) => (el.style.backgroundPosition = 100 - 100 * vai01(p) + '% 0');
    const cena = () => {
      const f = (a, b) => suave(vai01((T - a) / (b - a))),
        r = (a, b) => vai01((T - a) / (b - a)),
        z = r(0, 1),
        deita = m ? 0 : f(2, 2.45),
        festa = f(3.35, 3.85);
      /* entra pela boca do violão */
      esc0 = zoom ** suave(z);
      tp.style.transform = `scale(${esc0.toFixed(4)})`;
      tp.style.visibility = z >= 1 ? 'hidden' : 'visible';
      op(ab, 1 - r(0.1, 0.45));
      ab.style.transform = `translate3d(${-60 * r(0.1, 0.5)}px,0,0)`;
      ab.inert = T > 0.4;
      op(sb, 1 - r(0.1, 0.6));
      op(dica, 1 - r(0.02, 0.2));
      cv.style.opacity = 1 - r(0.7, 1);
      /* luzes do lugar */
      luz[0].style.opacity = 1 - f(1.9, 2.4);
      luz[1].style.opacity = f(1.9, 2.4) * (1 - f(3.3, 3.8));
      luz[2].style.opacity = f(3.3, 3.8);
      op(fx, 0.25 * f(1.8, 2.4) + 0.75 * f(3.4, 4));
      raios.forEach((x, i) => (x.style.transform = `rotate(${(i - 1) * 27 + Math.sin(T * 2.6 + i * 2) * 13}deg)`));
      op(vr, f(3.2, 3.6));
      lamp.forEach((x, i) => (x.style.opacity = 0.12 + 0.88 * r(3.35 + i * 0.022, 3.5 + i * 0.022)));
      gal.style.transform = `translate3d(0,${100 * (1 - f(3.7, 4.4))}%,0)`;
      if (T > 3.6 && T < FIM + 0.1) gente.forEach((x, i) => (x.style.transform = `translate(0,${(Math.sin(T * 13 + i * 1.7) * 7 * f(4.7, 5)).toFixed(1)}px)`));
      /* textos: entram e saem com a rolagem */
      [[0.8, 1.05, 1.95, 2.15], [2.2, 2.45, 3.25, 3.45], [3.5, 3.75, 99, 100]].forEach(([a, b, c, d], i) => {
        const v = f(a, b) * (1 - f(c, d));
        op(at[i], v);
        at[i].style.transform = `translate3d(0,${mix(46, 0, f(a, b)) - 46 * f(c, d)}px,0)`;
        at[i].inert = v < 0.5;
      });
      /* o celular: cifra em pé, karaokê deitado, depois vai para a mão de quem recebe */
      const sK = m ? 1 : Math.min(1.22, (vw * 0.5) / Hb),
        entra = f(0, 1),
        sFesta = m ? 0.4 : 0.52;
      let s = mix((R * 1.72) / Hb, 1, entra);
      s = mix(s, sK, f(2, 2.45));
      s = mix(s, sFesta, festa);
      pose(
        eu,
        ox + (m ? -vw * 0.3 : -Tw * 0.4) * festa,
        mix(oy + vh * (m ? -0.022 * entra : 0.01), m ? vh * 0.79 : vh * 0.77, festa),
        s,
        mix(mix(mix(9, -3, entra), -90, deita), -7, festa),
        mix(mix(mix(0, -20, entra), 16, r(1, 2)), 0, f(2, 2.4)) + (T > 2.4 ? Math.sin((T - 2.4) * 3) * 5 * (1 - festa) : 0),
        mix(0, 5, entra) * (1 - f(2, 2.4)),
      );
      op(cf, 1 - f(2.02, 2.18));
      op(kr, f(2.2, 2.38) * (1 - f(3.36, 3.5)));
      op(tq, f(3.52, 3.68));
      cf.inert = T > 2.1 || T < 0.7;
      const sobra = Math.max(0, rolo.offsetHeight - rolo.parentNode.clientHeight);
      rolo.style.transform = `translate3d(0,${(-sobra * r(1.15, 2)).toFixed(1)}px,0)`;
      /* karaokê da cifra: a rolagem canta */
      const kp = r(2.45, 3.3) * kem.length,
        n = Math.min(kem.length - 1, Math.floor(kp));
      kem.forEach((x, i) => acende(x, kp - i));
      if (n != kn) {
        kn = n;
        kd.innerHTML = [0, 1, 2].map((i) => `<div>${SEQ[n + i]}${desenho(SEQ[n + i])}</div>`).join('');
        kli.forEach((x, i) => x.classList.toggle('rf-on', i == n >> 1));
        if (liga.getAttribute('aria-pressed') == 'true' && T > 2.4 && T < 3.35) acorde(SEQ[n]);
      }
      /* a TV acende e a festa acontece */
      const sobe = f(3.3, 3.85),
        ty = m ? vh * 0.5 : vh * 0.42;
      op(tv, vai01(sobe * 2));
      pose(tv, ox, ty + vh * 0.5 * (1 - sobe), mix(0.6, 1, sobe), 0, m ? 0 : -7 * (1 - f(4, 5)), 32 * (1 - sobe));
      telas.forEach((x, i) => op(x, (i ? f(B[i] - 0.09, B[i] + 0.05) : 1) * (i < 3 ? 1 - f(B[i + 1] - 0.05, B[i + 1] + 0.09) : 1)));
      const c1 = f(4, 4.35),
        c2 = f(5.45, 5.8),
        gx = ox + (m ? vw * 0.31 : Tw * 0.42),
        gy = m ? vh * 0.8 : vh * 0.77;
      op(g1, vai01(c1 * 3));
      pose(g1, gx, gy + vh * 0.5 * (1 - c1), sFesta, mix(26, 7, c1), 0);
      op(g2, vai01(c2 * 3));
      pose(g2, ox + (m ? 0 : Tw * 0.02), gy + vh * 0.05 + vh * 0.5 * (1 - c2), sFesta * 0.94, mix(-20, -2, c2), 0);
      es.classList.toggle('rf-eu', T > 4.4);
      const v = r(4.45, 4.75),
        vs = suave(v);
      op(bl, v > 0 && v < 1 ? Math.min(1, v * 6, (1 - v) * 6) : 0);
      bl.style.transform = `translate3d(${mix(gx, ox, vs)}px,${mix(gy - Hb * 0.2, ty + Tw * 0.1, vs) - Math.sin(v * 3.14) * vh * 0.1}px,0) translate(-50%,-50%) rotate(${mix(9, -4, vs)}deg) scale(${m ? 0.85 : 1})`;
      novo.style.opacity = f(4.7, 4.8);
      novo.style.transform = `translateX(${20 * (1 - f(4.7, 4.85))}%)`;
      const tk = r(5, 5.6) * tem.length;
      tem.forEach((x, i) => acende(x, tk - i));
      const est = Math.floor(r(5.72, 6) * 5.99);
      astros.forEach((x, i) => x.classList.toggle('rf-on', i % 5 < est));
      nt.textContent = Math.round(96 * f(5.7, 6.15));
      pas.forEach((x, i) => {
        x.style.setProperty('--p', r(B[i], B[i + 1]));
        x.style.setProperty('--on', (i ? f(B[i] - 0.05, B[i] + 0.05) : 1) * (i < 3 ? 1 - f(B[i + 1] - 0.05, B[i + 1] + 0.05) : 1));
      });
    };
    /* a rolagem é a do navegador; só a cena chega um pouco depois, e o movimento fica macio até na rodinha do mouse */
    const quadro = (t) => {
      raf = 0;
      if (!viva()) return;
      let mais = false;
      if (T != alvo) {
        const d = alvo - T;
        T = T < 0 || calmo || Math.abs(d) < 0.002 || Math.abs(d) > 2.5 ? alvo : T + d * 0.16;
        cena();
        mais = T != alvo;
      }
      if (T < 1.1) mais = cordas(t) || mais;
      if (mais) pedir();
    };
    const pedir = () => (raf ||= requestAnimationFrame(quadro));
    /* com "reduzir movimento", a cena troca de parada em parada, sem viagem */
    const PARADAS = [0, 1.4, 2.9, 4, 4.85, 5.4, FIM];
    const barra = q('.rf-menu i'),
      fa = q('.rf-fa'),
      fad = fa.firstElementChild;
    const ler = () => {
      const y = Math.max(0, pt.scrollTop - pc.offsetTop) / (vh * K);
      alvo = Math.min(FIM + 0.2, y);
      if (calmo) alvo = PARADAS.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
      barra.style.transform = `scaleX(${pt.scrollTop / Math.max(1, pt.scrollHeight - vh)})`;
      const t = fa.getBoundingClientRect().top;
      if (!calmo && t < vh && t > -500) fad.style.transform = `translate3d(${-(vh - t) * 0.75}px,0,0)`;
      pedir();
    };
    pt.onscroll = ler;
    new ResizeObserver(medir).observe(ce);
    medir();
    setTimeout(() => viva() && passo < 0 && alvo < 0.2 && batida(), 800);
    liga.onclick = async () => {
      const liguei = liga.getAttribute('aria-pressed') != 'true';
      liga.setAttribute('aria-pressed', liguei);
      liga.textContent = liguei ? 'Som ligado: role a página' : 'Ligar o som e rolar';
      if (liguei) {
        await ligar().catch(() => {});
        acorde(SEQ[Math.max(0, kn)]);
      }
    };

    /* ---- o tom e o Ouvir, dentro do celular ---- */
    const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
      muda = (c, n) => c.replace(/^[A-G][#b]?/, (x) => N[(N.indexOf(x) + n + 12) % 12]);
    let tom = 0,
      toca = 0;
    const ou = q('.rf-ou');
    q('.rf-tm').onclick = async (e) => {
      if (e.target.closest('.rf-ou')) {
        await ligar().catch(() => {});
        const vez = ++toca;
        if (ou.textContent == 'Parar') return (ou.textContent = 'Ouvir');
        ou.textContent = 'Parar';
        for (const c of SEQ) {
          if (vez != toca || !viva() || T > 2.2) break;
          acorde(c, tom > 6 ? tom - 12 : tom);
          await new Promise((ok) => setTimeout(ok, 1300));
        }
        if (vez == toca) ou.textContent = 'Ouvir';
        return;
      }
      const b = e.target.closest('[data-tom]');
      if (!b) return;
      tom = (tom + +b.dataset.tom + 12) % 12;
      for (const x of qa('.rf-ln b')) {
        x.textContent = muda(x.dataset.c, tom);
        x.classList.remove('rf-vi');
        void x.offsetWidth;
        x.classList.add('rf-vi');
      }
      q('.rf-tm output').textContent = muda('G', tom);
    };

    /* ---- para quem ---- */
    const mic = q('.rf-mc');
    let vm = 0;
    mic.onclick = () => ligar().then(() => acorde(['C', 'G', 'Am', 'D'][vm++ % 4]), () => {});
    tecla(mic, mic.onclick);
    q('.rf-pp').onclick = (e) => {
      const b = e.target.closest('[data-mt]');
      if (b) b.textContent = b.dataset.mt = muda(b.dataset.mt, 1);
    };
    const fl = q('.rf-fl');
    let vez = 0;
    const fila = (chega) => {
      fl.innerHTML = [0, 1, 2, 3].map((i) => {
          const [n, e, c] = PESSOAS[(vez + i) % PESSOAS.length];
          return `<div class="${chega && i == 3 ? 'rf-ch' : ''}" style="--c:${c}"><i>${n[0]}</i><span>${n}<small>${e}</small></span>${['Cantando agora', 'Depois', '', ''][i]}</div>`;
        }).join('') + '<button>Próxima música</button>';
      if (chega) requestAnimationFrame(() => requestAnimationFrame(() => fl.querySelector('.rf-ch')?.classList.remove('rf-ch')));
    };
    fila();
    fl.onclick = (e) => {
      if (!e.target.closest('button')) return;
      vez++;
      fila(true);
      fl.querySelector('button').focus({ preventScroll: true });
    };

    /* ---- a busca, no catálogo dos convidados: só título, cantor e o que cada música tem ---- */
    const ul = q('.rf-bg ul'),
      qt = q('.rf-qt'),
      inp = q('.rf-bg input'),
      norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let L = null,
      espera = 0;
    const achar = () => {
      if (!L) return;
      const w = norm(inp.value).split(/\s+/).filter(Boolean),
        V = w.length ? L.filter((x) => w.every((y) => x.b.includes(y))) : L.filter((x) => x.p).sort((a, b) => a.p - b.p);
      ul.innerHTML = V.slice(0, 6).map((x, i) => `<li style="--i:${i}"><span>${esc(x.t)}<small>${esc(x.a)}</small></span>${x.f & 2 ? '<b>Cifra</b>' : ''}${x.f & 1 ? '<b class="rf-sk">Karaokê</b>' : ''}</li>`).join('');
      qt.textContent = !w.length ? 'Algumas das mais tocadas.' : V.length ? (V.length == 1 ? '1 música encontrada.' : `${V.length.toLocaleString('pt-BR')} músicas encontradas.`) : 'Não achei essa. Tente só o título ou só o cantor.';
    };
    const pegar = () =>
      fetch('catalogo.json')
        .then((x) => x.json())
        .then((d) => ((L = d.map(([, t, a, , f, p]) => ({ t, a, f, p, b: norm(t + ' ' + a) }))), achar()))
        .catch(() => (qt.textContent = 'Não consegui abrir o catálogo. Confira a internet.'));
    inp.oninput = () => (clearTimeout(espera), (espera = setTimeout(achar, 130)));
    const perto = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (perto.disconnect(), pegar()), { root: pt, rootMargin: '1200px' });
    perto.observe(ul);

    /* ---- onde tocar ---- */
    const lg = q('.rf-lg'),
      end = new URL('tv', location.href.replace(/[^/]*$/, '')).href.replace(/^https?:\/\//, ''),
      COMO = [
        `Abra <b>${esc(end)}</b> no navegador da TV e aponte a câmera do celular para o QR code dela. Em TV mais antiga aparece uma tela simples: digite o código da música com o controle.`,
        'Toque em Espelhar este celular e ligue o espelhamento do seu aparelho. O vídeo, o cantor e a nota ocupam a tela inteira.',
        'O vídeo toca no alto da tela do celular. O som pode sair dele ou da sua caixa Bluetooth.',
      ];
    q('.rf-op').onclick = (e) => {
      const b = e.target.closest('[data-tv]');
      if (!b) return;
      for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x == b);
      lg.dataset.m = b.dataset.tv;
      lg.lastElementChild.innerHTML = COMO[b.dataset.tv];
    };
    lg.lastElementChild.innerHTML = COMO[0];

    /* ---- extras ---- */
    const ag = q('.rf-ag');
    let volta = 0;
    ag.style.transform = 'rotate(-24deg)';
    q('.rf-co').onclick = async (e) => {
      const b = e.target.closest('[data-co]');
      if (!b) return;
      for (const x of b.parentNode.children) x.classList.toggle('rf-on', x == b);
      clearTimeout(volta);
      ag.style.transform = `rotate(${b.dataset.co % 2 ? 26 : -26}deg)`;
      volta = setTimeout(() => (ag.style.transform = 'rotate(0deg)'), 220);
      await ligar().catch(() => {});
      nota(SOLTA[b.dataset.co]);
    };
    const e2 = q('.rf-e2'),
      ACS = ['Em', 'G', 'C', 'D', 'Am', 'E'];
    let va = 0;
    const mostra = () => (e2.firstElementChild.innerHTML = ACS[va] + desenho(ACS[va]));
    mostra();
    e2.onclick = () => {
      va = (va + 1) % ACS.length;
      mostra();
      ligar().then(() => acorde(ACS[va]), () => {});
    };
    tecla(e2, e2.onclick);

    /* ---- menu ---- */
    pt.firstElementChild.onclick = (e) => {
      const b = e.target.closest('[data-vai], [data-t]');
      if (!b) return;
      const top = b.dataset.t ? pc.offsetTop + b.dataset.t * vh * K : q(b.dataset.vai).offsetTop - (b.dataset.vai == '.rf-du' ? 0 : 10);
      pt.scrollTo({ top, behavior: calmo || b.dataset.t || Math.abs(top - pt.scrollTop) > vh * 4 ? 'instant' : 'smooth' });
    };
  };
})();
