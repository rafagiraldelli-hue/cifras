/* Sala dos convidados (só no app web). O dono toca no botão de QR: o celular dele abre uma sala e mostra o QR.
   O convidado abre o catálogo (catalogo.html?s=<sala>), escolhe e o pedido chega aqui por WebRTC (PeerJS):
   karaokê vai direto para a fila (window.salaCantar, em karaoke.html); cifra vai para a lista de pedidos.
   Entra no karaoke.html e no index.html (posto pelo montar-web.mjs). Só passam o código da música e um nome. */
'use strict';
(() => {
  /* sala:inicio */
  /* o pedido vem de fora: só passa o que tem a forma certa */
  const limpar = (m) => {
    if (!m || typeof m != 'object' || m.tipo != 'pedido') return null;
    const id = String(m.id || ''),
      cod = Number(m.cod),
      modo = m.modo === 2 ? 2 : 1,
      de = String(m.de || '').slice(0, 24);
    if (!/^[a-z0-9]{6,24}$/.test(id) || !Number.isInteger(cod) || cod < 1 || cod > 99999) return null;
    return { id, cod, modo, de, nome: String(m.nome || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30) };
  };
  /* no máximo 5 pedidos por celular a cada 10 minutos, para um só não encher a fila */
  const cabe = (hist, de, agora) => hist.filter((x) => x.de == de && agora - x.t < 6e5).length < 5;
  const limparVoto = (m) => {
    if (!m || typeof m != 'object' || m.tipo != 'voto') return null;
    const key = String(m.key || ''),
      de = String(m.de || '').slice(0, 24);
    return /^[a-z0-9]{6,24}$/.test(key) && de && Number.isInteger(m.nota) && m.nota >= 1 && m.nota <= 5 ? { key, nota: m.nota, de } : null;
  };
  /* sala:fim */

  const ls = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem('cifras-' + k));
      localStorage.setItem('cifras-' + k, JSON.stringify(v));
    } catch {
      return null;
    }
  };
  const lista = (k) => (Array.isArray(ls(k)) ? ls(k) : []);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lib = (src, tem) =>
    tem()
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const s = document.createElement('script');
          s.src = src;
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        });
  const HORAS = 12 * 3600e3;
  let sala = ls('sala');
  if (!/^[a-z0-9]{10}$/.test(sala?.id || '')) sala = { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => 'abcdefghijkmnpqrstuvwxyz23456789'[n % 32]).join(''), ate: 0 };
  const aberta = () => sala.ate > Date.now();
  const link = () => new URL('catalogo.html?s=' + sala.id + (document.getElementById('tab-all') ? '&v=cifras' : ''), location.href).href;

  /* nome das músicas, pelo código */
  let nomes = null;
  const titulo = async (cod) => {
    nomes ||= fetch('catalogo.json')
      .then((r) => r.json())
      .then((d) => new Map(d.map(([c, t, a, , f]) => [c, { t, a, f }])))
      .catch(() => ((nomes = null), new Map()));
    return (await nomes).get(cod);
  };

  /* ---- atender ---- */
  const vistos = new Map(); /* id do pedido: resposta. O convidado repete até ouvir a resposta */
  const atender = async (p) => {
    const m = await titulo(p.cod);
    if (!m) return { nao: 'Não achei esse código.' };
    if (!(m.f & p.modo)) return { nao: 'Essa música não está nesta lista.' };
    const hist = lista('shist').filter((x) => Date.now() - x.t < 6e5);
    if (!cabe(hist, p.de, Date.now())) return { nao: 'Você já pediu 5 músicas. Espere um pouco e peça mais.' };
    let r;
    if (p.modo == 1) {
      if (window.salaCantar) {
        r = window.salaCantar(p.cod, p.nome);
        if (!r) return null; /* o catálogo ainda está abrindo: o convidado tenta de novo */
      } else {
        /* o dono está nas cifras: guarda, e o karaokê põe na fila quando abrir */
        const L = lista('krec');
        if (L.some((x) => x.cod == p.cod && x.nome == p.nome)) return { nao: 'Essa já está na fila.' };
        ls('krec', [...L, { cod: p.cod, nome: p.nome }].slice(-60));
        r = { pos: L.length + 1 };
        aviso(`${p.nome || 'Alguém'} quer cantar ${m.t}`, 'Abrir o karaokê', () => (location.href = 'karaoke.html'));
      }
    } else {
      const L = lista('pedidos');
      if (L.some((x) => x.cod == p.cod)) return { nao: 'Essa já foi pedida.' };
      ls('pedidos', [...L, { cod: p.cod, nome: p.nome, t: m.t, a: m.a }].slice(-60));
      r = { pos: L.length + 1 };
      aviso(`${p.nome || 'Alguém'} pediu ${m.t}`, 'Ver', mostrar);
      desenhar();
    }
    if (!r.nao) ls('shist', [...hist, { de: p.de, t: Date.now() }]);
    return r;
  };

  /* ---- a sala ---- */
  let peer = null,
    tentar = 0,
    estado = '';
  /* quem está com o catálogo aberto: recebe o que toca agora e manda a nota (karaoke.html) */
  const gente = new Set(),
    passa = (c, m) => {
      try {
        if (m && c.open) c.send(m);
      } catch {}
    };
  window.sala = {
    id: () => (aberta() ? sala.id : ''),
    gente: () => [...gente].filter((c) => c.open).length,
    mandar: (m) => gente.forEach((c) => passa(c, m)),
  };
  const dizer = (t) => ((estado = t), desenhar());
  const fechar = () => {
    clearTimeout(tentar);
    const p = peer;
    peer = null;
    p?.destroy();
  };
  const denovo = (ms) => {
    clearTimeout(tentar);
    tentar = setTimeout(abrir, ms);
  };
  async function abrir() {
    if (!aberta() || peer) return;
    dizer('Abrindo a sala…');
    try {
      await lib('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', () => !!window.Peer);
    } catch {
      dizer('Sem internet para receber pedidos.');
      return denovo(8000);
    }
    if (peer || !aberta()) return;
    const p = (peer = new Peer('cifrasfaceis-sala-' + sala.id));
    const caiu = () => {
      if (peer != p) return;
      fechar();
      dizer('Reconectando…');
      denovo(4000);
    };
    p.on('open', () => dizer('Recebendo pedidos. Deixe esta página aberta.'));
    p.on('disconnected', caiu);
    p.on('close', caiu);
    p.on('error', (e) => e?.type == 'peer-unavailable' || caiu());
    p.on('connection', (c) => {
      gente.add(c);
      c.on('close', () => gente.delete(c));
      c.on('open', () => passa(c, window.salaAgora?.()));
      c.on('data', async (m) => {
        const v = limparVoto(m);
        if (v) return window.salaVoto?.(v);
        const q = limpar(m);
        if (!q) return;
        if (!vistos.has(q.id)) vistos.set(q.id, atender(q));
        const r = await vistos.get(q.id);
        if (!r) return vistos.delete(q.id);
        try {
          c.send({ tipo: 'resposta', id: q.id, nao: r.nao || '', pos: r.pos | 0 });
        } catch {}
      });
    });
  }
  /* tela apagada derruba a conexão: com a sala aberta, mantém acesa e volta sozinho */
  const acesa = () => aberta() && document.visibilityState == 'visible' && navigator.wakeLock?.request('screen').catch(() => {});
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState != 'visible') return;
    acesa();
    if (aberta() && (!peer || peer.disconnected)) fechar(), abrir();
  });
  addEventListener('pagehide', fechar);
  addEventListener('pageshow', (e) => e.persisted && abrir());

  /* ---- tela do dono ---- */
  const css = document.createElement('style');
  css.textContent = `
#cv { border: 0; border-radius: 24px; padding: 22px; width: min(420px, 92vw); max-height: 90dvh; overflow: auto; text-align: center; background: light-dark(#f3eee6, #261c14); color: light-dark(#271c14, #f3e6cf); font: 450 16px/1.4 'Mona Sans', system-ui, sans-serif; }
#cv::backdrop { background: rgb(0 0 0 / 0.6); }
#cv h2, #cv h3 { font: 400 22px/1.2 'Alfa Slab One', serif; margin: 0; }
#cv h3 { font-size: 18px; margin-top: 20px; text-align: left; }
#cv p { margin: 6px 0 0; color: light-dark(#6c5c4d, #b5a089); }
#cv button { font: inherit; font-weight: 650; color: inherit; cursor: pointer; min-height: 46px; border: 0; border-radius: 99px; padding: 0 16px; background: light-dark(#ddd4c5, #382a1f); }
#cv button.am { background: #ffd23f; color: #21170f; }
#cv :focus-visible, #cv-av :focus-visible { outline: 3px solid light-dark(#8a6a00, #ffd23f); outline-offset: 2px; }
#cv-qr { margin: 14px auto 0; width: 210px; height: 210px; padding: 12px; background: #fff; border-radius: 16px; }
#cv-qr svg { display: block; width: 100%; height: 100%; }
#cv .r { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 16px; }
#cv ul { list-style: none; margin: 4px 0 0; padding: 0; text-align: left; }
#cv li { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 6px; padding: 8px 0; border-bottom: 1px solid light-dark(#cbbfac, #463629); }
#cv li b { display: block; line-height: 1.2; }
#cv li small { color: light-dark(#6c5c4d, #b5a089); font-size: 14px; }
#cv li button.x { width: 44px; padding: 0; background: none; }
#cv-av { position: fixed; z-index: 60; top: max(12px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: min(440px, 94vw); display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 18px; border-radius: 18px; background: #ffd23f; color: #21170f; font: 650 16px/1.25 'Mona Sans', system-ui, sans-serif; box-shadow: 0 10px 30px rgb(0 0 0 / 0.4); }
#cv-av span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
#cv-av button { font: inherit; color: #f3e6cf; background: #21170f; border: 0; border-radius: 99px; min-height: 44px; padding: 0 16px; cursor: pointer; flex: none; }
[data-convidados] { position: relative; }
[data-convidados][data-n]::after { content: attr(data-n); position: absolute; top: -4px; right: -4px; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 99px; background: #ffd23f; color: #21170f; font: 700 13px/22px 'Mona Sans', system-ui, sans-serif; text-align: center; }`;
  const cv = document.createElement('dialog');
  cv.id = 'cv';
  cv.setAttribute('aria-labelledby', 'cv-t');
  cv.innerHTML = `${document.getElementById('tab-all') ? '<h2 id="cv-t">Pedidos para o violeiro</h2><p>A turma aponta a câmera e pede uma música. O pedido aparece aqui para você tocar.</p>' : '<h2 id="cv-t">Pedidos para cantar</h2><p>Quem quer cantar aponta a câmera, escolhe a música e entra na fila do karaokê.</p>'}<div id="cv-qr"></div><p id="cv-st" role="status"></p><div class="r"><button id="cv-lk">Mandar o link</button><button id="cv-off">Parar</button></div>${window.salaVoto ? '<button id="cv-nt" style="width:100%;margin-top:8px"></button>' : ''}<div id="cv-ped"></div><button class="am" id="cv-x" style="width:100%;margin-top:16px">Fechar</button>`;
  const $ = (id) => cv.querySelector('#' + id);
  const por = () => {
    document.head.append(css);
    document.body.append(cv);
    desenhar();
    if (aberta()) abrir(), acesa();
  };
  function desenhar() {
    const L = lista('pedidos');
    for (const b of document.querySelectorAll('[data-convidados]')) L.length ? (b.dataset.n = L.length) : delete b.dataset.n;
    $('cv-st').textContent = aberta() ? estado : 'Parado. Toque em Receber para ligar.';
    if ($('cv-nt')) $('cv-nt').textContent = ls('knota') === 0 ? 'Nota da galera: desligada' : 'Nota da galera: ligada';
    $('cv-off').textContent = aberta() ? 'Parar' : 'Receber';
    $('cv-ped').innerHTML = L.length
      ? '<h3>Cifras pedidas</h3><ul>' + L.map((x, i) => `<li><span><b>${esc(x.t)}</b><small>${esc(x.nome ? x.nome + ' pediu' : x.a)}</small></span><button data-abre="${i}">Abrir</button><button class="x" data-tira="${i}" aria-label="Tirar ${esc(x.t)}">✕</button></li>`).join('') + '</ul>'
      : '';
  }
  const receber = () => {
    sala = { id: sala.id, ate: Date.now() + HORAS };
    ls('sala', sala);
    abrir();
    acesa();
    desenhar();
  };
  function mostrar() {
    if (!cv.open) cv.showModal();
    desenhar();
    lib('https://unpkg.com/qrcode-generator@1.4.4/qrcode.js', () => !!window.qrcode)
      .then(() => {
        const q = qrcode(0, 'M');
        q.addData(link());
        q.make();
        $('cv-qr').innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
      })
      .catch(() => ($('cv-qr').textContent = 'Sem internet para mostrar o QR.'));
  }
  const irPara = async (cod) => {
    const d = await fetch('codigos.json').then((r) => r.json()),
      id = Object.keys(d).find((k) => d[k] == cod && k.startsWith('s:'))?.slice(2);
    if (!id) return;
    if (document.getElementById('tab-all')) abrirCifra(id);
    else location.href = './?abrir=' + encodeURIComponent(id);
  };
  /* o app de cifras responde ao evento quando já carregou; até lá, tenta de novo */
  const abrirCifra = (id, n = 0) => {
    const e = new CustomEvent('cifras-abrir', { detail: id, cancelable: true });
    if (dispatchEvent(e) && n < 40) setTimeout(() => abrirCifra(id, n + 1), 250);
  };
  cv.onclick = (e) => {
    const b = e.target.closest('button');
    if (e.target == cv || b?.id == 'cv-x') cv.close();
    else if (b?.id == 'cv-nt') ls('knota', ls('knota') === 0 ? 1 : 0), desenhar();
    else if (b?.id == 'cv-off') {
      if (!aberta()) receber();
      else (sala.ate = 0), ls('sala', sala), fechar(), desenhar();
    } else if (b?.id == 'cv-lk') {
      if (navigator.share) navigator.share({ title: 'Escolha sua música', url: link() }).catch(() => {});
      else navigator.clipboard?.writeText(link()).then(() => (b.textContent = 'Link copiado'));
    } else if (b?.dataset.abre || b?.dataset.tira) {
      const L = lista('pedidos'),
        i = +(b.dataset.abre ?? b.dataset.tira),
        [x] = L.splice(i, 1);
      ls('pedidos', L);
      desenhar();
      if (b.dataset.abre && x) cv.close(), irPara(x.cod);
    }
  };
  let avT = 0;
  function aviso(t, botao, f) {
    document.getElementById('cv-av')?.remove();
    const d = document.createElement('div');
    d.id = 'cv-av';
    d.setAttribute('role', 'status');
    d.innerHTML = `<span>${esc(t)}</span><button>${esc(botao)}</button>`;
    d.lastChild.onclick = () => (d.remove(), f());
    document.body.append(d);
    clearTimeout(avT);
    avT = setTimeout(() => d.remove(), 8000);
  }
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('[data-convidados]')) return;
    e.preventDefault();
    receber();
    mostrar();
  });
  document.body ? por() : addEventListener('DOMContentLoaded', por);
  const ab = new URLSearchParams(location.search).get('abrir');
  if (ab && document.currentScript) addEventListener('load', () => (history.replaceState(null, '', location.pathname), abrirCifra(ab)));
})();
