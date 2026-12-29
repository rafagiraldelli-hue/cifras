/* Conta (só no app web): entrar com Google e levar favoritas, tom, andamento, playlists e "já cantei"
   para todos os aparelhos da pessoa. Usa o Firebase grátis (Authentication + Firestore).
   O aparelho continua mandando: tudo é gravado no localStorage como sempre, e aqui só se junta com a nuvem.
   Quem pode entrar é com o acesso.js, que vem antes e também fala com o Firebase. Entra no index.html e no karaoke.html (posto pelo montar-web.mjs). */
'use strict';
(() => {
  /* conta:inicio */
  /* cada coisa guardada vira uma linha "parte/id" → texto JSON. Partes: m música (fav, tom...), p playlist, v andamento, f favorita do karaokê, c já cantei */
  const U = 'data/users/eu/',
    PL = U + 'lists/playlists/',
    PARTES = ['m', 'p', 'v', 'f', 'c'],
    CHAVES = ['cifras-web', 'cifras-kv', 'cifras-kfav', 'cifras-kcant'],
    boa = (k) => /^[mpvfc]\/[\w:.-]{1,80}$/.test(k) && !/^.\/__/.test(k);
  const abre = (S, k, vazio) => {
    try {
      return JSON.parse(S.getItem(k)) || vazio;
    } catch {
      return vazio;
    }
  };
  const ler = (S) => {
    const r = {},
      poe = (k, v) => v != null && boa(k) && (r[k] = JSON.stringify(v));
    for (const [k, v] of Object.entries(abre(S, 'cifras-web', {})))
      if (k.startsWith(PL)) poe('p/' + k.slice(PL.length), v);
      else if (k.startsWith(U) && !k.slice(U.length).includes('/')) poe('m/' + k.slice(U.length), v);
    for (const [k, v] of Object.entries(abre(S, 'cifras-kv', {}))) poe('v/' + k, v);
    for (const [k, v] of Object.entries(abre(S, 'cifras-kcant', {}))) poe('c/' + k, v);
    const f = abre(S, 'cifras-kfav', []);
    for (const k of Array.isArray(f) ? f : []) poe('f/' + k, 1);
    return r;
  };
  const escrever = (S, r) => {
    const w = {},
      kv = {},
      c = {},
      f = [];
    for (const [k, j] of Object.entries(r)) {
      let v;
      try {
        v = JSON.parse(j);
      } catch {
        continue;
      }
      if (!boa(k) || v == null) continue;
      const id = k.slice(2);
      if (k[0] == 'f') f.push(id);
      else if (k[0] == 'v') Number.isFinite(v) && (kv[id] = v);
      else if (k[0] == 'c') Number.isFinite(v) && (c[id] = v);
      else if (typeof v == 'object') w[(k[0] == 'p' ? PL : U) + id] = v;
    }
    /* só grava o que mudou */
    [w, kv, f, c].forEach((v, i) => {
      const n = JSON.stringify(v);
      if (n != S.getItem(CHAVES[i]) && !(S.getItem(CHAVES[i]) == null && n.length == 2)) S.setItem(CHAVES[i], n);
    });
  };
  /* anota a hora de cada mudança feita neste aparelho e ainda não enviada */
  const marcar = (local, base, t, agora) => {
    const r = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(base)]))
      if (local[k] !== base[k]) r[k] = t[k] && t[k][1] === (local[k] ?? null) ? t[k] : [agora, local[k] ?? null];
    return r;
  };
  /* junta aparelho e nuvem. base: como estava na última vez que os dois ficaram iguais; t: marcar(); remoto: {k: [hora, texto ou null se apagado]} */
  const fundir = ({ local, base, t, remoto, primeira }) => {
    const novo = {},
      nb = {},
      envia = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(base), ...Object.keys(remoto)])) {
      if (!boa(k)) continue;
      const L = local[k],
        H = base[k],
        R = remoto[k],
        r = R ? (R[1] ?? undefined) : undefined,
        aqui = L !== H,
        la = !!R && r !== H;
      let v = aqui ? L : la ? r : L;
      if (aqui && la && L !== r) {
        if (primeira) {
          /* primeira vez neste aparelho: a conta vale mais, mas favorita não se perde e "já cantei" fica com o maior */
          v = r;
          if (r === undefined) v = L;
          else if (k[0] == 'c') v = String(Math.max(+L || 0, +r || 0));
          else if (k[0] == 'm' && /"fav":(1|true)/.test(L) && !/"fav":(1|true)/.test(r)) v = JSON.stringify({ ...JSON.parse(r), fav: JSON.parse(L).fav });
        } else if (R[0] > (t[k]?.[0] || 0)) v = r;
      }
      if (v !== undefined) novo[k] = v;
      if (v === r && (R || v === undefined)) v !== undefined && (nb[k] = v);
      else {
        envia[k] = [Math.max(t[k]?.[0] || 0, (R?.[0] || 0) + 1), v ?? null];
        if (H !== undefined) nb[k] = H; /* só vira base quando a nuvem confirmar */
      }
    }
    return { novo, base: nb, envia };
  };
  /* na nuvem cada item é um texto só, "hora|json": gasta pouco e não cria índice à toa */
  const paraNuvem = ([h, v]) => h + '|' + (v ?? '');
  const daNuvem = (s) => {
    const i = String(s).indexOf('|'),
      h = +String(s).slice(0, i);
    return i > 0 && h > 0 ? [h, String(s).slice(i + 1) || null] : null;
  };
  /* conta:fim */

  if (/[?&]tv\b/.test(location.search)) return;
  const META = 'cifras-conta',
    LS = localStorage,
    poe = Storage.prototype.setItem,
    lerMeta = () => abre(LS, META, null),
    gravaMeta = (m) => (m ? poe.call(LS, META, JSON.stringify(m)) : LS.removeItem(META));

  const nuvem = () => window.acesso.nuvem();

  /* ---- juntar ---- */
  let estado = '',
    andando = null,
    denovo = false,
    relogio = 0;
  const dizer = (t) => ((estado = t), desenhar());
  const anotar = () => {
    const m = lerMeta();
    if (!m) return null;
    m.t = marcar(ler(LS), m.base, m.t || {}, Date.now());
    gravaMeta(m);
    return m;
  };
  const avisar = () => {
    window.cifrasPonte?.avisar();
    dispatchEvent(new CustomEvent('cifras-conta'));
  };
  const umaVez = async () => {
    /* sem a liberação do dono, a nuvem recusa: espera o acesso.js */
    if (!window.acesso.ok() || !anotar()) return;
    const N = await nuvem(),
      u = await N.quem(),
      m0 = lerMeta();
    if (!m0) return;
    if (!u || u.uid != m0.uid) throw Object.assign(new Error('fora'), { fora: true });
    const bruto = await N.ler(u.uid),
      remoto = {};
    for (const k in bruto) {
      const x = boa(k) && daNuvem(bruto[k]);
      if (x) remoto[k] = x;
    }
    /* daqui até gravar no aparelho não há espera: nada muda no meio */
    const m = anotar();
    if (!m || m.uid != u.uid) return;
    const local = ler(LS),
      { novo, base, envia } = fundir({ local, base: m.base, t: m.t, remoto, primeira: m.primeira });
    const mudou = JSON.stringify(Object.entries(novo).sort()) != JSON.stringify(Object.entries(local).sort());
    if (mudou) escrever(LS, novo);
    m.base = base;
    m.primeira = false;
    m.t = marcar(novo, base, m.t, Date.now());
    for (const k in envia) m.t[k] = envia[k];
    gravaMeta(m);
    if (mudou) avisar();
    if (Object.keys(envia).length) {
      await N.gravar(u.uid, Object.fromEntries(Object.entries(envia).map(([k, v]) => [k, paraNuvem(v)])));
      const d = lerMeta();
      if (!d || d.uid != u.uid) return;
      for (const k in envia) envia[k][1] == null ? delete d.base[k] : (d.base[k] = envia[k][1]);
      gravaMeta(d);
      anotar();
    }
  };
  /* devolve true se ficou tudo guardado na conta */
  const juntar = () => {
    if (andando) return (denovo = true), andando;
    return (andando = (async () => {
      let ok = false;
      try {
        do {
          denovo = false;
          await umaVez();
        } while (denovo);
        ok = true;
        dizer('Tudo guardado na sua conta.');
      } catch (e) {
        dizer(e.fora ? 'Sua entrada venceu. Entre de novo para continuar guardando.' : 'Sem conexão com a conta. Está guardado neste aparelho e vai depois.');
      }
      andando = null;
      return ok;
    })());
  };
  const logo = (ms = 1500) => {
    if (!lerMeta()) return;
    clearTimeout(relogio);
    relogio = setTimeout(juntar, ms);
  };
  /* qualquer parte do app que gravar uma dessas chaves faz a conta juntar logo depois */
  Storage.prototype.setItem = function (k, v) {
    poe.call(this, k, v);
    if (this === LS && CHAVES.includes(k)) logo();
  };
  addEventListener('online', () => logo(500));
  addEventListener('pagehide', anotar);
  document.addEventListener('visibilitychange', () => (document.visibilityState == 'visible' ? logo(300) : (anotar(), logo(0))));

  /* ---- entrar e sair ---- */
  const limpo = () => escrever(LS, {});
  const entrar = async (fora) => {
    const dizer = (t) => ((estado = t), desenhar(), typeof fora == 'function' && fora(t));
    dizer('Abrindo o Google…');
    let u;
    try {
      const N = await nuvem();
      u = await N.entrar();
    } catch (e) {
      const c = String(e?.code || '');
      return dizer(
        /popup-closed|cancelled/.test(c) ? '' : /popup-blocked/.test(c) ? 'O navegador bloqueou a janela do Google. Toque em Entrar de novo.' : /network/.test(c) || !navigator.onLine ? 'Sem internet para entrar.' : 'Não consegui entrar. Abra o app no Chrome e tente de novo.',
      );
    }
    const m = anotar(),
      eu = { uid: u.uid, nome: String(u.displayName || '').slice(0, 60), email: String(u.email || '') };
    if (m && m.uid == u.uid) gravaMeta({ ...m, ...eu });
    else {
      /* outra pessoa usava este aparelho: o que é dela fica à parte e volta quando ela entrar */
      if (m) {
        poe.call(LS, 'cifras-conta-' + m.uid, JSON.stringify({ m, l: ler(LS) }));
        limpo();
      }
      const g = abre(LS, 'cifras-conta-' + u.uid, null);
      if (g) {
        escrever(LS, { ...g.l, ...ler(LS) });
        LS.removeItem('cifras-conta-' + u.uid);
      }
      gravaMeta(g ? { ...g.m, ...eu } : { ...eu, base: {}, t: {}, primeira: true });
      if (m || g) avisar();
    }
    dizer('Juntando com a sua conta…');
    await window.acesso.entrou();
    juntar();
  };
  window.contaEntrar = entrar;
  addEventListener('cifras-acesso', () => (desenhar(), logo(300)));
  addEventListener('cifras-pessoas', () => desenhar());
  const sair = async () => {
    dizer('Guardando antes de sair…');
    if (andando) await andando;
    if (!(await juntar())) return dizer('Não consegui guardar tudo na conta. Confira a internet antes de sair, para não perder nada.');
    clearTimeout(relogio);
    gravaMeta(null);
    limpo();
    dizer('');
    avisar();
    await (await nuvem()).sair().catch(() => {});
    window.acesso.saiu();
  };

  /* ---- tela ---- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const css = document.createElement('style');
  css.textContent = `
#ct { border: 0; border-radius: 24px; padding: 24px 22px 22px; width: min(400px, 92vw); max-height: 90dvh; overflow: auto; background: light-dark(#f3eee6, #261c14); color: light-dark(#271c14, #f3e6cf); font: 450 16px/1.4 'Mona Sans', system-ui, sans-serif; }
#ct::backdrop { background: rgb(0 0 0 / 0.6); }
#ct h2 { font: 400 22px/1.2 'Alfa Slab One', serif; margin: 0; overflow-wrap: anywhere; }
#ct p { margin: 8px 0 0; color: light-dark(#6c5c4d, #b5a089); overflow-wrap: anywhere; }
#ct p:empty { display: none; }
#ct .r { display: grid; gap: 8px; margin-top: 18px; }
#ct button { font: inherit; font-weight: 650; color: inherit; cursor: pointer; min-height: 48px; border: 0; border-radius: 99px; padding: 0 16px; background: light-dark(#ddd4c5, #382a1f); }
#ct button.am { background: #ffd23f; color: #21170f; }
#ct :focus-visible { outline: 3px solid light-dark(#8a6a00, #ffd23f); outline-offset: 2px; }
[data-conta][data-on] { position: relative; }
[data-conta][data-on]::after { content: ''; position: absolute; top: 2px; right: 2px; width: 12px; height: 12px; border-radius: 99px; background: #7fd08a; box-shadow: 0 0 0 2px light-dark(#f3eee6, #261c14); }`;
  const ct = document.createElement('dialog');
  ct.id = 'ct';
  ct.setAttribute('aria-labelledby', 'ct-t');
  function desenhar() {
    const m = lerMeta();
    for (const b of document.querySelectorAll('[data-conta]')) {
      m ? (b.dataset.on = '') : delete b.dataset.on;
      b.setAttribute('aria-label', m ? 'Sua conta: ' + (m.nome || m.email) : 'Entrar na conta');
    }
    const n = +document.querySelector('[data-conta]')?.dataset.n || 0;
    const venceu = m && /venceu/.test(estado);
    ct.innerHTML = m
      ? `<h2 id="ct-t">${esc(m.nome || 'Sua conta')}</h2><p>${esc(m.email)}</p><p role="status">${esc(estado)}</p><div class="r">${venceu ? '<button class="am" data-a="entrar">Entrar de novo</button>' : ''}${window.acesso.dono() ? `<button class="am" data-a="pessoas">Pessoas${n ? ` (${n} esperando)` : ''}</button>` : ''}<button data-a="manual">Como usar o app</button><button data-a="fechar">Fechar</button><button data-a="sair">Sair da conta</button></div><p>Ao sair, suas favoritas e playlists continuam na conta e saem deste aparelho.</p>`
      : `<h2 id="ct-t">Suas músicas em todo aparelho</h2><p>Entre para levar favoritas, tom, playlists e o que você já cantou para o celular, o notebook e onde mais entrar.</p><p role="status">${esc(estado)}</p><div class="r"><button class="am" data-a="entrar">Entrar com Google</button><button data-a="fechar">Agora não</button></div><p>Só você vê o que é seu.</p>`;
  }
  ct.onclick = (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (e.target == ct || a == 'fechar') ct.close();
    else if (a == 'entrar') entrar();
    else if (a == 'sair') sair();
    else if (a == 'manual') location.href = 'manual.html' + (window.acesso.dono() ? '?dono' : '');
    else if (a == 'pessoas') ct.close(), window.acesso.pessoas();
  };
  const por = () => {
    document.head.append(css);
    document.body.append(ct);
    for (const b of document.querySelectorAll('[data-conta]')) {
      b.hidden = false;
      b.onclick = () => {
        nuvem().catch(() => {}); /* já deixa carregado: a janela do Google só abre se vier logo depois do toque */
        desenhar();
        ct.showModal();
      };
    }
    desenhar();
    logo(800);
  };
  document.readyState == 'loading' ? document.addEventListener('DOMContentLoaded', por) : por();
})();
