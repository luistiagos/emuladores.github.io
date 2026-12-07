(function () {
  "use strict";

  // =========================================================================
  // URLs oficiais (fonte unica alinhada aos guias do agente)
  // =========================================================================
  var URLS = {
    storeDeveloper: "https://storedeveloper.microsoft.com",
    xeniaUwp: "https://versions.digitalstoregames.com/rgs/xenia-uwp/xenia-uwp.msixbundle",
    xeniaAppx: "https://drive.usercontent.google.com/download?id=1kNAEkFAz_tLA2ORe6FHvylArH_kLF8ql&export=download&confirm=t",
    retroarchMsix: "https://drive.usercontent.google.com/download?id=1-sS1hw413S_zIE1JCd9TWSV4N6rjX6ry&export=download&confirm=t",
    xbsx2Series: "https://versions.digitalstoregames.com/rgs/xbsx2/xbsx2-series.msixbundle",
    xbsx2Default: "https://versions.digitalstoregames.com/rgs/xbsx2/xbsx2.msixbundle",
    xbsx2One: "https://versions.digitalstoregames.com/rgs/xbsx2/xbsx2-one.msixbundle",
    xbsx2Avx2: "https://drive.usercontent.google.com/download?id=1Goh7uJGQPt5G2BvCpCDWVfAmAo8drF97&export=download&confirm=t",
    xbsx2Sse4: "https://huggingface.co/datasets/luistiagos/rms/resolve/main/XBSX2.XboxOne.SSE4.msixbundle",
    biosPs2: "https://drive.google.com/drive/folders/1w2UpDUtbJbUsEIOFiry1aadF8rAl6B7F",
    xboxCompanion: "https://versions.digitalstoregames.com/xboxcompanion.exe",
    xboxMediaUsb: "https://drive.google.com/file/d/1YRs0n0KOzTV89c4AGgvx-WmxLbYLoGX8/view?usp=drive_link",
    roms10gb: "https://huggingface.co/datasets/luisluis123/lemusets/resolve/main/roms10gb.zip",
    acesso: "https://emulators.digitalstoregames.com/acesso/",
    doc360: "https://docs.google.com/document/d/1QKzwoX7ki1Qqc2zbpmZemgjn1LTjZsXJXClL2ZAWXWw",
    planilha360: "https://docs.google.com/spreadsheets/d/1_oZkM9hn-W9Oc-be1dvObBVqjuX_bG2qNcLU24K0BGM/edit?gid=0#gid=0",
    planilhaPs2: "https://docs.google.com/spreadsheets/d/1SdaOx9LdakN34xrfsbETwXThSAvMyYl6xIzzzfBWViA/edit?gid=0#gid=0"
  };

  // Estado do assistente (branch unico)
  var state = {
    console: null,     // "series" | "one"
    jogo: null,        // "retroarch" | "xenia" | "ps2"
    pc: null,          // "sim" | "nao"
    usb: null,         // "sim" | "nao"
    xeniaModo: "app",  // "app" (principal: novo Xenia com catalogo) | "fallback" (Companion/portal)
    ps2Modo: "app",    // "app" (principal: novo XBSX2 com catalogo + BIOS embutida) | "fallback" (BIOS manual + portal)
    passo: 0,          // 1..N quando em execucao; 0 = nas perguntas iniciais
    parte: 0,          // 0 ou 1 em passos longos divididos em Parte 1 / Parte 2
    target: 0,         // passo alvo opcional apos concluir as perguntas (ex.: #target=2)
    preparado: false,  // true quando o console ja tem Modo Dev/espaco preparados (2o pacote ou link direto)
    atualizar: false   // true quando veio do aviso de atualizacao do Novo Xenia (#atualizar=1, link curto /xenia)
  };

  // Atualizacao manual do Novo Xenia: so muda a tela no ramo Xenia com catalogo.
  function isXeniaUpdate() {
    return state.atualizar && state.jogo === "xenia" && state.xeniaModo !== "fallback";
  }

  var PROFILE_STORAGE_KEY = "xbox_guide_profile_v1";
  var TARGET_LABELS = {
    1: "Passo 1 (Ativar Modo Desenvolvedor)",
    2: "Passo 2 (Espaço do Modo Dev e Acesso Remoto)",
    3: "Passo 3 (Acesso Remoto e IP)",
    4: "Passo 4 (Abrir Device Portal)",
    5: "Passo 5 (Instalar Emulador)",
    7: "Passo 7 (Baixar / Colocar Jogos)"
  };

  function loadSavedProfile() {
    try {
      if (typeof window.localStorage === "undefined" || !window.localStorage) return null;
      var raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return null;
      return {
        console: (p.console === "series" || p.console === "one") ? p.console : null,
        jogo: (p.jogo === "retroarch" || p.jogo === "xenia" || p.jogo === "ps2") ? p.jogo : null,
        pc: (p.pc === "sim" || p.pc === "nao") ? p.pc : null,
        usb: (p.usb === "sim" || p.usb === "nao") ? p.usb : null
      };
    } catch (_e) {
      return null;
    }
  }

  function saveProfile() {
    try {
      if (typeof window.localStorage === "undefined" || !window.localStorage) return;
      if (!state.console || !state.jogo || !state.pc) return;
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({
        console: state.console,
        jogo: state.jogo,
        pc: state.pc,
        usb: state.pc === "nao" ? "nao" : state.usb
      }));
    } catch (_e) {}
  }

  function clearSavedProfile() {
    try {
      if (typeof window.localStorage === "undefined" || !window.localStorage) return;
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch (_e) {}
  }

  // =========================================================================
  // Helpers de hash (deep-link para o agente mandar o ramo/passo exato!)
  // Ex.: index.html#console=one&jogo=retroarch&pc=sim&usb=sim&passo=2
  // =========================================================================
  function readHash() {
    var raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) return;
    var params = new URLSearchParams(raw);
    var c = params.get("console");
    var j = params.get("jogo");
    var pc = params.get("pc");
    var usb = params.get("usb");
    var modo = params.get("modo");
    var prep = params.get("prep");
    var p = parseInt(params.get("passo") || "0", 10);
    var pt = parseInt(params.get("parte") || "0", 10);
    var t = parseInt(params.get("target") || "0", 10);

    if (c === "series" || c === "one") state.console = c;
    if (j === "retroarch" || j === "xenia" || j === "ps2") state.jogo = j;
    if (pc === "sim" || pc === "nao") {
      state.pc = pc;
      if (pc === "nao") state.usb = "nao";
    }
    if (usb === "sim" || usb === "nao") state.usb = usb;
    if (modo === "app" || modo === "fallback") {
      if (state.jogo === "ps2") state.ps2Modo = modo;
      else state.xeniaModo = modo;
    }
    if (prep === "1") state.preparado = true;
    if (params.get("atualizar") === "1") state.atualizar = true;
    if (!isNaN(p) && p > 0) state.passo = p;
    if (pt === 1) state.parte = 1;
    if (!isNaN(t) && t > 0) {
      state.target = t;
      if (t >= 5) state.preparado = true;
    }
    // Links antigos de fallback (#jogo=xenia&modo=fallback) sem passo/target:
    // vai direto para a instalacao do emulador (Passo 5) sem passar pela reserva de espaco.
    if (modo === "fallback" && !state.passo && !state.target) {
      state.target = 5;
      state.preparado = true;
    }
    // Se veio de um link de etapa (#target=N) e o cliente ja escolheu o perfil neste navegador,
    // reaproveita o perfil salvo (sem sobrescrever parametros explicitos da URL) para pular perguntas repetidas.
    if (state.target > 0) {
      var saved = loadSavedProfile();
      if (saved) {
        if (!state.console && saved.console) state.console = saved.console;
        if (!state.jogo && saved.jogo) state.jogo = saved.jogo;
        if (!state.pc && saved.pc) state.pc = saved.pc;
        if (!state.usb && saved.usb) state.usb = saved.usb;
        if (state.pc === "nao") state.usb = "nao";
      }
    }
  }

  function writeHash() {
    var params = new URLSearchParams();
    if (state.console) params.set("console", state.console);
    if (state.jogo) params.set("jogo", state.jogo);
    if (state.pc) params.set("pc", state.pc);
    if (state.usb && state.pc === "sim") params.set("usb", state.usb);
    if (state.jogo === "xenia" && state.xeniaModo === "fallback") params.set("modo", "fallback");
    if (state.jogo === "ps2" && state.ps2Modo === "fallback") params.set("modo", "fallback");
    if (state.preparado) params.set("prep", "1");
    if (state.atualizar) params.set("atualizar", "1");
    if (state.passo > 0) {
      params.set("passo", String(state.passo));
      if (state.parte === 1) params.set("parte", "1");
    } else if (state.target > 0) {
      params.set("target", String(state.target));
    }
    var h = params.toString();
    var target = h ? "#" + h : "";
    if (window.location.hash !== target) {
      history.replaceState(null, "", target || window.location.pathname);
    }
  }

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function escapeAttr(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderWhere(where) {
    if (!where) return "";
    var map = {
      xbox: { cls: "where-xbox", label: "📺 Faça na TV (Xbox)" },
      pc: { cls: "where-pc", label: "💻 Faça no Computador" },
      phone: { cls: "where-phone", label: "📱 Faça no Celular" },
      usb: { cls: "where-usb", label: "🔌 Pendrive / HD Externo" }
    };
    var info = map[where];
    if (!info) return "";
    return '<div><span class="where-pill ' + info.cls + '">' + info.label + '</span></div>';
  }

  // Versao de cache-busting para prints, ilustracoes e videos (lida dinamicamente de version.json pelo index.html)
  var ASSET_VER = window.__XBOX_GUIDE_VER || "20261207-232920";

  function withAssetVer(url) {
    if (!url || url.indexOf("v=") !== -1) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "v=" + ASSET_VER;
  }

  function renderPrint(p) {
    if (!p || !p.file) return "";
    var src = withAssetVer(p.file.indexOf("img/") === 0 ? p.file : "img/prints/" + p.file);
    var alt = escapeAttr(p.alt || p.caption || "Print da tela");
    var capPlain = escapeAttr((p.caption || p.alt || "").replace(/<[^>]*>/g, ""));
    return (
      '<div class="micro-print-wrap">' +
        '<button type="button" class="micro-print-btn" data-zoom-src="' + escapeAttr(src) + '" data-zoom-caption="' + capPlain + '">' +
          '<img src="' + escapeAttr(src) + '" alt="' + alt + '" loading="lazy">' +
          '<span class="micro-print-zoom">🔍 Toque para ampliar</span>' +
        '</button>' +
        (p.caption ? '<div class="micro-print-caption">' + p.caption + '</div>' : '') +
      '</div>'
    );
  }

  function renderVideoClip(clip) {
    if (!clip) return "";
    var dur = (clip.end && clip.start !== undefined) ? Math.max(1, clip.end - clip.start) : null;
    var durLabel = dur
      ? (dur >= 60 ? fmtTime(dur) + " min" : dur + " seg")
      : "vídeo";
    var src = withAssetVer(clip.src);
    var thumb = withAssetVer(clip.poster || clip.src.replace(/\.mp4(\?.*)?$/i, ".jpg"));

    return (
      '<div class="video-card">' +
        '<div class="video-header">' +
          '<span>Vídeo desta etapa: ' + clip.title + '</span>' +
          '<span class="video-time">' + durLabel + '</span>' +
        '</div>' +
        '<div class="video-stage">' +
          '<button type="button" class="video-poster" data-video-src="' + escapeAttr(src) + '" data-video-poster="' + escapeAttr(thumb) + '">' +
            '<img src="' + escapeAttr(thumb) + '" alt="Miniatura do vídeo ' + escapeAttr(clip.title) + '" loading="lazy">' +
            '<div class="video-play-overlay">' +
              '<div class="video-play-circle">&#9654;</div>' +
              '<span class="video-play-label">Tocar vídeo desta etapa (' + durLabel + ')</span>' +
            '</div>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderVisual(vis) {
    if (!vis) return "";
    var src = withAssetVer("img/" + vis.file);
    var capPlain = escapeAttr((vis.caption || vis.alt || "").replace(/<[^>]*>/g, ""));
    return (
      '<div class="visual-box">' +
        '<img src="' + escapeAttr(src) + '" alt="' + escapeAttr(vis.alt) + '" data-zoom-src="' + escapeAttr(src) + '" data-zoom-caption="' + capPlain + '">' +
        (vis.caption ? '<div class="visual-caption">' + vis.caption + '</div>' : '') +
      '</div>'
    );
  }

  function renderMicroList(items, startNum) {
    if (!items || !items.length) return "";
    var offset = startNum || 1;
    var html = '<ol class="micro-list">';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (typeof it === "string") {
        html += '<li class="micro-item">' +
          '<div class="micro-num">' + (i + offset) + '</div>' +
          '<div class="micro-text">' + it + '</div>' +
        '</li>';
      } else {
        var printsHtml = "";
        if (it.print) printsHtml += renderPrint(it.print);
        if (it.prints && it.prints.length) {
          for (var p = 0; p < it.prints.length; p++) {
            printsHtml += renderPrint(it.prints[p]);
          }
        }
        var actionsHtml = it.actions ? '<div class="micro-actions">' + renderActions(it.actions) + '</div>' : '';
        var dangerHtml = it.danger ? '<div class="micro-note micro-note-danger">' + it.danger + '</div>' : '';
        var tipHtml = it.note ? '<div class="micro-note">' + it.note + '</div>' : '';
        html += '<li class="micro-item">' +
          '<div class="micro-num">' + (i + offset) + '</div>' +
          '<div class="micro-text">' +
            renderWhere(it.where) +
            (it.dangerFirst ? dangerHtml : '') +
            '<div>' + it.text + '</div>' +
            actionsHtml +
            (it.dangerFirst ? '' : dangerHtml) +
            tipHtml +
            printsHtml +
          '</div>' +
        '</li>';
      }
    }
    html += '</ol>';
    return html;
  }

  function renderActions(actions) {
    if (!actions || !actions.length) return "";
    var html = "";
    for (var i = 0; i < actions.length; i++) {
      var a = actions[i];
      var cls = "btn" + (a.style ? " " + a.style : "");
      if (a.switchBranch) {
        html += '<button type="button" class="' + cls + '" data-switch=\'' + JSON.stringify(a.switchBranch) + '\'>' + a.label + '</button>';
      } else {
        html += '<a class="' + cls + '" href="' + a.href + '" target="_blank" rel="noopener">' + a.label + '</a>';
      }
    }
    return html;
  }

  function renderHelps(helps) {
    if (!helps || !helps.length) return "";
    var html = '<div class="help-section"><p class="help-title">Travou nesta tela? Toque na dúvida abaixo para abrir:</p>';
    for (var i = 0; i < helps.length; i++) {
      var danger = helps[i].danger ? '<div class="micro-note micro-note-danger">' + helps[i].danger + '</div>' : "";
      var extra = helps[i].print ? renderPrint(helps[i].print) : "";
      html += '<details><summary>' + helps[i].q + '</summary>' + danger + helps[i].a + extra + '</details>';
    }
    html += '</div>';
    return html;
  }

  // Lightbox para ampliar qualquer print de tela (ideal no celular)
  function ensureLightbox() {
    var lb = document.getElementById("img-lightbox");
    if (lb) return lb;
    lb = document.createElement("div");
    lb.id = "img-lightbox";
    lb.className = "img-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML =
      '<img id="img-lightbox-pic" src="" alt="">' +
      '<div id="img-lightbox-caption" class="img-lightbox-caption"></div>' +
      '<button type="button" id="img-lightbox-close" class="img-lightbox-close">✕ Fechar imagem</button>';
    document.body.appendChild(lb);

    function closeLb() {
      lb.classList.remove("open");
    }
    lb.addEventListener("click", function (ev) {
      if (ev.target === lb) closeLb();
    });
    document.getElementById("img-lightbox-close").addEventListener("click", closeLb);
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && lb.classList.contains("open")) closeLb();
    });
    return lb;
  }

  function openLightbox(src, caption) {
    if (!src) return;
    var lb = ensureLightbox();
    var pic = document.getElementById("img-lightbox-pic");
    var cap = document.getElementById("img-lightbox-caption");
    pic.src = src;
    pic.alt = caption || "Print ampliado";
    cap.textContent = caption || "";
    cap.style.display = caption ? "block" : "none";
    lb.classList.add("open");
  }

  // =========================================================================
  // Gerador do caminho linear UNICO conforme o ramo escolhido
  // =========================================================================
  function buildSteps() {
    var isOne = state.console === "one";
    var isPc = state.pc === "sim";
    var isUsb = state.usb === "sim";
    var jogo = state.jogo;
    var deviceLabel = isPc ? "computador" : "celular";
    var deviceWhere = isPc ? "pc" : "phone";

    var steps = [];

    // -----------------------------------------------------------------------
    // PASSO 1 — Ativar o Modo Desenvolvedor
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Modo Desenvolvedor",
      title: "Ative o Modo Desenvolvedor no Xbox",
      sub: "É o modo oficial e gratuito da Microsoft que permite rodar os emuladores sem alterar nem danificar o seu videogame. Siga as fotos na ordem abaixo (toque em qualquer imagem para ampliar):",
      splitAt: 4,
      partTitles: ["Parte 1 de 2 · App na TV e cadastro grátis", "Parte 2 de 2 · Digitar código e entrar no Modo Dev"],
      actions: [
        { label: "Abrir site da Microsoft para conta grátis (storedeveloper.microsoft.com)", href: URLS.storeDeveloper, style: "btn-blue" }
      ],
      visual: {
        file: "dev-mode-conta-gratuita.svg",
        alt: "Escolha sempre a conta Individual Gratuita",
        caption: "Regra nº 1: escolha sempre a conta Individual (GRÁTIS). Nunca clique em Empresa (que cobra US$ 99)."
      },
      items: [
        {
          where: "xbox",
          text: "No seu Xbox normal, abra a loja <strong>Microsoft Store</strong>, pesquise por <code>Xbox Dev Mode</code> e instale gratuitamente.",
          print: {
            file: "p1-xbox-dev-mode-app.jpg",
            alt: "App Xbox Dev Mode na loja do Xbox",
            caption: "Procure o aplicativo verde chamado <strong>Xbox Dev Mode</strong> na loja do Xbox e clique em Instalar."
          }
        },
        {
          where: "xbox",
          text: "Abra o app <strong>Xbox Dev Mode</strong> que você acabou de instalar e avance até aparecer um <strong>código grande na tela da TV</strong> (parecido com <code>X35RBP</code>). Deixe a TV parada nessa tela!",
          print: {
            file: "p1-codigo-tv.jpg",
            alt: "Código de ativação aparecendo na tela da TV",
            caption: "Exemplo de como o código aparece na TV. O seu terá letras e números diferentes — anote ou deixe visível."
          }
        },
        {
          where: deviceWhere,
          text: "No seu <strong>" + deviceLabel + "</strong>, " + (isPc ? "clique" : "toque") + " no botão azul abaixo para abrir o site da Microsoft (<a class=\"inline-link\" href=\"" + URLS.storeDeveloper + "\" target=\"_blank\" rel=\"noopener\">storedeveloper.microsoft.com</a>) em uma nova aba, entre com o <strong>mesmo e-mail e senha do seu Xbox</strong> e " + (isPc ? "clique" : "toque") + " na opção <strong>Desenvolvedor individual (Gratuito / Livre)</strong>.",
          actions: [
            { label: "Abrir site da Microsoft (storedeveloper.microsoft.com)", href: URLS.storeDeveloper, style: "btn-blue" }
          ],
          danger: isPc
            ? "<strong>⚠️ ATENÇÃO:</strong> NÃO clique em 'Conta da empresa' (Taxa única de US$ 99). Clique sempre no quadrado da ESQUERDA (<strong>Desenvolvedor individual — Livre</strong>)!"
            : "<strong>⚠️ ATENÇÃO:</strong> NÃO clique em 'Conta da empresa'! Toque sempre na opção de cima: <strong>Desenvolvedor individual (Gratuito)</strong>!",
          print: isPc
            ? {
                file: "p1-conta-individual-gratis.jpg",
                alt: "Tela Selecione o tipo de conta com Desenvolvedor individual Livre",
                caption: "Clique no quadrado da esquerda: <strong>Desenvolvedor individual (Livre)</strong>."
              }
            : {
                file: "p1-conta-individual-gratis-mobile.jpg",
                alt: "Tela do celular em storedeveloper.microsoft.com com Desenvolvedor individual Gratuito selecionado",
                caption: "No celular: toque na opção de cima <strong>Desenvolvedor individual (Gratuito)</strong> e depois no botão azul <strong>Continuar</strong>."
              }
        },
        {
          where: deviceWhere,
          text: "<strong>Conclua a verificação gratuita de identidade:</strong> o site da Microsoft vai pedir uma foto frente e verso de um documento oficial (<strong>RG ou CNH</strong>) e uma <strong>selfie</strong> para confirmar que você é pessoa física (não cobra nada nem pede cartão). Assim que finalizar, o site abre o painel <strong>Partner Center / Central de Parceiros</strong>.",
          note: "💡 Se der erro na foto do documento, abra o mesmo site pelo navegador <strong>Microsoft Edge</strong>."
        },
        {
          where: deviceWhere,
          text: "No painel do Partner Center, no menu da esquerda clique em <strong>Xbox development consoles</strong> (ou <strong>Consoles de desenvolvimento do Xbox</strong> / <strong>Gerenciar dispositivos do Xbox</strong> — se o menu mostrar apenas <em>Página Inicial, Aplicativos e jogos, Ganhos, Insights</em>, clique primeiro em <strong>Aplicativos e jogos &rarr; Serviços do Xbox &rarr; Xbox development consoles</strong>). Em seguida, clique no sinal de <strong>+</strong> no canto direito e escolha <strong>Enter activation code</strong> (<em>Inserir o código de ativação</em>).",
          note: isPc
            ? "💡 Se ficar em dúvida onde clicar no site da Microsoft, dê play no vídeo logo abaixo — ele mostra clique por clique!"
            : "💡 No celular, se <strong>Aplicativos e jogos</strong> não mostrar seta para expandir (ou se <strong>Xbox development consoles</strong> / o botão <strong>+</strong> ficarem escondidos), toque nos 3 pontinhos (<strong>⋮</strong>) do navegador, marque <strong>Versão para computador</strong> (<em>Para computador</em>) e abra o menu de novo!",
          print: isPc
            ? {
                file: "p1-gerenciar-dispositivos-mais.jpg",
                alt: "Tela Manage Xbox devices clicando no botão + e Enter activation code",
                caption: "Clique no sinal de <strong>+</strong> no canto direito e depois em <strong>Enter activation code</strong>."
              }
            : {
                file: "p1-gerenciar-dispositivos-mais-mobile.jpg",
                alt: "Tela do celular em Consoles de desenvolvimento do Xbox com círculos vermelhos indicando onde tocar: 1 Consoles de desenvolvimento do Xbox One, 2 sinal de +, 3 Inserir o código de ativação",
                caption: "No celular (siga os círculos vermelhos): <strong>①</strong> toque em <strong>Consoles de desenvolvimento do Xbox One</strong> → <strong>②</strong> toque no <strong>+</strong> no canto direito → <strong>③</strong> toque em <strong>Inserir o código de ativação</strong>."
              }
        },
        {
          where: deviceWhere,
          text: "Digite o código que está aparecendo na tela da sua TV e clique no botão preto <strong>Submit</strong> (<em>Enviar</em>).",
          print: isPc
            ? {
                file: "p1-digitar-codigo-submit.jpg",
                alt: "Caixa Enter activation code com botão Submit",
                caption: "Digite o código exato da sua TV e clique em <strong>Submit</strong>."
              }
            : {
                file: "p1-digitar-codigo-submit-mobile.jpg",
                alt: "Caixa Insira o código de ativação com botão Enviar no celular",
                caption: "Digite o código exato da sua TV e toque no botão preto <strong>Enviar</strong> (<em>Submit</em>)."
              }
        },
        {
          where: "xbox",
          text: "Olhe para a TV: assim que aparecer <strong>Console já está ativado</strong>, clique no botão verde <strong>Mudar e reiniciar</strong> (<em>Switch and restart</em>) e aguarde carregar.",
          dangerFirst: true,
          danger: "<strong>⚠️ Antes de clicar:</strong> o Xbox só entra no Modo Dev com <strong>pelo menos 30 GB livres</strong> no armazenamento interno (o ideal é ter 40 GB). Confira em <strong>Configurações → Sistema → Armazenamento</strong> quanto está livre. Se tiver menos, desinstale jogos que não usa em <strong>Meus jogos e aplicativos</strong> e confira o número de novo antes de clicar.",
          note: "⏳ Na primeira vez, o Xbox pode demorar alguns minutos reiniciando. <strong>Não desligue da tomada!</strong> Se passar de <strong>10 minutos</strong> parado sem sair da tela verde, tire foto e chame o suporte no WhatsApp.",
          print: {
            file: "p1-mudar-e-reiniciar.jpg",
            alt: "Botão verde Mudar e reiniciar no Xbox",
            caption: "Clique no botão verde <strong>Mudar e reiniciar</strong> e aguarde o console abrir na tela escura do Modo Desenvolvedor (Dev Home)."
          }
        }
      ],
      videos: isPc
        ? [
            { src: "videos/52yO1shEK8g/01-escolher-conta-individual-gratuita.mp4", start: 240, end: 261, title: "Escolher conta Individual Gratuita" },
            { src: "videos/52yO1shEK8g/02-digitar-codigo-entrar-modo-dev.mp4", start: 585, end: 760, title: "Digitar o código e entrar no Modo Dev" }
          ]
        : [
            { src: "videos/52yO1shEK8g/01-escolher-conta-individual-gratuita.mp4", start: 240, end: 261, title: "Escolher conta Individual Gratuita (mesma opção no celular)" },
            { src: "videos/FNmAyz2xQEs/01-digitar-codigo-ativar-celular.mp4", start: 576, end: 666, title: "Digitar o código no celular e entrar no Modo Dev" }
          ],
      checkpoint: "O Xbox reiniciou e abriu na tela escura do <strong>Modo Desenvolvedor (Dev Home)</strong> — com <em>Games and apps</em> à esquerda e <em>Remote Access</em> à direita.",
      helps: [
        {
          part: 0,
          q: "O site pediu cartão de crédito ou cobrou US$ 19 / US$ 99",
          a: "<p>Você entrou na opção de <strong>Empresa</strong>. Volte ao início em <a href=\"" + URLS.storeDeveloper + "\" target=\"_blank\" rel=\"noopener\">storedeveloper.microsoft.com</a> e escolha <strong>Desenvolvedor individual (Livre / gratuita)</strong>, usando a mesma conta Microsoft do seu Xbox.</p>"
        },
        {
          part: 0,
          q: "A foto do documento (RG/selfie) deu erro 'Ops! Algo deu errado'",
          a: "<p>Abra o site pelo navegador <strong>Microsoft Edge</strong> no seu " + deviceLabel + " — a verificação de documento costuma passar de primeira no Edge.</p>"
        },
        {
          part: 1,
          q: "No menu da Central de Parceiros só aparece 'Início' e 'Ajuda + suporte' (sem Aplicativos e jogos)",
          a: "<p>Isso significa que essa conta Microsoft ainda <strong>não concluiu o cadastro de Desenvolvedor individual</strong> (acontece quando você abre <code>aka.ms/activatexbox</code> antes do cadastro). Volte em <a href=\"" + URLS.storeDeveloper + "\" target=\"_blank\" rel=\"noopener\">storedeveloper.microsoft.com</a>, escolha <strong>Desenvolvedor individual (Gratuito)</strong> e conclua o perfil — só depois o item <strong>Xbox development consoles</strong> aparece.</p>"
        },
        {
          part: 1,
          q: "Na página 'Gerenciar dispositivos do Xbox' não aparece onde digitar o código",
          a: "<p>Clique no sinal de <strong>+</strong> no canto direito da página (como no print do item 5 acima). Só depois disso aparece a opção <em>Enter activation code</em>.</p>"
        },
        {
          part: 1,
          q: "Ficou vários minutos carregando depois do Mudar e reiniciar",
          a: "<p><strong>Não desligue da tomada!</strong> Na primeira entrada no Modo Dev, o Xbox demora mesmo alguns minutos para preparar o sistema. Se <strong>passar de 10 minutos</strong> sem sair do logo verde, tire foto da tela e chame o suporte no WhatsApp.</p>"
        },
        {
          part: 1,
          q: "Apareceu 'Not enough disk space' (precisa de 30 GB livres) ao clicar em Mudar e reiniciar",
          a: "<p>O Xbox precisa de <strong>pelo menos 30 GB livres</strong> no armazenamento interno para entrar no Modo Dev. Desinstale jogos que não usa em <strong>Meus jogos e aplicativos</strong> e confira em <strong>Configurações → Sistema → Armazenamento</strong> que ficou com <strong>30 GB ou mais livres</strong> (o ideal é 40 GB). Só então abra o <strong>Xbox Dev Mode</strong> e clique em <strong>Mudar e reiniciar</strong> de novo — não precisa de código novo, o console já está ativado.</p>"
        },
        {
          part: 1,
          q: "Apareceu 'Algo deu errado' com o erro E208 depois do Mudar e reiniciar",
          a: "<p>Na tela do erro, escolha <strong>Reiniciar este Xbox</strong>: ele volta ao Xbox normal <strong>sem apagar nada</strong>. Confira em <strong>Configurações → Sistema → Armazenamento</strong> se tem <strong>30 GB ou mais livres</strong> (libere espaço se faltar) e tente <strong>Mudar e reiniciar</strong> no Xbox Dev Mode só mais <strong>uma vez</strong>. Se o E208 voltar, tire foto e chame o suporte no WhatsApp. <strong>Não</strong> use <em>Redefinir</em> nem atualização offline por conta própria.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 2 — Reservar espaço (30 GB na memoria interna ja cobre varios pacotes)
    // -----------------------------------------------------------------------
    var storageAmount = isUsb
      ? "<strong>5 GB a 10 GB</strong> (como os jogos vão ficar no pendrive/HD externo, isso já cabe todos os emuladores — se pretender salvar outro pacote na memória interna depois, reserve <strong>30 GB ou mais</strong> já agora)."
      : (jogo === "retroarch"
        ? "pelo menos <strong>30 GB</strong> (o pacote de clássicos exige no mínimo <strong>18 GB</strong> para extrair na memória interna, e reservar <strong>30 GB ou mais</strong> já deixa espaço se você quiser instalar Xbox 360 ou PS2 depois sem mexer aqui de novo!)."
        : (jogo === "xenia"
          ? "pelo menos <strong>30 GB</strong> (ou o quanto couber livre no console — cada jogo de Xbox 360 ocupa cerca de 5 GB a 8 GB, reservar <strong>30 GB ou mais</strong> já deixa espaço para outros pacotes e você pode excluir jogos dentro do próprio Xenia sem perder seus saves!)."
          : "pelo menos <strong>30 GB</strong> (ou o quanto couber livre no console — cada jogo de PlayStation 2 ocupa em média 1 GB a 4 GB, reservar <strong>30 GB ou mais</strong> já deixa espaço para outros pacotes e você pode excluir jogos dentro do próprio XBSX2 sem perder seus saves no Memory Card!)."));

    var storageHelps = [
      {
        q: "Não encontrei o botão Menu no controle",
        a: "<p>Olhe a ilustração no topo desta tela: é o botão redondo pequeno com <strong>3 risquinhos horizontais (☰)</strong>, que fica logo à direita do botão luminoso do Xbox.</p>"
      },
      {
        q: "A barra do Manage dev storage ficou travada em 5 GB (ou não deixa aumentar)",
        a: isUsb
          ? "<p><strong>Sem problema!</strong> Como você vai colocar os jogos no <strong>pendrive ou HD externo</strong>, <strong>5 GB já bastam perfeitamente</strong> para instalar os emuladores — pode salvar com 5 GB mesmo e seguir para o próximo passo.</p>"
          : ((jogo === "xenia" || jogo === "ps2")
            ? "<p>O Xbox só libera na barra o <strong>espaço livre real</strong> do HD interno do seu Xbox normal (" + (jogo === "xenia" ? "cada jogo de Xbox 360 ocupa em média 5 GB a 8 GB" : "cada jogo de PlayStation 2 ocupa em média 1 GB a 4 GB") + "). Você tem duas opções:<br>1) <strong>Liberar espaço no Xbox normal (recomendado):</strong> clique em <em>Leave Dev Mode</em> (escolha <strong>DESABILITAR E MANTER ARMAZENAMENTO</strong>), apague 1 ou 2 jogos grandes no Xbox normal, volte ao Modo Dev e aumente a barra para 30 GB ou mais (faça isso <strong>antes</strong> de instalar o " + (jogo === "xenia" ? "Xenia" : "XBSX2") + ").<br>2) <strong>Ou usar um pendrive / HD externo (32 GB+):</strong> aí <strong>5 GB</strong> na memória interna bastam!" +
              (isPc ? "</p>" + renderActions([{ label: "Mudar para caminho com Pendrive / HD externo", style: "btn-blue", switchBranch: { usb: "sim", passo: 2 } }]) : "</p>")
            : "<p>O Xbox só libera na barra o <strong>espaço livre real</strong> do HD interno do seu Xbox normal. Você tem duas opções:<br>1) <strong>Liberar espaço no Xbox normal (recomendado):</strong> clique em <em>Leave Dev Mode</em> (escolha <strong>DESABILITAR E MANTER ARMAZENAMENTO</strong>), apague 1 ou 2 jogos grandes no Xbox normal, volte ao Modo Dev e aumente a barra para 30 GB ou mais (faça isso <strong>antes</strong> de instalar os emuladores).<br>2) <strong>Ou seguir com menos de 18 GB (ex.: 5 GB ou 12 GB):</strong> nesse caso, <strong>não envie o pacote completo <code>roms10gb.zip</code> para a memória interna</strong> no Passo 7 (ele exige pelo menos 18 GB para extrair e dará erro <code>0x80070070</code>) — use um <strong>pendrive/HD externo</strong> ou baixe <strong>jogos individuais menores</strong> pelo portal da loja (<code>emulators.digitalstoregames.com/acesso</code>).</p>")
      }
    ];

    steps.push({
      badge: "Espaço do Modo Dev",
      title: "Reserve o espaço do Modo Dev AGORA",
      sub: "Faça este passo ANTES de instalar qualquer emulador — se mudar esse espaço depois, o Xbox apaga os emuladores já instalados.",
      visual: {
        file: "controle-menu-storage.svg",
        alt: "Botão Menu de três linhas e barra Manage dev storage",
        caption: "No controle, aperte o botão Menu (☰ — 3 risquinhos), que fica à direita do botão luminoso Xbox."
      },
      items: [
        {
          where: "xbox",
          text: "Na tela escura do <strong>Dev Home</strong> na TV, aperte o botão <strong>Menu (☰ — 3 risquinhos)</strong> no controle e clique em <strong>Manage dev storage</strong>.",
          print: {
            file: "p2-menu-manage-dev-storage.jpg",
            alt: "Menu lateral no Dev Home com Manage dev storage destacado em verde",
            caption: "Quando apertar o botão <strong>☰</strong> no controle, abre esse menu na esquerda — clique em <strong>Manage dev storage</strong>."
          }
        },
        {
          where: "xbox",
          text: "Arraste a barra para a direita até reservar " + storageAmount + " Depois aperte o botão <strong>Save</strong> (Salvar) e aguarde o Xbox reiniciar.",
          print: {
            file: "p2-barra-dev-storage.jpg",
            alt: "Barra Dev storage com botão Save",
            caption: "Ajuste o número na barra e clique no botão <strong>Save</strong> logo abaixo."
          }
        }
      ],
      videos: [
        { src: "videos/SPRt7lwKtkY/05-manage-dev-storage-reservar-espaco.mp4", start: 860, end: 925, title: "Como abrir Manage dev storage e reservar espaço" }
      ],
      checkpoint: "O Xbox reiniciou e voltou para a tela escura <strong>Dev Home</strong> com o espaço já reservado.",
      helps: storageHelps
    });

    // -----------------------------------------------------------------------
    // PASSO 3 — Ligar Acesso Remoto no Xbox e anotar o IP
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Acesso Remoto",
      title: "Ligue o Acesso Remoto no Xbox e anote o endereço",
      sub: "Isso cria um endereço de internet interno para o seu " + deviceLabel + " enviar o emulador direto para o Xbox pelo Wi-Fi da sua casa.",
      visual: {
        file: "dev-home-ip.svg",
        alt: "Tela Dev Home mostrando Remote Access e o endereço https://192.168.X.X:11443",
        caption: "Você vai ativar a caixinha Enable Xbox Device Portal e anotar o endereço completo com https:// e :11443."
      },
      items: [
        {
          where: "xbox",
          text: "Na tela do <strong>Dev Home</strong> na TV, leve o cursor até o quadrinho <strong>Remote Access</strong> (canto inferior direito) e clique em <strong>Remote Access Settings</strong>.",
          print: {
            file: "p3-remote-access-ip.jpg",
            alt: "Dev Home mostrando Remote Access Settings no canto inferior direito",
            caption: "No canto inferior direito da TV, clique no botão <strong>Remote Access Settings</strong>."
          }
        },
        {
          where: "xbox",
          text: "Marque a caixinha <strong>Enable Xbox Device Portal</strong> (ela precisa ficar com o visto verde ✅). Depois clique em <strong>Close</strong> lá embaixo.",
          note: "💡 Não precisa criar senha em <em>Authentication</em> na rede da sua casa — pode deixar desmarcado para ficar mais fácil! <em>(No vídeo abaixo essa caixinha já aparecia marcada de antes, mas você não precisa marcá-la.)</em>",
          print: {
            file: "p3-enable-device-portal.jpg",
            alt: "Caixinha Enable Xbox Device Portal marcada em verde",
            caption: "Deixe marcada a primeira caixinha: <strong>Enable Xbox Device Portal</strong>."
          }
        },
        {
          where: "xbox",
          text: "De volta ao <strong>Dev Home</strong>, olhe novamente o quadrinho <strong>Remote Access</strong> no canto inferior direito e <strong>anote exatamente o endereço que aparece na SUA TV</strong> (parecido com <code>https://192.168.3.11:11443</code> — o número da sua casa será diferente do exemplo!).",
          note: "⚠️ Anote tudo: o <code>https://</code> (com <strong>S</strong>), os números com os pontinhos e o <code>:11443</code> no final!"
        }
      ],
      videos: [
        { src: "videos/52yO1shEK8g/03-ativar-remote-access-ip.mp4", start: 830, end: 854, title: "Ativar Remote Access e localizar o endereço IP" }
      ],
      checkpoint: "A caixinha <strong>Enable Xbox Device Portal</strong> está marcada ✅ e você tem o endereço <code>https://192.168...:11443</code> anotado.",
      helps: [
        {
          q: "Aparece só https://:11443 (sem número 192.168...) ou https://XBOXONE:11443",
          a: "<p>Isso acontece quando o Xbox está <strong>sem conexão de rede ativa no Modo Dev</strong> (pode aparecer também <em>Xbox Network: unknown</em>).<br>1) No menu da esquerda do <strong>Dev Home</strong>, vá em <strong>Settings</strong> e clique no botão <strong>Launch Settings</strong> (abre as configurações reais do console — o item lateral <em>Xbox Network</em> só mostra o status e não lista redes Wi-Fi).<br>2) Entre em <strong>Rede (Network)</strong> e conecte no <strong>Wi-Fi da sua casa</strong> (ou confira se o cabo de rede está bem encaixado).<br>3) Volte em <strong>Home</strong> e olhe <strong>Remote Access</strong> de novo — o endereço com número (ex.: <code>https://192.168.X.X:11443</code>) vai aparecer.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 4 — Abrir o Device Portal no navegador (PC OU Celular)
    // -----------------------------------------------------------------------
    var step4Items = isPc
      ? [
          {
            where: "pc",
            text: "Confirme que o seu computador está conectado no <strong>mesmo Wi-Fi (ou cabo do mesmo roteador)</strong> que o Xbox.",
            print: {
              file: "p4-mesmo-wifi-pc.jpg",
              alt: "Como conferir perto do relógio do Windows se o computador está no mesmo Wi-Fi do Xbox",
              caption: "Clique no ícone de Wi-Fi perto do relógio (canto inferior direito) e confirme que é a <strong>mesma rede do Xbox</strong> (e sem VPN ligada)."
            }
          },
          {
            where: "pc",
            text: "Abra o <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong> e faça exatamente assim no teclado para não digitar no lugar errado:<br><strong>1)</strong> Segure a tecla <kbd>Ctrl</kbd> (no canto inferior esquerdo do teclado) e aperte a tecla <kbd>L</kbd> uma vez — isso já seleciona a barra lá em cima sozinho.<br><strong>2)</strong> Aperte a tecla <kbd>Backspace</kbd> (a tecla de apagar texto com uma seta para a esquerda, logo acima do <kbd>Enter</kbd>) para limpar o que estiver escrito.<br><strong>3)</strong> Digite o endereço exato da tela do Xbox (com <code>https://</code> no começo e <code>:11443</code> no final, ex.: <code>https://192.168.1.215:11443</code>) e aperte <kbd>Enter</kbd>.",
            danger: "<strong>⚠️ NÃO digite na caixa grande do Google no meio da tela!</strong> Se abrir uma pesquisa do Google, você digitou no lugar errado — aperte <kbd>Ctrl</kbd> + <kbd>L</kbd>, depois <kbd>Backspace</kbd>, digite de novo e aperte <kbd>Enter</kbd>.",
            print: {
              file: "p4-barra-enderecos-pc.jpg",
              alt: "Navegador Chrome destacando em verde a barra de endereços lá em cima com atalho Ctrl + L e Backspace, e em vermelho onde NÃO digitar no Google",
              caption: "<strong>Verde (lá em cima):</strong> onde digitar (use <kbd>Ctrl</kbd> + <kbd>L</kbd> → <kbd>Backspace</kbd> → <kbd>Enter</kbd>). <strong>Vermelho (no meio):</strong> NÃO digite na busca do Google!"
            }
          },
          {
            where: "pc",
            text: "Vai aparecer uma tela de aviso dizendo <strong>'Sua conexão não é particular'</strong> — <strong>não se assuste, é 100% normal!</strong> Clique em <strong>Avançado</strong> e depois no link <strong>Ir para 192.168... (não seguro)</strong>.",
            print: {
              file: "p4-aviso-seguranca-navegador.jpg",
              alt: "Tela de aviso do navegador clicando em Ir para 192.168 não seguro",
              caption: "Clique em <strong>Avançado</strong> e depois em <strong>Ir para 192.168... (não seguro)</strong>, igual ao print."
            }
          },
          {
            where: "pc",
            text: "Pronto! Vai abrir o painel branco e verde do <strong>Xbox Device Portal</strong> (com <em>My games &amp; apps</em> no meio). <strong>Deixe essa aba aberta</strong> para o próximo passo!",
            print: {
              file: "p4-device-portal-aberto.jpg",
              alt: "Painel do Xbox Device Portal aberto no navegador",
              caption: "Quando aparecer esta tela com o botão verde <strong>Add</strong> e o menu lateral escuro, deu tudo certo!"
            }
          }
        ]
      : [
          {
            where: "phone",
            text: "<strong>PASSO MUITO IMPORTANTE:</strong> puxe a barra do celular e <strong>DESLIGUE os dados móveis (4G/5G)</strong>. Deixe ligado <strong>apenas o Wi-Fi</strong> da mesma rede do Xbox!"
          },
          {
            where: "phone",
            text: "Abra o navegador <strong>Chrome</strong> (Android) ou <strong>Safari</strong> (iPhone) e toque na barra de endereços lá no topo (<strong>não</strong> digite na busca do Google). Digite o endereço da TV com <code>https://</code> no começo e <code>:11443</code> no final e toque em <strong>Ir</strong>.",
            print: {
              file: "p4-barra-enderecos-mobile.jpg",
              alt: "Navegador no celular mostrando em verde a barra de endereços no topo e em vermelho onde NÃO digitar na busca do Google",
              caption: "<strong>Verde (no topo):</strong> toque na barra lá em cima para digitar. <strong>Vermelho (no meio):</strong> NÃO digite na pesquisa do Google!"
            }
          },
          {
            where: "phone",
            text: "Vai aparecer um aviso de segurança (<strong>'Sua conexão não é particular'</strong> no Android ou <strong>'Esta conexão não é privada'</strong> no iPhone) — <strong>é 100% normal e seguro!</strong><br>• <strong>Android (Chrome):</strong> toque em <strong>Avançado</strong> &rarr; <strong>Ir para 192.168... (não seguro)</strong>.<br>• <strong>iPhone (Safari):</strong> toque em <strong>Mostrar detalhes</strong> &rarr; <strong>visitar este site</strong>.",
            note: "💡 Dica no Chrome do celular: toque nos 3 pontinhos (<strong>⋮</strong>) lá no topo e marque <strong>Para computador</strong> — assim o painel do Xbox aparece inteirinho na tela sem cortar os botões!",
            print: {
              file: "p4-aviso-seguranca-navegador-mobile.jpg",
              alt: "Tela de aviso Sua conexão não é particular no celular tocando em Avançado e Ir para 192.168 não seguro",
              caption: "No Chrome do celular: toque em <strong>Avançado</strong> (esquerda) e depois em <strong>Ir para 192.168... (não seguro)</strong> (direita). No Safari do iPhone: <strong>Mostrar detalhes</strong> → <strong>visitar este site</strong>."
            }
          },
          {
            where: "phone",
            text: "Pronto! Vai abrir o painel do <strong>Xbox Device Portal</strong> no navegador do celular. <strong>Deixe essa aba aberta</strong> para o próximo passo!",
            print: {
              file: "p4-device-portal-aberto-mobile.jpg",
              alt: "Painel do Xbox Device Portal aberto no navegador do celular",
              caption: "Quando aparecer esta tela no celular com o botão verde <strong>Add</strong> e o menu lateral escuro, deu tudo certo!"
            }
          }
        ];

    steps.push({
      badge: "Conexão pelo " + (isPc ? "Computador" : "Celular"),
      title: "Abra a página do Xbox no seu " + deviceLabel,
      sub: isPc
        ? "Agora vamos conectar o seu computador ao Xbox pela rede da sua casa."
        : "Agora vamos conectar o seu celular ao Xbox pelo Wi-Fi da sua casa (com 4G/5G desligado).",
      visual: {
        file: "aviso-nao-seguro.svg",
        alt: "Pular o aviso Sua conexão não é particular clicando em Avançado e Ir para site",
        caption: "Pular este aviso é 100% seguro: o navegador só avisa porque essa página está rodando dentro do seu próprio Xbox."
      },
      extraVisual: !isPc ? {
        file: "wifi-mesma-rede.svg",
        alt: "Celular e Xbox no mesmo Wi-Fi sem 4G/5G",
        caption: "Regra de ouro no celular: desligue o 4G/5G para o celular enxergar o Xbox."
      } : null,
      items: step4Items,
      videos: isPc
        ? [
            { src: "videos/SPRt7lwKtkY/01-abrir-endereco-xbox-pular-aviso.mp4", start: 90, end: 111, title: "Abrir o endereço do Xbox e pular o aviso de segurança" }
          ]
        : [
            { src: "videos/gbCBdMu9x8M/01-abrir-device-portal-celular.mp4", start: 276, end: 345, title: "Abrir o endereço do Xbox no celular e pular o aviso de segurança" }
          ],
      checkpoint: "Abriu o painel branco e verde do <strong>Xbox Device Portal</strong> com o menu lateral <strong>Home</strong>, <strong>My games &amp; apps</strong> e <strong>File Explorer</strong>.",
      helps: [
        {
          q: "Deu erro ERR_ADDRESS_UNREACHABLE ou 'Não é possível acessar esse site'",
          a: "<p>Esse erro significa que o seu " + deviceLabel + " <strong>não está na mesma rede do Xbox</strong> (trocar de navegador ou digitar <code>XBOXONE:11443</code> <strong>não resolve</strong>).<br>1) " + (isPc ? "Confirme que o computador está no <strong>mesmo roteador</strong> do Xbox (sem repetidor ou rede de convidados diferente)." : "<strong>Desligue os dados móveis (4G/5G)</strong> e conecte no <strong>Wi-Fi do roteador onde o Xbox está</strong> (se o Xbox está no cabo, use o Wi-Fi desse mesmo roteador; evite repetidor ou rede de convidados).") + "<br>2) <strong>Confira o IP do seu " + (isPc ? "computador" : "celular") + ":</strong> " + (isPc ? "em Configurações de Rede / Wi-Fi" : "no Android vá em <em>Configurações &rarr; Wi-Fi &rarr; toque na rede conectada</em>; no iPhone vá em <em>Ajustes &rarr; Wi-Fi &rarr; ⓘ</em>") + " e compare os <strong>3 primeiros números</strong> com o IP do Xbox (ex.: <code>192.168.1.x</code> vs <code>10.0.0.x</code>).<br>• Se forem <strong>diferentes</strong>: você está em outra rede — conecte no Wi-Fi do roteador do Xbox e abra o endereço de novo.<br>• Se forem <strong>iguais</strong> e continuar sem abrir: tire foto da tela de erro e do IP e mande no nosso WhatsApp.<br><em>(O IP do Xbox só muda se você trocar a rede do próprio Xbox, como cabo &harr; Wi-Fi — nesse caso, confira o novo número em Remote Access.)</em></p>"
        },
        {
          q: "Deu erro ERR_CONNECTION_RESET ou ERR_CONNECTION_ABORTED",
          a: "<p>1) Confira se digitou exatamente <strong><code>https://</code></strong> (com <strong>S</strong> no começo) e <strong><code>:11443</code></strong> no final, na barra de endereços lá no topo (" + (isPc ? "aperte <kbd>Ctrl</kbd> + <kbd>L</kbd> e <kbd>Backspace</kbd> para ir direto nela — " : "") + "não digite na busca do Google).<br>2) No Xbox, abra <strong>Remote Access Settings</strong> e confirme se <strong>Enable Xbox Device Portal</strong> está marcado ✅ (se já estiver, desmarque &rarr; clique em <em>Close</em> &rarr; abra de novo e marque novamente).<br>3) Se continuar dando <code>ERR_CONNECTION_RESET</code>, clique em <strong>Reset SSL certificates</strong> nessa mesma tela, depois clique em <strong>Restart console</strong> no Dev Home e tente de novo (e pause qualquer VPN/antivírus bloqueando rede local).</p>"
        },
        {
          q: "Pediu usuário e senha ao abrir a página",
          a: "<p>Isso só aparece se a opção <strong>Authentication</strong> tiver sido marcada lá no Xbox. Como no Passo 3 recomendamos deixá-la desmarcada, abra <strong>Remote Access Settings</strong> no Xbox, desmarque <em>Require authentication</em> e clique em <em>Close</em> (ou digite o usuário e a senha que você cadastrou lá).</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 5 — Baixar e instalar o emulador EXATO do ramo dele
    // -----------------------------------------------------------------------
    var isXeniaFallback = (jogo === "xenia" && state.xeniaModo === "fallback");
    var isPs2Fallback = (jogo === "ps2" && state.ps2Modo === "fallback");
    var emuName, emuFileDesc, emuActions;
    if (jogo === "xenia") {
      if (!isXeniaFallback) {
        emuName = "Xenia (Xbox 360 com Catálogo Integrado)";
        emuFileDesc = "Clique no botão verde acima para baixar direto o novo aplicativo <code>xenia-uwp.msixbundle</code> (~7,5 MB) no seu " + deviceLabel + ". Ele já vem com <strong>mais de 3.200 jogos de Xbox 360</strong> para baixar direto pela TV usando só o controle!";
        emuActions = [
          { label: "Baixar Novo Xenia com Catálogo Integrado (xenia-uwp.msixbundle)", href: URLS.xeniaUwp }
        ];
      } else {
        emuName = "Xenia Canary Clássico (Modo Alternativo)";
        emuFileDesc = "Clique no botão verde acima para baixar direto o arquivo clássico <code>Xbox360.appx</code> no seu " + deviceLabel + ".";
        emuActions = [
          { label: "Baixar Xenia Clássico (Xbox360.appx) — modo alternativo", href: URLS.xeniaAppx }
        ];
      }
    } else if (jogo === "retroarch") {
      emuName = "RetroArch (Jogos Clássicos)";
      emuFileDesc = "Clique no botão verde acima para baixar direto o arquivo <code>Retroarch.msixbundle</code> (~465 MB) no seu " + deviceLabel + ".";
      emuActions = [
        { label: "Baixar RetroArch (Retroarch.msixbundle) — download direto", href: URLS.retroarchMsix }
      ];
    } else if (!isPs2Fallback) {
      if (isOne) {
        emuName = "Novo XBSX2 (PlayStation 2 com Catálogo + BIOS — Xbox One)";
        emuFileDesc = "Como o seu console é <strong>Xbox One</strong>, clique no botão azul acima para baixar direto o novo aplicativo <code>xbsx2-one.msixbundle</code> (~25 MB) no seu " + deviceLabel + ". Ele já vem com <strong>mais de 2.200 jogos de PlayStation 2</strong> para baixar direto pela TV e <strong>a BIOS já vem configurada automaticamente</strong> (a versão comum de Series fecha sozinha no Xbox One).";
        emuActions = [
          { label: "Baixar Novo XBSX2 com Catálogo + BIOS para Xbox One (xbsx2-one.msixbundle)", href: URLS.xbsx2One, style: "btn-blue" }
        ];
      } else {
        emuName = "Novo XBSX2 (PlayStation 2 com Catálogo + BIOS — Xbox Series)";
        emuFileDesc = "Clique no botão verde acima para baixar direto o novo aplicativo <code>xbsx2-series.msixbundle</code> (~25 MB) no seu " + deviceLabel + ". Ele já vem com <strong>mais de 2.200 jogos de PlayStation 2</strong> para baixar direto pela TV usando só o controle e <strong>a BIOS já vem configurada automaticamente</strong>!";
        emuActions = [
          { label: "Baixar Novo XBSX2 com Catálogo + BIOS para Xbox Series (xbsx2-series.msixbundle)", href: URLS.xbsx2Series }
        ];
      }
    } else if (isOne) {
      emuName = "XBSX2 Clássico (PlayStation 2 — modo alternativo Xbox One)";
      emuFileDesc = "Como o seu console é <strong>Xbox One</strong>, clique no botão azul acima para baixar direto a versão clássica SSE4 do <strong>XBSX2</strong> para Xbox One (a versão AVX2 fecha sozinha no Xbox One).";
      emuActions = [
        { label: "Baixar XBSX2 Clássico para Xbox One (SSE4) — modo alternativo", href: URLS.xbsx2Sse4, style: "btn-blue" }
      ];
    } else {
      emuName = "XBSX2 Clássico (PlayStation 2 — modo alternativo Xbox Series)";
      emuFileDesc = "Clique no botão verde acima para baixar direto o arquivo clássico <code>XBSX2.AVX2.msix</code> no seu " + deviceLabel + ".";
      emuActions = [
        { label: "Baixar XBSX2 Clássico para Xbox Series (XBSX2.AVX2.msix) — modo alternativo", href: URLS.xbsx2Avx2 }
      ];
    }

    var uninstallDanger = "<strong>⚠️ ATENÇÃO ANTES DE DESINSTALAR:</strong> remover um emulador (<em>Uninstall</em>) <strong>pode apagar jogos, configurações e saves guardados na memória interna desse aplicativo</strong> (diferente de apagar só 1 jogo dentro do app). Se você já tem jogos ou saves importantes na memória interna e não quer arriscar perdê-los, faça cópia antes pelo File Explorer ou fale com o suporte no WhatsApp. <em>(Jogos gravados em pendrive/HD externo não são apagados ao desinstalar o app.)</em>";

    var step5Helps = [
      {
        q: "Deu erro 0x80073d06 ao clicar em Start para instalar o emulador",
        danger: uninstallDanger,
        a: (jogo === "xenia" && !isXeniaFallback)
          ? "<p>Esse código (<code>0x80073d06</code>) quer dizer que <strong>o seu Xbox já tem uma versão igual ou mais recente do Xenia instalada</strong> (o console só bloqueia quando o arquivo enviado é de uma versão igual ou mais antiga que a instalada).<br>0) <strong>Veio atualizar pelo aviso do Xenia na TV?</strong> Então o arquivo enviado foi o antigo. <strong>Não desinstale</strong> para atualizar: baixe de novo no botão verde e, em <strong>Escolher arquivo</strong>, pegue o <strong>mais novo</strong> da pasta <em>Downloads</em> (pode se chamar <code>xenia-uwp (1).msixbundle</code>). Depois confira na TV: Novo Xenia &rarr; <strong>Configuracoes</strong> &rarr; <strong>Versao instalada</strong>.<br>1) <strong>Confira primeiro</strong> (se não veio atualizar): se você já tinha instalado o novo Xenia com catálogo, <strong>não precisa desinstalar nem instalar de novo</strong> — avance direto para o Passo 6.<br>2) <strong>Só se precisar trocar de versão</strong> (ex.: substituir um Xenia sem catálogo): após ler o aviso vermelho acima, desinstale o emulador atual (na TV, selecione o Xenia em <em>Games and apps</em> e aperte <strong>View ⧉ &rarr; Uninstall</strong>, ou remova em <em>Installed apps</em> no Device Portal), depois clique em <strong>Add</strong> novamente e envie o novo <code>xenia-uwp.msixbundle</code>.<br>3) <strong>Importante após reinstalar:</strong> a nova instalação volta como <code>App</code> — <strong>refaça o Passo 6</strong> para marcar <strong><code>Game</code></strong> de novo e clique em <strong>Restart console</strong>!</p>"
          : (jogo === "ps2" && !isPs2Fallback)
            ? "<p>Esse código (<code>0x80073d06</code>) quer dizer que <strong>o seu Xbox já tem uma versão igual ou mais recente do XBSX2 instalada</strong> (o console só bloqueia quando o arquivo enviado é de uma versão igual ou mais antiga que a instalada).<br>1) <strong>Confira primeiro:</strong> se você já tinha instalado o novo XBSX2 com catálogo, <strong>não precisa desinstalar nem instalar de novo</strong> — avance direto para o Passo 6.<br>2) <strong>Só se precisar trocar de versão</strong> (ex.: substituir o XBSX2 antigo sem catálogo / sem BIOS): após ler o aviso vermelho acima, desinstale a versão anterior (na TV, selecione o XBSX2 em <em>Games and apps</em> e aperte <strong>View ⧉ &rarr; Uninstall</strong>, ou remova em <em>Installed apps</em> no Device Portal), depois clique em <strong>Add</strong> novamente e envie o novo <code>" + (isOne ? "xbsx2-one.msixbundle" : "xbsx2-series.msixbundle") + "</code>.<br>3) <strong>Importante após reinstalar:</strong> a nova instalação volta como <code>App</code> — <strong>refaça o Passo 6</strong> para marcar <strong><code>Game</code></strong> de novo e clique em <strong>Restart console</strong>!</p>"
            : "<p>Esse código (<code>0x80073d06</code>) quer dizer que <strong>o seu Xbox já tem uma versão igual ou mais recente desse emulador instalada</strong> (o console só bloqueia quando o arquivo enviado é de uma versão igual ou mais antiga que a instalada).<br>1) <strong>Confira primeiro na TV em Games and apps:</strong> se o emulador já aparece lá, <strong>não precisa desinstalar nem instalar de novo</strong> — avance direto para o Passo 6 (entrar com sua conta e mudar para <strong>Game</strong>).<br>2) <strong>Só se precisar substituir pelo arquivo da loja:</strong> após ler o aviso vermelho acima, desinstale o emulador atual (na TV, selecione ele e aperte <strong>View ⧉ &rarr; Uninstall</strong>, ou remova em <em>Installed apps</em> no Device Portal) e depois clique em <strong>Add</strong> novamente.<br>3) <strong>Importante após reinstalar:</strong> a nova instalação volta como <code>App</code> — <strong>refaça o Passo 6</strong> para marcar <strong><code>Game</code></strong> de novo e clique em <strong>Restart console</strong>!</p>"
      },
      {
        q: isPc
          ? "Cliquei no arquivo .appx / .msix / .msixbundle no PC e o Windows deu erro de certificado"
          : "Toquei no arquivo .appx / .msix / .msixbundle no celular e ele não abriu / deu erro",
        a: isPc
          ? "<p>Você <strong>não deve abrir</strong> o arquivo no Windows! Feche essa janela e envie o arquivo <strong>para o Xbox</strong> usando o botão verde <strong>Add</strong> no Device Portal (print do item 2).</p>"
          : "<p>Você <strong>não deve abrir nem instalar</strong> esse arquivo no celular! Ele serve apenas para enviar <strong>para o Xbox</strong> usando o botão verde <strong>Add</strong> no Xbox Device Portal (print do item 2).</p>"
      },
      {
        q: "A tela pediu 'Choose any necessary dependencies' — o que eu coloco?",
        a: "<p><strong>Nada!</strong> O emulador é um arquivo único. Clique direto no botão verde <strong>Start</strong> (print do item 3).</p>"
      },
      {
        q: "Cliquei em Done mas o emulador não aparece em Games and apps na TV",
        a: "<p>O emulador aparece imediatamente em <em>Games and apps</em> assim que a instalação termina. Se não apareceu (ou mostrou <em>No status information available</em>), a instalação <strong>não foi concluída</strong>.<br>Repita <strong>Add &rarr; Escolher arquivo &rarr; Next &rarr; Start</strong> e aguarde a barrinha verde chegar ao fim e mostrar <strong><code>Package Successfully Registered</code></strong> antes de clicar em <strong>Done</strong>. Se continuar sem aparecer, tire foto da seção <em>My games &amp; apps</em> no navegador e mande no nosso WhatsApp.</p>"
      }
    ];
    if (jogo === "xenia") {
      if (!isXeniaFallback) {
        step5Helps.push({
          q: "Não consegui instalar o novo Xenia com Catálogo (usar versão clássica alternativa)",
          a: "<p>Se por algum motivo o arquivo <code>xenia-uwp.msixbundle</code> não instalar no seu console, você pode usar a versão clássica (<code>Xbox360.appx</code>) baixando os jogos pelo PC ou portal:</p>" +
            renderActions([{ label: "Mudar para Xenia Clássico (modo alternativo)", style: "btn-secondary", switchBranch: { xeniaModo: "fallback", passo: 5 } }])
        });
      } else {
        step5Helps.push({
          q: "Quero voltar para o Novo Xenia com Catálogo Integrado (mais fácil)",
          a: "<p>O novo Xenia permite baixar os jogos de Xbox 360 direto pela TV usando o controle:</p>" +
            renderActions([{ label: "Voltar para o Novo Xenia com Catálogo", style: "btn-blue", switchBranch: { xeniaModo: "app", passo: 5 } }])
        });
      }
    } else if (jogo === "ps2") {
      if (!isPs2Fallback) {
        step5Helps.push({
          q: "Não consegui instalar o novo XBSX2 com Catálogo (usar versão clássica alternativa)",
          a: "<p>Se por algum motivo o arquivo do novo XBSX2 não instalar no seu console, você pode usar a versão clássica com BIOS manual e jogos pelo portal:</p>" +
            renderActions([{ label: "Mudar para XBSX2 Clássico (modo alternativo)", style: "btn-secondary", switchBranch: { ps2Modo: "fallback", passo: 5 } }])
        });
      } else {
        step5Helps.push({
          q: "Quero voltar para o Novo XBSX2 com Catálogo + BIOS já inclusa (mais fácil)",
          a: "<p>O novo XBSX2 já vem com a BIOS configurada automaticamente e permite baixar os jogos de PS2 direto pela TV usando o controle:</p>" +
            renderActions([{ label: "Voltar para o Novo XBSX2 com Catálogo", style: "btn-blue", switchBranch: { ps2Modo: "app", passo: 5 } }])
        });
      }
    }

    steps.push({
      badge: "Instalar Emulador",
      title: "Instale o " + emuName,
      sub: "Você só vai baixar o arquivo no seu " + deviceLabel + " e enviar para o Xbox pela página que acabou de abrir. Veja nos prints como é fácil:",
      actions: emuActions,
      visual: {
        file: "device-portal-add.svg",
        alt: "Instalar emulador no Device Portal clicando em Add, Choose file, Next e Start",
        caption: "Resumo rápido: Add → Choose file → Next → Start → Done."
      },
      items: [
        {
          where: deviceWhere,
          text: emuFileDesc,
          danger: "<strong>⚠️ NÃO clique duas vezes para abrir nem extrair</strong> esse arquivo <code>.appx</code>, <code>.msix</code> ou <code>.msixbundle</code> no seu " + deviceLabel + "! Ele só serve para enviar para o Xbox no passo abaixo."
        },
        {
          where: deviceWhere,
          text: "Volte na aba do <strong>Xbox Device Portal</strong>, clique no botão verde <strong>Add</strong> (em <em>My games &amp; apps</em>), clique em <strong>Escolher arquivo</strong> (<em>Choose file</em>), selecione o arquivo que você acabou de baixar e clique em <strong>Next</strong>.",
          print: isPc
            ? {
                file: "p5-device-portal-choose-file.jpg",
                alt: "Modal Deploy or Install Application com Escolher arquivo e Next",
                caption: "Clique em <strong>Add</strong> → <strong>Escolher arquivo</strong> (escolha o emulador baixado) → botão verde <strong>Next</strong>."
              }
            : {
                file: "p5-device-portal-choose-file-mobile.jpg",
                alt: "Modal Deploy or Install Application no celular com Escolher arquivo e Next",
                caption: "No celular: toque em <strong>Add</strong> → <strong>Escolher arquivo</strong> (procure na pasta <em>Downloads</em>) → botão verde <strong>Next</strong>."
              }
        },
        {
          where: deviceWhere,
          text: "Vai aparecer a tela <em>Choose any necessary dependencies</em>. <strong>NÃO selecione nada nela</strong> — clique direto no botão verde <strong>Start</strong>!",
          print: isPc
            ? {
                file: "p5-device-portal-dependencies-start.jpg",
                alt: "Tela de Dependencies vazia com botão verde Start",
                caption: "Deixe essa caixinha vazia mesmo e clique direto em <strong>Start</strong>."
              }
            : {
                file: "p5-device-portal-dependencies-start-mobile.jpg",
                alt: "Tela Choose any necessary dependencies vazia no celular com botão verde Start",
                caption: "No celular: deixe essa caixinha vazia mesmo e toque direto no botão verde <strong>Start</strong>."
              }
        },
        {
          where: deviceWhere,
          text: "Aguarde a barrinha verde encher até aparecer <strong>Package Successfully Registered</strong> e clique no botão verde <strong>Done</strong>.",
          print: isPc
            ? {
                file: "p5-device-portal-done.jpg",
                alt: "Barrinha verde completa com Package Successfully Registered e botão Done",
                caption: "Quando aparecer <strong>Package Successfully Registered</strong>, clique em <strong>Done</strong> — o emulador já está na sua TV!"
              }
            : {
                file: "p5-device-portal-done-mobile.jpg",
                alt: "Barrinha verde completa no celular com Package Successfully Registered e botão Done",
                caption: "Quando aparecer <strong>Package Successfully Registered</strong> no celular, toque em <strong>Done</strong> — o emulador já está na sua TV!"
              }
        }
      ],
      videos: isPc
        ? [
            { src: "videos/SPRt7lwKtkY/02-enviar-emulador-device-portal.mp4", start: 160, end: 235, title: "Enviando o emulador pelo Device Portal (Add → Start)" }
          ]
        : [
            { src: "videos/gbCBdMu9x8M/02-instalar-emulador-celular.mp4", start: 345, end: 390, title: "Enviando o emulador pelo celular (Add → Escolher arquivo → Start)" }
          ],
      checkpoint: isXeniaUpdate()
        ? "Apareceu <strong>Package Successfully Registered</strong> no navegador e, na TV, o Novo Xenia mostra em <strong>Configuracoes</strong> &rarr; <strong>Versao instalada</strong> o mesmo número do aviso de atualização."
        : "Apareceu <strong>Package Successfully Registered</strong> no navegador e o nome do emulador já aparece na TV dentro de <em>Games and apps</em>.",
      helps: step5Helps
    });

    // -----------------------------------------------------------------------
    // PASSO 6 — Entrar com perfil e mudar App -> Game (OBRIGATORIO!)
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Passo Obrigatório",
      title: "Entre com sua conta e mude de 'App' para 'Game'",
      sub: "Atenção: se pular este passo, o Xbox limita a memória e o emulador fecha sozinho ou fica em tela preta!",
      visual: {
        file: "controle-view-game.svg",
        alt: "Botão View de dois quadradinhos no controle do Xbox e tela View details mudando App para Game",
        caption: "Agora o botão é o VIEW (⧉ dois quadradinhos), que fica à ESQUERDA do botão luminoso do Xbox."
      },
      items: [
        {
          where: "xbox",
          text: "Na tela do <strong>Dev Home</strong> na TV, olhe na parte direita em <strong>Test accounts</strong>: se ainda não tiver conta com visto verde ✅, clique em <strong>Add existing</strong> e entre com o <strong>seu e-mail e senha normal do Xbox</strong> (isso evita tela preta e erro <code>0x8004090A</code>)."
        },
        {
          where: "xbox",
          text: "Coloque o cursor verde em cima do emulador em <strong>Games and apps</strong> e aperte o botão <strong>View (⧉ — dois quadradinhos)</strong> no controle, igual à foto abaixo.",
          print: {
            file: "p6-controle-botao-view.jpg",
            alt: "Mão apertando o botão View de dois quadradinhos no controle do Xbox com o emulador selecionado",
            caption: "Com o emulador selecionado em verde na TV, aperte o botão <strong>⧉ (dois quadradinhos)</strong> indicado pelo dedo na foto."
          }
        },
        {
          where: "xbox",
          text: "No menu que abrir, desça até a última opção e clique em <strong>View details</strong>.",
          print: {
            file: "p6-menu-view-details.jpg",
            alt: "Menu aberto no emulador com View details selecionado em verde",
            caption: "Desça até o final da lista e clique em <strong>View details</strong>."
          }
        },
        {
          where: "xbox",
          text: "Na linha <strong>App type</strong> (embaixo), mude de <code>App</code> para <strong><code>Game</code></strong>. Depois volte ao Dev Home e clique em <strong>Restart console</strong> (reiniciar o Xbox) para aplicar.<br><strong>Após o Xbox reiniciar:</strong> confira em <strong>Test accounts</strong> se sua conta continua com o visto verde ✅ (se o Modo Dev tiver iniciado sem conta conectada, clique em <em>Add existing</em> para entrar de novo).",
          print: {
            file: "p6-app-type-game.jpg",
            alt: "Tela App details com App type alterado para Game em verde",
            caption: "Deixe exatamente assim: <strong>App type → Game</strong>. Depois clique em <em>Restart console</em> e confira se sua conta continua logada com visto verde ✅."
          }
        }
      ],
      videos: [
        { src: "videos/SPRt7lwKtkY/03-view-mudar-app-para-game.mp4", start: 245, end: 295, title: "Apertar View (2 quadradinhos) e mudar de App para Game" }
      ],
      checkpoint: "O Xbox reiniciou, você confirmou em <strong>Test accounts</strong> que sua conta está logada com visto verde ✅ e o emulador está marcado como <strong>Game</strong>.",
      helps: [
        {
          q: "Abri o emulador e deu tela toda preta ou erro 0x8004090A",
          a: "<p>O Modo Dev inicia sem conta conectada. Faça login com o <strong>seu perfil normal do Xbox</strong> em <em>Test accounts → Add existing</em> no Dev Home, confirme que o emulador está como <strong>Game</strong> e reinicie o console.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSOS DE JOGOS — 100% EXCLUSIVOS DO RAMO ESCOLHIDO!
    // -----------------------------------------------------------------------
    if (jogo === "xenia") {
      if (!isXeniaFallback) {
        // ===================================================================
        // CAMINHO PRINCIPAL — Novo Xenia com Catalogo Integrado na TV!
        // ===================================================================
        if (isPc && isUsb) {
          // Preparacao unica do pendrive/HD para o novo Xenia salvar nele
          steps.push({
            badge: "Pendrive / HD · Preparação Única",
            title: "Prepare o pendrive/HD 1 vez no PC para o Xenia salvar os jogos nele",
            sub: "Você só faz isso uma única vez! Depois de plugar o pendrive/HD no Xbox, o novo Xenia baixa e salva os jogos direto no seu pendrive/HD pela TV.",
            actions: [
              { label: "Baixar Xbox 360 Companion (prepara o pendrive automaticamente)", href: URLS.xboxCompanion }
            ],
            visual: {
              file: "usb-midia-nao-formatar.svg",
              alt: "Escolha Usar para Mídia e nunca Formatar para jogos e apps",
              caption: "Ao plugar o pendrive/HD no Xbox, escolha sempre Mídia (Media) ou aperte B — nunca Formatar!"
            },
            items: [
              {
                where: "pc",
                text: "Clique no botão verde acima para baixar e abrir o <strong>Xbox 360 Companion</strong>. Na tela inicial, clique no card da direita <strong>Preparar Pendrive / HD</strong>.",
                note: "💡 Se aparecer uma tela azul dizendo <strong>'O Windows protegeu o computador'</strong>, é normal: clique em <strong>Mais informações</strong> &rarr; <strong>Executar assim mesmo</strong>.",
                print: {
                  file: "xc-01-tela-inicial.jpg",
                  alt: "Tela inicial do Xbox 360 Companion mostrando Preparar Pendrive / HD à direita",
                  caption: "Na tela inicial, clique no card da direita: <strong>Preparar Pendrive / HD</strong>."
                }
              },
              {
                where: "pc",
                text: "Na tela <strong>'Qual é o seu videogame Xbox?'</strong>, clique no card azul da <strong>DIREITA</strong>: <strong>Se quer para Xbox One ou Xbox Series — clique aqui</strong>.",
                danger: "<strong>⚠️ CUIDADO:</strong> NÃO clique no card da esquerda (Xbox 360 · FAT32)! Para Xbox One / Series clique sempre no card da <strong>DIREITA (azul)</strong>.",
                print: {
                  file: "xc-02-escolher-xbox-one-series.jpg",
                  alt: "Tela escolhendo Xbox One ou Xbox Series à direita no Xbox 360 Companion",
                  caption: "Clique no card da direita: <strong>Continuar para Xbox One / Series</strong>."
                }
              },
              {
                where: "usb",
                dangerFirst: true,
                danger: "<strong>⚠️ ATENÇÃO ANTES DE FORMATAR — APAGA TUDO:</strong> formatar <strong>apaga todos os arquivos</strong> do pendrive/HD selecionado! Faça uma cópia de segurança do que for importante e <strong>confira a letra e o tamanho</strong> em <em>Dispositivo conectado</em> para não escolher o HD errado.<br>💡 <strong>O pendrive/HD já está em NTFS e já tem jogos que você não quer perder?</strong> Desmarque a caixinha verde <strong>Formatar e preparar do zero (NTFS)</strong> (veja no print abaixo) — assim o programa só libera as permissões do Xbox <strong>sem apagar seus jogos</strong>!",
                text: "Plugue seu pendrive ou HD externo (32 GB ou mais recomendado) no PC e confira em <strong>Dispositivo conectado</strong> se é a letra certa (se não aparecer, clique em <em>Atualizar</em>). Se quiser preparar do zero, deixe marcada <em>Formatar e preparar do zero (NTFS)</em>; se já estiver em NTFS e quiser manter seus arquivos, <strong>desmarque</strong> essa caixinha. Depois clique em <strong>Formatar e preparar para Xbox One / Series</strong> e aguarde aparecer <strong>Dispositivo pronto para o Xenia!</strong> (se o Windows pedir permissão, clique em <em>Sim</em>). Por fim, <strong>ejete o pendrive com segurança</strong> do PC.",
                prints: [
                  {
                    file: "xc-03-preparar-pendrive.jpg",
                    alt: "Tela preparando pendrive/HD para Xbox One / Series",
                    caption: "Confira a letra do pendrive em cima. Se já estiver em NTFS e quiser preservar jogos, <strong>desmarque</strong> <em>Formatar e preparar do zero (NTFS)</em>. Depois clique no botão azul."
                  },
                  {
                    file: "xc-05-dispositivo-pronto.jpg",
                    alt: "Tela Dispositivo pronto para o Xenia",
                    caption: "Quando aparecer <strong>Dispositivo pronto para o Xenia!</strong>, você já pode ejetar o pendrive do PC e plugar no Xbox!"
                  }
                ]
              },
              {
                where: "usb",
                text: "Plugue o pendrive/HD na porta USB do Xbox (no Modo Dev). Se o videogame perguntar como usar o dispositivo, escolha <strong>Usar para Mídia</strong> (<em>Media</em>) ou aperte <strong>B</strong>.",
                danger: "<strong>⚠️ NUNCA clique em 'Formatar dispositivo de armazenamento'</strong> no Xbox — isso desfaz a preparação!"
              },
              {
                where: "xbox",
                text: "Abra o <strong>Xenia Canary</strong> em <em>Games and apps</em> na TV, aperte <strong>RB</strong> no controle até a aba <strong>Configuracoes</strong> e confira em <strong>Pasta atual de downloads</strong> se já aparece a letra do seu pendrive/HD (ex.: <code>D:\\Xenia\\Games</code> ou <code>E:\\Xenia\\Games</code>). Se ainda mostrar a memória interna, clique no botão <strong>Escolher Pasta no Pendrive / HD Externo USB</strong> e selecione uma pasta do seu pendrive!"
              }
            ],
            checkpoint: "O pendrive/HD está plugado como <strong>Mídia</strong> no Xbox e aparece na aba <strong>Configuracoes</strong> do Xenia com espaço livre disponível.",
            helps: [
              {
                q: "Apareceu 'Aviso de Permissao' ao escolher a pasta do pendrive no Xenia",
                a: "<p>O pendrive precisa estar em <strong>NTFS</strong> com permissão liberada para o Xbox. Repita a preparação pelo <strong>Xbox 360 Companion</strong> (escolhendo o card azul <em>Xbox One / Series</em>) ou use a ferramenta alternativa <strong>XboxMediaUSB v2.2</strong> no PC:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.xboxMediaUsb + "\" target=\"_blank\" rel=\"noopener\">Baixar ferramenta alternativa XboxMediaUSB v2.2</a></p>"
              },
              {
                q: "Prefiro baixar os jogos no PC pelo Xbox 360 Companion em vez de baixar pela TV",
                a: "<p>Você nem precisa trocar de emulador! Basta baixar os jogos no <strong>Xbox 360 Companion</strong> para este mesmo pendrive/HD, plugar no Xbox como <strong>Mídia</strong> e, no <strong>Novo Xenia</strong>, abrir a aba <strong>Salvos &rarr; Atualizar Lista</strong> (ou <em>Abrir Arquivo Manualmente</em>).<br>Só se quiser trocar para o <strong>Xenia Clássico (<code>Xbox360.appx</code>)</strong> no modo alternativo, comece pela instalação no Passo 5:</p>" +
                  renderActions([{ label: "Trocar para Xenia Clássico — modo alternativo (Passo 5)", style: "btn-secondary", switchBranch: { xeniaModo: "fallback", passo: 5 } }])
              }
            ]
          });
        }

        // Passo principal: Baixar e jogar direto na TV pelo Catalogo do Novo Xenia (6 prints reais!)
        var xeniaAppHelps = [
          {
            q: "Apareceu aviso de 'Espaço insuficiente' ao tentar baixar um jogo",
            a: "<p>Cada jogo de Xbox 360 ocupa em média <strong>5 GB a 8 GB</strong>.<br>1) Vá na aba <strong>Salvos</strong>, coloque a seleção em cima de um jogo que já jogou, aperte <strong>X</strong> (ou <strong>Start ☰</strong>) e clique em <strong>Excluir Jogo para Liberar Espaco</strong> — <strong>seus saves e conquistas continuam intactos!</strong><br>2) Você também pode conferir quanto espaço livre existe na aba <strong>Configuracoes</strong> (em <em>Espaco livre disponivel</em>)." +
              (!isUsb && isPc
                ? "<br>3) Quer guardar muitos jogos sem depender do espaço interno? Use um pendrive ou HD externo:</p>" +
                  renderActions([{ label: "Ver como salvar no Pendrive / HD externo", style: "btn-blue", switchBranch: { usb: "sim", passo: 7 } }])
                : "</p>")
          },
          {
            q: "Um jogo específico travou, fechou sozinho ou ficou lento",
            a: "<p>1) Confirme no Passo 6 se você <strong>entrou com sua conta Xbox</strong> (<em>Test accounts</em>), mudou o <strong>Xenia Canary</strong> para <strong><code>Game</code></strong> e clicou em <strong>Restart console</strong>.<br>2) Alguns jogos específicos de Xbox 360 têm limitação natural de emulação (especialmente no Xbox One). Teste outro título do catálogo para confirmar que o emulador está funcionando normalmente.</p>"
          },
          {
            q: "Deu erro no download ou pediu conta do Internet Archive na aba Fila",
            a: "<p>O novo Xenia faz login automático no catálogo online.<br>1) Confirme que o Xbox está conectado à internet (Wi-Fi ou cabo) e clique em <strong>Tentar Novamente</strong> na aba <strong>Fila</strong>.<br>2) Se o catálogo online continuar falhando, você pode usar o <strong>método alternativo (fallback)</strong> logo abaixo para baixar os jogos por fora!</p>"
          },
          {
            q: "Não consegui baixar pelo catálogo dentro do Xenia (usar método alternativo)",
            a: "<p>Se o catálogo dentro do Novo Xenia não funcionar no seu console, você pode trocar para o <strong>Xenia Clássico (modo alternativo)</strong> começando pela instalação no Passo 5 (" + (isPc ? "com Xbox 360 Companion + Pendrive/HD ou portal de jogos" : "usando pendrive/OTG ou fale com o suporte") + "):</p>" +
              renderActions([{ label: "Ir para o método alternativo — Xenia Clássico (Passo 5)", style: "btn-blue", switchBranch: { xeniaModo: "fallback", passo: 5 } }])
          },
          {
            q: "Prefiro ler o passo a passo completo por escrito (Xbox 360)",
            a: "<p><a class=\"btn btn-secondary\" href=\"" + URLS.doc360 + "\" target=\"_blank\" rel=\"noopener\">Abrir guia escrito (Google Docs)</a></p>"
          }
        ];

        steps.push({
          badge: "Baixar e Jogar na TV · Novo Xenia",
          title: "Escolha e baixe seus jogos direto na TV pelo Catálogo",
          sub: "Agora você não precisa mais do " + deviceLabel + "! Pegue o controle do Xbox, escolha seus jogos de Xbox 360 pela capa e jogue direto na TV. Toque em qualquer foto para ampliar:",
          items: [
            {
              where: "xbox",
              text: "Na TV, abra o <strong>Xenia Canary</strong> em <em>Games and apps</em>. Ele já abre na aba <strong>Catalogo</strong> com mais de <strong>3.200 jogos de Xbox 360</strong>! Navegue pelas capas com o controle, aperte <strong>Y</strong> para buscar um jogo pelo nome ou clique em <strong>PT-BR</strong> para filtrar jogos em português.",
              note: "💡 Controles na tela: <strong>LB / RB</strong> trocam de aba (<em>Catalogo</em>, <em>Salvos</em>, <em>Fila</em>, <em>Configuracoes</em>) · <strong>A</strong> confirma · <strong>B</strong> volta.",
              print: {
                file: "xenia-app-01-catalogo.jpg",
                alt: "Tela da aba Catalogo do novo Xenia com capas dos jogos, botão (Y) Buscar e filtro PT-BR",
                caption: "Aba <strong>Catalogo</strong>: aperte <strong>Y</strong> para pesquisar pelo nome ou clique em <strong>PT-BR</strong> para ver jogos em português."
              }
            },
            {
              where: "xbox",
              text: "Coloque a seleção em cima da capa do jogo que você quer e aperte <strong>A</strong>. Na janela <strong>Detalhes do Jogo</strong>, confira a versão selecionada e aperte <strong>A</strong> no botão verde <strong>Adicionar a Fila</strong>.",
              note: "💡 Em jogos de mais de 1 disco (ex.: GTA V), o botão mostra a quantidade de discos (ex.: <strong>Baixar Todos os 2 Discos (Fila)</strong>) — clique nele que o Xenia baixa e instala todos os discos sozinho na ordem certa!",
              print: {
                file: "xenia-app-02-detalhes-versao.jpg",
                alt: "Modal Detalhes do Jogo mostrando a lista de versões e o botão verde Adicionar a Fila",
                caption: "Selecione a versão desejada e aperte <strong>A</strong> no botão verde <strong>Adicionar a Fila</strong>."
              }
            },
            {
              where: "xbox",
              text: "Vai aparecer a confirmação <strong>Adicionado a fila!</strong>. Aperte <strong>A</strong> em <strong>Ir para a Fila</strong> para ver o andamento do download (ou clique em <em>Entendi</em> se quiser escolher mais jogos antes).",
              print: {
                file: "xenia-app-03-adicionado-fila.jpg",
                alt: "Confirmação Adicionado a fila com botão verde Ir para a Fila",
                caption: "Aperte <strong>A</strong> em <strong>Ir para a Fila</strong> para acompanhar o download."
              }
            },
            {
              where: "xbox",
              text: "Na aba <strong>Fila</strong>, aguarde a barrinha chegar a <strong>100% (Pronto)</strong>. O Xenia baixa e descompacta o jogo automaticamente para você!",
              note: "⏳ Deixe o Xenia aberto na tela enquanto baixa — se você abrir outro jogo ou sair do aplicativo, o download pausa sozinho e só continua quando voltar.",
              print: {
                file: "xenia-app-04-fila-download.jpg",
                alt: "Aba Fila mostrando barra de progresso do download e descompactação automática",
                caption: "Aguarde chegar em 100% na aba <strong>Fila</strong> — você pode Pausar ou Cancelar quando quiser."
              }
            },
            {
              where: "xbox",
              text: "Quando terminar, aperte <strong>LB</strong> no controle para ir para a aba <strong>Salvos</strong>. Selecione a capa do jogo baixado e aperte <strong>A</strong> para começar a jogar!",
              note: "💡 Da próxima vez que abrir o Xenia, ele já entra direto na aba <strong>Salvos</strong> mostrando todos os seus jogos prontos.",
              print: {
                file: "xenia-app-05-salvos-jogar.jpg",
                alt: "Aba Salvos mostrando o jogo baixado pronto para apertar A e jogar",
                caption: "Na aba <strong>Salvos</strong>, coloque a seleção no jogo e aperte <strong>A</strong> para jogar!"
              }
            },
            {
              where: "xbox",
              text: "<strong>Dica para liberar espaço quando precisar:</strong> na aba <strong>Salvos</strong>, coloque a seleção sobre um jogo e aperte <strong>X</strong> (ou <strong>Start ☰</strong>). Escolha o botão vermelho <strong>Excluir Jogo para Liberar Espaco</strong> — <strong>seus saves e conquistas continuam guardados</strong>!",
              print: {
                file: "xenia-app-06-opcoes-excluir.jpg",
                alt: "Modal Opcoes do Jogo com Jogar Agora e Excluir Jogo para Liberar Espaco",
                caption: "Aperte <strong>X</strong> ou <strong>Start (☰)</strong> em cima de um jogo em <em>Salvos</em> para abrir as opções ou excluir sem perder seus saves."
              }
            }
          ],
          checkpoint: "O jogo terminou de baixar na aba <strong>Fila</strong>, apareceu em <strong>Salvos</strong> e abriu na TV ao apertar <strong>A</strong>!",
          helps: xeniaAppHelps
        });
      } else if (isPc && isUsb) {
        // ===================================================================
        // FALLBACK 1: XENIA + PC + PENDRIVE/HD (Xbox 360 Companion com prints reais!)
        // ===================================================================
        steps.push({
          badge: "Método Alternativo · PC + Pendrive/HD",
          title: "Prepare o pendrive e baixe jogos pelo Xbox 360 Companion",
          sub: "Método alternativo pelo computador: o programa Xbox 360 Companion prepara o pendrive/HD no formato certo do Xbox (NTFS), libera o acesso do console e baixa os jogos prontos para jogar!",
          splitAt: 5,
          partTitles: ["Parte 1 de 2 · Preparar pendrive/HD", "Parte 2 de 2 · Baixar jogos no catálogo"],
          actions: [
            { label: "Baixar Xbox 360 Companion (Windows)", href: URLS.xboxCompanion }
          ],
          items: [
            {
              where: "pc",
              text: "Clique no botão verde acima para baixar e abrir o <strong>Xbox 360 Companion</strong>. Na tela inicial do programa, clique no card da direita <strong>Preparar Pendrive / HD</strong> (<em>Iniciar preparação do pendrive/HD</em>).",
              note: "💡 Se aparecer uma tela azul dizendo <strong>'O Windows protegeu o computador'</strong>, é normal porque o programa é nosso: clique em <strong>Mais informações</strong> &rarr; <strong>Executar assim mesmo</strong>.",
              print: {
                file: "xc-01-tela-inicial.jpg",
                alt: "Tela inicial do Xbox 360 Companion mostrando Preparar Pendrive / HD à direita",
                caption: "Na tela inicial, clique no card da direita: <strong>Preparar Pendrive / HD</strong>."
              }
            },
            {
              where: "pc",
              text: "Na tela <strong>'Qual é o seu videogame Xbox?'</strong>, clique no card da <strong>DIREITA</strong>: <strong>Se quer para Xbox One ou Xbox Series — clique aqui</strong>.",
              danger: "<strong>⚠️ CUIDADO:</strong> NÃO clique no card da esquerda (Xbox 360 · FAT32)! Para Xbox One / Series clique sempre no card da <strong>DIREITA (azul)</strong>.",
              print: {
                file: "xc-02-escolher-xbox-one-series.jpg",
                alt: "Tela escolhendo Xbox One ou Xbox Series à direita no Xbox 360 Companion",
                caption: "Clique no card da direita: <strong>Continuar para Xbox One / Series</strong>."
              }
            },
            {
              where: "usb",
              dangerFirst: true,
              danger: "<strong>⚠️ ATENÇÃO ANTES DE FORMATAR — APAGA TUDO:</strong> formatar <strong>apaga todos os arquivos</strong> do pendrive/HD escolhido! Faça cópia do que precisar antes e <strong>confira a letra e o tamanho</strong> em <em>Dispositivo conectado</em> para não apagar o drive errado.<br>💡 <strong>Já está em NTFS e tem jogos que você quer preservar?</strong> Desmarque a caixinha verde <strong>Formatar e preparar do zero (NTFS)</strong> — o programa só aplica as permissões do Xbox <strong>sem apagar nada</strong>!",
              text: "Plugue seu pendrive ou HD externo (32 GB ou mais recomendado — cada jogo de Xbox 360 ocupa cerca de 6 GB a 8 GB) no PC, confira a letra certa em <strong>Dispositivo conectado</strong> (se não aparecer, clique em <em>Atualizar</em>), decida se mantém ou desmarca <em>Formatar e preparar do zero (NTFS)</em> e clique no botão azul <strong>Formatar e preparar para Xbox One / Series</strong>.",
              print: {
                file: "xc-03-preparar-pendrive.jpg",
                alt: "Tela preparando pendrive/HD para Xbox One / Series com botão azul Formatar e preparar",
                caption: "Confira a letra do pendrive em cima. Se já estiver em NTFS e quiser preservar jogos, <strong>desmarque</strong> <em>Formatar e preparar do zero (NTFS)</em>. Depois clique no botão azul."
              }
            },
            {
              where: "pc",
              text: "Aguarde a barrinha azul <strong>Preparando para Xbox One / Series...</strong> encher até o fim. Se aparecer uma janela do Windows pedindo permissão de administrador, clique em <strong>Sim</strong>.",
              print: {
                file: "xc-04-preparando-barra.jpg",
                alt: "Barra de progresso Preparando para Xbox One / Series",
                caption: "Aguarde concluir — o programa coloca no formato certo do Xbox e libera as permissões sozinho."
              }
            },
            {
              where: "pc",
              text: "Quando aparecer <strong>Dispositivo pronto para o Xenia!</strong>, clique no botão azul <strong>Adicionar jogos (Xbox One / Series)</strong>.",
              print: {
                file: "xc-05-dispositivo-pronto.jpg",
                alt: "Tela Dispositivo pronto para o Xenia com botão Adicionar jogos",
                caption: "Clique no botão azul <strong>Adicionar jogos (Xbox One / Series)</strong> para abrir o catálogo."
              }
            },
            {
              where: "pc",
              text: "No catálogo de jogos, digite o nome do jogo que você quer na barra <strong>Filtrar títulos...</strong> e clique em cima da capa dele.",
              print: {
                file: "xc-07-catalogo-jogos.jpg",
                alt: "Catálogo de jogos do Xbox 360 Companion com barra de pesquisa",
                caption: "Pesquise o jogo que deseja e clique na capa dele."
              }
            },
            {
              where: "pc",
              text: "Na janelinha que abrir, confira se o botão verde <strong>HD / Pendrive (Xenia)</strong> está selecionado com o seu pendrive abaixo, e clique em <strong>Adicionar à fila</strong>.",
              print: {
                file: "xc-08-adicionar-fila.jpg",
                alt: "Modal escolhendo HD / Pendrive (Xenia) e clicando em Adicionar à fila",
                caption: "Deixe marcado <strong>HD / Pendrive (Xenia)</strong> (verde) e clique em <strong>Adicionar à fila</strong>."
              }
            },
            {
              where: "pc",
              text: "Vai aparecer <strong>Adicionado à fila!</strong> Clique em <strong>Ir para a Fila</strong> (ou clique em <strong>Entendi</strong> se quiser escolher outros jogos antes).",
              print: {
                file: "xc-09-adicionado-fila.jpg",
                alt: "Confirmação Adicionado à fila com botão Ir para a Fila",
                caption: "Clique em <strong>Ir para a Fila</strong> para ver o andamento do download."
              }
            },
            {
              where: "pc",
              text: "Acompanhe na aba <strong>Fila de tarefas</strong> até o jogo chegar em <strong>100% / Pronto</strong>. Quando terminar, ejete o pendrive/HD com segurança antes de puxar do computador!",
              note: "💡 Para ejetar com segurança no Windows: clique no íconezinho de pendrive perto do relógio (canto inferior direito da tela) e clique em <strong>Ejetar</strong> (ou use o botão <em>Ejetar pendrive/HD com segurança</em> do programa).",
              print: {
                file: "xc-10-fila-download.jpg",
                alt: "Aba Fila de tarefas mostrando progresso do download do jogo",
                caption: "Espere o download e a gravação chegarem a 100% antes de remover o pendrive/HD."
              }
            }
          ],
          checkpoint: "Os jogos terminaram de baixar (100% na Fila) para o pendrive/HD e você ejetou o pendrive/HD com segurança do PC.",
          helps: [
            {
              part: 0,
              q: "Já preparei esse pendrive antes e apareceu 'Pendrive/HD preparado encontrado!'",
              a: "<p>Ótimo! Isso significa que o programa já reconheceu seu pendrive pronto para o Xbox One / Series. Não precisa formatar de novo — basta clicar em <strong>Ir para o catálogo de jogos (Xbox One / Series)</strong>!</p>",
              print: {
                file: "xc-06-pendrive-ja-preparado.jpg",
                alt: "Tela Pendrive/HD preparado para Xbox One / Series encontrado",
                caption: "Quando aparecer esta tela, clique direto em <strong>Ir para o catálogo de jogos (Xbox One / Series)</strong>."
              }
            },
            {
              part: 0,
              q: "Quero voltar para o método principal (baixar direto na TV pelo Novo Xenia)",
              a: "<p>Pelo novo Xenia com catálogo integrado você baixa e joga direto na TV usando o controle:</p>" +
                renderActions([{ label: "Voltar para o Novo Xenia (Catálogo na TV)", style: "btn-blue", switchBranch: { xeniaModo: "app", passo: 5 } }])
            },
            {
              part: 1,
              q: "Quero voltar para o método principal (baixar direto na TV pelo Novo Xenia)",
              a: "<p>Pelo novo Xenia com catálogo integrado você baixa e joga direto na TV usando o controle:</p>" +
                renderActions([{ label: "Voltar para o Novo Xenia (Catálogo na TV)", style: "btn-blue", switchBranch: { xeniaModo: "app", passo: 5 } }])
            },
            {
              part: 1,
              q: "Prefiro baixar um jogo individual pelo navegador sem o Companion",
              a: "<p>Você pode baixar jogos individuais (escolha a plataforma <strong>Xbox 360 RGH</strong>) pelo nosso portal de jogos:</p><p><a class=\"btn btn-blue\" href=\"" + URLS.acesso + "\" target=\"_blank\" rel=\"noopener\">Abrir portal de jogos da loja</a></p>"
            },
            {
              part: 1,
              q: "Não encontrei ou não abriu um jogo no Companion nem no portal (link reserva)",
              a: "<p>Use a planilha reserva de jogos Xbox 360:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilha360 + "\" target=\"_blank\" rel=\"noopener\">Abrir lista reserva de jogos Xbox 360</a></p>"
            },
            {
              part: 1,
              q: "Prefiro ler o passo a passo completo por escrito (Xbox 360)",
              a: "<p><a class=\"btn btn-secondary\" href=\"" + URLS.doc360 + "\" target=\"_blank\" rel=\"noopener\">Abrir guia escrito (Google Docs)</a></p>"
            }
          ]
        });

        steps.push({
          badge: "Abrir no Xenia · Método Alternativo",
          title: "Plugue o pendrive/HD no Xbox e abra o jogo no Xenia",
          sub: "Atenção máxima na hora de plugar o USB no Xbox para não formatar e apagar seus jogos!",
          visual: {
            file: "usb-midia-nao-formatar.svg",
            alt: "Escolha Usar para Mídia e nunca Formatar para jogos e apps",
            caption: "Sempre escolha Mídia (Media) ou aperte B. Formatar apaga todos os jogos do pendrive/HD!"
          },
          items: [
            {
              where: "usb",
              text: "Plugue o pendrive/HD na porta USB do Xbox (já no Modo Dev). Se o videogame perguntar como usar o dispositivo, escolha <strong>Usar para Mídia</strong> (<em>Media</em>) ou aperte <strong>B</strong>.",
              danger: "<strong>⚠️ NUNCA clique em 'Formatar dispositivo de armazenamento'</strong> — isso apaga todos os jogos que você acabou de baixar!"
            },
            {
              where: "xbox",
              text: "Abra o <strong>Xenia Clássico</strong> em <em>Games and apps</em>, abra a pasta de jogos e escolha a unidade do seu pendrive/HD (geralmente <code>E:</code> ou <code>D:</code>).",
              print: {
                file: "p8-xenia-escolher-usb.jpg",
                alt: "Tela do Xenia escolhendo a pasta no pendrive E:",
                caption: "Selecione seu pendrive/HD (ex.: <code>E:</code>) e entre na pasta dos jogos (ex.: <code>Games</code> ou <code>360</code>)."
              }
            },
            {
              where: "xbox",
              text: "Entre na pasta dos jogos e clique no botão verde <strong>Select</strong> (ou entre na pasta do jogo e clique em <strong><code>default.xex</code></strong>).",
              print: {
                file: "p8-xenia-pasta-jogos.jpg",
                alt: "Pasta de jogos dentro do Xenia com botão Select",
                caption: "Selecione a pasta dos seus jogos de Xbox 360 e confirme em <strong>Select</strong>."
              }
            },
            {
              where: "xbox",
              text: "Os seus jogos vão aparecer listados na tela do Xenia — basta selecionar o jogo desejado com o controle e apertar <strong>A</strong> para começar a jogar!",
              print: {
                file: "p8-xenia-lista-jogos.jpg",
                alt: "Lista de jogos aparecendo no Xenia pronta para jogar",
                caption: "Selecione o jogo na lista e aperte <strong>A</strong> no controle para abrir!"
              }
            }
          ],
          videos: [
            { src: "videos/MpMrSTa0Bbo/01-abrindo-jogo-xenia.mp4", start: 540, end: 625, title: "Selecionando a pasta do USB e abrindo o jogo no Xenia" }
          ],
          checkpoint: "O jogo de Xbox 360 abriu e já está rodando na TV!",
          helps: [
            {
              q: "O Xenia não enxergou a pasta ou deu erro de permissão no pendrive/HD",
              a: "<p>O Xbox 360 Companion já prepara tudo. Só se o Xenia ainda não conseguir ler o pendrive, abra o Companion de novo e use a opção de corrigir permissões (ou use a ferramenta alternativa <strong>XboxMediaUSB v2.2</strong> no PC):</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.xboxMediaUsb + "\" target=\"_blank\" rel=\"noopener\">Baixar ferramenta alternativa XboxMediaUSB v2.2</a></p>"
            },
            {
              q: "Ainda estou usando o Novo Xenia (com abas Catalogo / Salvos) em vez do Xenia clássico",
              a: "<p>O pendrive preparado pelo Companion também funciona no <strong>Novo Xenia</strong>! Nele, basta ir na aba <strong>Salvos</strong> e clicar em <strong>Atualizar Lista</strong> (ou <em>Abrir Arquivo Manualmente...</em>; para salvar permanentemente, adicione a pasta na aba <em>Configuracoes</em>).</p>"
            },
            {
              q: "Preciso instalar a versão clássica do Xenia (Xbox360.appx)",
              a: "<p>Se ainda não instalou o instalador clássico (<code>Xbox360.appx</code>), volte para o Passo 5 do modo alternativo:</p>" +
                renderActions([{ label: "Ir para o Passo 5 (Xenia clássico)", style: "btn-secondary", switchBranch: { xeniaModo: "fallback", passo: 5 } }])
            }
          ]
        });
      } else {
        // ===================================================================
        // FALLBACK 2: XENIA SEM PENDRIVE (PC memoria interna OU Celular)
        // ===================================================================
        var extractTool = isPc
          ? "O jogo vem 'fechado/empacotado' (arquivo <code>.zip</code> ou <code>.rar</code>). Clique com o botão direito em cima dele no Windows &rarr; <strong>Extrair tudo</strong> até obter a pasta inteira do jogo (com <code>default.xex</code> e todos os outros arquivos dentro)."
          : "O jogo vem 'fechado/empacotado' (arquivo <code>.zip</code> ou <code>.rar</code>). No <strong>Android</strong>, abra o app gratuito <strong>ZArchiver</strong> (da Play Store), toque no arquivo e escolha <strong>Extrair aqui</strong>. No <strong>iPhone</strong>, abra o app <strong>Arquivos</strong> e toque no arquivo <code>.zip</code> para extrair a pasta completa (com <code>default.xex</code> e todos os outros arquivos).";

        var xeniaFallbackNoUsbHelps = [
          {
            q: "Quero voltar para o método principal (Catálogo direto na TV — funciona sem pendrive!)",
            a: "<p>Com o <strong>Novo Xenia com Catálogo Integrado</strong> você não precisa de pendrive nem precisa extrair arquivos — baixa tudo direto na TV pelo controle:</p>" +
              renderActions([{ label: "Voltar para o Novo Xenia (Passo 5)", style: "btn-blue", switchBranch: { xeniaModo: "app", passo: 5 } }])
          },
          {
            q: "O link do jogo não abriu no portal (lista reserva)",
            a: "<p>Use a planilha reserva de jogos Xbox 360:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilha360 + "\" target=\"_blank\" rel=\"noopener\">Abrir lista reserva Xbox 360</a></p>"
          },
          {
            q: "Prefiro ler o passo a passo completo por escrito (Xbox 360)",
            a: "<p><a class=\"btn btn-secondary\" href=\"" + URLS.doc360 + "\" target=\"_blank\" rel=\"noopener\">Abrir guia escrito (Google Docs)</a></p>"
          }
        ];
        if (isPc) {
          xeniaFallbackNoUsbHelps.splice(2, 0, {
            q: "Consegui um pendrive/HD e quero ir pelo Xbox 360 Companion",
            a: "<p>Toque no botão abaixo para trocar para o caminho com <strong>Xbox 360 Companion + Pendrive/HD</strong>:</p>" +
              renderActions([{ label: "Mudar para caminho PC + Pendrive/HD", style: "btn-blue", switchBranch: { usb: "sim", xeniaModo: "fallback", passo: 7 } }])
          });
        }

        steps.push({
          badge: "Método Alternativo · Portal de Jogos",
          title: "Baixe o jogo pelo portal, extraia e abra no Xenia",
          sub: "Atenção: jogos de Xbox 360 extraídos têm centenas de arquivos e NÃO sobem pelo navegador (Device Portal). Sem pendrive/HD, o único caminho direto é o Novo Xenia com Catálogo na TV; com pendrive/HD (ou adaptador OTG), siga abaixo:",
          actions: [
            { label: "Voltar para o Novo Xenia com Catálogo na TV (não precisa de pendrive)", style: "btn-blue", switchBranch: { xeniaModo: "app", passo: 5 } },
            { label: "Abrir portal de jogos Xbox 360 da loja", href: URLS.acesso }
          ],
          items: [
            {
              where: deviceWhere,
              text: "Se você tem um <strong>pendrive/HD externo</strong>" + (isPc ? "" : " (com adaptador <strong>OTG</strong> no celular)") + ", clique em <em>Abrir portal de jogos Xbox 360</em> acima, entre com seu e-mail de compra e baixe o jogo escolhendo <strong>Xbox 360 (RGH)</strong>."
            },
            {
              where: deviceWhere,
              text: extractTool
            },
            {
              where: "usb",
              dangerFirst: true,
              danger: "<strong>⚠️ NÃO tente enviar a pasta do jogo pelo navegador (Xbox Device Portal):</strong> o botão <em>Escolher arquivo</em> não envia pastas inteiras, e enviar apenas o arquivo <code>default.xex</code> sozinho não abre o jogo. Se você não tem pendrive/HD nem adaptador OTG, use o botão azul acima (<strong>Novo Xenia com Catálogo na TV</strong>) ou chame o suporte no WhatsApp!",
              text: "Copie a <strong>pasta inteira extraída</strong> (com <code>default.xex</code> e todos os outros arquivos) para um <strong>pendrive ou HD externo</strong> em NTFS (com permissão liberada) e plugue na porta USB do Xbox escolhendo <strong>Usar para Mídia</strong> (nunca Formatar!)."
            },
            {
              where: "xbox",
              text: "No Xbox, abra o <strong>Xenia Clássico</strong> em <em>Games and apps</em>, entre na unidade do pendrive/HD (<code>E:</code> ou <code>D:</code>), abra a pasta do jogo e selecione <strong><code>default.xex</code></strong> (ou aperte <strong>A</strong> no jogo da lista).",
              print: {
                file: "p8-xenia-lista-jogos.jpg",
                alt: "Lista de jogos no Xenia pronta para jogar",
                caption: "Selecione o jogo na lista do Xenia e aperte <strong>A</strong> para abrir!"
              }
            }
          ],
          videos: [
            { src: "videos/MpMrSTa0Bbo/01-abrindo-jogo-xenia.mp4", start: 540, end: 625, title: "Como abrir o arquivo do jogo dentro do Xenia" }
          ],
          checkpoint: "O jogo abriu no Xenia! (Se um jogo específico travar, teste outro título para confirmar o emulador.)",
          helps: xeniaFallbackNoUsbHelps
        });
      }
    } else if (jogo === "retroarch") {
      if (isUsb) {
        // RAMO: RETROARCH + PENDRIVE/HD
        steps.push({
          badge: "Jogos Clássicos · Pendrive / HD",
          title: "Prepare o pendrive/HD e extraia o pacote de 10 GB nele",
          sub: "Pelo pendrive/HD é muito mais rápido e você nunca enfrenta limite de upload do navegador. Primeiro garanta que o pendrive está em NTFS com permissão liberada para o Xbox:",
          actions: [
            { label: "Baixar Pacote Completo de ROMs (10 GB) — link direto", href: URLS.roms10gb },
            { label: "Baixar XboxMediaUSB v2.2 (libera permissões do pendrive/HD para o Xbox)", href: URLS.xboxMediaUsb, style: "btn-blue" }
          ],
          items: [
            {
              where: "pc",
              dangerFirst: true,
              danger: "<strong>⚠️ ATENÇÃO ANTES DE FORMATAR — APAGA TUDO:</strong> formatar <strong>apaga todos os arquivos</strong> do pendrive/HD! Faça cópia do que precisar antes e <strong>confira a letra e o tamanho do drive</strong> no Windows.<br>💡 <strong>Seu pendrive/HD já está em NTFS (e já tem jogos)?</strong> <strong>NÃO precisa formatar!</strong> Apenas aplique a permissão com o <strong>XboxMediaUSB v2.2</strong> abaixo.",
              text: "<strong>Prepare o pendrive/HD (16 GB ou mais recomendado) em NTFS e libere as permissões:</strong><br>1) No Windows, abra <strong>Este Computador</strong> &rarr; botão direito no pendrive &rarr; <strong>Propriedades</strong>. Se já disser <strong>NTFS</strong>, pule para o passo 2; se disser <em>FAT32</em> ou <em>exFAT</em>, clique com o botão direito &rarr; <strong>Formatar...</strong> &rarr; escolha <strong>NTFS</strong> &rarr; marque <strong>Formatação rápida</strong> &rarr; <strong>Iniciar</strong>.<br>2) Abra o <strong>XboxMediaUSB v2.2</strong> (botão azul acima), selecione a letra do pendrive na direita e clique em <strong>Add permissions to drive</strong>.",
              print: {
                file: "p7-retroarch-xboxmediausb.jpg",
                alt: "Tela do programa XboxMediaUSB aplicando permissões no USB",
                caption: "No XboxMediaUSB, escolha a letra do seu pendrive na direita e clique em <strong>Add permissions to drive</strong>."
              }
            },
            {
              where: "pc",
              text: "Clique no botão verde acima para baixar direto o arquivo <code>roms10gb.zip</code> (7,4 GB — já vem com Atari, NES, SNES, Mega Drive, Game Boy, Arcade, N64, PS1 e outros clássicos prontos)."
            },
            {
              where: "pc",
              text: "No computador, clique com o botão direito no <code>roms10gb.zip</code> &rarr; <strong>Extrair tudo</strong> e extraia direto para o seu pendrive ou HD externo (o pacote já cria sozinho a pasta <code>roms</code> com todas as pastas dos consoles dentro: <code>snes</code>, <code>genesis</code>, <code>psx</code>, <code>n64</code>...). Depois <strong>ejete o pendrive com segurança</strong> do PC."
            },
            {
              where: "usb",
              text: "Plugue o pendrive/HD na porta USB do Xbox (já no Modo Dev). Se o videogame perguntar como usar, escolha <strong>Usar para Mídia</strong> (<em>Media</em>).",
              danger: "<strong>⚠️ NUNCA clique em Formatar</strong> — formatar apaga todos os jogos do seu pendrive/HD!",
              print: {
                file: "p7-retroarch-plugar-usb.jpg",
                alt: "Plugando o pendrive/HD na porta USB do Xbox",
                caption: "Plugue o pendrive/HD na porta USB do Xbox e escolha sempre <strong>Mídia</strong> se perguntar."
              }
            }
          ],
          visual: {
            file: "usb-midia-nao-formatar.svg",
            alt: "Escolha Usar para Mídia e nunca Formatar",
            caption: "Sempre escolha Usar para Mídia ao plugar o pendrive/HD no Xbox."
          },
          videos: [
            { src: "videos/SPRt7lwKtkY/08-preparar-pendrive-hd-midia.mp4", start: 1995, end: 2195, title: "Preparar o pendrive/HD e escolher Mídia no Xbox" }
          ],
          checkpoint: "O pendrive/HD está em <strong>NTFS</strong> com permissão liberada, a pasta <code>roms</code> extraída está nele e o USB está plugado no Xbox como <strong>Mídia</strong>.",
          helps: [
            {
              q: "O RetroArch não enxergou meu pendrive/HD no Xbox",
              a: "<p>Confirme que o pendrive está em <strong>NTFS</strong> e repita a permissão no <strong>XboxMediaUSB v2.2</strong> (selecione seu pendrive na direita e clique em <em>Add permissions to drive</em>) ou use o <strong>Xbox 360 Companion</strong> (card azul <em>Xbox One / Series</em>, desmarcando <em>Formatar e preparar do zero (NTFS)</em> para não apagar seus jogos).</p>"
            }
          ]
        });
      } else {
        // RAMO: RETROARCH + MEMORIA INTERNA (PC ou Celular)
        steps.push({
          badge: "Jogos Clássicos · Memória Interna",
          title: "Baixe o pacote de 10 GB e envie direto para o Xbox (sem extrair!)",
          sub: "Você NÃO precisa extrair nada no seu " + deviceLabel + " nem instalar ZArchiver ou WinRAR! Basta enviar o arquivo .zip fechado pelo navegador e apertar OK — o próprio Xbox extrai todos os jogos sozinho.",
          splitAt: 2,
          partTitles: ["Parte 1 de 2 · Baixar pacote e abrir pasta LocalState", "Parte 2 de 2 · Enviar .zip e apertar OK"],
          actions: [
            { label: "Baixar Pacote Completo de Jogos Clássicos (10 GB) — link direto", href: URLS.roms10gb }
          ],
          visual: {
            file: "retroarch-zip-nao-extrair.svg",
            alt: "Não extraia roms10gb.zip no celular nem no PC — envie o arquivo fechado que o próprio Xbox extrai sozinho",
            caption: "Regra de ouro: NÃO extraia o arquivo antes! O navegador do Xbox só envia arquivos (não aceita pastas) e o próprio Xbox extrai arquivos .zip automaticamente."
          },
          items: [
            {
              where: deviceWhere,
              text: (isPc ? "Clique" : "Toque") + " no botão verde acima para baixar direto o pacote <strong><code>roms10gb.zip</code></strong> (7,4 GB — já vem com Atari, Nintendinho, Super Nintendo, Mega Drive, Game Boy, Fliperama, Nintendo 64, PlayStation 1 e outros clássicos prontos).",
              danger: "<strong>⚠️ NÃO tente abrir nem extrair o <code>roms10gb.zip</code> no seu " + deviceLabel + "!</strong> Deixe ele paradinho na pasta <strong>Downloads</strong> fechado em <code>.zip</code> mesmo — você <strong>não</strong> precisa de ZArchiver, WinRAR nem de nenhum app de extração. Quem extrai tudo sozinho é o próprio Xbox na Parte 2!",
              note: "💡 Reservou menos de <strong>18 GB</strong> no Passo 2 (ex.: 5 GB ou 12 GB)? Pule o pacote de 10 GB e use <strong>jogos individuais menores</strong> pelo portal da loja na Parte 2 (ou um pendrive/HD)."
            },
            {
              where: deviceWhere,
              text: "Abra a aba da página do Xbox (<strong>Xbox Device Portal</strong>) &rarr; no menu da esquerda " + (isPc ? "clique" : "toque") + " em <strong>File explorer</strong> &rarr; entre em <strong>LocalAppData</strong> &rarr; pasta do <strong>RetroArch</strong> (começa com <code>1e4cf179...</code>) &rarr; " + (isPc ? "clique" : "toque") + " em <strong><code>LocalState</code></strong> para entrar dentro dela.",
              note: "💡 <strong>Não precisa criar a pasta <code>roms</code> à mão!</strong> O próprio arquivo <code>roms10gb.zip</code> já cria a pasta <code>roms</code> automaticamente dentro de <code>LocalState</code> quando o Xbox extrair. <em>(Se a pasta do RetroArch ainda não aparecer em LocalAppData, abra o RetroArch 1 vez na TV, feche e atualize a página.)</em>",
              print: isPc
                ? {
                    file: "p7-retroarch-localstate-pc.jpg",
                    alt: "Device Portal File explorer dentro de LocalAppData, pasta do RetroArch e LocalState no PC",
                    caption: "Siga os círculos verdes: <strong>①</strong> clique em <strong>File explorer</strong> → <strong>②</strong> entre até o caminho no topo terminar em <strong><code>\\ LocalState \\</code></strong>."
                  }
                : {
                    file: "p7-retroarch-localstate-mobile.jpg",
                    alt: "Device Portal File explorer no celular mostrando caminho terminando em LocalState",
                    caption: "No celular: entre em <strong>File explorer → LocalAppData → RetroArch (1e4cf179...) → LocalState</strong>. Só avance quando o topo terminar em <strong><code>\\ LocalState \\</code></strong>!"
                  }
            },
            {
              where: deviceWhere,
              text: "Já dentro de <strong><code>LocalState</code></strong>, " + (isPc ? "clique" : "toque") + " em <strong>Escolher arquivo</strong> (<em>Choose File</em>), selecione o arquivo <strong><code>roms10gb.zip</code></strong> fechado (fica na pasta <strong>Downloads</strong>) e depois " + (isPc ? "clique" : "toque") + " no botão verde <strong>Upload</strong>.",
              print: isPc
                ? {
                    file: "p7-retroarch-upload-zip-pc.jpg",
                    alt: "Botão Escolher arquivo com roms10gb.zip selecionado e botão verde Upload no Device Portal",
                    caption: "<strong>①</strong> Clique em <strong>Escolher arquivo</strong> e escolha <code>roms10gb.zip</code> (fechado, sem extrair) → <strong>②</strong> clique no botão verde <strong>Upload</strong>."
                  }
                : {
                    file: "p7-retroarch-upload-zip-mobile.jpg",
                    alt: "Tela do celular tocando em Escolher arquivo para pegar roms10gb.zip e depois no botão verde Upload",
                    caption: "No celular: <strong>①</strong> toque em <strong>Escolher arquivo</strong> (<em>Choose File</em>) e selecione <code>roms10gb.zip</code> → <strong>②</strong> toque no botão verde <strong>Upload</strong>."
                  }
            },
            {
              where: deviceWhere,
              text: "<strong>A TELA MAIS IMPORTANTE:</strong> assim que " + (isPc ? "clicar" : "tocar") + " em <strong>Upload</strong>, vai aparecer uma janelinha perguntando em inglês: <strong><code>Extract zip file contents to this directory?</code></strong> (que significa: <em>\"Deseja extrair os jogos desse arquivo zip nesta pasta?\"</em>). <strong>" + (isPc ? "Clique" : "Toque") + " em OK!</strong>",
              danger: "<strong>⚠️ Aperte SEMPRE em OK — NUNCA em Cancelar!</strong> Não tenha medo: esse aviso <strong>NÃO apaga nada</strong> do seu Xbox — é ele que faz o console extrair sozinho a pasta <code>roms</code> com todos os consoles prontos!",
              print: isPc
                ? {
                    file: "p7-retroarch-extract-ok-pc.jpg",
                    alt: "Janela Extract zip file contents to this directory no computador destacando o botão OK em verde",
                    caption: "Apareceu <strong>Extract zip file contents to this directory?</strong> → clique no botão <strong>OK</strong> (nunca em Cancelar)!"
                  }
                : {
                    file: "p7-retroarch-extract-ok-mobile.jpg",
                    alt: "Janela Extract zip file contents to this directory no celular destacando o botão OK em verde",
                    caption: "No celular: apareceu <strong>Extract zip file contents to this directory?</strong> → toque sempre em <strong>OK</strong>!"
                  }
            },
            {
              where: deviceWhere,
              text: "Agora <strong>aguarde com paciência</strong>: vai aparecer uma <strong>bolinha girando</strong> enquanto o arquivo de 7,4 GB sobe pelo Wi-Fi e é extraído no Xbox. <strong>Não existe barra de porcentagem</strong> — é 100% normal e leva em média <strong>5 a 20 minutos</strong> dependendo do Wi-Fi. Quando terminar, aparece o <strong>visto verde ✅ (<code>roms10gb.zip uploaded.</code>)</strong> e a pasta <strong><code>roms</code></strong> surge automaticamente na lista lá embaixo!",
              note: isPc
                ? "⏳ <strong>Não feche esta aba do navegador</strong> nem desligue o computador até aparecer o visto verde ✅!"
                : "⏳ <strong>MUITO IMPORTANTE NO CELULAR:</strong> não feche esta aba, não saia para outro aplicativo e <strong>toque na tela de vez em quando</strong> para o celular não apagar a tela e cancelar o envio!",
              print: isPc
                ? {
                    file: "p7-retroarch-upload-concluido-pc.jpg",
                    alt: "Visto verde roms10gb.zip uploaded e pastas extraídas automaticamente dentro do File explorer no PC",
                    caption: "<strong>①</strong> Visto verde ✅ confirma que terminou → <strong>②</strong> a pasta <strong>roms</strong> aparece pronta na lista abaixo!"
                  }
                : {
                    file: "p7-retroarch-upload-concluido-mobile.jpg",
                    alt: "Comparação no celular mostrando a bolinha girando durante o envio à esquerda e o visto verde com a pasta roms criada sozinha à direita",
                    caption: "<strong>Esquerda:</strong> bolinha girando (aguarde com a tela acesa). <strong>Direita:</strong> visto verde ✅ + pasta <strong>roms</strong> pronta!"
                  }
            }
          ],
          videos: isPc
            ? [
                { src: "videos/SPRt7lwKtkY/06-subir-jogos-memoria-interna.mp4", start: 1061, end: 1089, title: "Encontrando a pasta LocalState do RetroArch no File Explorer" },
                { src: "videos/SPRt7lwKtkY/10-enviar-zip-extrair-automatico.mp4", start: 1305, end: 1368, title: "Enviando o arquivo .zip e clicando em OK para o Xbox extrair sozinho" }
              ]
            : [
                { src: "videos/gQoqeR43lmE/02-navegar-localstate-celular.mp4", start: 126, end: 174, title: "Navegando até LocalState no File Explorer pelo celular" },
                { src: "videos/SPRt7lwKtkY/10-enviar-zip-extrair-automatico.mp4", start: 1305, end: 1368, title: "Veja o aviso 'Extract zip file contents?' → OK (igual no celular!)" }
              ],
          dangerBox: isPc
            ? {
                title: "Deu erro 'Espaço insuficiente no disco (0x80070070)' ou 'File move failed'?",
                body: "<strong>NÃO mexa no Manage dev storage</strong> (isso apaga o RetroArch!) e <strong>NÃO reinstale o RetroArch</strong>. Esse erro pode ocorrer por falta de espaço reservado no Modo Dev (o pacote precisa de pelo menos 18 GB livres) ou por limite temporário do navegador para arquivos muito grandes.<br><br>" +
                      "<strong>Siga exatamente esta ordem:</strong><br>" +
                      "1) <strong>1ª opção (recomendada):</strong> extraia o <code>roms10gb.zip</code> em um <strong>pendrive ou HD externo</strong> (não copie o <code>.zip</code> fechado — extraia para criar a pasta <code>roms</code>).<br>" +
                      "2) <strong>2ª opção (sem pendrive/HD):</strong> baixe <strong>jogos individuais menores</strong> pelo nosso <strong>portal de jogos</strong> e envie um por vez.",
                actions: [
                  { label: "1ª Alternativa (mais fácil): Mudar para caminho Pendrive / HD", style: "btn-blue", switchBranch: { usb: "sim", passo: 7 } },
                  { label: "2ª Alternativa (sem pendrive): Baixar jogos individuais no portal", style: "btn-secondary", href: URLS.acesso }
                ]
              }
            : {
                title: "Deu erro 'Espaço insuficiente no disco (0x80070070)' ou 'File move failed'?",
                body: "<strong>NÃO mexa no Manage dev storage</strong> (isso apaga o RetroArch!) e <strong>NÃO reinstale o RetroArch</strong>. Esse erro pode ocorrer por falta de espaço reservado no Modo Dev (o pacote precisa de pelo menos 18 GB livres) ou por limite do navegador do celular para arquivos de 7,4 GB.<br><br>" +
                      "<strong>Alternativa pelo celular (sem PC nem pendrive):</strong> baixe <strong>jogos individuais menores</strong> pelo nosso <strong>portal de jogos</strong> e envie um por vez em <code>LocalState/roms</code> (arquivos pequenos sobem em segundos!).<br>" +
                      "<em>(Se depois conseguir acesso a um computador + pendrive/HD, toque em <strong>Recomeçar</strong> no topo e escolha 'Sim, tenho PC Windows' para extrair o pacote no pendrive.)</em>",
                actions: [
                  { label: "Alternativa pelo celular: Baixar jogos individuais menores no portal", style: "btn-blue", href: URLS.acesso }
                ]
              },
          checkpoint: "Apareceu o <strong>visto verde ✅ (<code>roms10gb.zip uploaded.</code>)</strong> e a pasta <strong><code>roms</code></strong> surgiu dentro de <code>LocalState</code> (com as pastas dos consoles dentro).",
          helps: [
            {
              q: "Apareceu uma janela em inglês 'Extract zip file contents to this directory?' — posso apertar OK?",
              a: "<p><strong>SIM! Aperte sempre OK!</strong> Essa mensagem só pergunta se você quer que o Xbox extraia os jogos do arquivo <code>.zip</code> dentro dessa pasta. <strong>Ela não apaga nada</strong> do seu console — se apertar Cancelar, o Xbox não extrai os jogos.</p>"
            },
            {
              q: "Ficou uma bolinha girando sem mostrar porcentagem — travou?",
              a: "<p><strong>Não travou!</strong> O Xbox Device Portal não mostra barra de porcentagem durante o envio e extração. Como o <code>roms10gb.zip</code> tem 7,4 GB, leva em média <strong>5 a 20 minutos</strong> no Wi-Fi. Mantenha a aba aberta e a tela acesa até aparecer o visto verde ✅. <em>(Se aparecer mensagem vermelha de erro <code>0x80070070</code> ou <code>File move failed</code>, siga as alternativas da caixa vermelha acima.)</em></p>"
            },
            {
              part: 0,
              q: "Não achei a pasta do RetroArch (1e4cf179...) dentro de LocalAppData",
              a: "<p>A pasta só é criada pelo Xbox depois que você abre o emulador pela primeira vez. <strong>Abra o RetroArch uma vez na TV</strong>, aguarde chegar no menu principal, feche e atualize a página do Device Portal no navegador.</p>"
            },
            {
              q: "Eu já tinha criado a pasta roms antes e enviei o roms10gb.zip dentro dela",
              a: "<p><strong>Sem problema nenhum!</strong> Como o <code>roms10gb.zip</code> já vem com uma pasta <code>roms</code> dentro, os seus jogos só vão ficar em <code>LocalState &rarr; roms &rarr; roms</code>. No próximo passo (Análise Manual), basta entrar mais um nível até ver as pastas dos consoles (<code>snes</code>, <code>genesis</code>, <code>psx</code>, <code>n64</code>...).</p>"
            },
            {
              q: "Enviei apenas 1 jogo individual solto dentro da pasta roms",
              a: "<p>Você pode abrir direto em <strong>Carregar Conteúdo &rarr; roms &rarr; arquivo do jogo</strong> (arquivos de Super Nintendo como <code>.sfc</code>, <code>.smc</code>, <code>.fig</code> e <code>.zip</code> funcionam direto, sem precisar renomear). Se aparecer <em>No cores available</em> ou a pasta aparecer vazia (<em>No Items</em>), avance para o próximo passo (<strong>Análise Manual</strong>) selecionando a própria pasta <code>roms</code>.</p>"
            },
            {
              q: "A pasta roms apareceu vazia ('No Items') no RetroArch, mas o jogo está lá no navegador",
              a: "<p><strong>Você já está na pasta certa!</strong> O navegador mostra a versão no nome (ex.: <code>_1.15.0.0_x64_</code>) e a TV mostra sem a versão, mas é exatamente a mesma pasta — não precisa voltar para <code>Packages</code>.<br>Quando o RetroArch ainda está sem núcleo carregado (<em>No Core</em>), o <em>Carregar Conteúdo</em> pode esconder o arquivo. Basta avançar para o próximo passo (<strong>Importar Conteúdo &rarr; Análise Manual</strong>) escolhendo a própria pasta <code>roms</code> e o núcleo do console na tabela (ex.: <code>Snes9x (Current)</code> para Super Nintendo), ou carregar esse núcleo em <strong>Carregar Núcleo (Load Core)</strong> antes de abrir o jogo.</p>"
            }
          ]
        });
      }

      // PASSO 8 RETROARCH — Analise Manual + Tabela de Nucleos + Atalho sair do jogo
      steps.push({
        badge: "Montar Lista de Jogos",
        title: "Faça a Análise Manual no RetroArch para os jogos aparecerem",
        sub: "No RetroArch do Xbox os 'núcleos' (os motores que fazem cada videogame antigo funcionar) JÁ VÊM INSTALADOS. Basta fazer a Análise Manual para cada pasta de console — veja nos prints:",
        visual: {
          file: "retroarch-analise-manual.svg",
          alt: "Caminho Importar Conteúdo, Análise Manual, Diretório, Sistema, Núcleo Padrão e Iniciar Análise",
          caption: "Nunca procure 'Baixar um Núcleo'. Use sempre Importar Conteúdo → Análise Manual."
        },
        items: [
          {
            where: "xbox",
            text: "Abra o <strong>RetroArch</strong> no Xbox, desça no menu da esquerda até <strong>Importar conteúdo</strong> e clique em <strong>Análise manual</strong>.",
            print: {
              file: "p8-retroarch-importar-manual.jpg",
              alt: "RetroArch menu Importar conteúdo e Análise manual",
              caption: "No menu esquerdo, selecione <strong>Importar conteúdo</strong> e depois <strong>Análise manual</strong>."
            }
          },
          {
            where: "xbox",
            text: "Clique em <strong>Diretório de conteúdo</strong>, entre na pasta do console (" + (isUsb ? "no seu pendrive/HD, letra <code>E:\\</code> ou <code>D:\\</code> &rarr; <code>roms</code>" : "em <code>LocalState/roms</code>") + ", ex.: <code>snes</code>, <code>genesis</code>, <code>psx</code>, <code>n64</code>) e clique lá no topo em <strong>&lt;Analisar este diretório&gt;</strong>.",
            note: "💡 Os prints abaixo são de exemplo e mostram pastas com nomes longos (como <em>Nintendo - Game Boy</em>); no nosso pacote de 10 GB as pastas dentro de <code>roms</code> têm nomes curtos (<code>snes</code>, <code>genesis</code>, <code>gba</code>, <code>gb</code>, <code>psx</code>, <code>n64</code>...) — consulte a tabela completa logo abaixo!",
            print: isUsb
              ? {
                  file: "p8-retroarch-diretorio-usb.jpg",
                  alt: "Selecionando pasta de jogos no pendrive E:/ROMs no RetroArch",
                  caption: "Abra a pasta do console dentro do seu pendrive/HD e clique em <strong>&lt;Analisar este diretório&gt;</strong>."
                }
              : {
                  file: "p8-retroarch-diretorio-interno.jpg",
                  alt: "Selecionando pasta de jogos em LocalState/ROMs no RetroArch",
                  caption: "Entre na pasta do console dentro de <code>LocalState/roms</code> (ex.: <code>snes</code>, <code>genesis</code>, <code>gba</code>) e clique em <strong>&lt;Analisar este diretório&gt;</strong>."
                }
          },
          {
            where: "xbox",
            text: "Em <strong>Nome do sistema</strong> e <strong>Núcleo padrão</strong>, escolha os nomes exatos da tabela abaixo para a pasta que você abriu (ex.: para <code>gba</code>, escolha <em>Nintendo - Game Boy Advance</em> e <em>Nintendo - Game Boy Advance (mGBA)</em>).",
            print: {
              file: "p8-retroarch-sistema-nucleo.jpg",
              alt: "Escolhendo Nome do sistema e Núcleo padrão no RetroArch",
              caption: "Preencha <strong>Nome do sistema</strong> e <strong>Núcleo padrão</strong> exatamente conforme a tabela abaixo."
            }
          },
          {
            where: "xbox",
            text: "Desça até o final da tela e clique em <strong>Iniciar análise</strong>. Quando aparecer o aviso verde <strong>Análise completa</strong>, o console já vai aparecer na barra lateral com todos os jogos!",
            print: {
              file: "p8-retroarch-iniciar-analise.jpg",
              alt: "Clicando em Iniciar análise e recebendo mensagem verde Análise completa",
              caption: "Desça até <strong>Iniciar análise</strong> e aperte A — a mensagem verde confirma que deu certo!"
            }
          },
          {
            where: "xbox",
            text: "<strong>Repita os itens 1 a 4 para cada console que você quiser jogar:</strong> abra a próxima pasta dentro de <code>roms</code> (ex.: <code>genesis</code>, <code>psx</code>, <code>n64</code>, <code>gba</code>...), preencha o <strong>Nome do sistema</strong> e o <strong>Núcleo padrão</strong> da tabela abaixo e clique em <strong>Iniciar análise</strong>."
          },
          {
            where: "xbox",
            text: "<strong>Dica de ouro (como sair de um jogo para trocar):</strong> vá em <strong>Configurações &rarr; Entrada &rarr; Teclas de atalho &rarr; Ativar Menu (Combo de Comandos)</strong> e marque <strong>Start + Select</strong> (os dois botõezinhos do meio do controle <code>⧉ + ☰</code>) ou <strong>L3 + R3</strong> (apertar os dois analógicos para dentro juntos). Depois salve em <em>Menu Principal → Arquivo de Configuração → Salvar Configuração Atual</em>.",
            print: {
              file: "p8-retroarch-atalho-sair.jpg",
              alt: "Selecionando Start + Select para abrir o menu e sair do jogo no RetroArch",
              caption: "Escolha <strong>Start + Select</strong> (os 2 botõezinhos do meio do controle) ou <strong>L3 + R3</strong> (apertar os 2 analógicos juntos)."
            }
          }
        ],
        table: {
          headers: ["Videogame (pasta em roms)", "Nome do sistema (na TV)", "Núcleo padrão (na TV)"],
          rows: [
            ["Super Nintendo — pasta snes", "Nintendo - Super Nintendo Entertainment System", "Nintendo - SNES / SFC (Snes9x - Current)"],
            ["Mega Drive — pasta genesis", "Sega - Mega Drive - Genesis", "Sega - MS/GG/MD/CD (Genesis Plus GX)"],
            ["Master System — pasta sms", "Sega - Master System - Mark III", "Sega - MS/GG/MD/CD (Genesis Plus GX)"],
            ["Game Gear — pasta gg", "Sega - Game Gear", "Sega - MS/GG/MD/CD (Genesis Plus GX)"],
            ["Nintendinho — pasta nes", "Nintendo - Nintendo Entertainment System", "Nintendo - NES / Famicom (FCEUmm) ou (Nestopia UE)"],
            ["PlayStation 1 — pasta psx", "Sony - PlayStation", "Sony - PlayStation (PCSX ReARMed) ou (SwanStation)"],
            ["Nintendo 64 — pasta n64", "Nintendo - Nintendo 64", "Nintendo - Nintendo 64 (Mupen64Plus-Next)"],
            ["Game Boy Advance — pasta gba", "Nintendo - Game Boy Advance", "Nintendo - Game Boy Advance (mGBA)"],
            ["Game Boy — pasta gb", "Nintendo - Game Boy", "Nintendo - Game Boy / Color (Gambatte)"],
            ["Game Boy Color — pasta gbc", "Nintendo - Game Boy Color", "Nintendo - Game Boy / Color (Gambatte)"],
            ["Arcade / Fliperama — pasta arcade", "FBNeo - Arcade Games", "Arcade (FinalBurn Neo)"],
            ["Atari 2600 — pasta a26", "Atari - 2600", "Atari - 2600 (Stella)"],
            ["Atari 7800 — pasta a78", "Atari - 7800", "Atari - 7800 (ProSystem)"],
            ["Atari Lynx — pasta lynx", "Atari - Lynx", "Atari - Lynx (Handy) ou (Beetle Lynx)"],
            ["PC Engine / TurboGrafx-16 — pasta pce", "NEC - PC Engine - TurboGrafx 16", "NEC - PC Engine / CD (Beetle PCE Fast)"],
            ["Neo Geo Pocket — pasta ngp", "SNK - Neo Geo Pocket", "SNK - Neo Geo Pocket / Color (Beetle NeoPop)"],
            ["Neo Geo Pocket Color — pasta ngc (não é GameCube)", "SNK - Neo Geo Pocket Color", "SNK - Neo Geo Pocket / Color (Beetle NeoPop)"],
            ["WonderSwan — pasta ws", "Bandai - WonderSwan", "Bandai - WonderSwan/Color (Beetle Cygne)"],
            ["WonderSwan Color — pasta wsc", "Bandai - WonderSwan Color", "Bandai - WonderSwan/Color (Beetle Cygne)"]
          ]
        },
        videos: [
          isUsb
            ? { src: "videos/SPRt7lwKtkY/09-analise-manual-pendrive-hd.mp4", start: 2205, end: 2320, title: "Análise Manual pelo Pendrive / HD Externo" }
            : { src: "videos/SPRt7lwKtkY/07-analise-manual-memoria-interna.mp4", start: 1383, end: 1545, title: "Análise Manual pela Memória Interna (23:03)" },
          { src: "videos/SPRt7lwKtkY/04-configurar-botao-sair-jogo.mp4", start: 535, end: 600, title: "Dica: Configurar botão para sair do jogo e voltar ao menu" }
        ],
        checkpoint: "O ícone do console apareceu no menu principal do RetroArch com a lista completa de jogos prontos para abrir!",
        helps: [
          {
            q: "Apareceu 'No cores available' ao tentar abrir um jogo",
            a: "<p><strong>Não clique em 'Download a Core'</strong>. Volte ao menu lateral e faça a <strong>Análise Manual</strong> acima escolhendo o <strong>Núcleo Padrão</strong> na tabela.</p>"
          },
          {
            q: "Um jogo de PlayStation 1 (psx) pediu BIOS ou não abriu no SwanStation",
            a: "<p>Use o núcleo <strong><code>Sony - PlayStation (PCSX ReARMed)</code></strong> na Análise Manual da pasta <code>psx</code> — ele funciona sem precisar adicionar arquivo de BIOS separado.</p>"
          },
          {
            q: "Abri um jogo e não sei como voltar para o menu do RetroArch",
            a: "<p>Configure o atalho no item 6 acima (<strong>Start + Select</strong> — os dois botõezinhos do meio do controle — ou <strong>L3 + R3</strong>) e lembre de salvar em <strong>Menu Principal &rarr; Arquivo de Configuração &rarr; Salvar Configuração Atual</strong>.</p>"
          }
        ]
      });
    } else if (jogo === "ps2") {
      if (!isPs2Fallback) {
        // ===================================================================
        // CAMINHO PRINCIPAL — Novo XBSX2 com Catalogo Integrado + BIOS Embutida!
        // ===================================================================
        if (isPc && isUsb) {
          steps.push({
            badge: "Pendrive / HD · Preparação Única",
            title: "Prepare o pendrive/HD 1 vez no PC para o XBSX2 salvar os jogos nele",
            sub: "Você só faz isso uma única vez! Depois de plugar o pendrive/HD no Xbox e apontar a pasta de ROMs no XBSX2, o app baixa e salva os jogos direto no seu pendrive/HD pela TV.",
            actions: [
              { label: "Baixar XboxMediaUSB v2.2 (libera permissões do pendrive/HD para o Xbox)", href: URLS.xboxMediaUsb }
            ],
            visual: {
              file: "usb-midia-nao-formatar.svg",
              alt: "Escolha Usar para Mídia e nunca Formatar para jogos e apps",
              caption: "Ao plugar o pendrive/HD no Xbox, escolha sempre Mídia (Media) ou aperte B — nunca Formatar!"
            },
            items: [
              {
                where: "pc",
                dangerFirst: true,
                danger: "<strong>⚠️ ATENÇÃO ANTES DE FORMATAR — APAGA TUDO:</strong> formatar <strong>apaga todos os arquivos</strong> do pendrive/HD! Faça cópia do que precisar antes e <strong>confira a letra e o tamanho do drive</strong> no Windows para não formatar o disco errado.<br>💡 <strong>Já está em NTFS e tem jogos que você quer manter?</strong> <strong>NÃO precisa formatar!</strong> Pule para a etapa 2 abaixo e apenas libere as permissões (no <strong>XboxMediaUSB v2.2</strong> ou no <strong>Xbox 360 Companion</strong> desmarcando <em>Formatar e preparar do zero (NTFS)</em>).",
                text: "<strong>1) Conferir ou formatar em NTFS no Windows (pendrive/HD de 32 GB+ recomendado):</strong> abra o <strong>Explorador de Arquivos</strong> (pasta amarela) &rarr; <strong>Este Computador</strong> &rarr; clique com o botão direito no seu pendrive/HD &rarr; <strong>Propriedades</strong>. Se em <em>Sistema de arquivos</em> já disser <strong>NTFS</strong>, pule para o item 2 abaixo! Se disser <em>FAT32</em> ou <em>exFAT</em>, clique com o botão direito no pendrive &rarr; <strong>Formatar...</strong> &rarr; em <em>Sistema de arquivos</em> escolha <strong>NTFS</strong> &rarr; marque <strong>Formatação rápida</strong> &rarr; clique em <strong>Iniciar</strong>.<br><strong>2) Liberar permissões para o Xbox:</strong> abra o <strong>XboxMediaUSB v2.2</strong> (botão verde acima), selecione a letra do seu pendrive na direita e clique em <strong>Add permissions to drive</strong> — ou use o <strong>Xbox 360 Companion</strong> (card azul <em>Xbox One / Series</em>; se já estiver em NTFS, desmarque <em>Formatar e preparar do zero (NTFS)</em> para preservar seus jogos).",
                note: "💡 Crie uma pasta chamada <code>ps2</code> dentro do pendrive/HD para guardar seus jogos organizados."
              },
              {
                where: "usb",
                text: "Ejete o pendrive/HD com segurança do PC e plugue na porta USB do Xbox (no Modo Dev). Se o videogame perguntar como usar o dispositivo, escolha <strong>Usar para Mídia</strong> (<em>Media</em>) ou aperte <strong>B</strong>.",
                danger: "<strong>⚠️ NUNCA clique em 'Formatar dispositivo de armazenamento'</strong> no Xbox — isso desfaz a preparação!"
              },
              {
                where: "xbox",
                text: "Abra o <strong>XBSX2</strong> em <em>Games and apps</em> na TV, vá em <strong>Config.</strong> (canto superior direito) &rarr; aba <strong>Folder Settings</strong> (em português pode aparecer como <strong>Configurações do Perfil</strong> ou <strong>Diretórios</strong> — ícone de pasta) &rarr; <strong>ROMs Directory</strong> e selecione a pasta <code>ps2</code> do seu pendrive/HD externo (<code>D:\\</code> ou <code>E:\\</code>)."
              }
            ],
            checkpoint: "O pendrive/HD está plugado como <strong>Mídia</strong> no Xbox e configurado em <strong>ROMs Directory</strong> dentro do XBSX2.",
            helps: [
              {
                q: "Prefiro baixar os jogos direto na memória interna sem usar pendrive",
                a: "<p>Sem problema! Você pode baixar e jogar direto na memória interna do Xbox sem preparar pendrive:</p>" +
                  renderActions([{ label: "Mudar para Memória Interna do Xbox", style: "btn-blue", switchBranch: { usb: "nao", passo: 7 } }])
              },
              {
                q: "Prefiro baixar um jogo de PS2 por fora (portal da loja) em vez do catálogo na TV",
                a: "<p>No <strong>Novo XBSX2</strong> você não precisa trocar de emulador nem baixar BIOS: baixe o arquivo <code>.iso</code> ou <code>.chd</code> no portal da loja, coloque dentro da pasta <code>ps2</code> (ou <code>roms</code>) configurada em <em>ROMs Directory</em> e aperte <strong>LT Atualizar</strong>!<br>Só se quiser instalar o <strong>XBSX2 clássico</strong> (versão antiga com BIOS manual), comece pela instalação no Passo 5:</p>" +
                  renderActions([
                    { label: "Abrir portal de jogos PS2 da loja", href: URLS.acesso, style: "btn-blue" },
                    { label: "Trocar para XBSX2 Clássico — modo alternativo (Passo 5)", style: "btn-secondary", switchBranch: { ps2Modo: "fallback", passo: 5 } }
                  ])
              }
            ]
          });
        }

        var ps2AppHelps = [
          {
            q: "Preciso baixar ou configurar alguma BIOS do PlayStation 2?",
            a: "<p><strong>NÃO!</strong> O novo XBSX2 já vem com a <strong>BIOS do PlayStation 2 embutida e configurada automaticamente</strong> na primeira abertura — é só escolher o jogo no Catálogo, baixar e jogar! <em>(A BIOS manual só é necessária se você estiver usando o XBSX2 clássico antigo no modo alternativo.)</em></p>"
          },
          {
            q: "Apareceu aviso de 'Espaço insuficiente' ao tentar baixar um jogo",
            a: "<p>Cada jogo de PlayStation 2 ocupa em média <strong>1 GB a 4 GB</strong>.<br>1) Vá na aba <strong>Salvos</strong>, coloque a seleção em cima de um jogo que já jogou, aperte <strong>X</strong> (ou <strong>Start ☰</strong>) e clique em <strong>Excluir do Console</strong> — <strong>seus saves no Memory Card e Save States ficam 100% preservados!</strong>" +
              (!isUsb && isPc
                ? "<br>2) Quer guardar muitos jogos sem depender do espaço interno? Use um pendrive ou HD externo:</p>" +
                  renderActions([{ label: "Ver como salvar no Pendrive / HD externo", style: "btn-blue", switchBranch: { usb: "sim", passo: 7 } }])
                : "</p>")
          },
          {
            q: "Um jogo apareceu com 'Download Indisponível' (sem nuvem azul na capa)",
            a: "<p>Jogos com o <strong>ícone de nuvem azul</strong> na capa baixam direto pela TV em alta velocidade. Para algum título específico sem nuvem azul, baixe o arquivo <code>.iso</code> ou <code>.chd</code> pelo portal da loja, copie para a pasta " + (isUsb ? "<code>ps2</code> (ou <code>roms</code>) configurada em <em>ROMs Directory</em> no pendrive/HD" : "<code>LocalState/roms</code> (ou a pasta configurada em <em>ROMs Directory</em>)") + " e aperte <strong>LT Atualizar</strong> no próprio Novo XBSX2 (sem precisar de BIOS manual):</p>" +
              renderActions([
                { label: "Abrir portal de jogos PS2 da loja", href: URLS.acesso, style: "btn-blue" },
                { label: "Trocar para XBSX2 Clássico — modo alternativo (Passo 5)", style: "btn-secondary", switchBranch: { ps2Modo: "fallback", passo: 5 } }
              ])
          },
          {
            q: "O XBSX2 fechou sozinho ou deu tela preta ao abrir",
            a: "<p>1) Confirme no Passo 6 se você <strong>entrou com sua conta Xbox</strong> (<em>Test accounts</em>), mudou o <strong>XBSX2</strong> para <strong><code>Game</code></strong> e clicou em <strong>Restart console</strong>.<br>2) Se o seu console é <strong>Xbox One (Fat / One S / One X)</strong>, confirme no Passo 5 se instalou a versão certa de Xbox One (<code>xbsx2-one.msixbundle</code>) — a versão de Series fecha sozinha no Xbox One!</p>"
          },
          {
            q: "Não consegui baixar pelo catálogo dentro do XBSX2 (usar método alternativo)",
            a: "<p>Se o catálogo dentro do Novo XBSX2 não funcionar no seu console, você pode baixar os jogos <code>.iso</code>/<code>.chd</code> no portal acima e colocar na pasta " + (isUsb ? "<code>ps2</code> (ou <code>roms</code>) no pendrive/HD" : "<code>roms</code>") + " (apertando <strong>LT Atualizar</strong>), ou trocar para o <strong>XBSX2 Clássico</strong> começando pela instalação no Passo 5:</p>" +
              renderActions([{ label: "Ir para o método alternativo — XBSX2 Clássico (Passo 5)", style: "btn-blue", switchBranch: { ps2Modo: "fallback", passo: 5 } }])
          }
        ];

        steps.push({
          badge: "Baixar e Jogar na TV · Novo XBSX2",
          title: "Escolha e baixe seus jogos de PS2 direto na TV pelo Catálogo",
          sub: "Agora você não precisa mais do " + deviceLabel + " — e a BIOS do PS2 já vem pronta e configurada sozinha! Pegue o controle do Xbox, escolha os jogos pela capa e jogue na TV (toque em qualquer foto para ampliar):",
          items: [
            {
              where: "xbox",
              text: "Na TV, abra o <strong>XBSX2</strong> em <em>Games and apps</em>. Ele já abre na aba <strong>Catálogo</strong> com <strong>mais de 2.200 jogos de PlayStation 2</strong> prontos para baixar! Navegue pelas capas com o direcional ou aperte <strong>Y</strong> no controle para buscar um jogo pelo nome.",
              note: "💡 <strong>Zero configuração de BIOS!</strong> A BIOS do PS2 já vem embutida no app. Jogos com o <strong>ícone de nuvem azul</strong> na capa baixam direto em alta velocidade (e <strong>LB / RB</strong> trocam entre <em>Catálogo</em>, <em>Salvos</em> e <em>Fila</em>).",
              print: {
                file: "xbsx2-app-01-catalogo.jpg",
                alt: "Tela inicial do novo XBSX2 na aba Catálogo com capas de jogos de PS2, ícone de nuvem azul e legenda dos botões do controle Xbox",
                caption: "Aba <strong>Catálogo</strong> no XBSX2: aperte <strong>Y</strong> para buscar um jogo, <strong>LB / RB</strong> para trocar de aba e <strong>A</strong> sobre a capa que você quer baixar."
              }
            },
            {
              where: "xbox",
              text: "Escolha o jogo desejado e aperte <strong>A</strong> no controle (se o jogo tiver mais de uma versão ou disco, escolha a opção desejada). Na tela <strong>Confirmar Download</strong>, selecione <strong>Baixar</strong> e aperte <strong>A</strong>.",
              print: {
                file: "xbsx2-app-02-confirmar-download.jpg",
                alt: "Diálogo Confirmar Download no XBSX2 com botão Baixar",
                caption: "Na tela <strong>Confirmar Download</strong>, clique em <strong>Baixar</strong> para iniciar o download direto no console."
              }
            },
            {
              where: "xbox",
              text: "O download começa na hora! Aparece uma barra azul no topo mostrando a porcentagem e a velocidade, junto com os botões <strong>Pausar</strong>, <strong>Cancelar</strong> e <strong>Ver Fila</strong>. Você pode continuar navegando pelo catálogo enquanto baixa!",
              note: "💡 Se você abrir outro jogo para jogar enquanto baixa, o download <strong>pausa sozinho</strong> para não dar lag e retoma depois — e se fechar o app, continua de onde parou!",
              print: {
                file: "xbsx2-app-03-baixando-banner.jpg",
                alt: "Banner de download ativo no topo do XBSX2 com porcentagem, velocidade e botões Pausar, Cancelar e Ver Fila",
                caption: "Enquanto baixa, o progresso aparece no topo da tela. Clique em <strong>Ver Fila</strong> ou aperte <strong>RB</strong> para acompanhar na aba <strong>Fila</strong>."
              }
            },
            {
              where: "xbox",
              text: "Na aba <strong>Fila</strong>, acompanhe o download até aparecer <strong>[Pronto] — Pronto para jogar!</strong>. O jogo já vem pronto em formato direto (<code>.chd</code> / <code>.iso</code>) — não precisa extrair nem configurar nada!",
              prints: [
                {
                  file: "xbsx2-app-04-fila-download.jpg",
                  alt: "Aba Fila do XBSX2 mostrando download em andamento com barra de progresso, Pausar e Cancelar",
                  caption: "Aba <strong>Fila</strong> durante o download (mostra porcentagem, tamanho e velocidade em MB/s)."
                },
                {
                  file: "xbsx2-app-05-fila-pronto.jpg",
                  alt: "Aba Fila do XBSX2 mostrando jogo com status Pronto para jogar",
                  caption: "Quando aparecer <strong>[Pronto] — Pronto para jogar!</strong>, o jogo já está disponível na aba <strong>Salvos</strong>!"
                }
              ]
            },
            {
              where: "xbox",
              text: "Aperte <strong>LB</strong> no controle para ir na aba <strong>Salvos</strong>. Todos os seus jogos baixados aparecem com o ícone verde <strong>▶</strong> — selecione a capa do jogo e aperte <strong>A</strong> para jogar!",
              print: {
                file: "xbsx2-app-06-salvos-jogar.jpg",
                alt: "Aba Salvos do XBSX2 listando os jogos de PS2 baixados prontos para jogar",
                caption: "Aba <strong>Salvos</strong>: selecione o jogo e aperte <strong>A</strong> para começar a jogar na hora!"
              }
            },
            {
              where: "xbox",
              text: "<strong>Dica para liberar espaço sem perder seus saves:</strong> quando quiser baixar jogos novos, vá na aba <strong>Salvos</strong>, selecione um jogo que já terminou, aperte <strong>X</strong> ou <strong>Start (☰)</strong> e clique em <strong>Excluir do Console</strong>.",
              note: "🛡️ Fique tranquilo: excluir o jogo apaga apenas o arquivo do jogo — <strong>seu progresso no Memory Card e Save States ficam 100% preservados!</strong>",
              print: {
                file: "xbsx2-app-07-opcoes-excluir.jpg",
                alt: "Menu de opções do jogo na aba Salvos do XBSX2 com Jogar, Configurações do Jogo e Excluir do Console",
                caption: "Na aba <strong>Salvos</strong>, aperte <strong>X</strong> ou <strong>Start (☰)</strong> para abrir as opções e usar <strong>Excluir do Console</strong> preservando seus saves."
              }
            }
          ],
          checkpoint: "Seu jogo de PlayStation 2 apareceu na aba <strong>Salvos</strong> do XBSX2 e abriu normalmente na TV!",
          helps: ps2AppHelps
        });
      } else {
        // ===================================================================
        // CAMINHO FALLBACK — XBSX2 Classico (BIOS manual + Portal /acesso)
        // ===================================================================
        // PASSO 7 PS2 — BIOS (obrigatorio no XBSX2 classico!)
        var biosDest = isUsb
          ? "Crie uma pasta chamada <code>bios</code> no seu <strong>pendrive ou HD externo</strong> (já preparado em NTFS com permissão liberada acima) e cole os 5 arquivos extraídos dentro dela. Depois ejete com segurança e plugue no Xbox escolhendo <strong>Usar para Mídia</strong> (nunca Formatar!)."
          : "No <strong>Xbox Device Portal</strong> &rarr; <strong>File Explorer</strong> &rarr; <strong>LocalAppData</strong> &rarr; pasta do <strong>XBSX2</strong> &rarr; <strong>LocalState</strong>, entre na pasta <code>bios</code> (se ainda não existir, crie em <strong>Create New Folder</strong>) e suba os 5 arquivos extraídos lá.";

        var ps2FbStep7Actions = [
          { label: "Abrir pasta oficial da BIOS PS2 (5 arquivos)", href: URLS.biosPs2 },
          { label: "Voltar para o Novo XBSX2 com Catálogo + BIOS já inclusa (mais fácil)", style: "btn-blue", switchBranch: { ps2Modo: "app", passo: 5 } }
        ];
        if (isUsb) {
          ps2FbStep7Actions.push({ label: "Baixar XboxMediaUSB v2.2 (libera permissões do pendrive/HD)", href: URLS.xboxMediaUsb, style: "btn-secondary" });
        }

        var ps2FbStep7Items = [];
        if (isUsb) {
          ps2FbStep7Items.push({
            where: "pc",
            dangerFirst: true,
            danger: "<strong>⚠️ ATENÇÃO ANTES DE FORMATAR — APAGA TUDO:</strong> formatar <strong>apaga todos os arquivos</strong> do pendrive/HD! Faça cópia do que precisar antes e <strong>confira a letra e o tamanho</strong> do drive no Windows para não formatar o disco errado.<br>💡 <strong>Já está em NTFS e tem jogos que você quer manter?</strong> NÃO precisa formatar! Pule para a etapa 2 abaixo e apenas libere as permissões (no <strong>XboxMediaUSB v2.2</strong> ou no <strong>Xbox 360 Companion</strong> desmarcando <em>Formatar e preparar do zero (NTFS)</em>).",
            text: "<strong>1) Conferir ou formatar em NTFS no Windows (pendrive/HD de 32 GB+ recomendado):</strong> abra <strong>Este Computador</strong> &rarr; clique com o botão direito no seu pendrive/HD &rarr; <strong>Propriedades</strong>. Se em <em>Sistema de arquivos</em> já disser <strong>NTFS</strong>, pule para a etapa 2! Se disser <em>FAT32</em> ou <em>exFAT</em>, clique com o botão direito no pendrive &rarr; <strong>Formatar...</strong> &rarr; escolha <strong>NTFS</strong> &rarr; marque <strong>Formatação rápida</strong> &rarr; clique em <strong>Iniciar</strong>.<br><strong>2) Liberar permissões para o Xbox:</strong> abra o <strong>XboxMediaUSB v2.2</strong> (botão acima), selecione a letra do seu pendrive na direita e clique em <strong>Add permissions to drive</strong> — ou use o <strong>Xbox 360 Companion</strong> (card azul <em>Xbox One / Series</em>; se já estiver em NTFS, desmarque <em>Formatar e preparar do zero (NTFS)</em> para preservar seus jogos).",
            print: {
              file: "p7-retroarch-xboxmediausb.jpg",
              alt: "XboxMediaUSB v2.2 com letra do pendrive selecionada e botão Add permissions to drive",
              caption: "No <strong>XboxMediaUSB v2.2</strong>, escolha a letra do seu pendrive na direita e clique em <strong>Add permissions to drive</strong>."
            }
          });
        }
        ps2FbStep7Items.push(
          {
            where: deviceWhere,
            text: "Clique no botão verde acima e baixe os <strong>5 arquivos da BIOS</strong> no seu " + deviceLabel + " (se baixar em <code>.zip</code>, <strong>extraia</strong> antes de copiar)."
          },
          {
            where: isUsb ? "usb" : deviceWhere,
            text: biosDest,
            print: (!isUsb && !isPc)
              ? {
                  file: "p7-retroarch-file-explorer-mobile.jpg",
                  alt: "Pasta LocalState do XBSX2 no File Explorer do Device Portal pelo celular",
                  caption: "No celular: dentro de <code>LocalState</code> do XBSX2, se a pasta <code>bios</code> já aparecer na lista (esquerda), basta entrar nela e subir os 5 arquivos; se não existir, toque em <strong>Create New Folder</strong> (como na direita) para criar."
                }
              : null
          },
          {
            where: "xbox",
            text: "No Xbox, abra o <strong>XBSX2</strong> e clique em <strong>Configurações</strong> (<em>Settings</em>).",
            print: {
              file: "p7-ps2-configuracoes.jpg",
              alt: "Tela inicial do XBSX2 com Configurações selecionado",
              caption: "No menu principal do XBSX2, entre em <strong>Configurações</strong>."
            }
          },
          {
            where: "xbox",
            text: "Vá até a aba de <strong>Diretórios</strong> (ícone de pasta) &rarr; clique em <strong>BIOS</strong>, navegue até a pasta <code>bios</code> que você criou (" + (isUsb ? "no seu pendrive/HD <code>D:\\bios</code> ou <code>E:\\bios</code>" : "em <code>LocalState\\bios</code>") + "), <strong>entre dentro dela</strong> e selecione <strong>&lt;Usar esse diretório&gt;</strong>.",
            note: "💡 Os prints abaixo são de exemplo (mostram uma pasta chamada <em>BIOS PS2</em>); no seu console selecione a sua pasta <code>bios</code> e depois aperte <strong>&lt;Usar esse diretório&gt;</strong> no topo da lista.",
            print: {
              file: "p7-ps2-bios-diretorio.jpg",
              alt: "Selecionando a pasta de BIOS dentro do XBSX2",
              caption: "Exemplo de tela: entre na sua pasta <code>bios</code> e clique em <strong>&lt;Usar esse diretório&gt;</strong> no topo."
            }
          },
          {
            where: "xbox",
            text: "Confira se o caminho da pasta da BIOS ficou preenchido certinho (como no exemplo abaixo).",
            print: {
              file: "p7-ps2-bios-selecionada.jpg",
              alt: "Caminho da pasta BIOS configurado no XBSX2",
              caption: "Quando aparecer o caminho da sua pasta embaixo de <strong>BIOS</strong>, está configurado!"
            }
          }
        );

        steps.push({
          badge: "PlayStation 2 · Modo Alternativo (BIOS)",
          title: "Coloque os 5 arquivos da BIOS no XBSX2",
          sub: "No XBSX2 clássico (modo alternativo), a BIOS é obrigatória — sem esses 5 arquivos nenhum jogo abre (aparece 'Select BIOS' ou tela vermelha). Dica: no Novo XBSX2 com Catálogo a BIOS já vem pronta!",
          actions: ps2FbStep7Actions,
          items: ps2FbStep7Items,
          videos: [
            { src: "videos/eiE5KkCLMVM/01-apontando-pasta-bios-xbsx2.mp4", start: 158, end: 230, title: "Apontando a pasta da BIOS dentro do XBSX2" }
          ],
          checkpoint: "A pasta da BIOS está configurada em <strong>Configurações &rarr; BIOS</strong> sem aviso de erro.",
          helps: [
            {
              q: "A lista de BIOS apareceu vazia dentro do XBSX2",
              a: "<p>Confira se os 5 arquivos da BIOS foram <strong>extraídos</strong> (eles não podem ficar dentro de um arquivo <code>.zip</code> ou <code>.rar</code>)." + (isUsb ? " Se estiver usando pendrive/HD, confirme também se ele está em <strong>NTFS</strong> com permissão liberada pelo <strong>XboxMediaUSB v2.2</strong>." : "") + "</p>"
            }
          ]
        });

        // PASSO 8 PS2 — Jogos (fallback)
        var ps2Copy = isUsb
          ? "Coloque os arquivos extraídos (<code>.iso</code> ou <code>.chd</code>) dentro de uma pasta <code>ps2</code> no seu <strong>pendrive/HD externo</strong> (já preparado em NTFS no Passo 7) e plugue no Xbox escolhendo <strong>Usar para Mídia</strong> (⚠️ nunca Formatar!)."
          : "Pelo <strong>Xbox Device Portal</strong> &rarr; <strong>File Explorer</strong> &rarr; <strong>LocalAppData</strong> &rarr; <strong>XBSX2</strong> &rarr; <strong>LocalState</strong>, crie a pasta <code>roms</code> (se ainda não existir) e envie o arquivo <code>.iso</code> ou <code>.chd</code> do jogo dentro dela.";

        steps.push({
          badge: "Jogos de PlayStation 2 · Modo Alternativo",
          title: "Baixe os jogos de PS2 e adicione a pasta no XBSX2",
          sub: "Baixe os jogos pelo nosso portal de jogos, abra o arquivo (extrair) e aponte a pasta no XBSX2 igual aos prints abaixo:",
          actions: [
            { label: "Abrir portal de jogos PS2 da loja", href: URLS.acesso }
          ],
          visual: isUsb ? {
            file: "usb-midia-nao-formatar.svg",
            alt: "Escolha Usar para Mídia e nunca Formatar",
            caption: "Ao plugar o pendrive/HD no Xbox, escolha sempre Mídia."
          } : null,
          items: [
            {
              where: deviceWhere,
              text: "Clique no botão verde acima, entre com o seu e-mail de compra e baixe os jogos escolhendo a plataforma <strong>PlayStation 2</strong>."
            },
            {
              where: deviceWhere,
              text: isPc
                ? "Se o jogo vier 'fechado/empacotado' (<code>.zip</code>, <code>.rar</code> ou <code>.7z</code>), clique com o botão direito nele no Windows &rarr; <strong>Extrair tudo</strong> (ou use WinRAR/7-Zip) até obter o arquivo do jogo (<code>.iso</code> ou <code>.chd</code>)."
                : "Se o jogo vier 'fechado/empacotado' (<code>.zip</code>, <code>.rar</code> ou <code>.7z</code>), extraia antes (no <strong>Android</strong> use o app gratuito <strong>ZArchiver</strong> &rarr; <em>Extrair aqui</em>; no <strong>iPhone</strong> toque no <code>.zip</code> pelo app <strong>Arquivos</strong>) até obter o arquivo <code>.iso</code> ou <code>.chd</code>."
            },
            {
              where: isUsb ? "usb" : deviceWhere,
              text: ps2Copy,
              print: (!isUsb && !isPc)
                ? {
                    file: "p7-retroarch-upload-roms-mobile.jpg",
                    alt: "Enviando jogo de PS2 pelo File Explorer do Device Portal no celular",
                    caption: "No celular: entre em <strong>File Explorer</strong> → <code>LocalAppData</code> → pasta do <strong>XBSX2</strong> → <code>LocalState</code>, crie a pasta e envie o <code>.iso</code> / <code>.chd</code> tocando em <strong>Upload</strong>."
                  }
                : null
            },
            {
              where: "xbox",
              text: "No <strong>XBSX2</strong>: vá em <strong>Configurações &rarr; Lista de Jogos &rarr; Adicionar diretório de pesquisa</strong> e navegue até a pasta onde você colocou os jogos de PlayStation 2.",
              print: {
                file: "p8-ps2-pasta-jogos.jpg",
                alt: "Escolhendo a pasta dos jogos de PlayStation 2 no XBSX2",
                caption: "Encontre a pasta onde você salvou os jogos de PS2."
              }
            },
            {
              where: "xbox",
              text: "Dentro da pasta dos jogos, clique lá em cima em <strong>&lt;Usar esse diretório&gt;</strong>.",
              print: {
                file: "p8-ps2-usar-diretorio.jpg",
                alt: "Clicando em Usar esse diretório no XBSX2",
                caption: "Clique em <strong>&lt;Usar esse diretório&gt;</strong> para o XBSX2 ler todos os jogos da pasta."
              }
            },
            {
              where: "xbox",
              text: "Volte para <strong>Lista de Jogos</strong> no menu inicial do XBSX2 — os seus jogos de PS2 já aparecem prontos para clicar e jogar!",
              print: {
                file: "p8-ps2-lista-jogos.jpg",
                alt: "Jogo de PS2 aparecendo na Lista de Jogos do XBSX2",
                caption: "Pronto! Clique no jogo na <strong>Lista de Jogos</strong> e bom divertimento!"
              }
            }
          ],
          videos: (!isUsb && !isPc)
            ? [
                { src: "videos/gQoqeR43lmE/01-subir-jogos-file-explorer-celular.mp4", start: 126, end: 290, title: "Enviando jogo de PS2 pelo celular via File Explorer" },
                { src: "videos/eiE5KkCLMVM/02-adicionando-jogos-xbsx2.mp4", start: 318, end: 375, title: "Adicionando a pasta dos jogos no XBSX2 e abrindo o jogo" }
              ]
            : [
                { src: "videos/eiE5KkCLMVM/02-adicionando-jogos-xbsx2.mp4", start: 318, end: 375, title: "Adicionando a pasta dos jogos no XBSX2 e abrindo o jogo" }
              ],
          checkpoint: "Os jogos de PS2 apareceram na tela inicial do XBSX2 e já abrem normalmente!",
          helps: [
            {
              q: "Um jogo específico de PS2 não abriu no portal (lista reserva)",
              a: "<p>Use a planilha reserva de jogos PS2:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilhaPs2 + "\" target=\"_blank\" rel=\"noopener\">Abrir lista reserva PS2</a></p>"
            },
            {
              q: "Quero voltar para o Novo XBSX2 com Catálogo + BIOS já inclusa (mais fácil)",
              a: "<p>No novo XBSX2 você baixa os jogos de PS2 direto pela TV usando o controle, sem precisar baixar BIOS nem extrair arquivos:</p>" +
                renderActions([{ label: "Voltar para o Novo XBSX2 com Catálogo", style: "btn-blue", switchBranch: { ps2Modo: "app", passo: 5 } }])
            }
          ]
        });
      }
    }

    // -----------------------------------------------------------------------
    // ULTIMO PASSO (SEMPRE) — Sair do Modo Dev sem apagar nada!
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Obrigatório saber antes de sair",
      title: "Como voltar ao Xbox normal SEM APAGAR NADA",
      sub: "Você pode ir e voltar entre o Xbox normal (seus jogos originais) e os emuladores quantas vezes quiser — só preste muita atenção na tela abaixo!",
      visual: {
        file: "leave-dev-mode-desmarcar.svg",
        alt: "Deixe desmarcada a caixinha Delete side loaded games and apps",
        caption: "Se o seu Xbox estiver em Inglês: deixe a caixinha VAZIA (sem visto). Se estiver em Português: clique em DESABILITAR E MANTER ARMAZENAMENTO (print abaixo)."
      },
      items: [
        {
          where: "xbox",
          text: "Na tela escura do <strong>Dev Home</strong>, clique no botão <strong>Leave Dev Mode</strong> (Sair do Modo Desenvolvedor).",
          print: {
            file: "p9-leave-dev-mode-botao.jpg",
            alt: "Tela Dev Home mostrando o botão Leave Dev Mode",
            caption: "Em <em>Quick actions</em>, clique em <strong>Leave Dev Mode</strong> (botão de baixo à direita)."
          }
        },
        {
          where: "xbox",
          text: "<strong>ATENÇÃO MÁXIMA NESTA TELA:</strong><br>• Em <strong>Português</strong>: clique no botão da esquerda <strong>DESABILITAR E MANTER ARMAZENAMENTO</strong>.<br>• Em <strong>Inglês</strong>: <strong>DESMARQUE</strong> a caixinha <code>Delete side loaded games and apps</code> (ela precisa ficar vazia) antes de confirmar.",
          danger: "<strong>⚠️ PERIGO:</strong> NUNCA clique em <strong>DESABILITAR E EXCLUIR</strong> (nem deixe a caixinha marcada) — isso apaga todos os emuladores instalados!",
          print: {
            file: "p9-desabilitar-manter-armazenamento.jpg",
            alt: "Tela Desabilitar modo de desenvolvedor com DESABILITAR E MANTER ARMAZENAMENTO em verde",
            caption: "Clique SEMPRE no botão da esquerda: <strong>DESABILITAR E MANTER ARMAZENAMENTO</strong>!"
          }
        },
        {
          where: "xbox",
          text: "Quando quiser voltar a jogar nos emuladores outro dia, basta abrir o app <strong>Xbox Dev Mode</strong> no seu Xbox normal e clicar no botão verde <strong>Mudar e reiniciar</strong>!",
          print: {
            file: "p9-voltar-modo-dev.jpg",
            alt: "Botão verde Mudar e reiniciar no app Xbox Dev Mode",
            caption: "Para voltar aos emuladores: abra o app <strong>Xbox Dev Mode</strong> → clique em <strong>Mudar e reiniciar</strong>."
          }
        }
      ],
      videos: [
        { src: "videos/WluFIguGPq4/01-saindo-modo-dev-sem-apagar.mp4", start: 198, end: 275, title: "Saindo do Modo Dev sem apagar nenhum emulador" }
      ],
      checkpoint: "Tudo pronto! Bom divertimento com os seus jogos no Xbox!",
      helps: []
    });

    return steps;
  }

  // =========================================================================
  // Perguntas de triagem (1 pergunta por tela, sempre o mais facil primeiro!)
  // =========================================================================
  function getNextQuestion() {
    if (!state.console) {
      return {
        key: "console",
        stepLabel: "Pergunta 1",
        pct: 25,
        title: "Qual é o seu console Xbox?",
        sub: "Escolha o modelo do seu videogame para mostrarmos os prints e arquivos exatos para ele.",
        choices: [
          {
            value: "series",
            title: "Xbox Series S ou Series X",
            desc: "Modelos mais novos (branco compacto sem disco ou torre preta).",
            recommended: false
          },
          {
            value: "one",
            title: "Xbox One (Fat, One S ou One X)",
            desc: "Geração Xbox One (mais antigo) — ajustamos automaticamente a versão certa para não travar.",
            recommended: false
          }
        ],
        canBack: false
      };
    }

    if (!state.jogo) {
      return {
        key: "jogo",
        stepLabel: "Pergunta 2",
        pct: 50,
        title: "Quais jogos você quer instalar agora?",
        sub: "Escolha um pacote por vez para seguir um passo a passo curto, com fotos de cada tela e sem confusão.",
        choices: [
          {
            value: "retroarch",
            title: "Jogos Clássicos (Super Nintendo, Mega Drive, PS1, N64...)",
            desc: "Atari, Nintendinho, Super Nintendo, Mega Drive, Game Boy, Fliperama, N64 e PS1 (emulador RetroArch).",
            recommended: false
          },
          {
            value: "xenia",
            title: "Jogos de Xbox 360",
            desc: "Mais de 3.200 jogos de Xbox 360 para baixar e jogar direto na TV pelo novo Xenia com Catálogo Integrado.",
            recommended: false
          },
          {
            value: "ps2",
            title: "Jogos de PlayStation 2",
            desc: "Mais de 2.200 jogos de PlayStation 2 para baixar e jogar direto na TV pelo novo XBSX2 com Catálogo Integrado e BIOS já inclusa.",
            recommended: false
          }
        ],
        canBack: true,
        backAction: function () { state.console = null; }
      };
    }

    if (!state.pc) {
      if (state.jogo === "xenia" || state.jogo === "ps2") {
        var isPs2Q = state.jogo === "ps2";
        return {
          key: "pc",
          stepLabel: "Pergunta 3",
          pct: 75,
          title: "Você tem um computador ou notebook com Windows?",
          sub: isPs2Q
            ? "Para o novo XBSX2 de PlayStation 2, o computador ou celular serve só para ativar o Modo Dev e enviar o aplicativo (~25 MB) — a BIOS já vem pronta e você baixa todos os jogos direto na TV pelo controle!"
            : "Para o novo Xenia de Xbox 360, o computador ou celular serve só para ativar o Modo Dev e enviar o aplicativo (7,5 MB) — depois você baixa todos os jogos direto na TV pelo controle!",
          choices: [
            {
              value: "sim",
              title: "Sim, tenho PC ou notebook Windows",
              pill: "Mais fácil · Recomendado",
              desc: "Prático para enviar o aplicativo (e opcionalmente preparar um pendrive/HD se quiser guardar muitos jogos).",
              recommended: true
            },
            {
              value: "nao",
              title: "Não, tenho apenas o celular",
              desc: "Funciona perfeitamente! Você envia o aplicativo pelo celular e baixa os jogos direto na TV.",
              recommended: false
            }
          ],
          canBack: true,
          backAction: function () { state.jogo = null; }
        };
      }
      return {
        key: "pc",
        stepLabel: "Pergunta 3",
        pct: 75,
        title: "Você tem um computador ou notebook com Windows?",
        sub: "Não precisa ser computador potente — ele serve só para baixar e passar os arquivos mais rápido.",
        choices: [
          {
            value: "sim",
            title: "Sim, tenho PC ou notebook Windows",
            pill: "Mais fácil · Recomendado",
            desc: "Caminho mais rápido e simples para baixar emuladores e jogos.",
            recommended: true
          },
          {
            value: "nao",
            title: "Não, tenho apenas o celular",
            desc: "Funciona também! Vamos fazer tudo pelo navegador do celular e Wi-Fi.",
            recommended: false
          }
        ],
        canBack: true,
        backAction: function () { state.jogo = null; }
      };
    }

    if (state.pc === "sim" && !state.usb) {
      if (state.jogo === "xenia" || state.jogo === "ps2") {
        var isPs2UsbQ = state.jogo === "ps2";
        return {
          key: "usb",
          stepLabel: "Última pergunta",
          pct: 90,
          title: isPs2UsbQ ? "Onde você prefere guardar os jogos de PlayStation 2?" : "Onde você prefere guardar os jogos de Xbox 360?",
          sub: isPs2UsbQ
            ? "Com o novo XBSX2 você baixa os jogos de PS2 direto na TV pelo controle (e a BIOS já vem pronta)! Escolha onde quer salvar:"
            : "Com o novo Xenia você baixa os jogos direto na TV pelo controle! Escolha onde quer salvar:",
          choices: [
            {
              value: "nao",
              title: "Na memória interna do Xbox (sem pendrive)",
              pill: "Mais fácil · Recomendado",
              desc: isPs2UsbQ
                ? "Zero preparação de pendrive! Só reserve 30 GB ou mais no Xbox e baixe direto na TV (você pode apagar e baixar outros jogos quando quiser sem perder seus saves no Memory Card)."
                : "Zero preparação de pendrive! Só reserve 30 GB ou mais no Xbox e baixe direto na TV (você pode apagar e baixar outros jogos quando quiser sem perder seus saves).",
              recommended: true
            },
            {
              value: "sim",
              title: "Em um pendrive ou HD externo (32 GB ou mais)",
              desc: isPs2UsbQ
                ? "Ideal se quiser guardar muitos jogos ou tiver pouco espaço livre no Xbox. Preparamos o pendrive 1 vez no PC e depois o XBSX2 baixa os jogos nele pela TV."
                : "Ideal se quiser guardar muitos jogos ou tiver pouco espaço livre no Xbox. Preparamos o pendrive 1 vez no PC e depois o Xenia baixa os jogos nele pela TV.",
              recommended: false
            }
          ],
          canBack: true,
          backAction: function () { state.pc = null; }
        };
      }
      return {
        key: "usb",
        stepLabel: "Última pergunta",
        pct: 90,
        title: "Você tem um pendrive ou HD externo para os jogos?",
        sub: "Usar pendrive ou HD externo evita travamentos no navegador e cabe muito mais jogos.",
        choices: [
          {
            value: "sim",
            title: "Sim, tenho pendrive ou HD externo",
            pill: "Mais fácil · Recomendado",
            desc: "Muito mais rápido, não precisa subir arquivos gigantes pelo Wi-Fi.",
            recommended: true
          },
          {
            value: "nao",
            title: "Não tenho pendrive — quero usar a memória interna do Xbox",
            desc: "Enviamos os jogos pelo Wi-Fi direto para a memória interna do console.",
            recommended: false
          }
        ],
        canBack: true,
        backAction: function () { state.pc = null; }
      };
    }

    return null;
  }

  // =========================================================================
  // Renderizacao
  // =========================================================================
  function renderProfileChips() {
    var el = document.getElementById("profile-chips");
    var chips = [];
    if (state.console) chips.push(state.console === "series" ? "Xbox Series S/X" : "Xbox One");
    if (state.jogo) {
      chips.push(
        state.jogo === "xenia"
          ? (state.xeniaModo === "fallback" ? "Xbox 360 (Xenia · Alternativo)" : "Xbox 360 (Novo Xenia)")
          : (state.jogo === "ps2"
            ? (state.ps2Modo === "fallback" ? "PlayStation 2 (XBSX2 · Alternativo)" : "PlayStation 2 (Novo XBSX2)")
            : "Clássicos (RetroArch)")
      );
    }
    if (state.pc) chips.push(state.pc === "sim" ? "Com PC Windows" : "Só Celular");
    if (state.pc === "sim" && state.usb) chips.push(state.usb === "sim" ? "Pendrive / HD" : "Memória Interna");

    if (!chips.length) {
      el.style.display = "none";
      el.innerHTML = "";
      return;
    }
    el.style.display = "flex";
    el.innerHTML = chips.map(function (c, idx) {
      return '<span class="chip' + (idx === 1 ? ' chip-green' : '') + '">' + c + '</span>';
    }).join("");
  }

  function render() {
    var stage = document.getElementById("stage");
    var progArea = document.getElementById("progress-area");
    var progLabel = document.getElementById("progress-label");
    var progPct = document.getElementById("progress-pct");
    var progFill = document.getElementById("progress-fill");
    var dotsEl = document.getElementById("step-dots");
    var resetBtn = document.getElementById("btn-reset");

    var q = getNextQuestion();
    if (!q && state.passo === 0 && state.target > 0) {
      state.passo = state.target;
      state.target = 0;
    }

    writeHash();
    renderProfileChips();

    resetBtn.style.display = (state.console || state.jogo || state.pc) ? "inline-block" : "none";

    if (q) {
      state.passo = 0;
      progArea.style.display = "block";
      progLabel.textContent = q.stepLabel;
      progPct.textContent = q.pct + "%";
      progFill.style.width = q.pct + "%";
      dotsEl.style.display = "none";

      var html = '<span class="stage-badge">' + q.stepLabel + '</span>';
      if (isXeniaUpdate()) {
        // T1: depois do teste no Xbox, acrescentar "seus jogos e saves continuam no Xbox".
        html += '<div class="alert alert-ok"><strong>🔄 Você veio atualizar o Novo Xenia</strong>' +
          'O arquivo da versão nova <strong>sai desta página</strong> e vai para o Xbox do mesmo jeito que você instalou o Xenia. ' +
          '<strong>Não desinstale</strong> o Xenia que já está no Xbox: a versão nova entra por cima da antiga. ' +
          'Responda rapidinho para abrir o passo certo do seu aparelho.</div>';
      } else if (state.target > 0) {
        var targetLabel = TARGET_LABELS[state.target] || ("Passo " + state.target);
        html += '<div class="alert alert-info"><strong>📖 Guia visual de fotos e vídeos (só para consultar)</strong>' +
          'Esta página <strong>não instala nada nem entra no Xbox</strong> — ela só mostra fotos de apoio para o <strong>' + targetLabel + '</strong>. ' +
          'Responda rapidinho para abrir as fotos certas do seu aparelho (se você estiver fazendo um passo na TV agora, pode voltar para a TV).</div>';
      }
      html += '<h1 class="stage-title">' + q.title + '</h1>';
      html += '<p class="stage-sub">' + q.sub + '</p>';
      html += '<div class="choices">';
      for (var i = 0; i < q.choices.length; i++) {
        var ch = q.choices[i];
        html += '<button type="button" class="choice-btn' + (ch.recommended ? ' recommended' : '') + '" data-q="' + q.key + '" data-val="' + ch.value + '">' +
          '<div class="choice-top">' +
            '<span class="choice-title">' + ch.title + '</span>' +
            (ch.pill ? '<span class="choice-pill">' + ch.pill + '</span>' : '') +
          '</div>' +
          '<span class="choice-desc">' + ch.desc + '</span>' +
        '</button>';
      }
      html += '</div>';

      if (q.canBack) {
        html += '<div class="nav-row single"><button type="button" id="btn-q-back" class="btn btn-secondary">&larr; Voltar para a pergunta anterior</button></div>';
      }

      stage.innerHTML = html;

      stage.querySelectorAll(".choice-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var key = btn.getAttribute("data-q");
          var val = btn.getAttribute("data-val");
          state[key] = val;
          if (key === "pc" && val === "nao") {
            state.usb = "nao";
          }
          if (!getNextQuestion()) {
            saveProfile();
            state.passo = state.target > 0 ? state.target : 1;
            state.target = 0;
          }
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      var qBack = document.getElementById("btn-q-back");
      if (qBack) {
        qBack.addEventListener("click", function () {
          q.backAction();
          render();
        });
      }
      return;
    }

    // Modo passos lineares do ramo unico!
    var steps = buildSteps();
    if (state.passo < 1 || state.passo > steps.length) {
      state.passo = 1;
    }
    var idx = state.passo - 1;
    var step = steps[idx];
    var hasSplit = !!(step.splitAt && step.items && step.items.length > step.splitAt);
    if (!hasSplit) state.parte = 0;
    else if (state.parte !== 0 && state.parte !== 1) state.parte = 0;
    writeHash();

    var pct = Math.round((state.passo / steps.length) * 100);

    progArea.style.display = "block";
    progLabel.textContent = "Passo " + state.passo + " de " + steps.length + (hasSplit ? " · Parte " + (state.parte + 1) + " de 2" : "");
    progPct.textContent = pct + "%";
    progFill.style.width = pct + "%";

    var out = '<span class="stage-badge">Passo ' + state.passo + ' de ' + steps.length + ' · ' + step.badge + (hasSplit ? ' · Parte ' + (state.parte + 1) + ' de 2' : '') + '</span>';
    out += '<h1 class="stage-title">' + step.title + '</h1>';
    out += '<p class="stage-sub">' + step.sub + '</p>';

    if (hasSplit) {
      var p0Label = (step.partTitles && step.partTitles[0]) || "Parte 1 de 2";
      var p1Label = (step.partTitles && step.partTitles[1]) || "Parte 2 de 2";
      out += '<div class="part-tabs">' +
        '<button type="button" class="part-tab' + (state.parte === 0 ? ' active' : '') + '" data-part="0">' + p0Label + '</button>' +
        '<button type="button" class="part-tab' + (state.parte === 1 ? ' active' : '') + '" data-part="1">' + p1Label + '</button>' +
      '</div>';
    }

    if (state.preparado && state.passo === 2) {
      out += '<div class="alert alert-danger"><strong>⚠️ ATENÇÃO: você já preparou o console para outro pacote!</strong>' +
        'NÃO altere o <em>Manage dev storage</em> com emuladores já instalados — mudar esse espaço apaga os emuladores do seu Xbox. Volte direto para o Passo 5 para instalar o novo emulador.' +
        '<div style="margin-top:10px;">' + renderActions([{ label: "Voltar para o Passo 5 (Instalar Emulador)", style: "btn-blue", switchBranch: { passo: 5 } }]) + '</div>' +
      '</div>';
    } else if (state.passo === 5 && isXeniaUpdate()) {
      var updIsPc = state.pc === "sim";
      // T1: depois do teste no Xbox, acrescentar "seus jogos e saves continuam no Xbox" ao item 1.
      out += '<div class="alert alert-ok"><strong>🔄 Como atualizar o Novo Xenia</strong>' +
        '<ol style="margin:6px 0 0 18px;padding:0;">' +
          '<li><strong>Não desinstale</strong> o Xenia que já está no Xbox. A versão nova entra por cima da antiga. ' +
            '(Desinstalar pode apagar os jogos que você já baixou.)</li>' +
          '<li><strong>Abra de novo a página do Xbox (Xbox Device Portal)</strong> no seu ' + (updIsPc ? "computador" : "celular") + ': ' +
            'na TV, abra o <strong>Dev Home</strong> e veja o endereço em <em>Remote Access</em> (ele pode ter mudado desde a instalação). ' +
            (updIsPc ? '' : 'No celular, <strong>desligue o 4G/5G</strong> antes de abrir o endereço. ') +
            'Se aparecer o aviso de segurança, pule como no Passo 4.</li>' +
          '<li>Baixe o arquivo novo no botão verde abaixo. Em <strong>Escolher arquivo</strong>, pegue o <strong>mais novo</strong> da pasta <em>Downloads</em> ' +
            '(ele pode se chamar <code>xenia-uwp (1).msixbundle</code>).</li>' +
          '<li><strong>Deu certo quando:</strong> na TV, abra o Novo Xenia, vá na aba <strong>Configuracoes</strong> e veja <strong>Versao instalada</strong>: ' +
            'tem que mostrar o mesmo número do aviso.</li>' +
        '</ol>' +
        '<div style="margin-top:10px;">' + renderActions([
          { label: "Ver onde fica o endereço do Xbox (Passo 3)", style: "btn-secondary", switchBranch: { passo: 3 } },
          { label: "Ver como abrir a página do Xbox (Passo 4)", style: "btn-secondary", switchBranch: { passo: 4 } }
        ]) + '</div>' +
      '</div>';
    } else if (state.preparado && state.passo === 5) {
      out += '<div class="alert alert-info"><strong>Console já preparado (Passos 1 a 4 pulados com segurança)</strong>' +
        'Como seu Xbox já está no Modo Dev com o espaço reservado, você vai direto instalar este emulador — sem risco de mexer no <em>Manage dev storage</em>. Se fechou a página do Xbox Device Portal, abra de novo o endereço do Passo 3.' +
        '<div style="margin-top:10px;">' + renderActions([
          { label: "Ver endereço do Xbox (Passo 3)", style: "btn-secondary", switchBranch: { passo: 3 } },
          { label: "Ainda não preparei o console (ir ao Passo 1)", style: "btn-secondary", switchBranch: { preparado: false, passo: 1 } }
        ]) + '</div>' +
      '</div>';
    } else if (state.preparado && state.passo === 7) {
      out += '<div class="alert alert-info"><strong>Você abriu direto na etapa de jogos</strong>' +
        'Se ainda não ativou o Modo Dev ou não instalou o emulador deste pacote no seu Xbox, volte para a etapa certa:' +
        '<div style="margin-top:10px;">' + renderActions([
          { label: "Ainda não instalei o emulador (ir ao Passo 5)", style: "btn-secondary", switchBranch: { passo: 5 } },
          { label: "Ainda não preparei o console (ir ao Passo 1)", style: "btn-secondary", switchBranch: { preparado: false, passo: 1 } }
        ]) + '</div>' +
      '</div>';
    }

    if (!hasSplit || state.parte === 0) {
      if (step.actions) out += renderActions(step.actions);
      if (step.visual) out += renderVisual(step.visual);
      if (step.extraVisual) out += renderVisual(step.extraVisual);
    }

    if (step.items) {
      if (hasSplit) {
        var slice = state.parte === 0 ? step.items.slice(0, step.splitAt) : step.items.slice(step.splitAt);
        out += renderMicroList(slice, state.parte === 0 ? 1 : step.splitAt + 1);
      } else {
        out += renderMicroList(step.items, 1);
      }
    }

    if (step.dangerBox && (!hasSplit || state.parte === 1)) {
      out += '<div class="alert alert-danger"><strong>' + step.dangerBox.title + '</strong>' +
        step.dangerBox.body +
        (step.dangerBox.actions ? '<div style="margin-top:10px;">' + renderActions(step.dangerBox.actions) + '</div>' : '') +
      '</div>';
    }

    if (step.table && (!hasSplit || state.parte === 1)) {
      out += '<div class="table-wrap"><table><thead><tr>';
      step.table.headers.forEach(function (h) { out += '<th>' + h + '</th>'; });
      out += '</tr></thead><tbody>';
      step.table.rows.forEach(function (r) {
        out += '<tr>';
        for (var c = 0; c < r.length; c++) {
          if (c === 0) out += '<td><strong>' + r[c] + '</strong></td>';
          else if (c === r.length - 1) out += '<td><code>' + r[c] + '</code></td>';
          else out += '<td>' + r[c] + '</td>';
        }
        out += '</tr>';
      });
      out += '</tbody></table></div>';
    }

    if (step.videos && step.videos.length) {
      var vids = step.videos;
      if (hasSplit && step.videos.length >= 2) {
        vids = state.parte === 0 ? [step.videos[0]] : step.videos.slice(1);
      }
      for (var v = 0; v < vids.length; v++) {
        out += renderVideoClip(vids[v]);
      }
    }

    if (step.checkpoint && (!hasSplit || state.parte === 1)) {
      out += '<div class="alert alert-ok"><strong>Como saber que deu certo:</strong>' + step.checkpoint + '</div>';
    }

    if (step.helps && step.helps.length) {
      var visibleHelps = hasSplit
        ? step.helps.filter(function (h) {
            return h.part === undefined ? state.parte === 1 : h.part === state.parte;
          })
        : step.helps;
      out += renderHelps(visibleHelps);
    }

    // Botoes de navegacao Voltar / Proximo
    var isLast = state.passo === steps.length && (!hasSplit || state.parte === 1);
    var nextLabel = (hasSplit && state.parte === 0)
      ? 'Continuar para a Parte 2 &rarr;'
      : 'Já fiz, ir para o Passo ' + (state.passo + 1) + ' &rarr;';
    out += '<div class="nav-row">' +
      '<button type="button" id="btn-prev" class="btn btn-secondary">&larr; Voltar</button>' +
      (isLast
        ? '<button type="button" id="btn-finish" class="btn btn-blue">Instalar outro pacote de jogos</button>'
        : '<button type="button" id="btn-next" class="btn">' + nextLabel + '</button>') +
    '</div>';

    stage.innerHTML = out;

    // Step dots (pulo rapido entre passos do MESMO ramo)
    dotsEl.style.display = "flex";
    var dotsHtml = "";
    for (var d = 1; d <= steps.length; d++) {
      var dCls = "step-dot" + (d === state.passo ? " active" : (d < state.passo ? " done" : ""));
      dotsHtml += '<button type="button" class="' + dCls + '" data-step="' + d + '" title="Ir para passo ' + d + '">' + d + '</button>';
    }
    dotsEl.innerHTML = dotsHtml;

    // Bind sub-step part tabs (Parte 1 / Parte 2)
    stage.querySelectorAll("[data-part]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        state.parte = parseInt(tab.getAttribute("data-part"), 10) || 0;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Bind lazy video posters
    stage.querySelectorAll(".video-poster").forEach(function (poster) {
      poster.addEventListener("click", function () {
        var src = poster.getAttribute("data-video-src");
        var posterImg = poster.getAttribute("data-video-poster") || "";
        var parent = poster.parentElement;
        var video = document.createElement("video");
        video.src = src;
        if (posterImg) video.poster = posterImg;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = "metadata";
        parent.innerHTML = "";
        parent.appendChild(video);
      });
    });

    // Bind zoom lightbox on all prints and illustrations
    stage.querySelectorAll("[data-zoom-src]").forEach(function (el) {
      el.addEventListener("click", function () {
        openLightbox(el.getAttribute("data-zoom-src"), el.getAttribute("data-zoom-caption"));
      });
    });

    // Bind branch switch buttons (ex.: fallback 0x80070070 -> Pendrive/HD)
    stage.querySelectorAll("[data-switch]").forEach(function (sw) {
      sw.addEventListener("click", function () {
        var patch = JSON.parse(sw.getAttribute("data-switch"));
        Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
        state.parte = 0;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.getElementById("btn-prev").addEventListener("click", function () {
      if (hasSplit && state.parte === 1) {
        state.parte = 0;
      } else if (state.passo > 1) {
        state.passo -= 1;
        state.parte = 0;
      } else {
        // Volta para a ultima pergunta de triagem
        state.passo = 0;
        state.parte = 0;
        if (state.pc === "sim") {
          state.usb = null;
        } else {
          state.pc = null;
          state.usb = null;
        }
      }
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    var nextBtn = document.getElementById("btn-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (hasSplit && state.parte === 0) {
          state.parte = 1;
        } else {
          state.passo += 1;
          state.parte = 0;
        }
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var finishBtn = document.getElementById("btn-finish");
    if (finishBtn) {
      finishBtn.addEventListener("click", function () {
        state.preparado = true;
        state.atualizar = false;
        state.jogo = null;
        state.xeniaModo = "app";
        state.ps2Modo = "app";
        state.passo = 0;
        state.parte = 0;
        state.target = 5;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    dotsEl.querySelectorAll(".step-dot").forEach(function (dot) {
      dot.addEventListener("click", function () {
        state.passo = parseInt(dot.getAttribute("data-step"), 10);
        state.parte = 0;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    var consoleLabel = state.console === "series" ? "Xbox Series S/X" : "Xbox One";
    var jogoLabel = state.jogo === "xenia" ? "Xbox 360 (Xenia)" : (state.jogo === "ps2" ? "PS2 (XBSX2)" : "Clássicos (RetroArch)");
    var note = document.getElementById("whatsapp-note");
    note.textContent = "Travou nesta tela? Tire uma foto e mande no nosso WhatsApp informando: " + consoleLabel + ", " + jogoLabel + " e 'Guia Interativo · Passo " + state.passo + " (" + step.badge + ")'" + (hasSplit ? " (Parte " + (state.parte + 1) + " de 2)" : "") + ".";
  }

  document.getElementById("btn-reset").addEventListener("click", function () {
    clearSavedProfile();
    state.console = null;
    state.jogo = null;
    state.pc = null;
    state.usb = null;
    state.xeniaModo = "app";
    state.ps2Modo = "app";
    state.passo = 0;
    state.parte = 0;
    state.target = 0;
    state.preparado = false;
    state.atualizar = false;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("hashchange", function () {
    readHash();
    render();
  });

  // Expose para testes automatizados em Node/browser se necessario
  window.__xboxWizard = { state: state, buildSteps: buildSteps, render: render };

  readHash();
  render();
})();
