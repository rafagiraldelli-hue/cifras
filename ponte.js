// Ponte do app web: faz o papel do window.claude do artifact.
// As cifras e as playlists vêm trancadas em cifras.bin, que só o Claude Code muda; quem abre é o acesso.js.
// Favoritos, tom, capotraste e playlists mexidas aqui ficam neste aparelho.
(() => {
  const LOCAL = 'cifras-web',
    U = 'data/users/eu',
    PL = U + '/lists/playlists';
  const lerL = () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL)) || {};
    } catch {
      return {};
    }
  };
  let banco = null;
  const carregar = window.acesso
    .conteudo()
    .then((d) => {
      if (!d || typeof d.songs != 'object' || typeof d.playlists != 'object') throw new Error('cifras estranhas');
      banco = d;
    });
  const docs = (col, daConta) => {
    const L = lerL();
    let par;
    if (col == 'songs') par = Object.entries(banco.songs);
    else if (col == PL) {
      /* a playlist mexida no aparelho vale a versão daqui, até o Claude Code mudar essa playlist no
         cifras.json: aí a do arquivo ganha. _base guarda como ela estava no arquivo na hora da mudança */
      const m = { ...banco.playlists };
      for (const [k, v] of Object.entries(L))
        if (k.startsWith(PL + '/') && v && typeof v == 'object') {
          const id = k.slice(PL.length + 1);
          if (v._base !== base(id)) continue;
          if (v.apagada) delete m[id];
          else m[id] = { name: v.name, songs: v.songs, t: v.t };
        }
      par = Object.entries(m);
    } else
      par = Object.entries(L)
        .filter(([k, v]) => v && k.startsWith(col + '/') && !k.slice(col.length + 1).includes('/'))
        .map(([k, v]) => [k.slice(col.length + 1), v]);
    return {
      metadata: { fromCache: false, daConta: !!daConta },
      docs: par.map(([id, d]) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(d)) })),
    };
  };
  const base = (id) => JSON.stringify(banco.playlists[id] || null);
  const ouvintes = [];
  const gravar = async (p, d) => {
    if (!p.startsWith(U + '/')) throw new Error('O app web não grava cifras: faça um pedido.');
    const L = lerL();
    const pl = p.startsWith(PL + '/') ? base(p.slice(PL.length + 1)) : null;
    if (pl != null) L[p] = d !== undefined ? { ...d, _base: pl } : { apagada: true, _base: pl };
    else if (d !== undefined) L[p] = d;
    else delete L[p];
    localStorage.setItem(LOCAL, JSON.stringify(L));
    /* só avisa quem lê o que mudou: ajuste de música não redesenha a lista de cifras */
    const col = p.slice(0, p.lastIndexOf('/'));
    for (const [c, f] of ouvintes) if (c == col) setTimeout(() => f(docs(c)));
  };
  const db = {
    doc: (p) => ({ set: (d) => gravar(p, d), delete: () => gravar(p) }),
    collection: (c) => ({
      onSnapshot: (f, erro) => {
        carregar.then(
          () => {
            ouvintes.push([c, f]);
            f(docs(c));
          },
          (e) => erro && erro(e),
        );
        return () => {};
      },
    }),
  };
  /* a conta (conta.js) trouxe coisas de outro aparelho: quem lê os dados da pessoa lê de novo */
  window.cifrasPonte = { avisar: () => banco && ouvintes.forEach(([c, f]) => c != 'songs' && f(docs(c, true))) };
  /* veio pronta no app (e não criada pela pessoa) */
  window.plPronta = (id) => !!banco?.playlists[id];
  window.claude = { web: true, use: async (n) => (n == 'db' ? db : n == 'user' ? { id: async () => 'eu' } : null) };
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
