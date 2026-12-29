/* Entrada do app web: só abre para quem entrou com Google e foi liberado pelo dono.
   As cifras vão para o site trancadas (cifras.bin, feito pelo montar-web.mjs); a chave que abre fica no Firestore
   (config/chave) e as regras só a entregam a quem está liberado. O dono libera na janela Pessoas.
   Ficam de fora o catálogo dos convidados (catalogo.html, pelo QR da festa) e a TV (?tv), que recebe a música do celular.
   Entra antes da ponte.js no index.html, no karaoke.html e no banda.html. */
'use strict';
(() => {
  /* a chave do Firebase é pública por natureza: quem protege os dados são as regras (dev/firebase-regras.txt) */
  const CONF = {
    apiKey: 'AIzaSyA0CsjbJ7w5TzFAhls_hyZH19VSym2hF-k',
    authDomain: 'cifras-a252f.firebaseapp.com',
    projectId: 'cifras-a252f',
    appId: '1:342011694241:web:7401159ecf3bec8f9874e0',
  };
  const NOME = 'Rafesta Music',
    PARTES = ['m', 'p', 'v', 'f', 'c'],
    RSA = { name: 'RSA-OAEP', hash: 'SHA-256' },
    TV = /[?&]tv\b/.test(location.search);

  /* acesso:inicio */
  /* cifras.bin: "RFM1", tamanho da chave (2 bytes), chave AES trancada com a pública, iv (12) e o JSON comprimido e trancado */
  const destrancar = async (bytes, privada) => {
    const b = new Uint8Array(bytes);
    if (String.fromCharCode(...b.slice(0, 4)) != 'RFM1') throw new Error('cifras.bin estranho');
    const n = (b[4] << 8) | b[5],
      aes = await crypto.subtle.importKey('raw', await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privada, b.slice(6, 6 + n)), 'AES-GCM', false, ['decrypt']),
      claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(6 + n, 18 + n) }, aes, b.slice(18 + n));
    return JSON.parse(await new Response(new Blob([claro]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  };
  /* acesso:fim */

  /* ---- a nuvem de verdade. window.contaNuvem existe só nos testes ---- */
  const V = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-';
  let nuvemP = null;
  const nuvem = () =>
    (nuvemP ||= window.contaNuvem
      ? Promise.resolve(window.contaNuvem)
      : Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore-lite.js')])
          .then(([A, B, C]) => {
            const app = A.initializeApp(CONF),
              auth = B.getAuth(app),
              db = C.getFirestore(app),
              parte = (uid, p) => C.doc(db, 'pessoas', uid, 'partes', p),
              ficha = (uid) => C.doc(db, 'acesso', uid),
              negado = (e) => {
                if (e?.code == 'permission-denied') return null;
                throw e;
              };
            auth.languageCode = 'pt-BR';
            return {
              entrar: () => {
                const g = new B.GoogleAuthProvider();
                g.setCustomParameters({ prompt: 'select_account' });
                return B.signInWithPopup(auth, g).then((r) => r.user);
              },
              quem: () => auth.authStateReady().then(() => auth.currentUser),
              sair: () => B.signOut(auth),
              ler: async (uid) => {
                const r = {};
                await Promise.all(
                  PARTES.map(async (p) => {
                    const d = await C.getDoc(parte(uid, p));
                    for (const [k, v] of Object.entries((d.exists() && d.data().i) || {})) r[p + '/' + k] = v;
                  }),
                );
                return r;
              },
              gravar: async (uid, envia) => {
                const b = C.writeBatch(db),
                  o = {};
                for (const [k, v] of Object.entries(envia)) (o[k[0]] ||= {})[k.slice(2)] = v;
                for (const p in o) b.set(parte(uid, p), { i: o[p] }, { merge: true });
                await b.commit();
              },
              /* só o dono consegue ler config/dono: é assim que o app sabe quem é o dono, sem escrever o e-mail aqui */
              dono: () => C.getDoc(C.doc(db, 'config', 'dono')).then(() => true, (e) => negado(e) || false),
              situacao: async (u) => {
                const d = await C.getDoc(ficha(u.uid));
                if (d.exists()) return d.data().s;
                await C.setDoc(ficha(u.uid), { nome: String(u.displayName || '').slice(0, 60), email: String(u.email || ''), t: C.serverTimestamp(), s: 'pedido' });
                return 'pedido';
              },
              chave: () => C.getDoc(C.doc(db, 'config', 'chave')).then((d) => (d.exists() ? d.data().k : null), negado),
              criarChave: async (publica, privada) => {
                const b = C.writeBatch(db);
                b.set(C.doc(db, 'config', 'publica'), { k: publica });
                b.set(C.doc(db, 'config', 'chave'), { k: privada });
                await b.commit();
              },
              pessoas: () =>
                C.getDocs(C.query(C.collection(db, 'acesso'), C.limit(500))).then((s) => s.docs.map((d) => ({ ...d.data(), uid: d.id, t: d.data().t?.toMillis?.() || 0 }))),
              /* caixa de sugestões: o texto já chega trancado (sugestao.js) */
              sugerir: (d) => C.addDoc(C.collection(db, 'sugestoes'), { d, t: C.serverTimestamp() }),
              mudar: (uid, s) => C.updateDoc(ficha(uid), { s }),
            };
          })
          .catch((e) => {
            nuvemP = null;
            throw e;
          }));

  /* ---- a chave fica neste aparelho (IndexedDB, sem poder ser copiada), para abrir sem internet ---- */
  const cofre = (modo, f) =>
    new Promise((ok, no) => {
      const a = indexedDB.open('cifras-acesso', 1);
      a.onupgradeneeded = () => a.result.createObjectStore('c');
      a.onerror = () => no(a.error);
      a.onsuccess = () => {
        const t = a.result.transaction('c', modo),
          q = f(t.objectStore('c'));
        t.oncomplete = () => (a.result.close(), ok(q.result));
        t.onerror = t.onabort = () => (a.result.close(), no(t.error));
      };
    });
  const guardar = (x) => cofre('readwrite', (c) => c.put(x, 'eu')).catch(() => {});
  const guardada = () => cofre('readonly', (c) => c.get('eu')).catch(() => null);
  const esquecer = () => cofre('readwrite', (c) => c.delete('eu')).catch(() => {});

  let eu = null /* {uid, dono, chave} */,
    abrir;
  const pronto = new Promise((ok) => (abrir = ok));
  const liberar = (x) => {
    eu = x;
    abrir();
    porta('');
    dispatchEvent(new CustomEvent('cifras-acesso'));
  };
  const trancar = async (tela, recarrega) => {
    await esquecer();
    /* as músicas já estão abertas na tela: recarrega para tirar */
    if (eu && recarrega) return location.reload();
    eu = null;
    porta(tela);
  };

  let conferindo = null;
  const conferir = () =>
    (conferindo ||= (async () => {
      const N = await nuvem(),
        u = await N.quem();
      if (!u) return trancar('entrar', true);
      if (eu && eu.uid != u.uid) return trancar('', true);
      const dono = await N.dono(),
        s = dono ? 'ok' : await N.situacao(u);
      if (s != 'ok') return trancar(s == 'pedido' ? 'pedido' : 'nao', true);
      if (!eu) {
        let k = await N.chave();
        if (!k && dono) {
          /* primeira vez do dono: cria o par. A pública tranca as cifras na hora de publicar; a privada fica só no banco */
          const par = await crypto.subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']),
            texto = async (x) => JSON.stringify(await crypto.subtle.exportKey('jwk', x));
          k = await texto(par.privateKey);
          await N.criarChave(await texto(par.publicKey), k);
        }
        if (!k) throw new Error('sem chave');
        const x = { uid: u.uid, dono, chave: await crypto.subtle.importKey('jwk', JSON.parse(k), RSA, false, ['decrypt']) };
        await guardar(x);
        liberar(x);
      }
      if (dono) contar();
    })()
      .catch(() => !eu && porta('rede'))
      .finally(() => (conferindo = null)));

  /* as cifras abertas; espera a pessoa ser liberada */
  let dados = null;
  const conteudo = () =>
    (dados ||= TV
      ? Promise.resolve({ versao: 1, songs: {}, playlists: {} })
      : pronto.then(async () => {
          const r = await fetch('cifras.bin', { cache: 'no-cache' });
          if (!r.ok) throw new Error('cifras.bin ' + r.status);
          return destrancar(await r.arrayBuffer(), eu.chave);
        })
    ).catch(async (e) => {
      dados = null;
      /* chave trocada pelo dono: busca a nova na próxima abertura */
      if (e?.name == 'OperationError') await esquecer();
      throw e;
    });

  window.acesso = {
    nuvem,
    conteudo,
    ok: () => !!eu,
    dono: () => !!eu?.dono,
    entrou: () => (porta('abrindo'), conferir()),
    saiu: () => esquecer().then(() => location.reload()),
    pessoas: () => abrirPessoas(),
  };
  if (TV) return;

  /* ---- telas ---- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const css = document.createElement('style');
  css.textContent = `
#pt { border: 0; margin: 0; padding: 24px 22px; width: 100%; height: 100%; max-width: none; max-height: none; box-sizing: border-box; overflow: auto; color: light-dark(#271c14, #f3e6cf); font: 450 17px/1.45 'Mona Sans', system-ui, sans-serif; background: radial-gradient(90% 55% at 50% 0, light-dark(#fff3cf, #6b4421), transparent 75%), light-dark(#e4ddd2, #1c140e); }
#pt[open] { display: grid; place-items: center; }
#pt > div { width: min(420px, 100%); text-align: center; }
#pt h1 { font: 400 clamp(36px, 11vw, 52px)/1.05 'Alfa Slab One', serif; margin: 0 0 26px; }
#pt h2 { font: 400 23px/1.2 'Alfa Slab One', serif; margin: 0; text-wrap: balance; }
#pt p, #ps p { margin: 10px 0 0; color: light-dark(#5d4e40, #c3af98); overflow-wrap: anywhere; }
#pt p:empty { display: none; }
#pt .r { display: grid; gap: 10px; margin-top: 24px; }
:is(#pt, #ps) :is(button, a.b) { font: inherit; font-weight: 650; color: inherit; text-decoration: none; cursor: pointer; min-height: 48px; border: 0; border-radius: 99px; padding: 0 18px; display: inline-grid; place-items: center; background: light-dark(#d3c9b9, #382a1f); transition: transform 0.12s; }
:is(#pt, #ps) :is(button, a.b):active { transform: scale(0.96); }
:is(#pt, #ps) :is(button, a.b).am { background: #ffd23f; color: #21170f; }
:is(#pt, #ps) :focus-visible { outline: 3px solid light-dark(#8a6a00, #ffd23f); outline-offset: 2px; }
#ps { border: 0; border-radius: 24px; padding: 22px; width: min(520px, 94vw); max-height: 90dvh; box-sizing: border-box; overflow: auto; background: light-dark(#f3eee6, #261c14); color: light-dark(#271c14, #f3e6cf); font: 450 16px/1.4 'Mona Sans', system-ui, sans-serif; }
#ps::backdrop { background: rgb(0 0 0 / 0.6); }
#ps h2 { font: 400 24px/1.2 'Alfa Slab One', serif; margin: 0; }
#ps h3 { font: 700 15px/1.3 'Mona Sans', sans-serif; margin: 22px 0 0; }
#ps ul { list-style: none; margin: 0; padding: 0; }
#ps li { padding: 12px 0; border-bottom: 1px solid light-dark(#d9cfbf, #3d2e22); }
#ps li b, #ps li small { display: block; overflow-wrap: anywhere; }
#ps li small { font-size: 14px; color: light-dark(#6c5c4d, #b5a089); }
#ps .r { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
#ps .r > * { flex: 1 1 auto; }
#ps li :is(button, a.b) { min-height: 44px; background: light-dark(#ddd4c5, #382a1f); }
[data-conta][data-n] { position: relative; }
[data-conta][data-n]::after { content: attr(data-n) !important; position: absolute; top: -5px !important; right: -5px !important; min-width: 20px; width: auto !important; height: 20px !important; padding: 0 5px; box-sizing: border-box; border-radius: 99px; background: #ffd23f !important; color: #21170f; font: 700 12px/20px 'Mona Sans', sans-serif; text-align: center; }
@media (prefers-reduced-motion: reduce) { :is(#pt, #ps) * { transition: none !important; } }`;
  const TELAS = {
    abrindo: () => '<h2>Abrindo…</h2>',
    entrar: () => '<h2>Cifras e karaokê para a sua festa</h2><p>Entre com a sua conta Google. O acesso é liberado por quem te mandou o link.</p><div class="r"><button class="am" data-a="entrar">Entrar com Google</button></div>',
    pedido: () => '<h2>Pedido enviado</h2><p>Agora é só esperar a liberação. Quando ela sair, o app abre aqui sozinho.</p><div class="r"><button class="am" data-a="ver">Ver se já liberou</button><a class="b" href="manual.html">Enquanto espera, veja como usar</a><button data-a="trocar">Entrar com outra conta</button></div>',
    nao: () => '<h2>Seu acesso não está liberado</h2><p>Fale com quem te mandou o link.</p><div class="r"><button data-a="ver">Conferir de novo</button><button data-a="trocar">Entrar com outra conta</button></div>',
    rede: () => '<h2>Sem conexão</h2><p>Não consegui conferir o seu acesso. Confira a internet e tente de novo.</p><div class="r"><button class="am" data-a="ver">Tentar de novo</button></div>',
  };
  const pt = document.createElement('dialog'),
    ps = document.createElement('dialog');
  pt.id = 'pt';
  pt.setAttribute('aria-label', 'Entrar no ' + NOME);
  ps.id = 'ps';
  ps.setAttribute('aria-labelledby', 'ps-t');
  let tela = 'abrindo',
    recado = '',
    relogio = 0;
  function porta(t, msg = '') {
    /* conferir de novo sem ter entrado não recomeça a apresentação */
    if (t == 'entrar' && tela == t && pt.classList.contains('ld') && pt.open) return;
    tela = t;
    recado = msg;
    clearInterval(relogio);
    /* esperando a liberação: confere sozinho enquanto a tela está à vista */
    if (t == 'pedido') relogio = setInterval(() => document.visibilityState == 'visible' && conferir(), 20000);
    if (!pt.isConnected) return;
    if (!t) return pt.open && pt.close();
    pt.onscroll = null;
    pt.classList.toggle('ld', t == 'entrar' && !!window.entrada);
    /* quem ainda não entrou vê a página de apresentação (entrada.js); até ela carregar, ou se falhar, fica a tela simples */
    if (t == 'entrar') {
      if (window.entrada) {
        if (!pt.open) pt.showModal();
        return window.entrada(pt);
      }
      const s = document.createElement('script');
      s.src = 'entrada.js';
      s.onload = () => tela == 'entrar' && porta('entrar', recado);
      if (!document.querySelector('script[src="entrada.js"]')) document.head.append(s);
    }
    pt.innerHTML = `<div><h1>${NOME}</h1>${TELAS[t]()}<p role="status">${esc(recado)}</p></div>`;
    if (!pt.open) pt.showModal();
  }
  pt.addEventListener('cancel', (e) => e.preventDefault());
  pt.addEventListener('close', () => tela && porta(tela, recado));
  pt.onclick = async (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a == 'ver') {
      const antes = tela;
      pt.querySelector('[role=status]').textContent = 'Conferindo…';
      await conferir();
      if (tela == antes && tela == 'pedido') porta(tela, 'Ainda não foi liberado.');
    } else if (a == 'entrar' || a == 'trocar') {
      const st = (x) => tela && pt.querySelectorAll('[role=status]').forEach((e) => (e.textContent = x));
      window.contaEntrar?.(st);
    }
  };

  /* ---- Pessoas: só o dono vê ---- */
  let gente = [];
  const contar = async () => {
    try {
      gente = await (await nuvem()).pessoas();
    } catch {
      return false;
    }
    const n = gente.filter((x) => x.s == 'pedido').length;
    for (const b of document.querySelectorAll('[data-conta]')) n ? (b.dataset.n = n) : delete b.dataset.n;
    dispatchEvent(new CustomEvent('cifras-pessoas', { detail: n }));
    return true;
  };
  const site = () => new URL('./', location.href).href,
    zap = (t) => 'https://wa.me/?text=' + encodeURIComponent(t);
  const desenhar = (msg = '') => {
    const grupo = (t, s, f) => {
      const L = gente.filter((x) => x.s == s).sort((a, b) => (s == 'pedido' ? a.t - b.t : String(a.nome).localeCompare(b.nome, 'pt-BR')));
      return L.length ? `<h3>${t} (${L.length})</h3><ul>${L.map((x) => `<li><b>${esc(x.nome || 'Sem nome')}</b><small>${esc(x.email)}</small><div class="r">${f(x)}</div></li>`).join('')}</ul>` : '';
    };
    const bt = (x, s, t, c = '') => `<button class="${c}" data-u="${esc(x.uid)}" data-s="${s}">${t}</button>`;
    const h =
      grupo('Esperando você liberar', 'pedido', (x) => bt(x, 'ok', 'Liberar', 'am') + bt(x, 'nao', 'Recusar')) +
      grupo('Com acesso', 'ok', (x) => `<a class="b" target="_blank" rel="noopener" href="${esc(zap(`Seu acesso ao ${NOME} foi liberado. Abra: ${site()}`))}">Avisar no WhatsApp</a>` + bt(x, 'nao', 'Bloquear')) +
      grupo('Sem acesso', 'nao', (x) => bt(x, 'ok', 'Liberar'));
    ps.innerHTML = `<h2 id="ps-t">Pessoas</h2><p>Quem você libera usa o app completo, com as próprias favoritas e playlists.</p><p role="status">${esc(msg)}</p>${h || (msg ? '' : '<p>Ninguém pediu acesso ainda. Mande o link para quem você quer convidar.</p>')}<div class="r"><a class="b am" target="_blank" rel="noopener" href="${esc(zap(`Entre no ${NOME} com a sua conta Google e eu libero o seu acesso: ${site()}`))}">Convidar pelo WhatsApp</a><button data-a="fechar">Fechar</button></div>`;
  };
  async function abrirPessoas() {
    desenhar('Carregando…');
    if (!ps.open) ps.showModal();
    desenhar((await contar()) ? '' : 'Não consegui carregar as pessoas. Confira a internet.');
  }
  ps.onclick = async (e) => {
    if (e.target == ps || e.target.closest('[data-a=fechar]')) return ps.close();
    const b = e.target.closest('[data-u]');
    if (!b) return;
    const x = gente.find((y) => y.uid == b.dataset.u);
    b.disabled = true;
    try {
      await (await nuvem()).mudar(x.uid, b.dataset.s);
      await contar();
      desenhar(b.dataset.s == 'ok' ? `${x.nome || 'Pessoa'} já pode entrar.` : `${x.nome || 'Pessoa'} ficou sem acesso.`);
    } catch {
      desenhar('Não consegui mudar. Confira a internet e tente de novo.');
    }
  };

  /* ---- começo ---- */
  const por = () => {
    document.head.append(css);
    document.body.append(pt, ps);
    /* o endereço escrito nas ajudas (TV) é sempre o do site aberto */
    for (const b of document.querySelectorAll('[data-endereco]')) b.textContent = location.host + location.pathname.replace(/[^/]*$/, '') + b.dataset.endereco;
    if (tela && !eu) porta(tela, recado);
  };
  document.readyState == 'loading' ? document.addEventListener('DOMContentLoaded', por) : por();
  guardada().then((x) => {
    if (x?.chave && !eu) liberar(x);
    conferir();
  });
  document.addEventListener('visibilitychange', () => document.visibilityState == 'visible' && conferir());
  addEventListener('online', conferir);
})();
