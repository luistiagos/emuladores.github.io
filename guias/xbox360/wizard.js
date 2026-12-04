(function () {
  "use strict";

  var ASSET_VER = window.__XBOX360_GUIDE_VER || "20261204-014900";
  var DOWNLOAD_URL = "https://versions.digitalstoregames.com/xboxcompanion.exe";

  var VIDEOS = {
    identificar: {
      src: "videos/tutorial-xbox360-identificar-desbloqueio.mp4",
      poster: "videos/tutorial-xbox360-identificar-desbloqueio.jpg",
      header: "Descubra em 1 minuto: Bloqueado, LT ou RGH",
      duration: "1:12 min",
      aria: "Reproduzir vídeo: Como descobrir se o Xbox 360 é Bloqueado, LT ou RGH",
      alt: "Miniatura do vídeo Como descobrir se o Xbox 360 é Bloqueado, LT ou RGH"
    },
    ltPendrive: {
      src: "videos/tutorialxboxcompanion_pendrivehd.mp4",
      poster: "videos/tutorialxboxcompanion_pendrivehd.jpg",
      header: "Tutorial completo: preparo do pendrive/HD e jogos",
      duration: "4:16 min",
      aria: "Reproduzir vídeo: Preparar Pendrive/HD e Instalar Jogos no Xbox 360 Bloqueado ou LT",
      alt: "Miniatura do vídeo Preparar Pendrive/HD e Instalar Jogos no Xbox 360 Bloqueado ou LT"
    },
    ltFtp: {
      src: "videos/tutorial-xbox360-companion-pendrive-aurora-ftp.mp4",
      poster: "videos/tutorial-xbox360-companion-pendrive-aurora-ftp.jpg",
      header: "Tutorial completo: pendrive (Aurora) + enviar jogos pela rede",
      duration: "3:39 min",
      aria: "Reproduzir vídeo: Preparar pendrive com Aurora e enviar jogos via FTP no Xbox 360 Bloqueado ou LT",
      alt: "Miniatura do vídeo Preparar pendrive com Aurora e enviar jogos via FTP"
    },
    rghPendrive: {
      src: "videos/tutorial-xbox360-companion-completo-rgh.mp4",
      poster: "videos/tutorial-xbox360-companion-completo-rgh.jpg",
      header: "Tutorial completo: preparar pendrive/HD para RGH e gravar jogos",
      duration: "2:25 min",
      aria: "Reproduzir vídeo: Preparar Pendrive/HD e Instalar Jogos no Xbox 360 RGH",
      alt: "Miniatura do vídeo Preparar Pendrive/HD e Instalar Jogos no Xbox 360 RGH"
    },
    rghFtp: {
      src: "videos/tutorial-xbox360-companion-ftp-completo.mp4",
      poster: "videos/tutorial-xbox360-companion-ftp-completo.jpg",
      header: "Tutorial completo: enviar jogos do PC pela rede (sem pendrive)",
      duration: "2:27 min",
      aria: "Reproduzir vídeo: Enviar jogos via FTP do PC direto para o Xbox 360 RGH com Aurora",
      alt: "Miniatura do vídeo Enviar jogos via FTP do PC para o Xbox 360 RGH com Aurora"
    },
    trocarPendrive: {
      src: "videos/tutorial-xbox360-companion-trocar-jogos-pendrive.mp4",
      poster: "videos/tutorial-xbox360-companion-trocar-jogos-pendrive.jpg",
      header: "Tutorial rápido: apagar um jogo e colocar outro no pendrive/HD",
      duration: "2:19 min",
      aria: "Reproduzir vídeo: Trocar Jogos no Pendrive ou HD externo",
      alt: "Miniatura do vídeo Trocar Jogos no Pendrive ou HD externo"
    },
    trocarFtp: {
      src: "videos/tutorial-xbox360-companion-trocar-jogo-ftp.mp4",
      poster: "videos/tutorial-xbox360-companion-trocar-jogo-ftp.jpg",
      header: "Tutorial rápido: apagar na Aurora e enviar outro jogo pela rede",
      duration: "1:56 min",
      aria: "Reproduzir vídeo: Trocar Jogos enviados pela rede via FTP",
      alt: "Miniatura do vídeo Trocar Jogos enviados pela rede via FTP"
    }
  };

  var FLOWS = {
    "lt-pendrive": {
      id: "lt-pendrive",
      label: "Bloqueado/LT · Pendrive ou HD externo",
      chips: ["Xbox Bloqueado / LT", "Pendrive ou HD externo"],
      badge: "Seu Guia · Bloqueado ou LT (Pendrive / HD)",
      title: "Instalar e trocar jogos pelo Pendrive ou HD externo",
      sub: "Siga os passos abaixo na ordem. Primeiro baixe o programa no computador, depois assista ao vídeo de configuração inicial.",
      requirements: [
        "Um <strong>computador ou notebook com Windows</strong>",
        "Um <strong>pendrive ou HD externo</strong> para guardar os jogos",
        "Xbox 360 atualizado na <strong>versão 17559 com avatares</strong>"
      ],
      showVersionHelp: true,
      setupTitle: "Preparar o pendrive/HD e instalar os primeiros jogos",
      setupDesc: "Mostra tudo do zero: preparar o pendrive no PC, colocar os primeiros jogos, ligar no Xbox 360 e baixar as capas.",
      setupVideo: VIDEOS.ltPendrive,
      setupAlert: {
        type: "warn",
        title: "Regra de ouro no Xbox Bloqueado ou LT",
        text: "Ligue sempre o Xbox 360 <strong>SEM INTERNET</strong> (sem cabo de rede e sem Wi-Fi) até a tela da Aurora abrir. Só conecte a rede depois para baixar as capas dos jogos."
      },
      editTitle: "Como trocar de jogo no pendrive/HD",
      editDesc: "Só precisa assistir este vídeo <strong>depois</strong>, quando o espaço encher e você quiser apagar um jogo para colocar outro — sem precisar formatar nem refazer a configuração.",
      editVideo: VIDEOS.trocarPendrive,
      editNote: "Requer o pendrive ou HD externo já preparado no vídeo de configuração inicial acima.",
      backStep: "lt-destino"
    },
    "lt-ftp": {
      id: "lt-ftp",
      label: "Bloqueado/LT · HD interno via rede (FTP)",
      chips: ["Xbox Bloqueado / LT", "HD interno via rede (FTP)"],
      badge: "Seu Guia · Bloqueado ou LT (HD Interno / Rede)",
      title: "Pendrive para abrir a Aurora + jogos no HD interno pela rede",
      sub: "Você prepara um pendrive só para iniciar o sistema no Xbox e depois envia os jogos direto do PC para o HD interno pelo Wi-Fi ou cabo de rede.",
      requirements: [
        "Um <strong>computador ou notebook com Windows</strong>",
        "Um <strong>pendrive</strong> (mesmo pequeno, só para abrir a Aurora no Xbox)",
        "<strong>HD interno com espaço</strong> no Xbox 360 e ambos na <strong>mesma rede</strong> (Wi-Fi ou cabo)",
        "Xbox 360 atualizado na <strong>versão 17559 com avatares</strong>"
      ],
      showVersionHelp: true,
      setupTitle: "Preparar o pendrive com Aurora e enviar jogos pela rede",
      setupDesc: "Mostra o passo a passo completo: preparar o pendrive no PC, ativar no Xbox offline, conectar a rede na Aurora e enviar jogos para o HD interno via FTP.",
      setupVideo: VIDEOS.ltFtp,
      setupAlert: {
        type: "warn",
        title: "Regra de ouro no Xbox Bloqueado ou LT",
        text: "Ligue sempre o Xbox 360 <strong>SEM INTERNET (offline)</strong> até a tela da Aurora abrir. Só conecte o Wi-Fi ou cabo depois, dentro da Aurora, para enviar jogos pela rede."
      },
      editTitle: "Como apagar um jogo e enviar outro pela rede",
      editDesc: "Só precisa assistir este vídeo <strong>depois</strong>, quando o espaço do HD interno encher e você quiser apagar um jogo direto na Aurora e mandar outro pelo computador.",
      editVideo: VIDEOS.trocarFtp,
      editNote: "Requer a Aurora aberta no Xbox e conectada na mesma rede do computador.",
      backStep: "lt-destino"
    },
    "rgh-ftp": {
      id: "rgh-ftp",
      label: "RGH com Aurora · Envio pela rede (FTP)",
      chips: ["Xbox RGH / JTAG", "Já tem Aurora", "Pela rede (sem pendrive)"],
      badge: "Seu Guia · RGH com Aurora (Sem Pendrive)",
      title: "Enviar e trocar jogos direto pela rede (Wi-Fi ou cabo)",
      sub: "Como o seu Xbox RGH já tem a Aurora, você não precisa de pendrive: o programa envia os jogos do PC direto para o HD interno do console.",
      requirements: [
        "Um <strong>computador ou notebook com Windows</strong>",
        "Xbox 360 RGH com a <strong>Aurora aberta</strong> na <strong>mesma rede</strong> do PC (Wi-Fi ou cabo)",
        "<strong>Não precisa de pendrive</strong> nem de HD externo"
      ],
      showVersionHelp: false,
      setupTitle: "Conferir o FTP na Aurora e enviar seus jogos do PC",
      setupDesc: "Mostra como conferir o FTP na Aurora, baixar o Companion no computador, enviar o jogo direto para o HD interno e atualizar a lista com capas.",
      setupVideo: VIDEOS.rghFtp,
      setupAlert: {
        type: "success",
        title: "Dica rápida durante o envio",
        text: "Mantenha a tela da Aurora aberta enquanto o jogo é enviado. Quando terminar, aperte <strong>Start → Content → Scan Now</strong> na Aurora para o jogo aparecer com capa."
      },
      editTitle: "Como apagar um jogo e enviar outro pela rede",
      editDesc: "Só precisa assistir este vídeo <strong>depois</strong>, quando quiser liberar espaço no HD interno apagando um jogo na Aurora e enviando outro pelo computador.",
      editVideo: VIDEOS.trocarFtp,
      editNote: "Requer a Aurora aberta no Xbox e conectada na mesma rede do computador.",
      backStep: "rgh-metodo"
    },
    "rgh-pendrive": {
      id: "rgh-pendrive",
      label: "RGH · Pendrive ou HD externo",
      chips: ["Xbox RGH / JTAG", "Pendrive ou HD externo"],
      badge: "Seu Guia · RGH (Pendrive / HD Externo)",
      title: "Preparar o pendrive/HD para RGH e instalar seus jogos",
      sub: "O programa instala a Aurora pronta no pendrive/HD e já grava seus jogos. Depois é só espetar no Xbox RGH e ligar normalmente.",
      requirements: [
        "Um <strong>computador ou notebook com Windows</strong>",
        "Um <strong>pendrive ou HD externo</strong> para a Aurora e os jogos",
        "No modo RGH, <strong>não precisa se preocupar com a versão 17559</strong>"
      ],
      showVersionHelp: false,
      setupTitle: "Preparar o pendrive/HD (RGH) e gravar os primeiros jogos",
      setupDesc: "Mostra do zero como baixar o programa, preparar o pendrive com Aurora + launch.ini para RGH, gravar seus jogos e abrir direto no Xbox.",
      setupVideo: VIDEOS.rghPendrive,
      setupAlert: {
        type: "success",
        title: "No RGH é só plugar e ligar",
        text: "Depois de preparar o pendrive e ejetar com segurança do PC, plugue no Xbox 360 RGH e ligue o console — a Aurora já abre automaticamente com seus jogos."
      },
      editTitle: "Como trocar de jogo no pendrive/HD",
      editDesc: "Só precisa assistir este vídeo <strong>depois</strong>, quando o espaço encher e você quiser apagar um jogo no PC e colocar outro — sem formatar o pendrive de novo.",
      editVideo: VIDEOS.trocarPendrive,
      editNote: "Requer o pendrive/HD já preparado no vídeo acima. Obs. para RGH: ao terminar, basta espetar o pendrive no Xbox e ligar normalmente (não precisa desligar a internet).",
      showFtpTip: true,
      backStep: "rgh-aurora"
    },
    "trocar-pendrive": {
      id: "trocar-pendrive",
      label: "Troca rápida · Pendrive ou HD externo",
      chips: ["Troca de jogos", "Pendrive ou HD externo"],
      badge: "Troca de Jogos · Pendrive ou HD Externo",
      title: "Apagar um jogo e colocar outro no Pendrive/HD",
      sub: "Sem formatar e sem perder seu desbloqueio ou saves: plugue o pendrive/HD já preparado no computador e siga o vídeo.",
      isQuickSwap: true,
      video: VIDEOS.trocarPendrive,
      note: "Este vídeo é para quem já preparou o pendrive/HD antes. Se ainda não preparou, clique em \"Fazer configuração inicial\" abaixo.",
      backStep: "troca-metodo"
    },
    "trocar-ftp": {
      id: "trocar-ftp",
      label: "Troca rápida · Via rede (FTP / HD interno)",
      chips: ["Troca de jogos", "HD interno via rede (FTP)"],
      badge: "Troca de Jogos · Via Rede (FTP)",
      title: "Apagar um jogo na Aurora e enviar outro pela rede",
      sub: "Com o Xbox na tela da Aurora e na mesma rede do computador, siga o vídeo para liberar espaço e enviar o novo jogo.",
      isQuickSwap: true,
      video: VIDEOS.trocarFtp,
      note: "Este vídeo é para quem já tem a Aurora funcionando na rede. Se ainda não configurou, clique em \"Fazer configuração inicial\" abaixo.",
      backStep: "troca-metodo"
    }
  };

  var state = {
    step: "start",
    resultId: null,
    rghBackToMetodo: false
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

  function renderDownloadSection(compact) {
    if (compact) {
      return (
        '<div class="alert alert-info req-box" role="note">' +
          "<strong>Precisa baixar o Xbox 360 Companion neste computador?</strong>" +
          "Se você ainda não tem o programa aberto neste PC Windows, baixe novamente pelo botão abaixo." +
          '<div style="margin-top:10px;">' +
            '<a class="btn" href="' + DOWNLOAD_URL + '" target="_blank" rel="noopener">&#11015; Baixar Xbox 360 Companion (xboxcompanion.exe)</a>' +
          "</div>" +
        "</div>"
      );
    }

    return (
      '<section id="download-companion" class="video-section" aria-labelledby="titulo-download">' +
        '<span class="video-step-pill">1º Passo · Programa no PC</span>' +
        '<h2 id="titulo-download" class="video-section-title">Baixar o Xbox 360 Companion</h2>' +
        '<p class="video-section-desc">Primeiro, baixe o programa <strong>Xbox 360 Companion</strong> no seu computador Windows. Ele é portátil — basta dar dois cliques para abrir.</p>' +
        '<a class="btn" href="' + DOWNLOAD_URL + '" target="_blank" rel="noopener">' +
          "&#11015; Baixar Xbox 360 Companion (xboxcompanion.exe)" +
        "</a>" +
        '<p class="download-meta">Versão oficial para Windows · Após baixar, abra o arquivo e siga o vídeo abaixo.</p>' +
      "</section>"
    );
  }

  function renderStart() {
    return (
      '<span class="stage-badge">1º Passo · Identificar seu aparelho</span>' +
      '<h1 class="stage-title">Qual é o tipo do seu Xbox 360?</h1>' +
      '<p class="stage-sub">Assista a este vídeo rápido de 1 minuto antes de escolher — muitos aparelhos parecem iguais por fora, mas o passo a passo muda conforme o tipo do Xbox.</p>' +
      '<div class="pc-inline-note" role="note">' +
        "<strong>Importante:</strong> você vai precisar de um <strong>computador ou notebook com Windows</strong> para usar o programa Xbox 360 Companion." +
      "</div>" +
      renderVideoCard(VIDEOS.identificar, true) +
      '<h2 class="choice-prompt">Assistiu ao vídeo? Agora toque no que aconteceu no seu Xbox:</h2>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn" data-action="go" data-step="lt-destino">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Liga na tela normal do Xbox</span>' +
            '<span class="choice-pill choice-pill-muted">Bloqueado ou LT</span>' +
          "</div>" +
          '<span class="choice-desc">Mesmo ligando pelo botão de abrir a bandeja (Eject), abriu a <strong>tela oficial normal do Xbox</strong> (aceita só jogos originais ou DVDs gravados).</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="go" data-step="rgh-aurora">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Abriu tela azul (XeLL) ou já liga numa tela cheia de capas</span>' +
            '<span class="choice-pill choice-pill-muted">RGH / JTAG</span>' +
          "</div>" +
          '<span class="choice-desc">Ligando pelo botão Eject apareceu <strong>tela azul</strong>, ou ao ligar normal já abre uma tela com capas de jogos (Aurora ou Freestyle).</span>' +
        "</button>" +
      "</div>" +
      '<div class="shortcut-wrap">' +
        '<button type="button" class="shortcut-btn" data-action="go" data-step="troca-metodo">' +
          "Já fiz a configuração antes — só quero trocar de jogo &rarr;" +
        "</button>" +
      "</div>"
    );
  }

  function renderLtDestino() {
    return (
      '<span class="stage-badge">2º Passo · Onde salvar os jogos</span>' +
      '<h1 class="stage-title">Onde você quer guardar os jogos?</h1>' +
      '<p class="stage-sub">Escolha onde os jogos vão ficar para ver os vídeos exatos do seu caso.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="lt-pendrive">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No Pendrive ou HD externo</span>' +
            '<span class="choice-pill">Mais fácil · Recomendado</span>' +
          "</div>" +
          '<span class="choice-desc">Você grava os jogos no pendrive/HD pelo computador e espeta no Xbox para jogar. <strong>Não precisa configurar rede</strong> para passar os jogos.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="lt-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No HD interno do Xbox (pelo Wi-Fi ou cabo de rede)</span>' +
            '<span class="choice-pill choice-pill-muted">Via FTP</span>' +
          "</div>" +
          '<span class="choice-desc">Para Xbox com <strong>HD interno com espaço</strong> (ex.: 250 GB / 500 GB) enviando os jogos do PC pela rede. <strong>Atenção:</strong> ainda precisa de um pendrive pequeno só para abrir a Aurora.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderRghAurora() {
    return (
      '<span class="stage-badge">2º Passo · Conferir a tela Aurora</span>' +
      '<h1 class="stage-title">Seu Xbox RGH já abre nesta tela (Aurora)?</h1>' +
      '<p class="stage-sub">Compare com a foto abaixo. Se o seu console abre uma tela diferente (como Freestyle) ou a tela normal do Xbox, toque em <strong>Não tenho / Não tenho certeza</strong>.</p>' +
      '<figure class="visual-box">' +
        '<img src="' + withVer("img/tela-aurora.jpg") + '" alt="Foto da tela principal da dashboard Aurora no Xbox 360 com capas de jogos na horizontal">' +
        '<figcaption class="visual-caption"><strong>Tela da Aurora:</strong> capas dos jogos na horizontal, <em>Show All</em> no canto superior direito e barra branca com <em>A Launch / B View / Start Settings</em> embaixo.</figcaption>' +
      "</figure>" +
      '<div class="choices">' +
        '<button type="button" class="choice-btn" data-action="go" data-step="rgh-metodo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Sim, meu Xbox já abre nessa tela (Aurora)</span>' +
          "</div>" +
          '<span class="choice-desc">Quando ligo meu Xbox 360, aparece exatamente essa tela de capas acima.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="rgh-pendrive" data-from="rgh-aurora">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Não tenho Aurora / É outra tela / Não tenho certeza</span>' +
            '<span class="choice-pill">Caminho seguro</span>' +
          "</div>" +
          '<span class="choice-desc">Sem problema! Vamos preparar um pendrive ou HD externo já com a Aurora pronta e os jogos juntos — funciona em qualquer Xbox RGH.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderRghMetodo() {
    return (
      '<span class="stage-badge">3º Passo · Como passar os jogos</span>' +
      '<h1 class="stage-title">Como você prefere passar os jogos para o Xbox?</h1>' +
      '<p class="stage-sub">Como o seu Xbox RGH já tem a Aurora, você pode enviar pela rede sem precisar de pendrive — ou usar pendrive/HD externo se preferir.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="rgh-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Pela rede (Wi-Fi ou cabo) — direto para o HD interno</span>' +
            '<span class="choice-pill">Sem pendrive · Mais prático</span>' +
          "</div>" +
          '<span class="choice-desc"><strong>Não precisa de pendrive.</strong> O computador e o Xbox ficam na mesma rede e os jogos vão direto para o HD interno do console (via FTP).</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="rgh-pendrive" data-from="rgh-metodo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Usando um Pendrive ou HD externo</span>' +
          "</div>" +
          '<span class="choice-desc">Você grava os jogos no pendrive/HD externo pelo computador e espeta no Xbox. Ideal se o Xbox não estiver na mesma rede ou se quiser usar um HD externo.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="rgh-aurora">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderTrocaMetodo() {
    return (
      '<span class="stage-badge">Edição · Trocar jogos</span>' +
      '<h1 class="stage-title">Onde ficam os jogos que você quer trocar?</h1>' +
      '<p class="stage-sub">Escolha como os seus jogos foram instalados para ver o vídeo rápido de troca.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn" data-action="result" data-flow="trocar-pendrive">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No Pendrive ou HD externo</span>' +
          "</div>" +
          '<span class="choice-desc">Eu tiro o pendrive/HD do Xbox e coloco no computador para apagar um jogo e gravar outro.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="trocar-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No HD interno do Xbox (enviados pelo Wi-Fi ou cabo)</span>' +
            '<span class="choice-pill choice-pill-muted">Via FTP</span>' +
          "</div>" +
          '<span class="choice-desc">Eu apago o jogo direto na tela da Aurora no Xbox e envio outro pelo computador pela rede.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar ao início</button>' +
      "</div>"
    );
  }

  function renderResult(flowId) {
    var flow = FLOWS[flowId];
    if (!flow) return renderStart();

    if (flow.isQuickSwap) {
      return (
        '<span class="stage-badge">' + flow.badge + "</span>" +
        '<h1 class="stage-title">' + flow.title + "</h1>" +
        '<p class="stage-sub">' + flow.sub + "</p>" +
        renderVideoCard(flow.video) +
        '<div class="alert alert-warn" role="note">' +
          "<strong>Atenção</strong>" +
          flow.note +
        "</div>" +
        renderDownloadSection(true) +
        '<div class="nav-row">' +
          '<button type="button" class="nav-btn" data-action="go" data-step="troca-metodo">&larr; Voltar</button>' +
          '<button type="button" class="nav-btn" data-action="go" data-step="start">Fazer configuração inicial</button>' +
        "</div>"
      );
    }

    var reqItems = flow.requirements.map(function (item) {
      return "<li>" + item + "</li>";
    }).join("");

    var versionHelp = flow.showVersionHelp
      ? '<details class="details-help">' +
          "<summary>Como ver a versão do meu Xbox 360?</summary>" +
          "<p>No menu normal do Xbox vá em <strong>Configurações → Sistema → Configurações do Console → Informações do Sistema</strong> e confira o número do Painel (ex.: 2.0.<strong>17559</strong>.0). O próprio Xbox 360 Companion também orienta como conferir.</p>" +
        "</details>"
      : "";

    var setupAlertHtml = flow.setupAlert
      ? '<div class="alert alert-' + flow.setupAlert.type + '" role="note">' +
          "<strong>" + flow.setupAlert.title + "</strong>" +
          flow.setupAlert.text +
        "</div>"
      : "";

    var ftpTipHtml = flow.showFtpTip
      ? '<div class="alert alert-info" role="note">' +
          "<strong>Dica para depois (opcional)</strong>" +
          "Quando a Aurora já estiver abrindo no seu Xbox 360 RGH, se quiser enviar novos jogos direto para o HD interno pelo Wi-Fi/cabo sem tirar o pendrive, você pode usar o guia pela rede." +
          '<div><button type="button" class="tip-action-btn" data-action="result" data-flow="rgh-ftp">Ver guia de envio pela rede (FTP) &rarr;</button></div>' +
        "</div>"
      : "";

    var backStep = flow.id === "rgh-pendrive" && state.rghBackToMetodo ? "rgh-metodo" : flow.backStep;

    return (
      '<span class="stage-badge">' + flow.badge + "</span>" +
      '<h1 class="stage-title">' + flow.title + "</h1>" +
      '<p class="stage-sub">' + flow.sub + "</p>" +

      '<div class="alert alert-info req-box" role="note">' +
        "<strong>O que você precisa antes de começar</strong>" +
        '<ul class="req-list">' + reqItems + "</ul>" +
        versionHelp +
      "</div>" +

      renderDownloadSection(false) +

      '<hr class="section-divider">' +

      '<section id="video-configuracao" class="video-section video-section-highlight" aria-labelledby="titulo-video-1">' +
        '<span class="video-step-pill video-step-pill-primary">2º Passo · Primeira vez · Comece por aqui</span>' +
        '<h2 id="titulo-video-1" class="video-section-title">' + flow.setupTitle + "</h2>" +
        '<p class="video-section-desc">' + flow.setupDesc + "</p>" +
        renderVideoCard(flow.setupVideo) +
        setupAlertHtml +
      "</section>" +

      '<hr class="section-divider">' +

      '<section id="video-trocar" class="video-section" aria-labelledby="titulo-video-2">' +
        '<span class="video-step-pill video-step-pill-later">Para depois · Edição e troca de jogos</span>' +
        '<h2 id="titulo-video-2" class="video-section-title">' + flow.editTitle + "</h2>" +
        '<p class="video-section-desc">' + flow.editDesc + "</p>" +
        renderVideoCard(flow.editVideo) +
        '<div class="alert alert-warn" role="note">' +
          "<strong>Quando usar este vídeo</strong>" +
          flow.editNote +
        "</div>" +
      "</section>" +

      ftpTipHtml +

      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="' + backStep + '">&larr; Voltar uma etapa</button>' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">Escolher outro tipo de Xbox</button>' +
      "</div>"
    );
  }

  function getProgressInfo() {
    if (state.step === "start") {
      return { label: "Passo 1 de 3 · Identificar seu Xbox 360", pct: 33 };
    }
    if (state.step === "lt-destino") {
      return { label: "Passo 2 de 3 · Onde guardar os jogos", pct: 66 };
    }
    if (state.step === "rgh-aurora") {
      return { label: "Passo 2 de 3 · Conferir a tela Aurora", pct: 66 };
    }
    if (state.step === "rgh-metodo") {
      return { label: "Passo 3 de 4 · Como enviar os jogos", pct: 75 };
    }
    if (state.step === "troca-metodo") {
      return { label: "Troca rápida · Escolha onde estão os jogos", pct: 50 };
    }
    return { label: "Guia pronto · Siga os vídeos abaixo", pct: 100 };
  }

  function getChips() {
    if (state.step === "lt-destino") return ["Xbox Bloqueado / LT"];
    if (state.step === "rgh-aurora") return ["Xbox RGH / JTAG"];
    if (state.step === "rgh-metodo") return ["Xbox RGH / JTAG", "Já tem Aurora"];
    if (state.step === "troca-metodo") return ["Troca de jogos"];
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
        resultId: state.resultId,
        rghBackToMetodo: state.rghBackToMetodo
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

    var html = "";
    if (state.step === "start") html = renderStart();
    else if (state.step === "lt-destino") html = renderLtDestino();
    else if (state.step === "rgh-aurora") html = renderRghAurora();
    else if (state.step === "rgh-metodo") html = renderRghMetodo();
    else if (state.step === "troca-metodo") html = renderTrocaMetodo();
    else if (state.step === "result") html = renderResult(state.resultId);
    else html = renderStart();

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
          var cls = i === chips.length - 1 && state.step === "result" ? "chip chip-green" : "chip";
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
          "\" e em qual vídeo você está.";
      } else {
        whatsappNote.textContent =
          "Ficou com alguma dúvida em alguma tela? Tire uma foto da TV ou do computador e mande no nosso WhatsApp.";
      }
    }

    if (!opts.skipScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function navigateToStep(step, push) {
    state.step = step;
    state.resultId = null;
    if (step === "start") state.rghBackToMetodo = false;
    syncUrl(push !== false);
    render();
  }

  function navigateToResult(flowId, fromStep, push) {
    if (!FLOWS[flowId]) {
      navigateToStep("start", push);
      return;
    }
    state.step = "result";
    state.resultId = flowId;
    if (fromStep === "rgh-metodo") state.rghBackToMetodo = true;
    else if (fromStep === "rgh-aurora") state.rghBackToMetodo = false;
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
          navigateToResult(btn.getAttribute("data-flow"), btn.getAttribute("data-from"), true);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        navigateToStep("start", true);
      });
    }

    if (window.__xbox360PopHandler) {
      window.removeEventListener("popstate", window.__xbox360PopHandler);
    }
    window.__xbox360PopHandler = function (ev) {
      if (ev.state && ev.state.step) {
        state.step = ev.state.step;
        state.resultId = ev.state.resultId || null;
        state.rghBackToMetodo = Boolean(ev.state.rghBackToMetodo);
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
    window.addEventListener("popstate", window.__xbox360PopHandler);

    // Check direct link via ?fluxo=<id>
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
