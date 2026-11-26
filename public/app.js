// app.js — registra o Service Worker e protege a navegação clínica durante atualizações automáticas.
(() => {
  "use strict";

  const INTERVALO_VERIFICACAO = 15 * 60 * 1000; // 15 minutos
  const aviso = document.getElementById("aviso-atualizacao");
  const atualizarAgora = document.getElementById("atualizar-agora");
  const atualizarDepois = document.getElementById("atualizar-depois");

  function podeRecarregarSemInterromper() {
    if (typeof window.pwaPodeRecarregar === "function") {
      return window.pwaPodeRecarregar() === true;
    }

    const camposPreenchidos = [...document.querySelectorAll("input, select, textarea")].some((el) => {
      if (el.type === "checkbox" || el.type === "radio") return el.checked;
      return Boolean(el.value && el.value.trim() !== "");
    });
    const bloqueioManual = document.querySelector('[data-pwa-ocupado="true"]');
    return !camposPreenchidos && !bloqueioManual;
  }

  if (!("serviceWorker" in navigator)) {
    return;
  }

  // Evita um reload desnecessário na PRIMEIRA instalação.
  const jaEraControlado = Boolean(navigator.serviceWorker.controller);
  let recarregando = false;

  function recarregarPagina() {
    if (recarregando) return;
    recarregando = true;
    window.location.reload();
  }

  function mostrarAtualizacaoDisponivel() {
    if (aviso) aviso.hidden = false;
  }

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!jaEraControlado || recarregando) return;

    if (podeRecarregarSemInterromper()) {
      recarregarPagina();
    } else {
      mostrarAtualizacaoDisponivel();
    }
  });

  atualizarAgora?.addEventListener("click", recarregarPagina);
  atualizarDepois?.addEventListener("click", () => {
    if (aviso) aviso.hidden = true;
  });

  window.addEventListener("load", async () => {
    try {
      const registro = await navigator.serviceWorker.register("/sw.js", {
        updateViaCache: "none"
      });

      // Remove registro legado (/service-worker.js) caso exista de versões anteriores
      try {
        const registros = await navigator.serviceWorker.getRegistrations();
        for (const reg of registros) {
          if (reg !== registro && reg.active?.scriptURL?.endsWith("/service-worker.js")) {
            await reg.unregister();
          }
        }
      } catch {
        // Ignora falhas ao limpar registro legado
      }

      async function verificarAtualizacao() {
        try {
          await registro.update();
        } catch {
          // Falha de rede não deve interromper o uso offline.
        }
      }

      // Ao abrir o app.
      await verificarAtualizacao();

      // Ao retornar ao app após deixá-lo em segundo plano.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
          void verificarAtualizacao();
        }
      });

      // Verifica periodicamente enquanto estiver aberto e visível.
      window.setInterval(() => {
        if (document.visibilityState === "visible") {
          void verificarAtualizacao();
        }
      }, INTERVALO_VERIFICACAO);
    } catch (erro) {
      console.error("Erro ao registrar o Service Worker:", erro);
    }
  });
})();
