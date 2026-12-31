/* Caixa de sugestões (só no app web, nas cifras e no karaokê): a pessoa escreve a música que falta e envia.
   Vai para sugestoes/<id> no Firestore trancada com a chave pública daqui; só o computador do dono abre
   (dev/sugestoes.mjs, com dev/chave-sugestoes.json). Quem abre a janela: [data-sugerir] ou window.sugerir(texto). */
'use strict';
(() => {
  if (/[?&]tv\b/.test(location.search)) return;
  const N = 'oH-Fa8xRkmbjNGF4ZE3Sy9hKZMcZ2eBSuwWDRk-Zf5OvwLqfgDFq4f4jf3eTo4ZSTncLwLw5whqOSmtdvzeiVFUnaYmn5OzjbdCphWqx7FeaZx2orptmW1NM7YmL-IAo4yiuSS_5yIODUjcidE66ByHD5I_dJd3ABI5YQzTIHyUAgyBVe9IfcvNMagVfzSeyzRi4dJO-f8TUHC147WCXg-tJMLT994mUdXI7IePBdBWBvkxnaQEdRuInrojJH-l2u0XEHeTj8fF3YkM0hMFkmwlmSmYNyu4xcELj3E-ifiyw_5n1ARVDAdwVTLVCj2RWb59d1Ysa5z5VLWJfkb84VQ';
  /* sugestao:inicio */
  const MAX = 400;
  /* 2 bytes com o tamanho da chave AES trancada, a chave, iv (12) e o texto trancado; tudo em base64 */
  const fechar = async (o, n) => {
    const S = crypto.subtle,
      pub = await S.importKey('jwk', { kty: 'RSA', e: 'AQAB', alg: 'RSA-OAEP-256', n }, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']),
      aes = await S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']),
      k = new Uint8Array(await S.encrypt({ name: 'RSA-OAEP' }, pub, await S.exportKey('raw', aes))),
      iv = crypto.getRandomValues(new Uint8Array(12)),
      t = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(JSON.stringify(o)))),
      b = new Uint8Array([k.length >> 8, k.length & 255, ...k, ...iv, ...t]);
    return btoa(String.fromCharCode(...b));
  };
  /* sugestao:fim */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    onde = document.getElementById('tab-all') ? 'cifras' : 'karaoke',
    ler = () => {
      try {
        const L = JSON.parse(localStorage['cifras-sugestoes'] || '[]');
        return Array.isArray(L) ? L : [];
      } catch {
        return [];
      }
    };
  const css = document.createElement('style');
  css.textContent = `
.sug { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 52px; margin: 0 0 22px; padding: 8px 16px; border: 0; border-radius: 18px; background: light-dark(rgb(39 28 20 / 0.09), rgb(255 255 255 / 0.1)); color: inherit; font: 650 16px/1.25 'Mona Sans', system-ui, sans-serif; cursor: pointer; }
.sug svg { flex: none; width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
#sg { border: 0; border-radius: 24px; padding: 22px; width: min(460px, 92vw); max-height: 90dvh; overflow: auto; background: light-dark(#f3eee6, #261c14); color: light-dark(#271c14, #f3e6cf); font: 450 16px/1.4 'Mona Sans', system-ui, sans-serif; }
#sg::backdrop { background: rgb(0 0 0 / 0.6); }
#sg h2 { font: 400 24px/1.2 'Alfa Slab One', serif; margin: 0; }
#sg h3 { font: 700 16px/1.3 'Mona Sans', system-ui, sans-serif; margin: 20px 0 0; }
#sg p { margin: 8px 0 0; }
#sg textarea { display: block; box-sizing: border-box; width: 100%; min-height: 112px; margin-top: 14px; padding: 12px 14px; border: 2px solid currentColor; border-radius: 14px; background: transparent; color: inherit; font: 550 17px/1.4 'Mona Sans', system-ui, sans-serif; resize: vertical; }
#sg textarea::placeholder { color: inherit; opacity: 0.65; }
#sg .r { display: flex; gap: 8px; margin-top: 14px; }
#sg button { flex: 1; min-height: 50px; border: 0; border-radius: 99px; padding: 0 16px; font: 650 16px 'Mona Sans', system-ui, sans-serif; color: inherit; background: light-dark(#ddd4c5, #382a1f); cursor: pointer; }
#sg button.am { background: #ffd23f; color: #21170f; }
#sg button:disabled { opacity: 0.6; }
#sg-st:not(:empty) { padding: 12px 14px; border-radius: 12px; background: light-dark(#ddd4c5, #382a1f); font-weight: 650; }
#sg ul { list-style: none; margin: 4px 0 0; padding: 0; }
#sg li { padding: 8px 0; border-bottom: 1px solid light-dark(#cbbfac, #463629); overflow-wrap: anywhere; }
#sg :focus-visible, .sug:focus-visible { outline: 3px solid light-dark(#8a6a00, #ffd23f); outline-offset: 2px; }`;
  document.head.append(css);
  const d = document.createElement('dialog');
  d.id = 'sg';
  d.setAttribute('aria-labelledby', 'sg-t');
  d.innerHTML = `<form><h2 id="sg-t">Sugerir música</h2><p>Escreva a música e o cantor, ou cole o link de uma live ou playlist. Vai com o seu nome.</p><textarea id="sg-q" maxlength="${MAX}" aria-label="Sua sugestão" placeholder="Ex.: Boate Azul, Bruno e Marrone"></textarea><p id="sg-st" role="status"></p><div class="r"><button type="button" id="sg-x">Fechar</button><button class="am" id="sg-ok">Enviar</button></div><div id="sg-l"></div></form>`;
  const $ = (id) => d.querySelector('#' + id);
  const lista = () => {
    const L = ler();
    $('sg-l').innerHTML = L.length ? '<h3>Você já sugeriu</h3><ul>' + L.slice(0, 5).map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>' : '';
  };
  window.sugerir = (t = '') => {
    if (!d.isConnected) document.body.append(d);
    const corr = /^Correção/.test(t);
    $('sg-t').textContent = corr ? 'Pedir correção' : 'Sugerir música';
    d.querySelector('p').textContent = corr ? 'Conte o que está errado: a letra, um acorde ou o tom. Vai com o seu nome.' : 'Escreva a música e o cantor, ou cole o link de uma live ou playlist. Vai com o seu nome.';
    /* correção aberta e não escrita não sobra na próxima sugestão */
    if (t || /^Correção[^:]*:\s*$/.test($('sg-q').value)) $('sg-q').value = String(t).slice(0, MAX);
    $('sg-st').textContent = '';
    lista();
    if (!d.open) d.showModal();
    $('sg-q').focus();
  };
  /* outra parte do app manda pela mesma caixa (o tempo ensinado de uma música). 4000 é o limite das regras do banco */
  const enviar = async (m) => {
    const C = await window.acesso.nuvem(),
      u = await C.quem(),
      d = await fechar({ m, onde, nome: String(u?.displayName || u?.nome || '').slice(0, 60) }, N);
    if (d.length > 4000) throw new Error('grande demais');
    await C.sugerir(d);
  };
  window.enviarSugestao = enviar;
  let indo = false;
  d.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const m = $('sg-q').value.trim();
    if (!m) return $('sg-q').focus();
    if (indo) return;
    indo = $('sg-ok').disabled = true;
    $('sg-st').textContent = 'Enviando…';
    try {
      await enviar(m);
      try {
        localStorage['cifras-sugestoes'] = JSON.stringify([m, ...ler().filter((x) => x != m)].slice(0, 20));
      } catch {}
      $('sg-q').value = '';
      $('sg-st').textContent = 'Recebido! Quando entrar no app, é só buscar.';
      lista();
    } catch {
      $('sg-st').textContent = 'Não consegui enviar. Confira a internet e tente de novo.';
    }
    indo = $('sg-ok').disabled = false;
  };
  /* com chaves: devolver false aqui cancelaria o Enviar */
  d.onclick = (e) => {
    if (e.target == d || e.target.id == 'sg-x') d.close();
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-sugerir]');
    if (b) window.sugerir(b.dataset.sugerir);
  });
})();
