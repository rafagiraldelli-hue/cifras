// Karaokê com vídeos, lado da TV (e do celular, quando não há TV: karaokeTV(m, enviar, {dentro: elemento})). O index.html carrega este arquivo (só no app web, com ?tv)
// quando o celular manda {modo: 'video'}. O celular manda o estado inteiro; a TV só segue
// e devolve posição, fim e erro. Tudo que chega é texto de terceiros: entra só por textContent.
(function () {
  var css = [
    "#kvt{position:fixed;top:0;right:0;bottom:0;left:0;z-index:61;background:#000;color:#f3e6cf;font-family:'Mona Sans',system-ui,sans-serif}",
    "#kvt[hidden],#kvt [hidden]{display:none!important}",
    "#kvt-p,#kvt-p iframe{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;border:0}",
    "#kvt-in{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6vw;",
    "  background:radial-gradient(60% 45% at 50% 0%,rgba(255,236,190,.18),transparent 70%),linear-gradient(180deg,#3a2a1e,#1a120c)}",
    "#kvt-in small{font-size:2.4vw;font-size:clamp(18px,2.4vw,34px);opacity:.75}",
    "#kvt-quem{font:400 7vw/1.05 'Alfa Slab One',serif;font:400 clamp(40px,7vw,110px)/1.05 'Alfa Slab One',serif;color:#ffd24a}",
    "#kvt-mus{font:700 4vw/1.15 'Mona Sans',sans-serif;font:700 clamp(26px,4vw,64px)/1.15 'Mona Sans',sans-serif}",
    "#kvt-art{font-size:2.6vw;font-size:clamp(18px,2.6vw,40px);opacity:.8}",
    "#kvt-n{font:400 10vw/1 'Alfa Slab One',serif;font:400 clamp(60px,10vw,160px)/1 'Alfa Slab One',serif;color:#ffd24a;margin-top:2vh}",
    "#kvt-px{position:absolute;top:2.5vh;right:2.5vw;max-width:34vw;padding:1.2vh 1.4vw;border-radius:14px;background:rgba(20,14,10,.78);",
    "  font-size:1.5vw;font-size:clamp(14px,1.5vw,24px);line-height:1.35;transition:opacity .6s}",
    "#kvt-px.some{opacity:0}",
    "#kvt-px b{display:block;font:400 1.4vw 'Alfa Slab One',serif;font:400 clamp(14px,1.4vw,22px) 'Alfa Slab One',serif;color:#ffd24a;margin-bottom:.4vh}",
    "#kvt-som{position:absolute;left:50%;top:8vh;transform:translateX(-50%);padding:2vh 3vw;border-radius:18px;background:#ffd24a;color:#1a120c;",
    "  font:700 2.4vw 'Mona Sans',sans-serif;font:700 clamp(20px,2.4vw,38px) 'Mona Sans',sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.5)}",
    "#kvt-msg{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:6vw;",
    "  background:linear-gradient(180deg,#3a2a1e,#1a120c);font-size:3vw;font-size:clamp(22px,3vw,46px)}",
    "#kvt-nota{position:absolute;top:0;right:0;bottom:0;left:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:4vh 6vw;",
    "  background:radial-gradient(60% 50% at 50% 30%,rgba(255,210,74,.22),transparent 70%),linear-gradient(180deg,#3a2a1e,#1a120c)}",
    "#kvt-nota small{font-size:2.4vw;font-size:clamp(16px,2.4vw,36px);opacity:.8}",
    "#kvt-nq{font:400 4.6vw/1.1 'Alfa Slab One',serif;font:400 clamp(26px,4.6vw,76px)/1.1 'Alfa Slab One',serif;color:#ffd24a}",
    "#kvt-nn{font:400 17vw/1 'Alfa Slab One',serif;font:400 clamp(64px,17vw,280px)/1 'Alfa Slab One',serif;color:#fff;font-variant-numeric:tabular-nums}",
    "#kvt-nota.fim #kvt-nn{color:#ffd24a;animation:kvtp .5s cubic-bezier(.3,1.6,.6,1)}",
    "#kvt-nr{list-style:none;margin:1vh 0 0;padding:0;font-size:2vw;font-size:clamp(14px,2vw,32px);text-align:left}",
    "#kvt-nr li{display:flex;margin-top:.8vh}",
    "#kvt-nr b{flex:none;width:3ch;margin-right:1.2vw;color:#ffd24a}",
    "/* quem vai cantar, na ordem: ao lado da apresentação e no canto do vídeo */",
    "#kvt ol.fila{list-style:none;margin:0;padding:0;text-align:left}",
    "#kvt ol.fila li{display:flex;align-items:center}",
    "#kvt ol.fila li>b{flex:none;margin:0;color:#ffd24a;font-family:'Alfa Slab One',serif;font-weight:400}",
    "#kvt ol.fila div{flex:1;min-width:0}",
    "#kvt ol.fila div *{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
    "#kvt ol.fila strong{font-weight:750}",
    "#kvt ol.fila span{opacity:.8;font-size:.76em}",
    "#kvt-ls{display:none}",
    "#kvt.cheia #kvt-in.tem{padding-left:42vw;padding-right:4vw}",
    "#kvt.cheia #kvt-in.tem #kvt-ls{display:block;position:absolute;left:3vw;top:5vh;bottom:5vh;width:35vw;margin:0;padding:3vh 2vw;border-radius:22px;background:rgba(0,0,0,.34);overflow:hidden}",
    "#kvt-ls>b{display:block;text-align:left;font:400 2.5vw/1.1 'Alfa Slab One',serif;margin-bottom:1.6vh}",
    "#kvt-ls ol.fila{font-size:2vw;line-height:1.22}",
    "#kvt-ls ol.fila li{height:9.4vh}",
    "#kvt-ls ol.fila li>b{width:3.4vw;font-size:2.4vw}",
    "#kvt-ls small{display:block;text-align:left;font-size:1.6vw}",
    "#kvt.cheia #kvt-in.tem #kvt-quem{font-size:5.4vw}",
    "#kvt.cheia #kvt-in.tem #kvt-mus{font-size:3.3vw}",
    "#kvt.cheia #kvt-in.tem #kvt-n{font-size:8vw}",
    "#kvt-px li+li{margin-top:.7vh}",
    "#kvt-px ol.fila li>b{width:1.5em;font-size:1.1em}",
    "#kvt #kvt-pxl li:nth-child(n+6),#kvt:not(.cheia) #kvt-pxl li:nth-child(n+4){display:none}",
    "#kvt #kvt-px.mini #kvt-pxl li:nth-child(n+2),#kvt #kvt-px.mini #kvt-pxl span,#kvt #kvt-px.mini #kvt-pxl li>b{display:none}",
    "#kvt-px.mini{display:flex;align-items:baseline;opacity:.85}",
    "#kvt-px.mini>b{margin:0 .6em 0 0}",
    "#kvt-in>*+*,#kvt-msg>*+*{margin-top:2vh}",
    "#kvt-nota>*+*{margin-top:1.6vh}",
    "#kvt-qr{position:absolute;right:3vw;bottom:4vh;width:15vw;width:clamp(110px,15vw,250px);padding:1vw;padding:clamp(8px,1vw,16px);background:#fff;color:#1a120c;border-radius:18px;text-align:center;",
    "  font:700 1.3vw/1.2 'Mona Sans',sans-serif;font:700 clamp(12px,1.3vw,22px)/1.2 'Mona Sans',sans-serif}",
    "#kvt-qr svg{display:block;width:100%;height:auto;margin-bottom:.6vh}",
    "@keyframes kvtp{from{transform:scale(.6)}}",
    "#kvt-msg b{font:400 5vw 'Alfa Slab One',serif;font:400 clamp(34px,5vw,80px) 'Alfa Slab One',serif;color:#ffd24a}",
    "/* letra por cima dos playbacks que não a mostram: a linha da vez enche de amarelo, a próxima embaixo */",
    "#kvt-lt{position:absolute;left:0;right:0;bottom:0;padding:6vh 4vw 5vh;text-align:center;pointer-events:none;",
    "  background:linear-gradient(transparent,rgba(0,0,0,.72) 45%)}",
    "#kvt-l1{display:inline-block;font:800 4.2vw/1.2 'Mona Sans',sans-serif;font:800 clamp(28px,4.2vw,70px)/1.2 'Mona Sans',sans-serif;color:#ffd24a;text-shadow:0 2px 6px #000}",
    "@supports (--p:0){#kvt-l1{color:transparent;text-shadow:none;background:linear-gradient(90deg,#ffd24a var(--p,0%),#fff var(--p,0%));",
    "  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 4px rgba(0,0,0,.9))}}",
    "#kvt-l2{margin-top:1vh;font:600 2.8vw/1.2 'Mona Sans',sans-serif;font:600 clamp(20px,2.8vw,46px)/1.2 'Mona Sans',sans-serif;color:#fff;opacity:.72;filter:drop-shadow(0 2px 4px #000)}",
    "@media (prefers-reduced-motion:reduce){#kvt-px{transition:none}#kvt-nota.fim #kvt-nn{animation:none}}"
  ].join("\n");
  /* TVs antigas (LG de 2016: Chrome 38): este arquivo é ES5 (var, function, sem template) e sem grid nem variável de CSS obrigatória; dev/testes confere */
  var enche = function (x, L) {
    x.textContent = '';
    for (var _i = 0, L_1 = L; _i < L_1.length; _i++) {
      var y = L_1[_i];
      x.appendChild(y);
    }
  };
  var el = function (h) {
    var d = document.createElement('div');
    d.innerHTML = h;
    return d.firstElementChild;
  };
  var raiz, P, pronto, envia, carregado = '', estado = {}, conta = 0, beat = 0, seqVisto = -1, pxT = 0, somOk = false, parado = '', op = {};
  /* guia:inicio — som no celular: a TV fica muda e segue a posição do celular */
  /* diferença entre os relógios: o menor atraso visto nas últimas mensagens (o resto é demora da rede) */
  var relogio = function (L, d) {
    L.push(d);
    if (L.length > 20)
      L.shift();
    return d - Math.min.apply(null, L);
  };
  /* o que fazer com um erro de e segundos: nada, correr um pouco (muda, ninguém ouve) ou saltar */
  var corrigir = function (e) {
    var a = Math.abs(e);
    if (a < 0.08)
      return { faz: 'nada' };
    if (a > 1.5)
      return { faz: 'salta' };
    return { faz: 'corre', rate: e > 0 ? 1.25 : 0.75, ms: Math.round((a / 0.25) * 1000) };
  };
  /* o vídeo ainda não anda: esperar, mandar tocar de novo ou pedir OK? s: estado do YouTube (1 tocando, 3 carregando) */
  var verSom = function (s, ms, livre) {
    if (s == 1)
      return 'ok';
    if (livre)
      return ms > 40000 ? 'pede' : s == 3 ? 'espera' : 'toca';
    return ms > (s == 3 ? 15000 : 3500) ? 'pede' : 'espera';
  };
  /* navegador de antes de 2018 (Chrome 65 para baixo) não bloqueia som; nos outros basta um OK ou toque por página */
  var temSom = function (ua, ativo, ok) {
    var c = /Chrom(?:e|ium)\/(\d+)/.exec(ua);
    return !!ok || (!!c && (+c[1] < 66 || !!ativo));
  };
  /* guia:fim */
  var rel = [], quieto = 0, pulo = 0, mede = false, rt = 0;
  var somLivre = function () { return temSom(navigator.userAgent, navigator.userActivation && navigator.userActivation.hasBeenActive, somOk || window.tvOk); };
  var normal = function () {
    clearTimeout(rt);
    if (P && P.getPlaybackRate && P.getPlaybackRate() != 1)
      P.setPlaybackRate(1);
  };
  var seguir = function (g) {
    if (!estado.mudo || !carregado || g.key !== chave() || !Number.isFinite(+g.pos) || !Number.isFinite(+g.em))
      return;
    var agora = Date.now(), rede = relogio(rel, agora - g.em) / 1000, s = P.getPlayerState();
    /* o celular parou (pausa, propaganda, internet): a imagem espera */
    if (!g.anda || !estado.tocando)
      return void (s == 1 && P.pauseVideo());
    var alvo = +g.pos + rede - Math.max(-1, Math.min(3, +g.atraso || 0));
    if (alvo < 0)
      return void (s == 1 && P.pauseVideo());
    if (s != 1)
      return void (s != 3 && P.playVideo());
    if (agora < quieto)
      return;
    var e = alvo - P.getCurrentTime();
    /* quanto esta TV demora para saltar: aprende com o último salto */
    if (mede)
      (mede = false), (pulo = Math.max(0, Math.min(3, pulo + e)));
    var c = corrigir(e);
    if (c.faz == 'salta') {
      normal();
      P.seekTo(alvo + pulo, true);
      mede = true;
      quieto = agora + 3500;
    }
    else if (c.faz == 'corre') {
      P.setPlaybackRate(c.rate);
      clearTimeout(rt);
      rt = setTimeout(normal, c.ms);
      quieto = agora + c.ms + 900;
    }
  };
  var manda = function (x) { return envia && envia(x); };
  var vol = function () { return (estado.vol == null ? 100 : estado.vol); };
  var chave = function () { return (estado.item ? estado.item.key : undefined); };
  var $k = function (id) { return document.getElementById(id); };
  var montar = function () {
    if (raiz)
      return;
    var folha = document.createElement('style');
    folha.textContent = css;
    document.head.appendChild(folha);
    raiz = el("<div id=\"kvt\" hidden><div id=\"kvt-p\"><div id=\"kvt-yt\"></div></div>\n<div id=\"kvt-lt\" hidden><div id=\"kvt-l1\"></div><div id=\"kvt-l2\"></div></div>\n<div id=\"kvt-px\" class=\"some\"><b>A seguir</b><ol class=\"fila\" id=\"kvt-pxl\"></ol></div>\n<div id=\"kvt-in\" hidden><small>Agora</small><div id=\"kvt-quem\"></div><div id=\"kvt-mus\"></div><div id=\"kvt-art\"></div><div id=\"kvt-n\"></div><div id=\"kvt-ls\"><b>Quem vai cantar</b><ol class=\"fila\" id=\"kvt-lsl\"></ol><small id=\"kvt-lsm\"></small></div></div>\n<div id=\"kvt-msg\" hidden><b>Karaok\u00EA</b><div id=\"kvt-msgt\"></div></div>\n<div id=\"kvt-nota\" hidden><small id=\"kvt-nt\"></small><div id=\"kvt-nq\"></div><div id=\"kvt-nn\"></div><small id=\"kvt-ns\"></small><ol id=\"kvt-nr\"></ol></div>\n<div id=\"kvt-qr\" hidden><div></div><span>Pe\u00E7a sua m\u00FAsica</span></div>\n<div id=\"kvt-som\" hidden>Aperte OK no controle da TV para ligar o som</div></div>");
    (op.dentro || document.body).appendChild(raiz);
    if (op.dentro)
      $k('kvt-som').textContent = 'Toque aqui para ligar o som';
    /* um toque ou OK no controle libera o som (regra do navegador) */
    var liberar = function () {
      /* com o som no celular, a TV continua muda */
      if (P && P.unMute && !estado.mudo) {
        somOk = true;
        P.unMute();
        P.setVolume(vol());
        if (estado.tocando)
          P.playVideo();
      }
      $k('kvt-som').hidden = true;
      /* na TV, a tela cheia vem junto; no celular, só se a pessoa pedir */
      var d = document.documentElement;
      if (op.dentro || document.fullscreenElement || document.webkitFullscreenElement)
        return;
      try {
        var r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d);
        if (r && r.catch)
          r.catch(function () { });
      }
      catch (e) { }
    };
    addEventListener('keydown', liberar, true);
    addEventListener(window.PointerEvent ? 'pointerdown' : 'mousedown', liberar, true);
    pronto = new Promise(function (ok) {
      var ant = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (ant)
          ant();
        P = new YT.Player('kvt-yt', {
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 0, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, fs: 0, iv_load_policy: 3, disablekb: 1, origin: location.origin },
          events: { onReady: function () { return ok(); }, onStateChange: mudou, onError: erro },
        });
      };
      var s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = function () { return msg('Não consegui carregar o YouTube. Confira a internet' + (op.dentro ? '.' : ' da TV.')); };
      document.head.appendChild(s);
    });
    var letra = function () {
      requestAnimationFrame(letra);
      var L = estado.item && estado.item.letra, caixa = $k('kvt-lt');
      if (!L || !carregado || !P || !P.getCurrentTime || !$k('kvt-in').hidden)
        return (caixa.hidden = true);
      var t = P.getCurrentTime() + (estado.aj || 0);
      var j = -1;
      for (var i = 0; i < L.t.length; i++)
        if (L.t[i] != null && L.t[i] <= t + 0.25)
          j = i;
      /* antes da primeira linha, mostra só a que vem; depois da última, some */
      var ultima = j == L.l.length - 1 && t - L.t[j] > 8;
      caixa.hidden = ultima || (j < 0 && L.t[0] - t > 6);
      if (caixa.hidden)
        return;
      var l1 = j < 0 ? '' : L.l[j], l2 = L.l[j + 1] || '';
      if ($k('kvt-l1').textContent != l1)
        $k('kvt-l1').textContent = l1;
      if ($k('kvt-l2').textContent != l2)
        $k('kvt-l2').textContent = l2;
      /* a linha é cantada num pedaço do tempo até a próxima: estima pelo tamanho */
      var ini = L.t[j] || 0, fim = Math.min(L.t[j + 1] == null ? ini + 5 : L.t[j + 1], ini + l1.length * 0.085 + 0.9);
      $k('kvt-l1').style.setProperty('--p', j < 0 ? '0%' : Math.max(0, Math.min(100, ((t - ini) / Math.max(0.3, fim - ini)) * 100)).toFixed(1) + '%');
    };
    requestAnimationFrame(letra);
    setInterval(verQr, 500);
    clearInterval(beat);
    beat = setInterval(function () {
      if (!P || !P.getCurrentTime || !carregado)
        return;
      var pos = P.getCurrentTime() || 0, dur = P.getDuration() || 0;
      manda({ ev: 'estado', key: chave(), pos: pos, dur: dur, tocando: P.getPlayerState() == 1, mudo: !!P.isMuted && P.isMuted(), guia: 1 });
      /* a lista aparece no começo, no fim e na pausa; no meio da música, na TV, fica só quem é o próximo */
      var tem = estado.prox && estado.prox.length, lista = pos < 12 || (dur && dur - pos < 40) || !estado.tocando;
      $k('kvt-px').classList[!tem || (!lista && !grande()) ? 'add' : 'remove']('some');
      $k('kvt-px').classList[lista ? 'remove' : 'add']('mini');
    }, 1000);
  };
  /* QR dos convidados: entre as músicas, na nota e com a fila vazia; nunca em cima do vídeo */
  var qrDe = '';
  /* na TV ou no celular em tela cheia, que é o que se espelha */
  var grande = function () { return !op.dentro || !!(document.fullscreenElement && document.fullscreenElement.contains(raiz)); };
  var verQr = function () {
    raiz.classList[grande() ? 'add' : 'remove']('cheia');
    var s = estado.sala, 
    /* no celular, só em tela cheia: é o que se espelha na TV */
    on = grande() && s && !(raiz.hidden || ($k('kvt-in').hidden && $k('kvt-msg').hidden && $k('kvt-nota').hidden));
    $k('kvt-qr').hidden = !on || qrDe != s || !$k('kvt-qr').querySelector('svg');
    $k('kvt-qr').lastElementChild.textContent = $k('kvt-nota').hidden ? 'Peça sua música' : 'Vote aqui';
    if (!on || qrDe == s)
      return;
    qrDe = s;
    var faz = function () {
      var q = qrcode(0, 'M');
      q.addData(new URL('catalogo.html?s=' + s, document.baseURI).href);
      q.make();
      $k('kvt-qr').firstElementChild.innerHTML = q.createSvgTag({ scalable: true, margin: 0 });
    };
    if (window.qrcode)
      return faz();
    var e = document.createElement('script');
    e.src = 'https://unpkg.com/qrcode-generator@1.4.4/qrcode.js';
    e.onload = faz;
    e.onerror = function () { return (qrDe = ''); };
    document.head.appendChild(e);
  };
  /* nota da galera: contagem para votar, depois o número sobe até a nota e aparece o ranking */
  var notaDita = '', notaRaf = 0;
  var verNota = function (n) {
    var fim = n.fase == 'mostra', cx = $k('kvt-nota');
    if (carregado) {
      parado = chave() + '|' + carregado;
      carregado = '';
      P.stopVideo && P.stopVideo();
    }
    clearInterval(conta);
    $k('kvt-in').hidden = $k('kvt-msg').hidden = true;
    cx.hidden = false;
    $k('kvt-nq').textContent = n.quem || n.title;
    $k('kvt-nt').textContent = fim ? 'Nota da galera' : 'Vote agora pelo celular';
    $k('kvt-ns').textContent = n.votos == 1 ? '1 voto' : n.votos + ' votos';
    if (!fim) {
      notaDita = '';
      cancelAnimationFrame(notaRaf);
      cx.classList.remove('fim');
      enche($k('kvt-nr'), []);
      $k('kvt-nn').textContent = n.seg;
      return;
    }
    var k = chave() + '|' + n.valor;
    if (notaDita == k)
      return;
    notaDita = k;
    var t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 3000;
    var sobe = function (t) {
      var p = Math.max(0, Math.min(1, (t - t0) / dur));
      $k('kvt-nn').textContent = Math.round(n.valor * (1 - Math.pow((1 - p), 3)));
      if (p < 1)
        return (notaRaf = requestAnimationFrame(sobe));
      cx.classList.add('fim');
      if (n.rank.length > 1)
        enche($k('kvt-nr'), n.rank.map(function (x) {
          var li = document.createElement('li'), b = document.createElement('b');
          b.textContent = x.nota;
          li.appendChild(b);
          li.appendChild(document.createTextNode((x.quem || 'Sem nome') + ', ' + x.title));
          return li;
        }));
    };
    notaRaf = requestAnimationFrame(sobe);
  };
  var limpaNota = function (n) {
    return n && typeof n == 'object'
      ? {
        fase: n.fase == 'mostra' ? 'mostra' : 'vota',
        quem: String(n.quem || '').slice(0, 40),
        title: String(n.title || '').slice(0, 120),
        seg: Math.max(0, Math.min(99, n.seg | 0)),
        votos: Math.max(0, n.votos | 0),
        valor: Math.max(0, Math.min(100, n.valor | 0)),
        rank: (Array.isArray(n.rank) ? n.rank : []).slice(0, 5).map(function (x) { return x || {}; }).map(function (x) { return ({ quem: String(x.quem || '').slice(0, 40), title: String(x.title || '').slice(0, 80), nota: Math.max(0, Math.min(100, x.nota | 0)) }); }),
      }
      : null;
  };
  /* só textos e números, com limite: tudo isso vem de fora */
  var limpaLetra = function (L) {
    if (!L || !Array.isArray(L.l) || !Array.isArray(L.t))
      return null;
    var l = L.l.slice(0, 400).map(function (x) { return String(x == null ? '' : x).slice(0, 200); }), t = L.t.slice(0, 400).map(function (x) { return (Number.isFinite(+x) && x !== null ? +x : null); });
    return l.length && l.length == t.length ? { l: l, t: t } : null;
  };
  var msg = function (t) {
    $k('kvt-msgt').textContent = t;
    $k('kvt-msg').hidden = false;
  };
  var mudou = function (e) {
    if (e.data == 0 && carregado) {
      var k = chave();
      parado = k + '|' + carregado;
      carregado = '';
      manda({ ev: 'fim', key: k });
    }
    if (e.data == 1)
      $k('kvt-msg').hidden = true;
  };
  var erro = function (e) {
    var k = chave(), v = carregado;
    parado = k + '|' + v;
    carregado = '';
    manda({ ev: 'erro', key: k, v: v, cod: e.data });
  };
  var proximas = function () {
    var L = estado.prox || [], cabe = 8;
    var linhas = function () {
      return L.map(function (x, i) {
        var li = document.createElement('li'), n = document.createElement('b'), d = document.createElement('div'), q = document.createElement('strong'), m = document.createElement('span');
        n.textContent = i + 1;
        q.textContent = x.quem || x.title;
        d.appendChild(q);
        if (x.quem) {
          m.textContent = x.title;
          d.appendChild(m);
        }
        li.appendChild(n);
        li.appendChild(d);
        return li;
      });
    };
    enche($k('kvt-pxl'), linhas());
    enche($k('kvt-lsl'), linhas());
    var mais = (estado.resto || 0) + Math.max(0, L.length - cabe);
    $k('kvt-lsm').textContent = mais ? 'e mais ' + mais + ' na fila' : '';
    $k('kvt-in').classList[L.length ? 'add' : 'remove']('tem');
  };
  var tocar = function (v, t0) {
    carregado = v;
    normal();
    quieto = 0;
    mede = false;
    if (estado.mudo)
      P.mute();
    P.loadVideoById({ videoId: v, startSeconds: t0 || 0 });
    P.setVolume(vol());
    if (!estado.mudo)
      comSom(v);
  };
  /* tenta com som. Vídeo demorando para carregar não é som bloqueado: só pede OK se o navegador barrou mesmo */
  var somT = 0;
  var comSom = function (v) {
    var t0 = Date.now(), cutucou = 0;
    P.unMute();
    clearInterval(somT);
    somT = setInterval(function () {
      if (carregado != v || !estado.tocando || estado.mudo)
        return clearInterval(somT);
      var ms = Date.now() - t0, faz = verSom(P.getPlayerState(), ms, somLivre());
      if (faz == 'ok') {
        clearInterval(somT);
        if (!P.isMuted || !P.isMuted())
          $k('kvt-som').hidden = true;
      }
      else if (faz == 'toca' && ms - cutucou > 4000) {
        cutucou = ms;
        P.playVideo();
      }
      else if (faz == 'pede') {
        clearInterval(somT);
        P.mute();
        P.playVideo();
        $k('kvt-som').hidden = false;
        manda({ ev: 'mudo' });
      }
    }, 500);
  };
  var intro = function (it, t0, direto) {
    clearInterval(conta);
    /* esquece o vídeo anterior: um reenvio do celular durante a contagem não reinicia a introdução */
    carregado = '';
    P.stopVideo && P.stopVideo();
    $k('kvt-quem').textContent = it.quem || 'Sua vez';
    $k('kvt-quem').hidden = false;
    $k('kvt-mus').textContent = it.title || '';
    $k('kvt-art').textContent = it.artist || '';
    $k('kvt-in').hidden = false;
    $k('kvt-msg').hidden = true;
    verQr();
    /* com fila, um pouco mais de tempo para a turma ler a ordem */
    var n = t0 || direto ? 0 : estado.prox.length ? 8 : 5;
    var passo = function () {
      if (!estado.tocando)
        return ($k('kvt-n').textContent = 'Pausado');
      $k('kvt-n').textContent = n || '';
      if (n-- > 0)
        return;
      clearInterval(conta);
      $k('kvt-in').hidden = true;
      tocar(it.v, t0);
    };
    passo();
    if (n >= 0)
      conta = setInterval(passo, 1000);
  };
  window.karaokeTV = function (m, enviar, opcoes) {
    envia = enviar;
    if (m.guia)
      return void (raiz && P && P.getPlayerState && seguir(m.guia));
    if (!raiz && opcoes)
      op = opcoes;
    montar();
    if (m.sair) {
      clearInterval(conta);
      carregado = '';
      P && P.stopVideo && P.stopVideo();
      raiz.hidden = true;
      return;
    }
    raiz.hidden = false;
    return pronto.then(function () { return aplicar(m); });
  };
  var aplicar = function (m) {
    var antes = estado;
    estado = {
      item: m.item && typeof m.item == 'object' ? { key: String(m.item.key), v: String(m.item.v || ''), title: String(m.item.title || ''), artist: String(m.item.artist || ''), quem: String(m.item.quem || ''), letra: limpaLetra(m.item.letra) } : null,
      aj: Math.max(-15, Math.min(15, +m.aj || 0)),
      prox: Array.isArray(m.prox) ? m.prox.slice(0, 8).map(function (x) { return x || {}; }).map(function (x) { return ({ title: String(x.title || ''), quem: String(x.quem || '') }); }) : [],
      resto: Math.max(0, Math.min(999, m.resto | 0)),
      tocando: !!m.tocando,
      vol: Math.max(0, Math.min(100, +m.vol || 0)),
      mudo: !!m.mudo,
      sala: /^[a-z0-9]{10}$/.test(m.sala || '') ? m.sala : '',
    };
    /* trocou de onde sai o som, com a música andando */
    if (estado.mudo) {
      P.mute();
      $k('kvt-som').hidden = true;
    }
    else if (antes.mudo) {
      normal();
      if (carregado)
        comSom(carregado);
    }
    proximas();
    P.setVolume(estado.vol);
    var nota = limpaNota(m.nota);
    if (nota && estado.item)
      return verNota(nota);
    $k('kvt-nota').hidden = true;
    if (!estado.item) {
      clearInterval(conta);
      carregado = '';
      P.stopVideo();
      $k('kvt-in').hidden = true;
      return msg(estado.prox.length ? 'Toque em Tocar no celular para seguir a fila.' : 'A fila está vazia. Escolha uma música no celular.');
    }
    /* o que já acabou ou falhou não volta a tocar com um reenvio do celular */
    var k = estado.item.key + '|' + estado.item.v;
    if (k == parado)
      return;
    var novo = !antes.item || estado.item.key != antes.item.key || estado.item.v != (carregado || (antes.item && antes.item.v)) || (!carregado && $k('kvt-in').hidden);
    if (novo) {
      /* um salto pedido antes (de outra música, ou antes de a TV recarregar) não vale para esta */
      if (m.seek)
        seqVisto = m.seek.seq;
      return intro(estado.item, +m.t0 || 0, !!m.direto);
    }
    /* mesma música: tocar, pausar, voltar */
    if (m.seek && m.seek.seq != seqVisto) {
      seqVisto = m.seek.seq;
      if (carregado && !estado.mudo)
        P.seekTo(Math.max(0, Math.min((P.getDuration() || 1e4) - 1, P.getCurrentTime() + (+m.seek.rel || 0))), true);
    }
    if (!$k('kvt-in').hidden) {
      if (estado.tocando && !antes.tocando)
        intro(estado.item, 0);
      else if (!estado.tocando)
        $k('kvt-n').textContent = 'Pausado';
      return;
    }
    if (carregado)
      estado.tocando ? !estado.mudo && P.getPlayerState() != 1 && P.playVideo() : P.getPlayerState() == 1 && P.pauseVideo();
  };
})();
