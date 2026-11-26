// sw.js — este arquivo precisa mudar em cada publicação de uma nova versão.
const VERSAO = "v1"; // NOVA PUBLICAÇÃO: mude para v2, v3, v4...
const PREFIXO_CACHE = "iscal-digital-";
const CACHE_NAME = `${PREFIXO_CACHE}${VERSAO}`;

// Arquivos locais essenciais para funcionar offline.
const ARQUIVOS_DO_APP = [
  "/",
  "/index.html",
  "/app.js",
  "/style.css",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/pwa-192x192.svg",
  "/pwa-512x512.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // A opção "reload" reduz o risco de copiar arquivos antigos do cache HTTP.
    await cache.addAll(
      ARQUIVOS_DO_APP.map((url) => new Request(url, { cache: "reload" }))
    );

    // Só ativa a versão nova depois de concluir o armazenamento dos arquivos.
    await self.skipWaiting();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();

    // Remove caches antigos deste projeto (incluindo o prefixo legado "meu-app-").
    await Promise.all(
      nomes
        .filter((nome) =>
          (nome.startsWith(PREFIXO_CACHE) && nome !== CACHE_NAME) ||
          nome.startsWith("meu-app-")
        )
        .map((nome) => caches.delete(nome))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    // HTML: tenta a rede primeiro; sem conexão, usa a versão offline.
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .catch(async () => (await caches.match("/index.html")) || Response.error())
    );
    return;
  }

  // CSS, JS, fontes e imagens: usa cache versionado e armazena novos bundles do Vite.
  event.respondWith(
    caches.match(event.request).then((resposta) => {
      if (resposta) return resposta;

      return fetch(event.request).then((networkResponse) => {
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          networkResponse.type === "basic" &&
          (
            url.pathname.startsWith("/assets/") ||
            url.pathname.endsWith(".js") ||
            url.pathname.endsWith(".css") ||
            url.pathname.endsWith(".svg") ||
            url.pathname.endsWith(".png") ||
            url.pathname.endsWith(".woff2")
          )
        ) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});
