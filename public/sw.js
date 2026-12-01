// sw.js — garante funcionamento completo no modo off-line e atualizações seguras.
const VERSAO = "v1"; // NOVA PUBLICAÇÃO: mude para v2, v3, v4...
const BUILD_HASH = "dev"; // preenchido automaticamente no build de produção
const PREFIXO_CACHE = "iscal-digital-";
const CACHE_NAME = `${PREFIXO_CACHE}${VERSAO}-${BUILD_HASH}`;
const FONT_CACHE_NAME = "iscal-digital-fonts-v1";
const BUILD_ASSETS = []; // preenchido automaticamente no build de produção

// Arquivos locais essenciais para funcionar off-line desde o primeiro acesso.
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

const TODOS_ARQUIVOS = Array.from(new Set([...ARQUIVOS_DO_APP, ...BUILD_ASSETS]));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // A opção "reload" reduz o risco de copiar arquivos antigos do cache HTTP.
    await cache.addAll(
      TODOS_ARQUIVOS.map((url) => new Request(url, { cache: "reload" }))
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

    // Remove caches antigos deste projeto (preservando o cache atual e o cache de fontes).
    await Promise.all(
      nomes
        .filter((nome) =>
          (nome.startsWith(PREFIXO_CACHE) && nome !== CACHE_NAME && nome !== FONT_CACHE_NAME) ||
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

  // Cache de fontes para manter a tipografia disponível off-line sem bloquear o carregamento.
  if (url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONT_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        try {
          const response = await fetch(event.request);
          if (response && (response.status === 200 || response.type === "opaque")) {
            cache.put(event.request, response.clone());
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const fallbackOffline = async () => {
        const cache = await caches.open(CACHE_NAME);
        return (
          (await cache.match("/index.html")) ||
          (await cache.match("/")) ||
          (await caches.match("/index.html")) ||
          (await caches.match("/")) ||
          Response.error()
        );
      };

      // Sem internet: entrega a versão em cache imediatamente sem esperar timeout de rede.
      if (typeof self.navigator !== "undefined" && self.navigator.onLine === false) {
        return fallbackOffline();
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const networkResponse = await fetch(event.request, {
          cache: "no-store",
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put("/index.html", networkResponse.clone());
          return networkResponse;
        }

        return fallbackOffline();
      } catch {
        clearTimeout(timeoutId);
        return fallbackOffline();
      }
    })());
    return;
  }

  // CSS, JS, ícones e manifesto: cache-first com salvamento dinâmico de recursos extras.
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((resposta) => {
      if (resposta) return resposta;

      return fetch(event.request)
        .then((networkResponse) => {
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
              url.pathname.endsWith(".woff2") ||
              url.pathname.endsWith(".webmanifest") ||
              url.pathname.endsWith(".json")
            )
          ) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then((res) => res || Response.error()));
    })
  );
});
