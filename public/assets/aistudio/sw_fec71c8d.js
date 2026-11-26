// sw.js — este arquivo precisa mudar em cada publicação de uma nova versão.
const VERSAO = "v1"; // NOVA PUBLICAÇÃO: mude para v2, v3, v4...
const PREFIXO_CACHE = "exemplo-pwa-";
const CACHE_NAME = `${PREFIXO_CACHE}${VERSAO}`;

// Inclua TODOS os arquivos locais essenciais para funcionar offline.
// Se retirar arquivos do projeto, retire-os também desta lista.
const ARQUIVOS_DO_APP = [
  "./",
  "./index.html",
  "./app.js",
  "./style.css",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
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

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();

    // Não apaga caches de outros sites/projetos no mesmo domínio.
    await Promise.all(
      nomes
        .filter((nome) => nome.startsWith(PREFIXO_CACHE) && nome !== CACHE_NAME)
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
        .catch(async () => (await caches.match("./index.html")) || Response.error())
    );
    return;
  }

  // CSS, JS, imagens: arquivos pré-carregados vêm do cache versionado.
  event.respondWith(
    caches.match(event.request)
      .then((resposta) => resposta || fetch(event.request))
  );
});
