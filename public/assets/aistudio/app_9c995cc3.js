// app.js — registra o Service Worker e protege respostas durante a atualização.
(() => {
  "use strict";

  const CHAVE_RESPOSTA = "exemplo-pwa-resposta";
  const INTERVALO_VERIFICACAO = 15 * 60 * 1000; // 15 minutos
  const estado = document.getElementById("estado-pwa");
  const aviso = document.getElementById("aviso-atualizacao");
  const atualizarAgora = document.getElementById("atualizar-agora");
  const atualizarDepois = document.getElementById("atualizar-depois");
  const limparResposta = document.getElementById("limpar-resposta");
  const respostas = [...document.querySelectorAll('input[name="resposta"]')];

  function mostrarEstado(mensagem) {
    if (estado) estado.textContent = mensagem;
  }

  // Somente a questão DEMONSTRATIVA é salva aqui. Para seu simulado real,
  // conserve o mecanismo de salvamento de respostas que ele já utiliza.
  try {
    const valorSalvo = localStorage.getItem(CHAVE_RESPOSTA);
    const respostaSalva = respostas.find((item) => item.value === valorSalvo);
    if (respostaSalva) respostaSalva.checked = true;
  } catch (erro) {
    console.warn("Não foi possível recuperar a resposta local:", erro);
  }

  respostas.forEach((item) => {
    item.addEventListener("change", () => {
      try {
        localStorage.setItem(CHAVE_RESPOSTA, item.value);
      } catch (erro) {
        console.warn("Não foi possível salvar a resposta:", erro);
      }
    });
  });

  limparResposta?.addEventListener("click", () => {
    respostas.forEach((item) => { item.checked = false; });
    try {
      localStorage.removeItem(CHAVE_RESPOSTA);
    } catch (erro) {
      console.warn("Não foi possível limpar a resposta salva:", erro);
    }
  });

  // Para o simulado real, é possível sobrescrever esta regra:
  // window.pwaPodeRecarregar = () => /* retorno true somente quando seguro */;
  function podeRecarregarSemInterromper() {
    if (typeof window.pwaPodeRecarregar === "function") {
      return window.pwaPodeRecarregar() === true;
    }

    const respostasMarcadas = document.querySelector(
      'input[type="radio"]:checked, input[type="checkbox"]:checked'
    );
    const bloqueioManual = document.querySelector('[data-pwa-ocupado="true"]');
    return !respostasMarcadas && !bloqueioManual;
  }

  if (!("serviceWorker" in navigator)) {
    mostrarEstado("Este navegador não oferece suporte a Service Workers.");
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
    mostrarEstado("Nova versão pronta. Atualize quando puder.");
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
    mostrarEstado("Atualização será exibida na próxima abertura ou recarga.");
  });

  window.addEventListener("load", async () => {
    try {
      // Deixe o sw.js no mesmo diretório do index.html.
      const registro = await navigator.serviceWorker.register("./sw.js", {
        updateViaCache: "none"
      });
      mostrarEstado("Aplicativo preparado para funcionar com cache offline.");

      async function verificarAtualizacao() {
        try {
          await registro.update();
        } catch (erro) {
          // Uma falha de rede não deve travar o aplicativo offline.
          console.info("Sem conexão para consultar atualização:", erro);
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

      // Também verifica periodicamente enquanto estiver aberto.
      window.setInterval(() => {
        if (document.visibilityState === "visible") {
          void verificarAtualizacao();
        }
      }, INTERVALO_VERIFICACAO);
    } catch (erro) {
      console.error("Erro ao registrar o Service Worker:", erro);
      mostrarEstado("Não foi possível habilitar atualizações offline neste navegador.");
    }
  });
})();
