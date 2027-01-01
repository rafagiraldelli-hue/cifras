/* Novidades na entrada e atualização sozinha (só no app web).
   Publicou algo que a pessoa percebe? Troque NOVO: `d` é o dia e `l` tem até 5 linhas curtas [título, frase].
   O montar-web.mjs põe a versão em <meta name="versao"> e em versao.json; quando as duas não batem, há versão nova no ar. */
'use strict';
(() => {
  if (/[?&]tv\b/.test(location.search)) return;
  const NOVO = {
    d: '01/01, karaokê',
    l: [
      ['Mais 59 no karaokê', 'Faz Tempo, 200 Reais, Tchau Brigado, Desejo Imortal e outras que só tinham cifra.'],
      ['Playlist em destaque', 'Abra a playlist ou o repertório e toque em Favoritar. Fica no alto da tela.'],
      ['Animadinhos no karaokê', '40 músicas para a criançada cantar. Procure por Animadinhos.'],
      ['Ensinar o tempo', 'Letra fora da hora? Em Opções, ouça a música e toque na tela a cada verso.'],
      ['Missa do Tempo do Natal', 'Os cantos na ordem da celebração, em Repertórios.'],
    ],
  };
  const hub = document.getElementById('hub'),
    css = document.createElement('style');
  css.textContent = `
#nov { box-sizing: border-box; border-radius: 22px; background: #ffd23f; color: #21170f; }
#nov > button { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 48px; padding: 8px 18px; border: 0; background: none; color: inherit; font: 650 15px/1.25 'Mona Sans', system-ui, sans-serif; text-align: left; cursor: pointer; }
#nov > button b { flex: 1; font: 400 19px/1.2 'Alfa Slab One', serif; }
#nov ul { list-style: none; margin: 0; padding: 0 18px; display: grid; gap: 7px; }
#nov li { font: 500 15px/1.3 'Mona Sans', system-ui, sans-serif; }
#nov li b { display: block; font-weight: 750; }
#nov .ok { margin: 12px 18px 16px; width: calc(100% - 36px); justify-content: center; border-radius: 99px; background: #21170f; color: #f3e6cf; }
@media (min-width: 760px) {
  #nov ul { grid-template-columns: repeat(4, 1fr); gap: 18px; }
  #nov .ok { width: auto; min-width: 150px; }
}
#nov :focus-visible { outline: 3px solid #21170f; outline-offset: 2px; border-radius: 18px; }
#atu { position: fixed; z-index: 70; left: 50%; top: max(12px, env(safe-area-inset-top)); transform: translateX(-50%); width: min(420px, 92vw); box-sizing: border-box; display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 18px; border-radius: 18px; background: #ffd23f; color: #21170f; font: 650 16px/1.25 'Mona Sans', system-ui, sans-serif; box-shadow: 0 8px 30px rgb(0 0 0 / 0.4); }
#atu span { flex: 1; }
#atu button { min-height: 44px; padding: 0 16px; border: 0; border-radius: 99px; background: #21170f; color: #f3e6cf; font: inherit; cursor: pointer; }`;
  document.head.append(css);

  /* ---- o destaque: aberto até a pessoa tocar em Entendi; depois fica só a linha, que abre de novo ---- */
  if (hub) {
    const el = document.createElement('div');
    el.id = 'nov';
    let aberto = localStorage['cifras-nov'] != NOVO.d;
    const desenhar = () =>
      (el.innerHTML =
        `<button type="button" aria-expanded="${aberto}"><b>Novidades</b><span>${aberto ? NOVO.d : 'Ver'}</span></button>` +
        (aberto ? `<ul>${NOVO.l.map(([t, f]) => `<li><b>${t}</b>${f}</li>`).join('')}</ul><button type="button" class="ok">Entendi</button>` : ''));
    el.onclick = (e) => {
      if (!e.target.closest('button')) return;
      aberto = !aberto;
      if (!aberto) localStorage['cifras-nov'] = NOVO.d;
      desenhar();
    };
    desenhar();
    hub.querySelector('.hb-p').before(el);
  }

  /* ---- versão nova no ar: recarrega sozinho na entrada; no meio de uma música, nunca ---- */
  const minha = document.querySelector('meta[name="versao"]')?.content;
  let nova = '',
    ultima = 0,
    indo = false;
  const aplicar = () => {
    try {
      sessionStorage['cifras-atu'] = nova;
    } catch {
      return; /* sem isto poderia recarregar sem parar */
    }
    location.reload();
  };
  const tentar = () => {
    if (!nova || document.visibilityState != 'visible' || document.querySelector('dialog[open]')) return;
    if (hub) return void (!hub.hidden && window.acesso?.ok() && aplicar());
    /* karaokê: só oferece com a fila vazia */
    if (!document.body.classList.contains('vazio') || document.getElementById('atu')) return;
    const a = document.createElement('div');
    a.id = 'atu';
    a.setAttribute('role', 'status');
    a.innerHTML = '<span>Tem versão nova do app.</span><button type="button">Atualizar</button>';
    a.lastChild.onclick = aplicar;
    document.body.append(a);
  };
  const conferir = async () => {
    if (nova) return tentar();
    if (!minha || indo || document.visibilityState != 'visible' || Date.now() - ultima < 60000) return;
    indo = true;
    try {
      const { v } = await (await fetch('versao.json', { cache: 'no-store' })).json();
      ultima = Date.now();
      let ja = '';
      try {
        ja = sessionStorage['cifras-atu'];
      } catch {}
      if (v && v != minha && ja != v) {
        /* baixa tudo antes, para recarregar já na versão nova; se a página ainda vier velha, tenta mais tarde */
        const p = await (await fetch(location.pathname, { cache: 'reload' })).text();
        if (p.includes(`content="${v}"`)) {
          await Promise.all([...document.scripts].filter((s) => s.src.startsWith(location.origin)).map((s) => fetch(s.src, { cache: 'reload' })));
          nova = v;
          tentar();
        }
      }
    } catch {}
    indo = false;
  };
  document.addEventListener('visibilitychange', conferir);
  addEventListener('cifras-acesso', conferir);
  if (hub) new MutationObserver(tentar).observe(hub, { attributes: true, attributeFilter: ['hidden'] });
  conferir();
})();
