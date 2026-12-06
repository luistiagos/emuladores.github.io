(function () {
  "use strict";

  var ASSET_VER = window.__PS2_GUIDE_VER || "20261206-185500";
  var DOWNLOAD_URL = "https://versions.digitalstoregames.com/PS2Companion/ps2companion.exe";
  var CATALOG_URL = "https://digitalmemberarea.digitalstoregames.com/acesso/ps2";

  var VIDEOS = {
    pcCompleto: {
      src: "videos/tutorial-ps2-companion-opl.mp4",
      poster: "videos/tutorial-ps2-companion-opl.jpg",
      header: "Tutorial completo: PC (PS2 Companion) + PlayStation 2 (OPL)",
      duration: "4:05 min",
      aria: "Reproduzir vídeo: Tutorial completo no computador com PS2 Companion e PlayStation 2 via OPL",
      alt: "Miniatura do vídeo Tutorial completo PS2 Companion no PC e PlayStation 2 via OPL"
    },
    celCompleto: {
      src: "videos/tutorial-ps2-celular-otg-opl.mp4",
      poster: "videos/tutorial-ps2-celular-otg-opl.jpg",
      header: "Tutorial completo: Celular Android (OTG) + PlayStation 2 (OPL)",
      duration: "5:08 min",
      aria: "Reproduzir vídeo: Tutorial completo pelo celular Android com cabo OTG e PlayStation 2 via OPL",
      alt: "Miniatura do vídeo Tutorial completo pelo celular Android com ZArchiver, OTG e OPL"
    }
  };

  var FLOWS = {
    pc: {
      id: "pc",
      isMobile: false,
      label: "Pelo Computador (PS2 Companion) · PlayStation 2 OPL",
      chips: ["PlayStation 2 (OPL)", "Pelo Computador (Windows)"],
      badge: "Seu Guia · Pelo Computador (Windows)",
      title: "Preparar o pendrive, colocar jogos e jogar no PS2 pelo OPL",
      sub: "Siga os passos abaixo na ordem. Primeiro baixe o PS2 Companion no computador, depois assista ao vídeo passo a passo.",
      requirements: [
        "Um <strong>computador ou notebook com Windows</strong>",
        "Um <strong>pendrive</strong> (8 GB, 16 GB, 32 GB ou maior)",
        "PlayStation 2 que abra o <strong>OPL</strong> (pelo Memory Card ou segurando <strong>R1</strong> ao ligar)"
      ],
      downloadType: "companion",
      setupTitle: "Preparar o pendrive, baixar jogos e rodar no PS2",
      setupDesc: "Mostra tudo do zero sem complicação: preparar o pendrive no PC, escolher jogos coloridos para sua TV, ejetar com segurança, plugar na USB da frente do PS2 e abrir no OPL.",
      setupVideo: VIDEOS.pcCompleto,
      showCatalogBtnAfterSetup: false,
      setupAlert: {
        type: "success",
        title: "Cuidados importantes para nunca dar erro",
        text: "Sempre <strong>ejete o pendrive perto do relógio do Windows</strong> antes de puxar do PC. No PlayStation 2, encaixe na <strong>entrada USB da frente</strong> com o console desligado."
      },
      helpItems: [
        {
          q: "A lista do OPL abriu vazia na primeira vez?",
          a: "Fique tranquilo, isso é normal na primeira vez! Se já abriu na lista vazia, aperte <strong>START</strong> no controle para abrir o menu. Depois vá em <strong>Settings → USB Device Start Mode: Auto → Default Menu: USB Games → OK → Save Changes</strong> e aperte <strong>Bolinha (○)</strong>. Mostramos cada passo destacado no vídeo acima."
        },
        {
          q: "Como adicionar mais jogos no pendrive depois?",
          a: "Basta plugar o pendrive novamente no computador, abrir o <strong>PS2 Companion</strong>, baixar novos jogos pelo Catálogo (sem precisar formatar de novo!) e ejetar com segurança antes de tirar."
        },
        {
          q: "O jogo abriu em preto e branco na TV?",
          a: "No catálogo do PS2 Companion, escolha sempre uma versão em <strong>Português</strong> ou <strong>Americana</strong> (que já ficam marcadas em verde no topo da lista) para rodar colorido na sua TV."
        }
      ],
      altTip: {
        title: "Não está no computador agora?",
        text: "Também dá para baixar os jogos e copiar para o pendrive usando apenas um celular Android com cabo OTG.",
        btnLabel: "Ver guia completo pelo Celular Android (OTG) →",
        targetFlow: "celular"
      }
    },
    celular: {
      id: "celular",
      isMobile: true,
      label: "Pelo Celular Android (Cabo OTG) · PlayStation 2 OPL",
      chips: ["PlayStation 2 (OPL)", "Pelo Celular (Sem PC)", "Cabo OTG"],
      badge: "Seu Guia · Pelo Celular Android (Sem PC)",
      title: "Baixar jogos no celular, passar no cabo OTG e jogar no PS2",
      sub: "Você não precisa de computador: baixe seus jogos direto na nossa Área de Jogos, extraia no ZArchiver, copie para o pendrive pelo cabo OTG e jogue na TV pelo OPL.",
      requirements: [
        "Um <strong>celular Android</strong> com espaço livre e o app gratuito <strong>ZArchiver</strong> (mostramos como instalar no vídeo)",
        "Um <strong>adaptador / cabo OTG</strong> para encaixar o pendrive na entrada de carregador do celular",
        "Um <strong>pendrive</strong> (8 GB, 16 GB ou 32 GB) e PlayStation 2 que abra o <strong>OPL</strong>"
      ],
      downloadType: "catalog-only",
      setupTitle: "Passo a passo completo pelo celular + PlayStation 2",
      setupDesc: "Assista ao vídeo abaixo e use o botão verde logo embaixo dele para acessar nossa Área de Jogos de PS2 e baixar seus títulos favoritos.",
      setupVideo: VIDEOS.celCompleto,
      showCatalogBtnAfterSetup: true,
      setupAlert: {
        type: "warn",
        title: "Regras de ouro pelo celular (OTG)",
        text: "Copie sempre o arquivo amarelinho de disco (<strong>.iso</strong>) — nunca o arquivo fechado (.zip/.7z). Coloque jogos acima de 700 MB na pasta <strong>DVD</strong> (e bem leves na pasta <strong>CD</strong>). Antes de puxar o cabo OTG, puxe a barra do topo do celular e toque em <strong>Ejetar</strong>."
      },
      helpItems: [
        {
          q: "Conectei o cabo OTG e o pendrive não apareceu no celular?",
          a: "Em alguns celulares (como Xiaomi, Realme e Oppo), basta abrir as <strong>Configurações</strong> do aparelho, procurar por <strong>Conexão OTG</strong> e ativar essa opção."
        },
        {
          q: "A pasta DVD não existe no meu pendrive?",
          a: "Dentro do pendrive no ZArchiver, toque no botão <strong>⊕</strong> lá em cima, escolha <strong>Nova pasta</strong> e crie com o nome <strong>DVD</strong> (tudo em letra maiúscula). Para jogos menores que 700 MB, crie a pasta <strong>CD</strong>."
        },
        {
          q: "A lista do OPL no PlayStation 2 abriu vazia na primeira vez?",
          a: "Aperte <strong>START</strong> no controle (se já estiver na lista vazia), entre em <strong>Settings</strong>, mude <strong>USB Device Start Mode</strong> para <strong>Auto</strong>, escolha <strong>USB Games</strong> em Default Menu, aperte <strong>OK</strong>, clique em <strong>Save Changes</strong> e aperte <strong>Bolinha (○)</strong>."
        }
      ],
      altTip: {
        title: "Tem um computador ou notebook Windows por perto?",
        text: "Pelo computador com o programa PS2 Companion você prepara o pendrive e baixa jogos com capa automaticamente, ainda mais rápido.",
        btnLabel: "Ver guia completo pelo Computador (PS2 Companion) →",
        targetFlow: "pc"
      }
    }
  };

  var state = {
    step: "start",
    resultId: null
  };

  function withVer(url) {
    if (!url || url.indexOf("v=") !== -1) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "v=" + encodeURIComponent(ASSET_VER);
  }

  function renderVideoCard(vid, eager) {
    return (
      '<div class="video-card">' +
        '<div class="video-header">' +
          "<span>" + vid.header + "</span>" +
          '<span class="video-time">' + vid.duration + "</span>" +
        "</div>" +
        '<div class="video-stage">' +
          '<button type="button" class="video-poster"' +
            ' data-video-src="' + vid.src + '"' +
            ' data-video-poster="' + vid.poster + '"' +
            ' aria-label="' + vid.aria + '">' +
            '<img src="' + withVer(vid.poster) + '" alt="' + vid.alt + '"' + (eager ? "" : ' loading="lazy"') + ">" +
            '<div class="video-play-overlay">' +
              '<div class="video-play-circle">&#9654;</div>' +
              '<span class="video-play-label">Tocar vídeo (' + vid.duration + ")</span>" +
            "</div>" +
          "</button>" +
        "</div>" +
      "</div>"
    );
  }

  function renderCatalogCta() {
    return (
      '<div class="catalog-cta" style="margin-top:14px;">' +
        '<a class="btn" href="' + CATALOG_URL + '" target="_blank" rel="noopener">' +
          "&#127918; Acessar Área de Jogos PS2 (Baixar Jogos)" +
        "</a>" +
        '<p class="download-meta">Abre nossa Área do Cliente oficial para escolher e baixar seus jogos de PlayStation 2 direto no celular.</p>' +
      "</div>"
    );
  }

  function renderDownloadSection(downloadType) {
    if (downloadType !== "companion") {
      return "";
    }
    return (
      '<section id="download-ps2-companion" class="video-section" aria-labelledby="titulo-download">' +
        '<span class="video-step-pill">1º Passo · Programa no PC</span>' +
        '<h2 id="titulo-download" class="video-section-title">Baixar o PS2 Companion</h2>' +
        '<p class="video-section-desc">Primeiro, baixe o programa <strong>PS2 Companion</strong> no seu computador Windows. Ele abre direto na hora — basta dar dois cliques, sem precisar instalar nada.</p>' +
        '<a class="btn" href="' + DOWNLOAD_URL + '" target="_blank" rel="noopener">' +
          "&#11015; Baixar PS2 Companion (ps2companion.exe)" +
        "</a>" +
        '<p class="download-meta">Versão oficial para Windows · Após baixar, dê 2 cliques no arquivo e siga o vídeo abaixo.</p>' +
      "</section>"
    );
  }

  function renderStart() {
    return (
      '<span class="stage-badge">1º Passo · Computador ou Celular</span>' +
      '<h1 class="stage-title">Como você vai colocar os jogos no pendrive do PS2?</h1>' +
      '<p class="stage-sub">Escolha abaixo se você tem um computador Windows ou se prefere fazer tudo direto pelo celular Android com cabo OTG.</p>' +
      '<div class="pc-inline-note" role="note">' +
        "<strong>Os dois jeitos funcionam no OPL:</strong> tanto pelo computador quanto pelo celular, no final o vídeo também ensina passo a passo como abrir e configurar o <strong>OPL na TV</strong> do seu PlayStation 2." +
      "</div>" +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="pc">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Tenho computador ou notebook Windows</span>' +
            '<span class="choice-pill">Mais fácil · Recomendado</span>' +
          "</div>" +
          '<span class="choice-desc">Você usa o programa <strong>PS2 Companion</strong> no PC, que prepara o pendrive, baixa e instala os jogos com capa automaticamente.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="celular">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Não tenho computador — fazer tudo pelo celular Android</span>' +
            '<span class="choice-pill choice-pill-muted">Sem PC (OTG)</span>' +
          "</div>" +
          '<span class="choice-desc">Você baixa os jogos direto na nossa <strong>Área de Jogos</strong> pelo celular, extrai no ZArchiver e passa para o pendrive com um <strong>cabo OTG</strong>.</span>' +
        "</button>" +
      "</div>" +
      '<div class="help-card">' +
        '<details class="details-help">' +
          "<summary>O que meu PlayStation 2 precisa para rodar jogos pelo pendrive?</summary>" +
          "<p>Seu PlayStation 2 precisa abrir o programa dos jogos chamado <strong>OPL (Open PS2 Loader)</strong> — seja pelo <strong>Memory Card</strong> com menu na tela ou segurando o botão <strong>R1</strong> ao ligar (em consoles com chip). No vídeo mostramos como abrir e configurar na TV!</p>" +
        "</details>" +
      "</div>"
    );
  }

  function renderResult(flowId) {
    var flow = FLOWS[flowId];
    if (!flow) return renderStart();

    var reqItems = flow.requirements.map(function (item) {
      return "<li>" + item + "</li>";
    }).join("");

    var downloadHtml = renderDownloadSection(flow.downloadType);
    var setupBadgeNum = flow.downloadType === "companion" ? "2º Passo" : "1º Passo";

    var setupAlertHtml = flow.setupAlert
      ? '<div class="alert alert-' + flow.setupAlert.type + '" role="note">' +
          "<strong>" + flow.setupAlert.title + "</strong>" +
          flow.setupAlert.text +
        "</div>"
      : "";

    var helpHtml = flow.helpItems && flow.helpItems.length
      ? '<div class="help-card">' +
          flow.helpItems.map(function (h) {
            return (
              '<details class="details-help">' +
                "<summary>" + h.q + "</summary>" +
                "<p>" + h.a + "</p>" +
              "</details>"
            );
          }).join("") +
        "</div>"
      : "";

    var altTipHtml = flow.altTip
      ? '<div class="alert alert-info" role="note">' +
          "<strong>" + flow.altTip.title + "</strong>" +
          flow.altTip.text +
          '<div><button type="button" class="tip-action-btn" data-action="result" data-flow="' + flow.altTip.targetFlow + '">' + flow.altTip.btnLabel + "</button></div>" +
        "</div>"
      : "";

    return (
      '<span class="stage-badge">' + flow.badge + "</span>" +
      '<h1 class="stage-title">' + flow.title + "</h1>" +
      '<p class="stage-sub">' + flow.sub + "</p>" +

      '<div class="alert alert-info req-box" role="note">' +
        "<strong>O que você precisa antes de começar</strong>" +
        '<ul class="req-list">' + reqItems + "</ul>" +
      "</div>" +

      downloadHtml +
      (downloadHtml ? '<hr class="section-divider">' : "") +

      '<section id="video-principal" class="video-section video-section-highlight" aria-labelledby="titulo-video-1">' +
        '<span class="video-step-pill video-step-pill-primary">' + setupBadgeNum + " · Comece por aqui</span>" +
        '<h2 id="titulo-video-1" class="video-section-title">' + flow.setupTitle + "</h2>" +
        '<p class="video-section-desc">' + flow.setupDesc + "</p>" +
        renderVideoCard(flow.setupVideo, true) +
        (flow.showCatalogBtnAfterSetup ? renderCatalogCta() : "") +
        setupAlertHtml +
      "</section>" +

      helpHtml +
      altTipHtml +

      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Escolher outro método (PC ou Celular)</button>' +
      "</div>"
    );
  }

  function getProgressInfo() {
    if (state.step === "start") {
      return { label: "Passo 1 de 2 · Escolher PC ou Celular", pct: 50 };
    }
    return { label: "Guia pronto · Siga o vídeo abaixo", pct: 100 };
  }

  function getChips() {
    if (state.step === "result" && FLOWS[state.resultId]) {
      return FLOWS[state.resultId].chips;
    }
    return [];
  }

  function syncUrl(push) {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    try {
      var url = new URL(window.location.href);
      if (state.step === "result" && state.resultId) {
        url.searchParams.set("fluxo", state.resultId);
      } else {
        url.searchParams.delete("fluxo");
      }
      var snapshot = {
        step: state.step,
        resultId: state.resultId
      };
      if (push) {
        window.history.pushState(snapshot, "", url.toString());
      } else {
        window.history.replaceState(snapshot, "", url.toString());
      }
    } catch (e) {
      // file:// or restricted environments — safely ignore URL mutation
    }
  }

  function bindVideoPosters(container) {
    container.querySelectorAll(".video-poster").forEach(function (poster) {
      poster.addEventListener("click", function () {
        document.querySelectorAll(".video-stage video").forEach(function (other) {
          if (!other.paused) other.pause();
        });
        var v = document.createElement("video");
        v.src = withVer(poster.getAttribute("data-video-src"));
        v.poster = withVer(poster.getAttribute("data-video-poster"));
        v.controls = true;
        v.autoplay = true;
        v.playsInline = true;
        v.preload = "metadata";
        var stageEl = poster.parentElement;
        if (!stageEl) return;
        stageEl.innerHTML = "";
        stageEl.appendChild(v);
      });
    });
  }

  function render(opts) {
    opts = opts || {};
    var stage = document.getElementById("stage");
    var resetBtn = document.getElementById("btn-reset");
    var progressLabel = document.getElementById("progress-label");
    var progressPct = document.getElementById("progress-pct");
    var progressFill = document.getElementById("progress-fill");
    var chipsBox = document.getElementById("profile-chips");
    var whatsappNote = document.getElementById("whatsapp-note");

    if (!stage) return;

    var html = state.step === "result" ? renderResult(state.resultId) : renderStart();
    stage.innerHTML = html;
    bindVideoPosters(stage);

    if (resetBtn) {
      resetBtn.style.display = state.step === "start" ? "none" : "inline-block";
    }

    var prog = getProgressInfo();
    if (progressLabel) progressLabel.textContent = prog.label;
    if (progressPct) progressPct.textContent = prog.pct + "%";
    if (progressFill) progressFill.style.width = prog.pct + "%";

    if (chipsBox) {
      var chips = getChips();
      if (chips.length > 0) {
        chipsBox.style.display = "flex";
        chipsBox.innerHTML = chips.map(function (c, i) {
          var cls = i === chips.length - 1 && state.step === "result" ? "chip chip-accent" : "chip";
          return '<span class="' + cls + '">' + c + "</span>";
        }).join("");
      } else {
        chipsBox.style.display = "none";
        chipsBox.innerHTML = "";
      }
    }

    if (whatsappNote) {
      if (state.step === "result" && FLOWS[state.resultId]) {
        whatsappNote.textContent =
          "Ficou com alguma dúvida? Mande uma mensagem no nosso WhatsApp informando o fluxo \"" +
          FLOWS[state.resultId].label +
          "\" e o minuto do vídeo onde parou.";
      } else {
        whatsappNote.textContent =
          "Ficou com alguma dúvida em alguma tela? Tire uma foto da TV ou print do computador/celular e mande no nosso WhatsApp.";
      }
    }

    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function navigateToStep(step, push) {
    state.step = step;
    state.resultId = null;
    syncUrl(push !== false);
    render();
  }

  function navigateToResult(flowId, push) {
    if (!FLOWS[flowId]) {
      navigateToStep("start", push);
      return;
    }
    state.step = "result";
    state.resultId = flowId;
    syncUrl(push !== false);
    render();
  }

  function init() {
    var stage = document.getElementById("stage");
    var resetBtn = document.getElementById("btn-reset");

    if (stage) {
      stage.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-action]");
        if (!btn) return;
        var action = btn.getAttribute("data-action");
        if (action === "go") {
          navigateToStep(btn.getAttribute("data-step"), true);
        } else if (action === "result") {
          navigateToResult(btn.getAttribute("data-flow"), true);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        navigateToStep("start", true);
      });
    }

    if (window.__ps2PopHandler) {
      window.removeEventListener("popstate", window.__ps2PopHandler);
    }
    window.__ps2PopHandler = function (ev) {
      if (ev.state && ev.state.step) {
        state.step = ev.state.step;
        state.resultId = ev.state.resultId || null;
        render({ skipScroll: true });
      } else {
        var params = new URLSearchParams(window.location.search);
        var fluxo = params.get("fluxo");
        if (fluxo && FLOWS[fluxo]) {
          state.step = "result";
          state.resultId = fluxo;
        } else {
          state.step = "start";
          state.resultId = null;
        }
        render({ skipScroll: true });
      }
    };
    window.addEventListener("popstate", window.__ps2PopHandler);

    var initialFlow = null;
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("fluxo");
      if (q && FLOWS[q]) initialFlow = q;
    } catch (e) {
      initialFlow = null;
    }

    if (initialFlow) {
      state.step = "result";
      state.resultId = initialFlow;
    } else {
      state.step = "start";
      state.resultId = null;
    }

    syncUrl(false);
    render({ skipScroll: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
