// Karaokê com vídeos, lado da TV (e do celular, quando não há TV: karaokeTV(m, enviar, {dentro: elemento})). O index.html carrega este arquivo (só no app web, com ?tv)
// quando o celular manda {modo: 'video'}. O celular manda o estado inteiro; a TV só segue
// e devolve posição, fim e erro. Tudo que chega é texto de terceiros: entra só por textContent.
(() => {
  const css = `
#kvt{position:fixed;inset:0;z-index:61;background:#000;color:#f3e6cf;font-family:'Mona Sans',system-ui,sans-serif}
#kvt[hidden],#kvt [hidden]{display:none!important}
#kvt-p,#kvt-p iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#kvt-in{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:2vh;text-align:center;padding:6vw;
  background:radial-gradient(60% 45% at 50% 0%,rgb(255 236 190/.18),transparent 70%),linear-gradient(180deg,#3a2a1e,#1a120c)}
#kvt-in small{font-size:clamp(18px,2.4vw,34px);opacity:.75}
#kvt-quem{font:400 clamp(40px,7vw,110px)/1.05 'Alfa Slab One',serif;color:#ffd24a}
#kvt-mus{font:700 clamp(26px,4vw,64px)/1.15 'Mona Sans',sans-serif}
#kvt-art{font-size:clamp(18px,2.6vw,40px);opacity:.8}
#kvt-n{font:400 clamp(60px,10vw,160px)/1 'Alfa Slab One',serif;color:#ffd24a;margin-top:2vh}
#kvt-px{position:absolute;top:2.5vh;right:2.5vw;max-width:34vw;padding:1.2vh 1.4vw;border-radius:14px;background:rgb(20 14 10/.78);
  font-size:clamp(14px,1.5vw,24px);line-height:1.35;transition:opacity .6s}
#kvt-px.some{opacity:0}
#kvt-px b{display:block;font:400 clamp(14px,1.4vw,22px) 'Alfa Slab One',serif;color:#ffd24a;margin-bottom:.4vh}
#kvt-som{position:absolute;left:50%;top:8vh;transform:translateX(-50%);padding:2vh 3vw;border-radius:18px;background:#ffd24a;color:#1a120c;
  font:700 clamp(20px,2.4vw,38px) 'Mona Sans',sans-serif;box-shadow:0 10px 40px rgb(0 0 0/.5)}
#kvt-msg{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:6vw;gap:2vh;
  background:linear-gradient(180deg,#3a2a1e,#1a120c);font-size:clamp(22px,3vw,46px)}
#kvt-msg b{font:400 clamp(34px,5vw,80px) 'Alfa Slab One',serif;color:#ffd24a}
/* letra por cima dos playbacks que não a mostram: a linha da vez enche de amarelo, a próxima embaixo */
#kvt-lt{position:absolute;left:0;right:0;bottom:0;padding:6vh 4vw 5vh;text-align:center;pointer-events:none;
  background:linear-gradient(transparent,rgb(0 0 0/.72) 45%)}
#kvt-l1{display:inline-block;font:800 clamp(28px,4.2vw,70px)/1.2 'Mona Sans',sans-serif;color:transparent;
  background:linear-gradient(90deg,#ffd24a var(--p,0%),#fff var(--p,0%));-webkit-background-clip:text;background-clip:text;
  filter:drop-shadow(0 2px 4px rgb(0 0 0/.9))}
#kvt-l2{margin-top:1vh;font:600 clamp(20px,2.8vw,46px)/1.2 'Mona Sans',sans-serif;color:#fff;opacity:.72;filter:drop-shadow(0 2px 4px #000)}
@media (prefers-reduced-motion:reduce){#kvt-px{transition:none}}`;
  const el = (h) => {
    const d = document.createElement('div');
    d.innerHTML = h;
    return d.firstElementChild;
  };
  let raiz, P, pronto, envia, carregado = '', estado = {}, conta = 0, beat = 0, seqVisto = -1, pxT = 0, somOk = false, parado = '', op = {};
  const $k = (id) => document.getElementById(id);
  const montar = () => {
    if (raiz) return;
    document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
    raiz = el(`<div id="kvt" hidden><div id="kvt-p"><div id="kvt-yt"></div></div>
<div id="kvt-lt" hidden><div id="kvt-l1"></div><div id="kvt-l2"></div></div>
<div id="kvt-px" class="some"><b>A seguir</b><div id="kvt-pxl"></div></div>
<div id="kvt-in" hidden><small>Agora</small><div id="kvt-quem"></div><div id="kvt-mus"></div><div id="kvt-art"></div><div id="kvt-n"></div></div>
<div id="kvt-msg" hidden><b>Karaokê</b><div id="kvt-msgt"></div></div>
<div id="kvt-som" hidden>Aperte OK no controle da TV para ligar o som</div></div>`);
    (op.dentro || document.body).append(raiz);
    if (op.dentro) $k('kvt-som').textContent = 'Toque aqui para ligar o som';
    /* um toque ou OK no controle libera o som (regra do navegador) */
    const liberar = () => {
      somOk = true;
      if (P?.unMute) {
        P.unMute();
        P.setVolume(estado.vol ?? 100);
        if (estado.tocando) P.playVideo();
      }
      $k('kvt-som').hidden = true;
      /* na TV, a tela cheia vem junto; no celular, só se a pessoa pedir */
      if (!op.dentro && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    };
    addEventListener('keydown', liberar, true);
    addEventListener('pointerdown', liberar, true);
    pronto = new Promise((ok) => {
      const ant = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        ant?.();
        P = new YT.Player('kvt-yt', {
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 0, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, disablekb: 1, origin: location.origin },
          events: { onReady: () => ok(), onStateChange: mudou, onError: erro },
        });
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => msg('Não consegui carregar o YouTube. Confira a internet da TV.');
      document.head.append(s);
    });
    const letra = () => {
      requestAnimationFrame(letra);
      const L = estado.item?.letra,
        caixa = $k('kvt-lt');
      if (!L || !carregado || !P?.getCurrentTime || !$k('kvt-in').hidden) return (caixa.hidden = true);
      const t = P.getCurrentTime() + (estado.aj || 0);
      let j = -1;
      for (let i = 0; i < L.t.length; i++) if (L.t[i] != null && L.t[i] <= t + 0.25) j = i;
      /* antes da primeira linha, mostra só a que vem; depois da última, some */
      const ultima = j == L.l.length - 1 && t - L.t[j] > 8;
      caixa.hidden = ultima || (j < 0 && L.t[0] - t > 6);
      if (caixa.hidden) return;
      const l1 = j < 0 ? '' : L.l[j],
        l2 = L.l[j + 1] || '';
      if ($k('kvt-l1').textContent != l1) $k('kvt-l1').textContent = l1;
      if ($k('kvt-l2').textContent != l2) $k('kvt-l2').textContent = l2;
      /* a linha é cantada num pedaço do tempo até a próxima: estima pelo tamanho */
      const ini = L.t[j] ?? 0,
        fim = Math.min(L.t[j + 1] ?? ini + 5, ini + l1.length * 0.085 + 0.9);
      $k('kvt-l1').style.setProperty('--p', j < 0 ? '0%' : Math.max(0, Math.min(100, ((t - ini) / Math.max(0.3, fim - ini)) * 100)).toFixed(1) + '%');
    };
    requestAnimationFrame(letra);
    clearInterval(beat);
    beat = setInterval(() => {
      if (!P?.getCurrentTime || !carregado) return;
      const pos = P.getCurrentTime() || 0,
        dur = P.getDuration() || 0;
      envia?.({ ev: 'estado', key: estado.item?.key, pos, dur, tocando: P.getPlayerState() == 1, mudo: P.isMuted?.() });
      /* as próximas aparecem no começo e no fim de cada música, para não cobrir a letra o tempo todo */
      const mostra = (pos < 8 || (dur && dur - pos < 30)) && estado.prox?.length;
      $k('kvt-px').classList.toggle('some', !mostra);
    }, 1000);
  };
  /* só textos e números, com limite: tudo isso vem de fora */
  const limpaLetra = (L) => {
    if (!L || !Array.isArray(L.l) || !Array.isArray(L.t)) return null;
    const l = L.l.slice(0, 400).map((x) => String(x ?? '').slice(0, 200)),
      t = L.t.slice(0, 400).map((x) => (Number.isFinite(+x) && x !== null ? +x : null));
    return l.length && l.length == t.length ? { l, t } : null;
  };
  const msg = (t) => {
    $k('kvt-msgt').textContent = t;
    $k('kvt-msg').hidden = false;
  };
  const mudou = (e) => {
    if (e.data == 0 && carregado) {
      const k = estado.item?.key;
      parado = k + '|' + carregado;
      carregado = '';
      envia?.({ ev: 'fim', key: k });
    }
    if (e.data == 1) $k('kvt-msg').hidden = true;
  };
  const erro = (e) => {
    const k = estado.item?.key,
      v = carregado;
    parado = k + '|' + v;
    carregado = '';
    envia?.({ ev: 'erro', key: k, v, cod: e.data });
  };
  const proximas = () => {
    const L = (estado.prox || []).slice(0, 3);
    $k('kvt-pxl').replaceChildren(
      ...L.map((x) => {
        const d = document.createElement('div');
        d.textContent = (x.quem ? x.quem + ': ' : '') + x.title;
        return d;
      }),
    );
  };
  /* tocar o vídeo: tenta com som; se o navegador bloquear, toca mudo e pede um OK */
  const tocar = (v, t0) => {
    carregado = v;
    P.loadVideoById({ videoId: v, startSeconds: t0 || 0 });
    P.setVolume(estado.vol ?? 100);
    if (!somOk) P.unMute();
    setTimeout(() => {
      if (carregado != v || !estado.tocando) return;
      if (P.getPlayerState() != 1) {
        P.mute();
        P.playVideo();
        $k('kvt-som').hidden = false;
        envia?.({ ev: 'mudo' });
      }
    }, 1800);
  };
  const intro = (it, t0, direto) => {
    clearInterval(conta);
    /* esquece o vídeo anterior: um reenvio do celular durante a contagem não reinicia a introdução */
    carregado = '';
    P.stopVideo?.();
    $k('kvt-quem').textContent = it.quem || 'Sua vez';
    $k('kvt-quem').hidden = false;
    $k('kvt-mus').textContent = it.title || '';
    $k('kvt-art').textContent = it.artist || '';
    $k('kvt-in').hidden = false;
    $k('kvt-msg').hidden = true;
    let n = t0 || direto ? 0 : 5;
    const passo = () => {
      if (!estado.tocando) return ($k('kvt-n').textContent = 'Pausado');
      $k('kvt-n').textContent = n || '';
      if (n-- > 0) return;
      clearInterval(conta);
      $k('kvt-in').hidden = true;
      tocar(it.v, t0);
    };
    passo();
    if (n >= 0) conta = setInterval(passo, 1000);
  };
  window.karaokeTV = async (m, enviar, opcoes) => {
    envia = enviar;
    if (!raiz && opcoes) op = opcoes;
    montar();
    if (m.sair) {
      clearInterval(conta);
      carregado = '';
      P?.stopVideo?.();
      raiz.hidden = true;
      return;
    }
    raiz.hidden = false;
    await pronto;
    const antes = estado;
    estado = {
      item: m.item && typeof m.item == 'object' ? { key: String(m.item.key), v: String(m.item.v || ''), title: String(m.item.title || ''), artist: String(m.item.artist || ''), quem: String(m.item.quem || ''), letra: limpaLetra(m.item.letra) } : null,
      aj: Math.max(-15, Math.min(15, +m.aj || 0)),
      prox: Array.isArray(m.prox) ? m.prox.slice(0, 3).map((x) => ({ title: String(x?.title || ''), quem: String(x?.quem || '') })) : [],
      tocando: !!m.tocando,
      vol: Math.max(0, Math.min(100, +m.vol || 0)),
    };
    proximas();
    P.setVolume(estado.vol);
    if (!estado.item) {
      clearInterval(conta);
      carregado = '';
      P.stopVideo();
      $k('kvt-in').hidden = true;
      return msg('A fila está vazia. Escolha uma música no celular.');
    }
    /* o que já acabou ou falhou não volta a tocar com um reenvio do celular */
    const k = estado.item.key + '|' + estado.item.v;
    if (k == parado) return;
    const novo = estado.item.key != antes.item?.key || estado.item.v != (carregado || antes.item?.v) || (!carregado && $k('kvt-in').hidden);
    if (novo) {
      /* um salto pedido antes (de outra música, ou antes de a TV recarregar) não vale para esta */
      if (m.seek) seqVisto = m.seek.seq;
      return intro(estado.item, +m.t0 || 0, !!m.direto);
    }
    /* mesma música: tocar, pausar, voltar */
    if (m.seek && m.seek.seq != seqVisto) {
      seqVisto = m.seek.seq;
      if (carregado) P.seekTo(Math.max(0, Math.min((P.getDuration() || 1e4) - 1, P.getCurrentTime() + (+m.seek.rel || 0))), true);
    }
    if (!$k('kvt-in').hidden) {
      if (estado.tocando && !antes.tocando) intro(estado.item, 0);
      else if (!estado.tocando) $k('kvt-n').textContent = 'Pausado';
      return;
    }
    if (carregado) estado.tocando ? P.getPlayerState() != 1 && P.playVideo() : P.getPlayerState() == 1 && P.pauseVideo();
  };
})();
