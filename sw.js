// Guarda o app para abrir sem internet. Os arquivos do app vêm da rede primeiro,
// para a música nova aparecer ao reabrir; fontes e ícones vêm do que já foi guardado.
const CACHE = 'cifras-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'ponte.js', 'cifras.json', 'manifest.webmanifest', 'icone-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x != CACHE).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method != 'GET' || !/^https?:/.test(r.url)) return;
  const meu = new URL(r.url).origin == location.origin;
  const guarda = (res) => {
    if (res.ok) {
      const c = res.clone();
      caches.open(CACHE).then((x) => x.put(r, c));
    }
    return res;
  };
  e.respondWith(
    meu
      ? /* com sinal fraco, espera a rede só 3,5 s e abre pelo que já está guardado */
        Promise.race([
          fetch(r).then(guarda),
          /* sem nada guardado (primeira visita), continua esperando a rede */
          new Promise((ok) => setTimeout(() => caches.match(r, { ignoreSearch: true }).then((x) => x && ok(x)), 3500)),
        ])
          .catch(() => caches.match(r, { ignoreSearch: true }).then((x) => x || (r.mode == 'navigate' ? caches.match('./') : Response.error())))
      : caches.match(r).then((x) => x || fetch(r).then(guarda)),
  );
});
