/* Página de apresentação: o que vê quem ainda não entrou. O acesso.js carrega só nessa hora e chama window.entrada(caixa).
   Os botões com data-a="entrar" são do acesso.js. A letra de exemplo é nossa, não é de música de ninguém. */
'use strict';
(() => {
  const CSS = `
#pt.ld { display: block; padding: 0; background: #2a1a10; color: #f8ead0; color-scheme: dark; scroll-behavior: smooth; }
#pt.ld > div { width: 100%; text-align: left; }
#pt.ld h1, #pt.ld h2 { font-family: 'Alfa Slab One', serif; font-weight: 400; margin: 0; text-wrap: balance; letter-spacing: 0; }
#pt.ld h2 { font-size: clamp(32px, 5.4vw, 60px); line-height: 1.04; }
#pt.ld p { margin: 0; color: inherit; font-size: 18px; line-height: 1.5; max-width: 44ch; text-wrap: pretty; }
#pt.ld :focus-visible { outline-color: #ffd23f; }
.ld-topo { position: sticky; top: 0; z-index: 5; display: flex; justify-content: flex-end; align-items: center; height: 0; padding: 0 clamp(18px, 5vw, 72px); }
.ld-topo > * { transform: translateY(38px); }
#pt.ld .marca { position: absolute; z-index: 3; top: 28px; left: clamp(18px, 5vw, 72px); font: 400 21px/1 'Alfa Slab One', serif; color: #ffd23f; text-shadow: 0 2px 10px rgb(0 0 0 / 0.5); }
#pt.ld .ld-topo nav { display: flex; gap: 2px; padding: 5px; border-radius: 99px; background: #1f0e05; }
#pt.ld .ld-topo button { min-height: 44px; padding: 0 16px; font-size: 16px; background: none; color: #f8ead0; }
#pt.ld .ld-topo button:hover { color: #ffd23f; }
#pt.ld .ld-topo .ent { background: #f8ead0; color: #2a1a10; padding: 0 20px; }
#pt.ld .cta { font-size: 18px; min-height: 58px; padding: 0 30px; background: #ffd23f; color: #21170f; }
#pt.ld .ld-st { min-height: 1.5em; margin-top: 10px; font-size: 16px; }

/* abertura: o tampo do violão, com a boca e as seis cordas de cima a baixo */
.ld-ab { position: relative; min-height: 100svh; overflow: hidden; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center;
  background: repeating-linear-gradient(91deg, rgb(0 0 0 / 0.09) 0 1px, transparent 1px 9px), repeating-linear-gradient(89.4deg, rgb(255 255 255 / 0.035) 0 2px, transparent 2px 23px), radial-gradient(70% 90% at 72% 45%, #b96a2b, #7c3f18 48%, #3a2010 100%); }
.ld-tx { position: relative; z-index: 2; padding: 104px 0 56px clamp(18px, 5vw, 72px); pointer-events: none; }
.ld-tx button { pointer-events: auto; }
#pt.ld .ld-tx h1 { font-size: clamp(46px, 7.2vw, 104px); line-height: 0.98; color: #fff3d8; text-shadow: 0 3px 0 rgb(42 26 16 / 0.55); }
#pt.ld .ld-tx p { margin: 22px 0 28px; }
#pt.ld .ld-tx .ld-st { margin: 10px 0 0; }
.ld-vi { position: relative; align-self: stretch; min-height: 420px; display: grid; place-items: center; touch-action: pan-y; cursor: pointer; user-select: none; -webkit-user-select: none; }
.ld-boca { width: min(33vw, 62svh, 470px); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 50% 30%, #241309, #0d0603 70%); display: grid; place-items: center;
  box-shadow: inset 0 14px 40px #000, 0 0 0 5px #1b0d05, 0 0 0 11px #e9c07c, 0 0 0 15px #1b0d05, 0 0 0 27px #a3301c, 0 0 0 31px #1b0d05, 0 0 0 36px #e9c07c, 0 0 0 38px #1b0d05; }
.ld-vi canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.ld-ac { position: absolute; z-index: 1; font: 400 clamp(84px, 12vw, 168px)/1 'Alfa Slab One', serif; color: #ffd23f; text-shadow: 0 0 44px rgb(255 190 40 / 0.55), 0 4px 0 #2a1a10; pointer-events: none; }
.ld-ac.bate { animation: ld-bate 0.45s cubic-bezier(0.2, 1.5, 0.4, 1); }
@keyframes ld-bate { from { transform: scale(0.8); } }
/* o cavalete segura as cordas e mostra a letra */
.ld-le { position: absolute; z-index: 1; left: 50%; transform: translateX(-50%); width: max-content; max-width: calc(100% - 24px); box-sizing: border-box; bottom: 30px; padding: 12px 26px 14px; border-radius: 16px; background: linear-gradient(#3b1d0c, #1f0e05); box-shadow: 0 8px 22px rgb(20 8 0 / 0.55), inset 0 2px 0 rgb(255 220 160 / 0.18); text-align: center; pointer-events: none; }
.ld-le div { font: 800 clamp(20px, 2.1vw, 28px)/1.35 'Mona Sans', sans-serif;  }
.ld-le span { color: rgb(255 243 216 / 0.62); transition: color 0.35s; }
.ld-le span.on { color: #ffd23f; }
#pt.ld .ld-le p { font-size: 16px; margin: 4px auto 0; }

/* a festa: a cena muda conforme a pessoa rola */
.ld-fe { background: #12513d; height: 460svh; }
.ld-pa { position: sticky; top: 0; height: 100svh; overflow: hidden; display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 5vw; align-items: center; padding: 84px clamp(18px, 5vw, 72px) 28px; box-sizing: border-box;
  background: radial-gradient(60% 70% at 66% 40%, #1f7a5c, transparent 75%); }
.ld-pa ol { list-style: none; margin: 34px 0 0; padding: 0; }
.ld-pa li { padding: 13px 0 13px 22px; border-left: 5px solid rgb(248 234 208 / 0.22); opacity: 0.62; transition: opacity 0.3s, border-color 0.3s; }
.ld-pa li.on { opacity: 1; border-color: #ffd23f; }
.ld-pa li b { font: 750 21px/1.25 'Mona Sans', sans-serif; }
#pt.ld .ld-pa li p { font-size: 17px; }
.ld-ce { position: relative; width: 100%; max-width: 680px; aspect-ratio: 1 / 0.86; margin: auto; container-type: inline-size; }
.ld-ce > * { position: absolute; transition: transform 0.7s cubic-bezier(0.2, 0.9, 0.25, 1), opacity 0.4s; }
.ld-tv { left: 9%; top: 0; width: 82%; aspect-ratio: 16 / 9; border-radius: 2.4cqw; background: #0d0907; border: 1.5cqw solid #1a120d; box-shadow: 0 5cqw 9cqw rgb(0 25 15 / 0.55); box-sizing: border-box; overflow: hidden; }
.ld-tv > div { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; text-align: center; gap: 1.6cqw; padding: 3cqw; opacity: 0; transition: opacity 0.4s; font: 750 3.6cqw/1.25 'Mona Sans', sans-serif; }
.ld-tv big { font: 400 6.4cqw/1.15 'Alfa Slab One', serif; }
.ld-ce[data-p='0'] .t0, .ld-ce[data-p='1'] .t1, .ld-ce[data-p='2'] .t2, .ld-ce[data-p='3'] .t3 { opacity: 1; }
.t2 { background: radial-gradient(90% 100% at 50% 110%, #a3301c, #2b0f1f 70%); }
.t2 big { background: linear-gradient(90deg, #ffd23f 50%, #fff3d8 50%) 100% 0 / 200% 100%; text-wrap: balance; -webkit-background-clip: text; background-clip: text; color: transparent; }
.ld-ce[data-p='2'] .t2 big { background-position: 0 0; transition: background-position 1.7s linear 0.4s; }
.ld-ce[data-p='2'] .t2 big + big { transition-delay: 2.1s; }
.t3 output { font: 400 17cqw/1 'Alfa Slab One', serif; color: #ffd23f; font-variant-numeric: tabular-nums; }
.ld-ce .cel { width: 25%; aspect-ratio: 9 / 14.5; bottom: 0; border-radius: 4cqw; background: #f8ead0; color: #2a1a10; border: 1.1cqw solid #1a120d; box-sizing: border-box; box-shadow: 0 3cqw 6cqw rgb(0 25 15 / 0.5); padding: 2cqw; display: grid; align-content: start; gap: 1.3cqw; font: 700 2.5cqw/1.2 'Mona Sans', sans-serif; text-align: center; }
.ld-ce .meu { left: 5%; transform: rotate(-5deg); }
.ld-ce .dela { right: 5%; transform: translateY(60%) rotate(12deg); opacity: 0; }
.ld-ce:not([data-p='0']) .dela { transform: rotate(5deg); opacity: 1; }
.cel svg { width: 100%; display: block; }
.cel i { font-style: normal; text-align: left; padding: 1.4cqw; border-radius: 1.4cqw; background: #e6d3b1; }
.ld-ce:not([data-p='0']) .cel i.eu { background: #ffd23f; }
.ld-ce .bil { left: 71%; top: 58%; padding: 1.3cqw 2.4cqw; border-radius: 1.2cqw; background: #ffd23f; color: #21170f; font: 750 3cqw/1.2 'Mona Sans', sans-serif; opacity: 0; white-space: nowrap; }
.ld-ce[data-p='1'] .bil { animation: ld-voa 1.5s cubic-bezier(0.4, 0.1, 0.3, 1) 0.5s; }
@keyframes ld-voa { 0% { opacity: 0; transform: scale(0.7); } 15%, 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-31cqw, -30cqw) scale(1.1) rotate(-4deg); } }
.t1 span { opacity: 0; }
.ld-ce[data-p='1'] .t1 span { opacity: 1; transition: opacity 0.3s 1.8s; }
.est { display: flex; justify-content: center; gap: 0.4cqw; }
#pt.ld .cel .est svg { width: 3.7cqw; fill: #d3bd94; transition: fill 0.2s; }
#pt.ld .ld-ce[data-p='3'] .est svg { fill: #d0461f; transition-delay: calc(var(--i) * 0.13s + 0.2s); }

/* o tom: a pessoa mexe e os acordes mudam */
.ld-to { background: #9c3721; padding: clamp(72px, 12vw, 150px) clamp(18px, 5vw, 72px); display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: clamp(36px, 6vw, 96px); align-items: center; }
#pt.ld .ld-to > div > p { margin-top: 20px; }
.ld-ci { font: 650 clamp(21px, 3vw, 38px)/1.2 'Mona Sans', sans-serif; }
.ld-ci > div { margin-bottom: 0.55em; }
.ld-ci span { display: inline-block; white-space: pre; }
.ld-ci b { display: block; min-height: 1.25em; font-weight: 850; color: #ffd23f; }
.ld-ci b.vira { animation: ld-vira 0.35s ease-out; }
@keyframes ld-vira { from { transform: translateY(0.45em) rotateX(80deg); opacity: 0; } }
.ld-bt { display: flex; align-items: center; gap: 14px; margin-top: 30px; }
#pt.ld .ld-bt button { width: 60px; height: 60px; padding: 0; font-size: 30px; background: #2a1a10; color: #f8ead0; }
.ld-bt output { font: 400 40px/1 'Alfa Slab One', serif; min-width: 92px; text-align: center; }

.ld-bt .ouv { margin-left: 8px; }
#pt.ld .ld-bt .ouv { width: auto; padding: 0 26px; font-size: 18px; background: #ffd23f; color: #21170f; }
.ld-ci em { font-style: normal; background: linear-gradient(90deg, #ffd23f 50%, #f8ead0 50%) 100% 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
.ld-ci em.vai { background-position: 0 0; transition: background-position 1.35s linear; }

.ld-tr { background: #f8ead0; color: #2a1a10; padding: clamp(72px, 10vw, 130px) clamp(18px, 5vw, 72px); }
.ld-tr ul { list-style: none; margin: clamp(26px, 4vw, 48px) 0 0; padding: 0; }
#pt.ld .ld-tr button { width: 100%; display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 4px 3vw; align-items: center; justify-items: start; text-align: left; padding: 22px 18px; border-radius: 0; background: linear-gradient(var(--c), var(--c)) 0 100% / 100% 7px no-repeat; color: inherit; transition: background-size 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), color 0.25s; }
.ld-tr li:nth-child(1) { --c: #9c3721; } .ld-tr li:nth-child(2) { --c: #281338; } .ld-tr li:nth-child(3) { --c: #12513d; }
#pt.ld .ld-tr button:is(:hover, :focus-visible) { background-size: 100% 100%; color: #fff3d8; }
.ld-tr b { font: 400 clamp(27px, 4.3vw, 58px)/1.08 'Alfa Slab One', serif; }
.ld-tr span { font-weight: 500; font-size: 19px; line-height: 1.4; }

/* karaokê da cifra */
.ld-kc { background: #281338; padding: clamp(80px, 11vw, 150px) clamp(18px, 5vw, 72px); display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: clamp(36px, 6vw, 96px); align-items: center; }
#pt.ld .ld-kc > div > p { margin-top: 18px; }
.kb { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 28px; }
#pt.ld .kb button { background: #43255a; color: #f8ead0; min-width: 126px; }
#pt.ld .kb [aria-pressed=true] { background: #ffd23f; color: #21170f; }
.ld-kt { border-radius: 26px; background: radial-gradient(90% 90% at 50% 110%, #6a2a5e, #170a22 75%); padding: clamp(22px, 3.4vw, 44px); cursor: pointer; text-align: center; box-sizing: border-box; min-width: 0; }
.kd { display: grid; grid-template-columns: 1.35fr 1fr 1fr; gap: 14px; align-items: end; max-width: 400px; margin: 0 auto 30px; }
.kd > div { font: 400 24px/1.2 'Alfa Slab One', serif; opacity: 0.6; }
.kd > div:first-child { font-size: 38px; color: #ffd23f; opacity: 1; animation: ld-bate 0.35s cubic-bezier(0.2, 1.4, 0.4, 1); }
.kd svg { width: 100%; display: block; margin-top: 6px; }
.ld-kl { font: 800 clamp(20px, 2.2vw, 32px)/1.45 'Mona Sans', sans-serif; }
.ld-kl div { opacity: 0.4; transition: opacity 0.3s, transform 0.3s; text-wrap: balance; }
.ld-kl div.on { opacity: 1; transform: scale(1.04); }
.ld-kl em { font-style: normal; background: linear-gradient(90deg, #ffd23f 50%, #fff3d8 50%) 100% 0 / 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; }
.ld-kl em.vai { background-position: 0 0; }
.ld-kl em.anda { transition: background-position 1.5s linear; }
.ld-kt small { display: block; min-height: 1.5em; margin-top: 18px; font-size: 16px; opacity: 0.8; }

/* a faixa de estilos anda junto com a rolagem */
.ld-fx { background: #ffd23f; color: #12513d; overflow: hidden; padding-top: 34px; }
.ld-fx div { display: flex; gap: 0.6em; width: max-content; font: 400 clamp(44px, 8vw, 112px)/1.1 'Alfa Slab One', serif; white-space: nowrap; will-change: transform; }
.ld-fx span:nth-child(even) { color: #9c3721; }
.ld-bu { background: #ffd23f; color: #21170f; padding: clamp(44px, 6vw, 84px) clamp(18px, 5vw, 72px) clamp(72px, 9vw, 120px); display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap: clamp(28px, 5vw, 80px); align-items: start; }
#pt.ld .ld-bu p { margin-top: 16px; }
.ld-bu input { width: 100%; box-sizing: border-box; margin-top: 24px; min-height: 62px; padding: 0 24px; border: 3px solid #21170f; border-radius: 99px; background: #fff6d6; color: #21170f; font: 650 20px 'Mona Sans', sans-serif; }
.ld-bu input { color-scheme: light; }
.ld-bu input::placeholder { color: #6b5a35; opacity: 1; }
#pt.ld .ld-bu :focus-visible { outline-color: #9c3721; }
.ld-bu ul { list-style: none; margin: 0; padding: 0; min-height: 432px; }
.ld-bu li { display: flex; align-items: center; gap: 14px; min-height: 72px; box-sizing: border-box; padding: 9px 0; border-bottom: 2px solid rgb(33 23 15 / 0.22); animation: ld-cai 0.32s cubic-bezier(0.2, 0.9, 0.3, 1) backwards; animation-delay: calc(var(--i) * 35ms); }
@keyframes ld-cai { from { opacity: 0; transform: translateX(26px); } }
.ld-bu li span { flex: 1; min-width: 0; font-weight: 750; font-size: 19px; line-height: 1.25; overflow-wrap: anywhere; }
.ld-bu li small { display: block; font-weight: 500; font-size: 16px; }
.ld-bu li b { font-weight: 700; font-size: 14px; padding: 4px 11px; border-radius: 99px; background: #12513d; color: #fff6d6; }
.ld-bu li b.sk { background: #9c3721; }

/* onde tocar */
.ld-ts { overflow: clip; background: #281338; padding: clamp(80px, 11vw, 150px) clamp(18px, 5vw, 72px); }
#pt.ld .ld-ts h2 { max-width: 17ch; }
.ld-ops { display: flex; flex-wrap: wrap; gap: 8px; margin: 32px 0 44px; }
#pt.ld .ld-ops button { background: #43255a; color: #f8ead0; }
#pt.ld .ld-ops [aria-pressed=true] { background: #ffd23f; color: #21170f; }
.liga { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr); gap: 6vw; align-items: center; }
#pt.ld .liga p { font-size: 20px; }
.fig { position: relative; height: 290px; }
.fig > * { position: absolute; transition: transform 0.6s cubic-bezier(0.2, 0.9, 0.25, 1), opacity 0.4s; }
.tela { right: 0; top: 0; width: min(62%, 400px); aspect-ratio: 16 / 9; border-radius: 14px; border: 8px solid #120719; background: #0b0410; box-sizing: border-box; overflow: hidden; }
.fone { left: 4%; bottom: 0; width: 112px; height: 210px; border-radius: 20px; border: 7px solid #120719; background: #0b0410; box-sizing: border-box; overflow: hidden; }
.fig i { position: absolute; inset: 0; background: radial-gradient(80% 90% at 50% 110%, #ff9b3d, #b3325c 55%, #43255a); transition: opacity 0.5s; }
.fig i::before, .fig i::after { content: ''; position: absolute; left: 16%; right: 16%; top: 40%; height: 11%; border-radius: 9px; background: linear-gradient(90deg, #ffd23f 50%, #fff3d8 50%) 100% 0 / 200% 100%; animation: ld-linha 4s linear infinite; }
.fig i::after { top: 58%; left: 26%; right: 26%; animation-delay: 1.6s; }
@keyframes ld-linha { 40%, 100% { background-position: 0 0; } }
.fio { left: calc(4% + 126px); right: calc(min(62%, 400px) - 40px); bottom: 34px; height: 5px; background: radial-gradient(circle, #ffd23f 2.5px, transparent 3px) 0 0 / 18px 5px; animation: ld-fio 0.7s linear infinite; }
@keyframes ld-fio { to { background-position: 18px 0; } }
.liga[data-m='0'] .fone i { opacity: 0.18; }
.liga[data-m='1'] .fone { transform: translate(28px, -50px) rotate(-90deg); }
.liga[data-m='1'] .fone i { transform: rotate(90deg) scale(1.9, 0.56); }
.liga[data-m='2'] .tela, .liga[data-m='2'] .fio { opacity: 0; transform: translateX(60px); }
.liga[data-m='2'] .fone { transform: translate(90px, -20px) scale(1.2); }
.liga[data-m='2'] .fone i { bottom: 55%; }

.ld-ma { background: #f8ead0; color: #2a1a10; padding: clamp(80px, 11vw, 150px) clamp(18px, 5vw, 72px); }
.ld-ma dl { margin: clamp(32px, 5vw, 64px) 0 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); column-gap: 6vw; }
.ld-ma dl > div { padding: 20px 0; border-top: 3px solid #2a1a10; }
.ld-ma dt { font: 400 24px/1.15 'Alfa Slab One', serif; }
.ld-ma dd { margin: 8px 0 0; font-size: 18px; max-width: 42ch; }
/* a linha é uma corda: treme quando a pessoa passa */
.ld-ma dl > div { border: 0; background: linear-gradient(#a3301c, #a3301c) 0 0 / 0 4px no-repeat, linear-gradient(#2a1a10, #2a1a10) 0 0 / 100% 3px no-repeat; transition: background-size 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
.ld-ma dl > div:hover, .ld-ma dl > .viu { background-size: 100% 4px, 100% 3px; }

.ld-du { background: #12513d; padding: clamp(80px, 11vw, 150px) clamp(18px, 5vw, 72px); display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); gap: 5vw; }
.ld-du details { border-bottom: 2px solid rgb(248 234 208 / 0.25); interpolate-size: allow-keywords; }
.ld-du summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; gap: 18px; align-items: center; min-height: 68px; font: 700 21px/1.25 'Mona Sans', sans-serif; }
.ld-du summary::-webkit-details-marker { display: none; }
.ld-du summary::after { content: '+'; font: 400 30px/1 'Alfa Slab One', serif; color: #ffd23f; transition: transform 0.25s; }
.ld-du [open] summary::after { transform: rotate(45deg); }
.ld-du details::details-content { height: 0; overflow: clip; transition: height 0.3s, content-visibility 0.3s allow-discrete; }
.ld-du details[open]::details-content { height: auto; }
#pt.ld .ld-du details p { padding: 0 0 24px; max-width: 58ch; }

.ld-fi { background: #2a1a10; padding: clamp(80px, 13vw, 170px) clamp(18px, 5vw, 72px); }
#pt.ld .ld-fi p { margin: 22px 0 32px; }
#pt.ld .ld-fi .ld-st { margin: 10px 0 0; }

@media (max-width: 760px) {
  .ld-ab { grid-template-columns: minmax(0, 1fr); align-content: start; }
  .ld-tx { padding: 88px 18px 0; }
  #pt.ld .ld-tx p { margin: 14px 0 18px; font-size: 17px; }
  .ld-vi { min-height: max(400px, calc(100svh - 440px)); }
  .ld-boca { width: min(56vw, 250px); margin-bottom: 76px; }
  .ld-ac { margin-bottom: 76px; }
  .ld-le { bottom: 18px; padding: 10px 16px 12px; }
  .ld-le div { font-size: clamp(17px, 4.9vw, 20px); }
  .ld-pa { grid-template-columns: minmax(0, 1fr); align-content: center; gap: 24px; padding: 88px 18px 20px; }
  .ld-pa > div:first-child { display: contents; }
  .ld-ce { grid-row: 2; }
  .ld-pa ol { grid-row: 3; margin: 0; display: grid; }
  .ld-pa li { grid-area: 1 / 1; opacity: 0; }
  .ld-to, .ld-bu, .ld-kc, .liga, .ld-du, #pt.ld .ld-tr button { grid-template-columns: minmax(0, 1fr); }
  #pt.ld .ld-topo nav { padding: 0; background: none; }
  #pt.ld .ld-topo button:not(.ent) { display: none; }
  #pt.ld .ld-topo .ent { box-shadow: 0 0 0 3px #1f0e05; }
  .ld-topo > * { transform: translateY(34px); }
  .fig { height: 240px; }
  .fone { width: 96px; height: 180px; }
  .fio { left: calc(4% + 106px); right: 40%; }
}
@media (max-width: 760px) and (max-height: 700px) { .ld-ce { max-width: 270px; } }
@media (prefers-reduced-motion: reduce) { #pt.ld { scroll-behavior: auto; } #pt.ld *, #pt.ld { animation: none !important; transition: none !important; } }`;

  /* desenho que lembra um QR, sem levar a lugar nenhum */
  const qr = (() => {
    const N = 17,
      olho = (x, y) => [[0, 0], [N - 5, 0], [0, N - 5]].some(([a, b]) => x >= a && x < a + 5 && y >= b && y < b + 5);
    let s = '';
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!olho(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) s += `M${x} ${y}h1v1h-1z`;
    for (const [a, b] of [[0, 0], [N - 5, 0], [0, N - 5]]) s += `M${a} ${b}h5v5h-5zM${a + 1} ${b + 1}v3h3v-3zM${a + 2} ${b + 2}h1v1h-1z`;
    return `<svg viewBox="0 0 ${N} ${N}" aria-hidden="true"><path fill="#2a1a10" fill-rule="evenodd" d="${s}"/></svg>`;
  })();
  const estrela = (i) => `<svg style="--i:${i}" viewBox="0 0 24 24"><path d="m12 2 3 6.6 7 .8-5.2 4.9 1.4 7.1-6.2-3.5-6.2 3.5 1.4-7.1L2 9.4l7-.8z"/></svg>`;
  const LETRA = [
    [['G', 'Acende a luz, '], ['D', 'puxa a cadeira']],
    [['Em', 'que hoje a viola '], ['C', 'não quer parar']],
  ];
  const HTML = `
<div class="ld-topo"><nav aria-label="Nesta página"><button data-vai=".ld-to">Cifras</button><button data-vai=".ld-fe">Karaokê</button><button data-vai=".ld-bu">Músicas</button><button data-vai=".ld-ts">Na TV</button><button data-vai=".ld-du">Dúvidas</button><button class="ent" data-a="entrar">Entrar</button></nav></div>
<section class="ld-ab"><b class="marca">Rafesta Music</b>
  <div class="ld-tx"><h1>Toque, cante e faça a festa</h1><p>Cifras para o violão e karaokê na TV, com os convidados pedindo música pelo celular.</p><button class="cta" data-a="entrar">Entrar com Google</button><p class="ld-st" role="status"></p></div>
  <div class="ld-vi" role="button" tabindex="0" aria-label="Violão: toque para ouvir o próximo acorde"><div class="ld-boca"></div><canvas aria-hidden="true"></canvas><div class="ld-ac" aria-hidden="true">G</div>
    <div class="ld-le">${LETRA.map((l) => `<div>${l.map((x) => `<span>${x[1]}</span>`).join('')}</div>`).join('')}<p>Passe o dedo nas cordas</p></div></div>
</section>
<section class="ld-tr"><h2>Três jeitos de fazer música</h2><ul>
  <li><button data-vai=".ld-to"><b>Cifras</b><span>Para tocar no violão, no seu tom.</span></button></li>
  <li><button data-vai=".ld-kc"><b>Karaokê da cifra</b><span>Para tocar e cantar junto, com o acorde na hora certa.</span></button></li>
  <li><button data-vai=".ld-fe"><b>Karaokê profissional</b><span>Para cantar na TV, com vídeo, fila e nota da galera.</span></button></li></ul></section>
<section class="ld-to">
  <div><h2>Cifras para tocar</h2><p>O acorde fica em cima da sílaba certa. Mude o tom e a cifra inteira muda junto, simplifique os acordes difíceis e deixe a letra rolar sozinha enquanto você toca.</p>
    <div class="ld-bt"><button data-tom="-1" aria-label="Meio tom abaixo">−</button><output aria-live="polite">G</output><button data-tom="1" aria-label="Meio tom acima">+</button><button class="ouv">Ouvir</button></div></div>
  <div class="ld-ci">${LETRA.map((l) => `<div>${l.map(([c, t]) => `<span><b data-c="${c}">${c}</b><em>${t}</em></span>`).join('')}</div>`).join('')}</div>
</section>
<section class="ld-kc"><div><h2>Karaokê da cifra</h2><p>A mesma cifra, em tela cheia. A palavra acende na hora de cantar, e em cima aparecem o acorde de agora e os dois próximos.</p><p>Prefere ir no seu ritmo? Ligue Só no toque e a letra espera você.</p>
    <div class="kb"><button class="kp">Pausar</button><button class="ks" aria-pressed="false">Só no toque</button></div></div>
  <div class="ld-kt" role="button" tabindex="0" aria-label="Demonstração do karaokê da cifra: toque para avançar"><div class="kd"></div><div class="ld-kl">${LETRA.map((l) => `<div>${l.map((x) => `<em>${x[1]}</em>`).join('')}</div>`).join('')}</div><small></small></div></section>
<section class="ld-fe"><div class="ld-pa">
  <div><h2>Karaokê profissional na sua TV</h2><ol>
    <li><b>Você abre a festa</b><p>Seu celular mostra um QR code para os convidados.</p></li>
    <li><b>Eles escolhem a música</b><p>É só apontar a câmera. Convidado não precisa de conta.</p></li>
    <li><b>A TV mostra a letra</b><p>O vídeo toca na TV e a fila anda sozinha.</p></li>
    <li><b>A galera dá a nota</b><p>Cada um vota do próprio celular, e sai o ranking da noite.</p></li></ol></div>
  <div class="ld-ce" data-p="0" aria-hidden="true">
    <div class="ld-tv"><div class="t0"><big>Festa aberta</big>Aponte a câmera e peça a sua</div><div class="t1"><big>Próxima da fila</big><span>Bia vai cantar</span></div><div class="t2"><big>Acende a luz, puxa a cadeira</big><big>que hoje a viola não quer parar</big></div><div class="t3">Nota da galera<output>0</output></div></div>
    <div class="cel meu">${qr}Sua festa</div>
    <div class="cel dela">Peça a sua<i>Samba</i><i class="eu">Sertanejo</i><i>Forró</i><div class="est">${[0, 1, 2, 3, 4].map(estrela).join('')}</div></div>
    <div class="bil">Pedido da Bia</div>
  </div>
</div></section>
<div class="ld-fx" aria-hidden="true"><div>${['Sertanejo', 'Samba e pagode', 'Forró', 'MPB', 'Rock', 'Católica', 'Gospel', 'Internacional'].map((x) => `<span>${x}</span>`).join('').repeat(2)}</div></div>
<section class="ld-bu"><div><h2>Procure a sua música</h2><p>Esta busca é a do catálogo de verdade. Escreva o título ou o cantor.</p><input type="search" aria-label="Título ou cantor" placeholder="Título ou cantor" autocomplete="off" enterkeyhint="search"><p class="qt" role="note"></p></div><ul></ul></section>
<section class="ld-ts"><h2>Com TV, com Chromecast ou só com o celular</h2>
  <div class="ld-ops" role="group" aria-label="Onde você vai cantar"><button data-tv="0" aria-pressed="true">TV com navegador</button><button data-tv="1" aria-pressed="false">Espelhar o celular</button><button data-tv="2" aria-pressed="false">Só o celular</button></div>
  <div class="liga" data-m="0"><div class="fig" aria-hidden="true"><div class="tela"><i></i></div><div class="fio"></div><div class="fone"><i></i></div></div><p aria-live="polite"></p></div></section>
<section class="ld-ma"><h2>Também vem no app</h2><dl>
  <div><dt>Desenho de cada acorde</dt><dd>Toque no acorde para ver a posição dos dedos e ouvir o som.</dd></div>
  <div><dt>Repertórios prontos</dt><dd>Mais de cem playlists para roda, churrasco e missa. Você também monta as suas.</dd></div>
  <div><dt>Afinador</dt><dd>Afine o violão pelo microfone do celular.</dd></div>
  <div><dt>Suas coisas em todo aparelho</dt><dd>Favoritas, tons e playlists acompanham a sua conta.</dd></div></dl></section>
<section class="ld-du"><h2>Dúvidas</h2><div>
  <details name="ld"><summary>Como consigo o acesso?</summary><p>Entre com a sua conta Google. O pedido chega para quem administra o app e, quando for liberado, o app abre para você. Não há outra senha para criar.</p></details>
  <details name="ld"><summary>Preciso pagar?</summary><p>Não. O acesso é por convite.</p></details>
  <details name="ld"><summary>Preciso instalar alguma coisa?</summary><p>Não. O app abre no navegador do celular, do tablet ou do computador. Se quiser, adicione à tela inicial e ele abre como os outros aplicativos.</p></details>
  <details name="ld"><summary>Os convidados precisam de conta?</summary><p>Não. Eles apontam a câmera para o QR code da festa, escolhem a música e dão a nota. Cada festa tem a própria fila.</p></details>
  <details name="ld"><summary>Funciona sem internet?</summary><p>As cifras, sim, depois da primeira vez que o app abrir no aparelho. O karaokê precisa de internet.</p></details>
  <details name="ld"><summary>De onde vêm os vídeos do karaokê?</summary><p>Do YouTube, no player do próprio YouTube. Por isso pode aparecer anúncio.</p></details>
  <details name="ld"><summary>O que fica guardado da minha conta?</summary><p>Seu nome e e-mail, para liberar o acesso, e o que você marca no app: favoritas, tons, playlists e o que já cantou. O app não vê a sua senha do Google.</p></details></div></section>
<section class="ld-fi"><h2>Mais de 5 mil cifras e 9 mil karaokês esperando você</h2><p>Entre com a sua conta Google. Quem te convidou libera o acesso, e o app abre com as suas favoritas e playlists.</p><button class="cta" data-a="entrar">Entrar com Google</button><p class="ld-st" role="status"></p></section>`;

  window.entrada = (pt) => {
    if (!document.getElementById('ld-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'ld-css', textContent: CSS }));
    pt.innerHTML = `<div>${HTML}</div>`;
    const q = (s) => pt.querySelector(s),
      calmo = matchMedia('(prefers-reduced-motion: reduce)').matches,
      viva = () => vi.isConnected && pt.open;

    /* ---- o violão ---- */
    const vi = q('.ld-vi'),
      cv = q('.ld-vi canvas'),
      g = cv.getContext('2d'),
      SOLTA = [40, 45, 50, 55, 59, 64],
      FORMA = { G: [3, 2, 0, 0, 0, 3], D: [null, null, 0, 2, 3, 2], Em: [0, 2, 2, 0, 0, 0], C: [null, 3, 2, 0, 1, 0] },
      SEQ = LETRA.flat().map((x) => x[0]),
      amp = [0, 0, 0, 0, 0, 0],
      hora = [0, 0, 0, 0, 0, 0],
      partes = pt.querySelectorAll('.ld-le span');
    let som = null,
      passo = -1,
      ultimo = 0,
      W = 0,
      H = 0,
      raf = 0;
    const xis = (i) => W / 2 + (i - 2.5) * Math.min(W * 0.115, 54);
    const desenhar = (t) => {
      raf = 0;
      if (!viva()) return;
      g.clearRect(0, 0, W, H);
      let mexe = false;
      for (let i = 0; i < 6; i++) {
        const d = (t - hora[i]) / 1000,
          a = calmo || d < 0 ? 0 : amp[i] * Math.exp(-d * 2.6);
        if (a > 0.25) mexe = true;
        const x = xis(i),
          b = x + Math.sin(d * (62 + i * 9)) * a;
        g.lineCap = 'round';
        for (const [cor, l, dx] of [['rgb(20 8 0 / 0.45)', 5.4 - i * 0.55, 4], [i < 3 ? '#c99a55' : '#efe3cd', 4.4 - i * 0.55, 0]]) {
          g.strokeStyle = cor;
          g.lineWidth = l;
          g.beginPath();
          g.moveTo(x + dx, -5);
          g.quadraticCurveTo(b * 2 - x + dx, H / 2, x + dx, H + 5);
          g.stroke();
        }
      }
      if (mexe) raf = requestAnimationFrame(desenhar);
    };
    const pinta = () => (raf ||= requestAnimationFrame(desenhar));
    const medir = () => {
      const r = Math.min(devicePixelRatio || 1, 2);
      W = vi.clientWidth;
      H = vi.clientHeight;
      cv.width = W * r;
      cv.height = H * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      pinta();
    };
    /* corda dedilhada (Karplus-Strong): um sopro de ruído que vai se apagando */
    const nota = (midi, quando) => {
      const f = 440 * 2 ** ((midi - 69) / 12),
        sr = som.sampleRate,
        n = Math.round(sr / f),
        b = som.createBuffer(1, sr * 2, sr),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + 1]) * 0.498;
      const s = som.createBufferSource(),
        v = som.createGain(),
        p = som.createBiquadFilter();
      s.buffer = b;
      p.type = 'lowpass';
      p.frequency.value = 2600;
      v.gain.setValueAtTime(0.24, quando);
      v.gain.linearRampToValueAtTime(0, quando + 1.95);
      s.connect(p).connect(v).connect(som.destination);
      s.start(quando);
    };
    const avancar = () => {
      passo = (passo + 1) % SEQ.length;
      const a = q('.ld-ac');
      a.textContent = SEQ[passo];
      a.classList.remove('bate');
      void a.offsetWidth;
      a.classList.add('bate');
      partes.forEach((x, i) => x.classList.toggle('on', i <= passo));
    };
    const corda = (i, atraso = 0) => {
      const t = performance.now();
      /* depois de uma pausa, é outra batida: vem o próximo acorde */
      if (t - ultimo > 260) avancar();
      ultimo = t;
      amp[i] = 11 - i;
      hora[i] = t + atraso * 1000;
      const casa = FORMA[SEQ[passo]][i];
      if (som?.state == 'running' && casa != null) nota(SOLTA[i] + casa, som.currentTime + atraso);
      pinta();
    };
    const batida = () => [0, 1, 2, 3, 4, 5].forEach((i) => corda(i, i * 0.035));
    const ligar = () => {
      som ||= new (window.AudioContext || window.webkitAudioContext)();
      return som.state == 'running' ? Promise.resolve() : som.resume();
    };
    let px = null,
      arrastou = false;
    const lado = (e) => e.clientX - vi.getBoundingClientRect().left;
    vi.addEventListener('pointerdown', (e) => {
      px = lado(e);
      arrastou = false;
      ligar().catch(() => {});
    });
    vi.addEventListener('pointermove', (e) => {
      const x = lado(e);
      if (px != null)
        for (let i = 0; i < 6; i++)
          if ((px - xis(i)) * (x - xis(i)) < 0) {
            corda(i);
            arrastou = true;
          }
      px = x;
    });
    vi.addEventListener('pointerleave', () => (px = null));
    vi.addEventListener('click', () => {
      if (!arrastou) ligar().then(batida, batida);
      arrastou = false;
    });
    vi.addEventListener('keydown', (e) => {
      if (e.key != 'Enter' && e.key != ' ') return;
      e.preventDefault();
      ligar().then(batida, batida);
    });
    new ResizeObserver(medir).observe(vi);
    setTimeout(() => viva() && passo < 0 && batida(), 700);

    /* ---- a festa ---- */
    const fe = q('.ld-fe'),
      ce = q('.ld-ce'),
      li = pt.querySelectorAll('.ld-pa li'),
      nt = q('.t3 output');
    let p = -1,
      conta = 0;
    const rolar = () => {
      const r = fe.getBoundingClientRect(),
        n = Math.max(0, Math.min(3, Math.floor((-r.top / (r.height - pt.clientHeight)) * 4)));
      if (n == p) return;
      p = n;
      ce.dataset.p = n;
      li.forEach((x, i) => x.classList.toggle('on', i == n));
      clearInterval(conta);
      nt.textContent = calmo && n == 3 ? 96 : 0;
      if (n == 3 && !calmo) {
        let v = 0;
        conta = setInterval(() => ((nt.textContent = v = Math.min(96, v + 4)), v >= 96 && clearInterval(conta)), 45);
      }
    };
    const fx = q('.ld-fx'),
      fxd = fx.firstElementChild;
    pt.onscroll = () => {
      rolar();
      if (calmo) return;
      const t = fx.getBoundingClientRect().top;
      if (t < pt.clientHeight && t > -400) fxd.style.transform = `translateX(${-(pt.clientHeight - t) * 0.7}px)`;
    };
    rolar();

    /* ---- a busca, no catálogo dos convidados: só título, cantor e o que cada música tem ---- */
    const ul = q('.ld-bu ul'),
      qt = q('.ld-bu .qt'),
      inp = q('.ld-bu input'),
      norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
      esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
    let L = null;
    const achar = () => {
      if (!L) return;
      const w = norm(inp.value).split(/\s+/).filter(Boolean),
        V = w.length ? L.filter((m) => w.every((x) => m.b.includes(x))) : L.filter((m) => m.p).sort((a, b) => a.p - b.p);
      ul.innerHTML = V.slice(0, 6).map((m, i) => `<li style="--i:${i}"><span>${esc(m.t)}<small>${esc(m.a)}</small></span>${m.f & 2 ? '<b>Cifra</b>' : ''}${m.f & 1 ? '<b class="sk">Karaokê</b>' : ''}</li>`).join('');
      qt.textContent = !w.length ? 'Algumas das mais tocadas.' : V.length ? (V.length == 1 ? '1 música encontrada.' : `${V.length.toLocaleString('pt-BR')} músicas encontradas.`) : 'Não achei essa. Tente só o título ou só o cantor.';
    };
    const pegar = () =>
      fetch('catalogo.json')
        .then((x) => x.json())
        .then((d) => ((L = d.map(([, t, a, , f, p]) => ({ t, a, f, p, b: norm(t + ' ' + a) }))), achar()))
        .catch(() => (qt.textContent = 'Não consegui abrir o catálogo. Confira a internet.'));
    let espera = 0;
    inp.oninput = () => (clearTimeout(espera), (espera = setTimeout(achar, 130)));
    const perto = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (perto.disconnect(), pegar()), { root: pt, rootMargin: '900px' });
    perto.observe(ul);

    /* ---- karaokê da cifra: anda sozinho enquanto está à vista, ou espera o toque ---- */
    const kt = q('.ld-kt'),
      kd = q('.kd'),
      kem = kt.querySelectorAll('em'),
      kp = q('.kp'),
      ks = q('.ks'),
      desenho = (c) => {
        const f = FORMA[c];
        let s = '<svg viewBox="0 0 60 62" aria-hidden="true"><path d="M7 12h46" stroke="currentColor" stroke-width="4"/><path d="' + [0, 1, 2, 3, 4, 5].map((i) => `M${8 + i * 8.8} 12v46`).join('') + [1, 2, 3, 4].map((i) => `M8 ${12 + i * 11.5}h44`).join('') + '" stroke="currentColor" stroke-width="1" opacity="0.7"/>';
        f.forEach((n, i) => {
          const x = 8 + i * 8.8;
          s += n ? `<circle cx="${x}" cy="${12 + (n - 0.5) * 11.5}" r="4.2" fill="currentColor"/>` : `<text x="${x}" y="7" font-size="8" font-family="sans-serif" text-anchor="middle" fill="currentColor">${n == null ? '×' : '○'}</text>`;
        });
        return `<div>${c}${s}</svg></div>`;
      };
    let kn = -1,
      kvis = false,
      kpar = calmo,
      kt0 = 0;
    const kanda = () => {
      kn = (kn + 1) % SEQ.length;
      kd.innerHTML = [0, 1, 2].map((i) => desenho(SEQ[(kn + i) % SEQ.length])).join('');
      kem.forEach((x, i) => {
        x.classList.toggle('anda', i == kn);
        x.classList.toggle('vai', i < kn);
      });
      if (!kn) void kt.offsetWidth;
      kem[kn].classList.add('vai');
      kt.querySelectorAll('.ld-kl div').forEach((x, i) => x.classList.toggle('on', i == (kn >> 1)));
    };
    const kmao = () => ks.getAttribute('aria-pressed') == 'true';
    const kliga = () => {
      clearInterval(kt0);
      kp.textContent = kpar ? 'Continuar' : 'Pausar';
      kp.hidden = kmao();
      kt.querySelector('small').textContent = kmao() ? 'Toque aqui para ir para o próximo acorde' : '';
      if (kvis && !kpar && !kmao()) kt0 = setInterval(() => (viva() ? kanda() : clearInterval(kt0)), 1550);
    };
    kanda();
    kp.onclick = () => ((kpar = !kpar), kliga());
    ks.onclick = () => (ks.setAttribute('aria-pressed', !kmao()), kliga());
    kt.onclick = () => (kanda(), kliga());
    kt.onkeydown = (e) => (e.key == 'Enter' || e.key == ' ') && (e.preventDefault(), kt.onclick());
    new IntersectionObserver((e) => ((kvis = e[e.length - 1].isIntersecting), kliga()), { root: pt, threshold: 0.3 }).observe(kt);

    /* ---- onde tocar ---- */
    const liga = q('.liga'),
      end = new URL('tv', location.href.replace(/[^/]*$/, '')).href.replace(/^https?:\/\//, ''),
      COMO = [
        `Abra <b>${esc(end)}</b> no navegador da TV e aponte a câmera do celular para o QR code dela. Em TV mais antiga aparece uma tela simples: digite o código da música com o controle.`,
        'Toque em Espelhar este celular e ligue o espelhamento do seu aparelho. O vídeo, o cantor e a nota ocupam a tela inteira.',
        'O vídeo toca no alto da tela do celular. O som pode sair dele ou da sua caixa Bluetooth.',
      ];
    q('.ld-ops').onclick = (e) => {
      const b = e.target.closest('[data-tv]');
      if (!b) return;
      for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x == b);
      liga.dataset.m = b.dataset.tv;
      liga.lastElementChild.innerHTML = COMO[b.dataset.tv];
    };
    liga.lastElementChild.innerHTML = COMO[0];
    const viu = new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && x.target.classList.add('viu')), { root: pt, rootMargin: '0px 0px -25% 0px' });
    pt.querySelectorAll('.ld-ma dl > div').forEach((x) => viu.observe(x));
    pt.firstElementChild.onclick = (e) => {
      const b = e.target.closest('[data-vai]');
      if (b) q(b.dataset.vai).scrollIntoView();
    };

    /* ---- o tom ---- */
    const N = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    let tom = 0;
    let toca = 0;
    const ouvir = async () => {
      await ligar().catch(() => {});
      const vez = ++toca,
        em = pt.querySelectorAll('.ld-ci em');
      em.forEach((x) => x.classList.remove('vai'));
      for (let i = 0; i < em.length; i++) {
        if (vez != toca || !viva()) return;
        em[i].classList.add('vai');
        const sobe = tom > 6 ? tom - 12 : tom;
        if (som?.state == 'running') FORMA[SEQ[i]].forEach((c, k) => c != null && nota(SOLTA[k] + c + sobe, som.currentTime + k * 0.03));
        await new Promise((ok) => setTimeout(ok, 1400));
      }
    };
    q('.ld-bt').onclick = (e) => {
      if (e.target.closest('.ouv')) return ouvir();
      const b = e.target.closest('[data-tom]');
      if (!b) return;
      tom = (tom + +b.dataset.tom + 12) % 12;
      const muda = (c) => c.replace(/^[A-G]/, (x) => N[(N.indexOf(x) + tom) % 12]);
      pt.querySelectorAll('.ld-ci b').forEach((x) => {
        x.textContent = muda(x.dataset.c);
        x.classList.remove('vira');
        void x.offsetWidth;
        x.classList.add('vira');
      });
      q('.ld-bt output').textContent = muda('G');
    };
  };
})();
