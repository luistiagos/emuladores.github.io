(function () {
  "use strict";

  // =========================================================================
  // URLs oficiais (fonte unica alinhada aos guias do agente)
  // =========================================================================
  var URLS = {
    driveEmuladores: "https://drive.google.com/drive/folders/1S1pbVRdG67DFR7x4Fv3ROJgTwM_jMe5G",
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
    console: null, // "series" | "one"
    jogo: null,    // "retroarch" | "xenia" | "ps2"
    pc: null,      // "sim" | "nao"
    usb: null,     // "sim" | "nao"
    passo: 0,      // 1..N quando em execucao; 0 = nas perguntas iniciais
    target: 0      // passo alvo opcional apos concluir as perguntas (ex.: #target=2)
  };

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
    var p = parseInt(params.get("passo") || "0", 10);
    var t = parseInt(params.get("target") || "0", 10);

    if (c === "series" || c === "one") state.console = c;
    if (j === "retroarch" || j === "xenia" || j === "ps2") state.jogo = j;
    if (pc === "sim" || pc === "nao") {
      state.pc = pc;
      if (pc === "nao") state.usb = "nao";
    }
    if (usb === "sim" || usb === "nao") state.usb = usb;
    if (!isNaN(p) && p > 0) state.passo = p;
    if (!isNaN(t) && t > 0) state.target = t;
  }

  function writeHash() {
    var params = new URLSearchParams();
    if (state.console) params.set("console", state.console);
    if (state.jogo) params.set("jogo", state.jogo);
    if (state.pc) params.set("pc", state.pc);
    if (state.usb && state.pc === "sim") params.set("usb", state.usb);
    if (state.passo > 0) params.set("passo", String(state.passo));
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

  function renderVideoClip(clip) {
    if (!clip) return "";
    var dur = (clip.end && clip.start !== undefined) ? Math.max(1, clip.end - clip.start) : null;
    var durLabel = dur
      ? (dur >= 60 ? fmtTime(dur) + " min" : dur + " seg")
      : "vídeo";
    var thumb = clip.poster || clip.src.replace(/\.mp4(\?.*)?$/i, ".jpg");

    return (
      '<div class="video-card">' +
        '<div class="video-header">' +
          '<span>Vídeo desta etapa: ' + clip.title + '</span>' +
          '<span class="video-time">' + durLabel + '</span>' +
        '</div>' +
        '<div class="video-stage">' +
          '<button type="button" class="video-poster" data-video-src="' + clip.src + '" data-video-poster="' + thumb + '">' +
            '<img src="' + thumb + '" alt="Miniatura do vídeo ' + clip.title + '" loading="lazy">' +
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
    return (
      '<div class="visual-box">' +
        '<img src="img/' + vis.file + '" alt="' + vis.alt + '">' +
        (vis.caption ? '<div class="visual-caption">' + vis.caption + '</div>' : '') +
      '</div>'
    );
  }

  function renderMicroList(items) {
    if (!items || !items.length) return "";
    var html = '<ol class="micro-list">';
    for (var i = 0; i < items.length; i++) {
      html += '<li class="micro-item">' +
        '<div class="micro-num">' + (i + 1) + '</div>' +
        '<div class="micro-text">' + items[i] + '</div>' +
      '</li>';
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
    var html = '<div class="help-section"><p class="help-title">Travou nesta tela? Toque para abrir:</p>';
    for (var i = 0; i < helps.length; i++) {
      html += '<details><summary>' + helps[i].q + '</summary>' + helps[i].a + '</details>';
    }
    html += '</div>';
    return html;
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

    var steps = [];

    // -----------------------------------------------------------------------
    // PASSO 1 — Ativar o Modo Desenvolvedor (comum, focado no aparelho dele)
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Modo Desenvolvedor",
      title: "Ative o Modo Desenvolvedor no Xbox",
      sub: "É o modo oficial e gratuito da Microsoft que permite rodar os emuladores sem alterar nem danificar o seu console.",
      visual: {
        file: "dev-mode-conta-gratuita.svg",
        alt: "Escolha sempre a conta Individual Gratuita",
        caption: "Atenção: escolha sempre a conta Individual (GRÁTIS). Nunca escolha Empresa."
      },
      items: [
        "No seu Xbox, abra a <strong>Microsoft Store</strong>, procure por <code>Xbox Dev Mode</code> e instale gratuitamente.",
        "Abra o app <strong>Xbox Dev Mode</strong> no Xbox e avance até aparecer um <strong>código de ativação</strong> na tela da TV.",
        "No seu <strong>" + deviceLabel + "</strong>, assista aos 2 trechos de vídeo abaixo para criar a conta de desenvolvedor <strong>Individual (gratuita)</strong> e digitar o código da TV.",
        "Assim que confirmar, aperte <strong>Alternar e reiniciar</strong> (<em>Switch and restart</em>) no Xbox e aguarde carregar."
      ],
      videos: [
        { src: "videos/52yO1shEK8g/01-escolher-conta-individual-gratuita.mp4", start: 240, end: 355, title: "Escolher conta Individual Gratuita" },
        { src: "videos/52yO1shEK8g/02-digitar-codigo-entrar-modo-dev.mp4", start: 585, end: 760, title: "Digitar o código e entrar no Modo Dev" }
      ],
      checkpoint: "O Xbox reiniciou e abriu na tela escura do <strong>Dev Home</strong> (com <em>Games &amp; Apps</em> à esquerda e <em>Remote Access</em> à direita).",
      helps: [
        {
          q: "O site pediu cartão de crédito ou cobrou US$ 19 / R$ 99",
          a: "<p>Você entrou na opção de <strong>Empresa</strong>. Volte ao início do cadastro em <code>storedeveloper.microsoft.com</code> e escolha <strong>Individual (gratuita)</strong>, usando a mesma conta Microsoft do seu Xbox.</p>"
        },
        {
          q: "A foto do documento (RG/selfie) deu erro 'Ops! Algo deu errado'",
          a: "<p>Abra o site pelo navegador <strong>Microsoft Edge</strong> no seu " + deviceLabel + " — a verificação de documento costuma passar de primeira no Edge.</p>"
        },
        {
          q: "Na página 'Gerenciar dispositivos do Xbox' não aparece onde digitar o código",
          a: "<p>Clique no sinal de <strong>+</strong> no canto direito da página. Só depois disso aparece o campo <em>Enter activation code</em>.</p>"
        },
        {
          q: "Ficou vários minutos carregando depois do Switch and restart",
          a: "<p><strong>Não desligue da tomada!</strong> Na primeira entrada no Modo Dev, o Xbox demora mesmo alguns minutos para preparar o sistema.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 2 — Reservar espaço (SOMENTE o valor do ramo dele!)
    // -----------------------------------------------------------------------
    var storageAmount = isUsb
      ? "<strong>5 GB a 10 GB</strong> (como os jogos vão ficar no seu pendrive/HD externo, não precisa reservar muito espaço interno)."
      : (jogo === "retroarch"
        ? "pelo menos <strong>20 GB</strong> (mínimo obrigatório de <strong>18 GB</strong> para o pacote de 10 GB extrair na memória interna)."
        : "pelo menos <strong>30 GB</strong> (ou o quanto couber livre no console para guardar os jogos na memória interna).");

    var storageHelps = [
      {
        q: "Não encontrei o botão Menu no controle",
        a: "<p>Olhe a ilustração acima: é o botão redondo pequeno com <strong>3 risquinhos horizontais (☰)</strong>, que fica logo à direita do botão luminoso Xbox.</p>"
      }
    ];
    if (!isUsb && jogo === "retroarch") {
      storageHelps.push({
        q: "O meu Xbox só deixa reservar menos de 18 GB (ex.: máximo 12 GB)",
        a: "<p>Não tem problema! Reserve o espaço que o console deixar (ex.: 10 GB) e depois use um <strong>pendrive/HD externo</strong> ou baixe <strong>jogos avulsos</strong> no portal <code>/acesso</code> (em vez do pacote de 10 GB inteiro).</p>"
      });
    }

    steps.push({
      badge: "Espaço do Modo Dev",
      title: "Reserve o espaço do Modo Dev AGORA",
      sub: "Faça este passo ANTES de instalar qualquer emulador — alterar o espaço depois apaga os emuladores instalados.",
      visual: {
        file: "controle-menu-storage.svg",
        alt: "Botão Menu de três linhas e barra Manage dev storage",
        caption: "O número do meio é o espaço do Modo Dev. O da direita é o que sobra para o Xbox normal."
      },
      items: [
        "Na tela do <strong>Dev Home</strong> na TV, aperte o botão <strong>Menu (☰ — 3 linhas)</strong> no controle.",
        "Escolha a opção <strong>Manage dev storage</strong>.",
        "Arraste a barra até reservar " + storageAmount,
        "Confirme e aguarde o Xbox reiniciar novamente no Dev Home."
      ],
      videos: [
        { src: "videos/SPRt7lwKtkY/05-manage-dev-storage-reservar-espaco.mp4", start: 860, end: 925, title: "Como abrir Manage dev storage e reservar espaço" }
      ],
      checkpoint: "O Xbox reiniciou e voltou para a tela <strong>Dev Home</strong> com o espaço já reservado.",
      helps: storageHelps
    });

    // -----------------------------------------------------------------------
    // PASSO 3 — Ligar Acesso Remoto no Xbox e anotar o IP
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Acesso Remoto",
      title: "Ligue o Device Portal no Xbox e anote o IP",
      sub: "É isso que permite ao seu " + deviceLabel + " instalar o emulador direto no Xbox pelo Wi-Fi.",
      visual: {
        file: "dev-home-ip.svg",
        alt: "Tela Dev Home mostrando Remote Access e o endereço https://192.168.X.X:11443",
        caption: "Ative Enable Xbox Device Portal e anote o endereço completo com https:// e :11443."
      },
      items: [
        "No <strong>Dev Home</strong> na TV, selecione <strong>Remote Access Settings</strong> (no lado direito da tela).",
        "Marque a caixinha <strong>Enable Xbox Device Portal</strong>.",
        "Se quiser, clique em <strong>Authentication</strong> e crie um usuário e senha simples (anote para não esquecer) — ou deixe desativado na rede de casa.",
        "Volte ao Dev Home e anote o endereço que aparece no canto inferior direito, parecido com <code>https://192.168.X.X:11443</code>."
      ],
      videos: [
        { src: "videos/52yO1shEK8g/03-ativar-remote-access-ip.mp4", start: 830, end: 935, title: "Ativar Remote Access e localizar o endereço IP" }
      ],
      checkpoint: "A opção <strong>Enable Xbox Device Portal</strong> está marcada e você tem o endereço <code>https://192.168...:11443</code> anotado.",
      helps: [
        {
          q: "Não aparece nenhum número 192.168... na tela do Xbox",
          a: "<p>O Xbox pode estar sem Wi-Fi no Modo Dev. Na tela do Dev Home, vá em <strong>Settings &rarr; Network</strong> e conecte na rede Wi-Fi da sua casa.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 4 — Abrir o Device Portal no navegador (PC OU Celular, nunca os dois!)
    // -----------------------------------------------------------------------
    var step4Items = isPc
      ? [
          "No seu <strong>computador</strong>, confirme que ele está conectado na <strong>mesma rede Wi-Fi (ou cabo do mesmo roteador)</strong> do Xbox.",
          "Abra o navegador <strong>Google Chrome</strong> ou <strong>Microsoft Edge</strong> e clique na barra de endereços lá em cima.",
          "Digite o endereço exato da tela do Xbox (com <code>https://</code> no começo e <code>:11443</code> no final) e aperte <strong>Enter</strong>.",
          "Vai aparecer a tela vermelha <strong>'Sua conexão não é particular'</strong> — isso é normal! Clique em <strong>Avançado</strong> e depois em <strong>Ir para 192.168... (não seguro)</strong>."
        ]
      : [
          "No seu <strong>celular</strong>, <strong>DESLIGUE os dados móveis (4G/5G)</strong> e deixe ligado <strong>apenas o Wi-Fi</strong> da mesma rede do Xbox.",
          "Abra o navegador <strong>Chrome</strong> (Android) ou <strong>Safari</strong> (iPhone) e toque na barra de endereços lá em cima — <strong>não</strong> digite na pesquisa do Google.",
          "Digite o endereço exato da tela do Xbox (com <code>https://</code> no começo e <code>:11443</code> no final) e toque em <strong>Ir</strong>.",
          "Vai aparecer o aviso <strong>'Sua conexão não é particular'</strong> — isso é normal! Toque em <strong>Avançado</strong> (ou <em>Mostrar detalhes</em>) e depois em <strong>Ir para 192.168... (não seguro)</strong>."
        ];

    steps.push({
      badge: "Conexão pelo " + (isPc ? "Computador" : "Celular"),
      title: "Abra o Device Portal no seu " + deviceLabel,
      sub: isPc
        ? "Vamos conectar o seu computador ao Xbox pela rede da sua casa."
        : "Vamos conectar o seu celular ao Xbox pelo Wi-Fi da sua casa (sem usar 4G/5G).",
      visual: {
        file: "aviso-nao-seguro.svg",
        alt: "Pular o aviso Sua conexão não é particular clicando em Avançado e Ir para site",
        caption: "Pular este aviso é 100% seguro: o navegador só avisa porque o site está rodando dentro do seu próprio Xbox."
      },
      extraVisual: !isPc ? {
        file: "wifi-mesma-rede.svg",
        alt: "Celular e Xbox no mesmo Wi-Fi sem 4G/5G",
        caption: "Regra de ouro no celular: desligue o 4G/5G para o celular enxergar o Xbox."
      } : null,
      items: step4Items,
      videos: [
        { src: "videos/SPRt7lwKtkY/01-abrir-endereco-xbox-pular-aviso.mp4", start: 90, end: 160, title: "Abrir o endereço do Xbox e pular o aviso de segurança" }
      ],
      checkpoint: "Abriu o painel do <strong>Xbox Device Portal</strong> com o menu lateral <strong>Home</strong>, <strong>My games &amp; apps</strong> e <strong>File Explorer</strong>.",
      helps: [
        {
          q: "Deu erro 'Não é possível acessar esse site' ou ficou carregando sem parar",
          a: "<p>1) Confira se " + (isPc ? "o PC e o Xbox estão no mesmo roteador" : "o <strong>4G/5G está desligado</strong> e o celular está no mesmo Wi-Fi do Xbox") + ".<br>2) Confira se digitou <strong>https://</strong> (com S) e <strong>:11443</strong> no final.<br>3) Confira se o IP na tela do Xbox não mudou ao reiniciar.</p>"
        },
        {
          q: "Pediu usuário e senha ao abrir a página",
          a: "<p>Digite o usuário e a senha que você criou em <strong>Remote Access Settings &rarr; Authentication</strong> no passo anterior.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 5 — Baixar e instalar o emulador EXATO do ramo dele
    // -----------------------------------------------------------------------
    var emuName, emuFileDesc, emuActions;
    if (jogo === "xenia") {
      emuName = "Xenia Canary (Xbox 360)";
      emuFileDesc = "Na pasta do Google Drive abaixo, baixe o arquivo <code>Xbox360.appx</code> no seu " + deviceLabel + ".";
      emuActions = [
        { label: "Abrir pasta de Emuladores e baixar Xbox360.appx", href: URLS.driveEmuladores }
      ];
    } else if (jogo === "retroarch") {
      emuName = "RetroArch (Jogos Clássicos)";
      emuFileDesc = "Na pasta do Google Drive abaixo, baixe o arquivo do <strong>RetroArch</strong> (<code>.msixbundle</code> ou <code>.appx</code>) no seu " + deviceLabel + ".";
      emuActions = [
        { label: "Abrir pasta de Emuladores e baixar o RetroArch", href: URLS.driveEmuladores }
      ];
    } else if (isOne) {
      emuName = "XBSX2 SSE4 (PlayStation 2 — exclusivo Xbox One)";
      emuFileDesc = "Como o seu console é <strong>Xbox One</strong>, clique no botão azul abaixo para baixar direto a versão <strong>XBSX2 SSE4</strong> (a versão comum fecha sozinha no Xbox One).";
      emuActions = [
        { label: "Baixar XBSX2 SSE4 (exclusivo Xbox One)", href: URLS.xbsx2Sse4, style: "btn-blue" }
      ];
    } else {
      emuName = "XBSX2 (PlayStation 2 — Xbox Series)";
      emuFileDesc = "Na pasta do Google Drive abaixo, baixe o arquivo do <strong>XBSX2</strong> padrão para Xbox Series no seu " + deviceLabel + ".";
      emuActions = [
        { label: "Abrir pasta de Emuladores e baixar o XBSX2", href: URLS.driveEmuladores }
      ];
    }

    steps.push({
      badge: "Instalar Emulador",
      title: "Instale o " + emuName,
      sub: "Baixe o arquivo no seu " + deviceLabel + " e envie para o Xbox pelo Device Portal em 3 cliques.",
      actions: emuActions,
      visual: {
        file: "device-portal-add.svg",
        alt: "Instalar emulador no Device Portal clicando em Add, Choose file, Next e Start",
        caption: "Não precisa extrair arquivo .appx ou .msixbundle — nem colocar nada na tela de Dependencies!"
      },
      items: [
        emuFileDesc + " <strong>Não precisa extrair</strong> arquivos <code>.appx</code> ou <code>.msixbundle</code>.",
        "Volte à aba do <strong>Xbox Device Portal</strong>, procure a caixa <strong>My games &amp; apps</strong> e clique em <strong>Add</strong>.",
        "Clique em <strong>Choose file</strong>, escolha o arquivo do emulador que você acabou de baixar e clique em <strong>Next</strong>.",
        "Na tela <em>Dependencies</em>, <strong>não adicione nada</strong> — clique direto em <strong>Start</strong> e aguarde aparecer <strong>Package successfully registered</strong>. Depois clique em <strong>Done</strong>."
      ],
      videos: [
        { src: "videos/SPRt7lwKtkY/02-enviar-emulador-device-portal.mp4", start: 160, end: 245, title: "Enviando o emulador pelo Device Portal (Add → Start)" }
      ],
      checkpoint: "Apareceu <strong>Package successfully registered</strong> no navegador e o ícone do emulador já aparece na TV em <em>My games &amp; apps</em>.",
      helps: [
        {
          q: "Cliquei no arquivo .appx / .msixbundle no PC e o Windows deu erro de certificado",
          a: "<p>Você <strong>não deve abrir</strong> o arquivo no Windows! Ele é instalado <strong>dentro do Xbox</strong> usando o botão <strong>Add</strong> do Device Portal no navegador.</p>"
        },
        {
          q: "A tela pediu 'Choose dependency files' — o que eu coloco?",
          a: "<p><strong>Nada!</strong> O emulador é um arquivo único. Clique direto em <strong>Start</strong>.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSO 6 — Entrar com perfil e mudar App -> Game (OBRIGATORIO!)
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Passo Obrigatório",
      title: "Entre com seu perfil e mude de 'App' para 'Game'",
      sub: "Sem mudar para Game, o Xbox limita a memória e o emulador fecha sozinho ou fica em tela preta.",
      visual: {
        file: "controle-view-game.svg",
        alt: "Botão View de dois quadradinhos no controle do Xbox e tela View details mudando App para Game",
        caption: "Atenção: agora é o botão VIEW (⧉ 2 quadradinhos), à ESQUERDA do botão Xbox."
      },
      items: [
        "No <strong>Dev Home</strong> na TV, se ainda não tiver conta logada, entre com o <strong>seu perfil normal do Xbox</strong> (isso evita tela preta e erro <code>0x8004090A</code>).",
        "Coloque o cursor em cima do emulador instalado em <strong>My games &amp; apps</strong>.",
        "Aperte o botão <strong>View (⧉ — dois quadradinhos)</strong> no controle &rarr; escolha <strong>View details</strong>.",
        "Em <strong>App type</strong> (ou UWP), mude de <code>App</code> para <strong><code>Game</code></strong>.",
        "Volte ao Dev Home e clique em <strong>Restart console</strong> (reiniciar o Xbox) para aplicar."
      ],
      videos: [
        { src: "videos/SPRt7lwKtkY/03-view-mudar-app-para-game.mp4", start: 245, end: 295, title: "Apertar View (2 quadradinhos) e mudar de App para Game" }
      ],
      checkpoint: "O Xbox reiniciou e o emulador está marcado como <strong>Game</strong> e abre normalmente sem tela preta.",
      helps: [
        {
          q: "Abri o emulador e deu tela toda preta ou erro 0x8004090A",
          a: "<p>O Modo Dev inicia sem conta conectada. Faça login com o <strong>seu perfil normal do Xbox</strong> no Dev Home, confirme que o emulador está como <strong>Game</strong> e reinicie o console.</p>"
        }
      ]
    });

    // -----------------------------------------------------------------------
    // PASSOS DE JOGOS — 100% EXCLUSIVOS DO RAMO ESCOLHIDO!
    // -----------------------------------------------------------------------
    if (jogo === "xenia") {
      if (isPc && isUsb) {
        // RAMO: XENIA + PC + PENDRIVE/HD (Caminho mais facil — Xbox Companion!)
        steps.push({
          badge: "Jogos Xbox 360 · PC + Pendrive/HD",
          title: "Baixe os jogos no pendrive/HD usando o Xbox Companion",
          sub: "O Xbox Companion prepara o pendrive/HD e já baixa os jogos no formato certo (.xex) para o Xenia.",
          actions: [
            { label: "Baixar Xbox Companion (Windows)", href: URLS.xboxCompanion }
          ],
          items: [
            "No seu computador Windows, clique no botão verde acima para baixar e instalar o <strong>Xbox Companion</strong>.",
            "Se aparecer aviso azul do Windows (<em>SmartScreen</em>), clique em <strong>Mais informações</strong> &rarr; <strong>Executar assim mesmo</strong>.",
            "Plugue o pendrive ou HD externo no PC e abra o <strong>Xbox Companion</strong>.",
            "Escolha o modo <strong>Xbox Desbloqueado RGH</strong> (ele grava os jogos já extraídos com <code>default.xex</code>, que é o formato do Xenia) e baixe os jogos que quiser para o pendrive/HD."
          ],
          checkpoint: "Os jogos foram baixados para o pendrive/HD pelo Xbox Companion e você ejetou o pendrive/HD com segurança do PC.",
          helps: [
            {
              q: "Prefiro baixar um jogo avulso sem o Companion",
              a: "<p>Você pode baixar jogos individuais (escolha plataforma <strong>Xbox 360 RGH</strong>) pelo nosso portal:</p><p><a class=\"btn btn-blue\" href=\"" + URLS.acesso + "\" target=\"_blank\" rel=\"noopener\">Abrir portal /acesso</a></p>"
            },
            {
              q: "Um jogo não abriu no Companion nem no /acesso (contingência)",
              a: "<p>Use a planilha alternativa de jogos Xbox 360 RGH:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilha360 + "\" target=\"_blank\" rel=\"noopener\">Abrir planilha Xbox 360 RGH</a></p>"
            },
            {
              q: "Documento escrito de referência do Xbox 360",
              a: "<p><a class=\"btn btn-secondary\" href=\"" + URLS.doc360 + "\" target=\"_blank\" rel=\"noopener\">Abrir Google Docs (Xbox 360)</a></p>"
            }
          ]
        });

        steps.push({
          badge: "Abrir no Xenia",
          title: "Plugue o pendrive/HD no Xbox e abra o jogo no Xenia",
          sub: "Atenção na hora de plugar o USB no Xbox para não formatar seus jogos!",
          visual: {
            file: "usb-midia-nao-formatar.svg",
            alt: "Escolha Usar para Mídia e nunca Formatar para jogos e apps",
            caption: "Sempre escolha Mídia (Media). Formatar apaga todos os jogos do pendrive/HD."
          },
          items: [
            "Plugue o pendrive/HD na porta USB do Xbox (já no Modo Dev). Se o console perguntar como usar, escolha <strong>Mídia</strong> (<em>Media</em>) — <strong>NUNCA</strong> clique em Formatar.",
            "Abra o <strong>Xenia Canary</strong> em <em>My games &amp; apps</em>.",
            "Selecione a letra do seu pendrive/HD (geralmente <code>D:\\</code> ou <code>E:\\</code>), entre na pasta do jogo e clique em <strong><code>default.xex</code></strong>."
          ],
          videos: [
            { src: "videos/MpMrSTa0Bbo/01-abrindo-jogo-xenia.mp4", start: 540, end: 625, title: "Selecionando a pasta do USB e abrindo o jogo no Xenia" }
          ],
          checkpoint: "O jogo de Xbox 360 abriu e já está rodando na TV!",
          helps: [
            {
              q: "O Xenia não enxergou a pasta ou deu erro de permissão no pendrive/HD",
              a: "<p>O Xbox Companion já prepara o USB. Só se o Xenia ainda não conseguir ler a unidade, rode o <strong>XboxMediaUSB v2.2</strong> no PC (fallback) para aplicar as permissões do Xbox em NTFS:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.xboxMediaUsb + "\" target=\"_blank\" rel=\"noopener\">Baixar XboxMediaUSB v2.2 (fallback)</a></p>"
            }
          ]
        });
      } else {
        // RAMO: XENIA SEM PENDRIVE (PC memoria interna OU Celular)
        var extractTool = isPc
          ? "Extraia o arquivo baixado no Windows (clique com o botão direito &rarr; <strong>Extrair tudo</strong>) até ver a pasta contendo <code>default.xex</code>."
          : "No celular Android, extraia o arquivo baixado usando o app gratuito <strong>ZArchiver</strong> até ver a pasta contendo <code>default.xex</code>.";

        steps.push({
          badge: "Jogos Xbox 360 · Memória Interna",
          title: "Baixe o jogo, extraia e envie pelo Device Portal",
          sub: "Como você vai usar a memória interna do Xbox, vamos baixar pelo portal /acesso e subir pelo Device Portal.",
          actions: [
            { label: "Abrir portal de jogos Xbox 360 (/acesso)", href: URLS.acesso }
          ],
          items: [
            "Clique no botão verde acima, entre com o seu e-mail de compra e baixe o jogo desejado na plataforma <strong>Xbox 360 (RGH)</strong>.",
            extractTool,
            "Abra o <strong>Device Portal</strong> no navegador &rarr; menu lateral <strong>File Explorer</strong> &rarr; <strong>LocalAppData</strong> &rarr; pasta do <strong>Xenia</strong> &rarr; <strong>LocalState</strong> e envie a pasta do jogo.",
            "No Xbox, abra o <strong>Xenia</strong>, entre na pasta enviada e selecione o arquivo <strong><code>default.xex</code></strong>."
          ],
          videos: [
            { src: "videos/MpMrSTa0Bbo/01-abrindo-jogo-xenia.mp4", start: 540, end: 625, title: "Como abrir o arquivo do jogo dentro do Xenia" }
          ],
          checkpoint: "O jogo abriu no Xenia! (Se um jogo específico travar, teste outro título para confirmar o emulador.)",
          helps: [
            {
              q: "O link do jogo não abriu no /acesso (contingência)",
              a: "<p>Use a planilha alternativa de jogos Xbox 360 RGH:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilha360 + "\" target=\"_blank\" rel=\"noopener\">Abrir planilha alternativa Xbox 360 RGH</a></p>"
            },
            {
              q: "Consegui um PC + pendrive/HD e quero ir pelo caminho mais fácil",
              a: "<p>Toque no botão abaixo para trocar direto para o caminho com <strong>Xbox Companion + Pendrive/HD</strong>:</p>" +
                 renderActions([{ label: "Mudar para caminho PC + Pendrive/HD", style: "btn-blue", switchBranch: { pc: "sim", usb: "sim", passo: 7 } }])
            },
            {
              q: "Documento escrito de referência do Xbox 360",
              a: "<p><a class=\"btn btn-secondary\" href=\"" + URLS.doc360 + "\" target=\"_blank\" rel=\"noopener\">Abrir Google Docs (Xbox 360)</a></p>"
            }
          ]
        });
      }
    } else if (jogo === "retroarch") {
      if (isUsb) {
        // RAMO: RETROARCH + PENDRIVE/HD (Mais facil e rapido!)
        steps.push({
          badge: "Jogos Clássicos · Pendrive / HD",
          title: "Baixe o pacote de 10 GB e extraia no pendrive/HD",
          sub: "Pelo pendrive/HD é muito mais rápido e você nunca enfrenta limite de upload do navegador.",
          actions: [
            { label: "Baixar Pacote Completo de ROMs (10 GB) — link direto", href: URLS.roms10gb }
          ],
          items: [
            "Clique no botão verde acima para baixar direto o arquivo <code>roms10gb.zip</code> (7,4 GB — já vem com Atari, NES, SNES, Mega Drive, Game Boy, Arcade, N64 e PS1 pronto).",
            "No computador, <strong>extraia</strong> o <code>roms10gb.zip</code> para uma pasta <code>roms</code> dentro do seu pendrive ou HD externo.",
            "Plugue o pendrive/HD na porta USB do Xbox. Se aparecer a tela abaixo, escolha <strong>Mídia</strong> (<em>Media</em>) — <strong>NUNCA</strong> clique em Formatar."
          ],
          visual: {
            file: "usb-midia-nao-formatar.svg",
            alt: "Escolha Usar para Mídia e nunca Formatar",
            caption: "Sempre escolha Usar para Mídia ao plugar o pendrive/HD no Xbox."
          },
          videos: [
            { src: "videos/SPRt7lwKtkY/08-preparar-pendrive-hd-midia.mp4", start: 1995, end: 2195, title: "Preparar o pendrive/HD e escolher Mídia no Xbox" }
          ],
          checkpoint: "A pasta <code>roms</code> extraída está no pendrive/HD e o USB está plugado no Xbox como <strong>Mídia</strong>.",
          helps: [
            {
              q: "O RetroArch não enxergou meu pendrive/HD no Xbox",
              a: "<p>Use o <strong>Xbox Companion</strong> (ou o fallback <strong>XboxMediaUSB v2.2</strong> abaixo) no PC para aplicar as permissões do Xbox no pendrive/HD em NTFS:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.xboxMediaUsb + "\" target=\"_blank\" rel=\"noopener\">Baixar XboxMediaUSB v2.2 (fallback)</a></p>"
            }
          ]
        });
      } else {
        // RAMO: RETROARCH + MEMORIA INTERNA (PC ou Celular)
        steps.push({
          badge: "Jogos Clássicos · Memória Interna",
          title: "Baixe o pacote de 10 GB e envie pelo Device Portal",
          sub: "Vamos subir o pacote de jogos clássicos direto para a pasta roms dentro do RetroArch.",
          actions: [
            { label: "Baixar Pacote Completo de ROMs (10 GB) — link direto", href: URLS.roms10gb }
          ],
          items: [
            "Clique no botão verde acima para baixar direto o <code>roms10gb.zip</code> (7,4 GB — já inclui PS1 no formato certo).",
            "Abra o <strong>Device Portal</strong> no seu " + deviceLabel + " &rarr; menu lateral <strong>File Explorer</strong>.",
            "Entre em <strong>LocalAppData</strong> &rarr; pasta do <strong>RetroArch</strong> &rarr; <strong>LocalState</strong> &rarr; pasta <strong><code>roms</code></strong> (se não existir, crie a pasta <code>roms</code>).",
            "Clique em <strong>Choose file</strong> / <strong>Upload</strong> para enviar o <code>roms10gb.zip</code> e extraia dentro de <code>roms</code>."
          ],
          videos: [
            { src: "videos/SPRt7lwKtkY/06-subir-jogos-memoria-interna.mp4", start: 930, end: 1190, title: "Subindo jogos pela memória interna (File Explorer → roms)" }
          ],
          dangerBox: {
            title: "Deu erro 'Espaço insuficiente no disco (0x80070070)' ou 'File move failed'?",
            body: "<strong>NÃO mexa no Manage dev storage</strong> (isso apaga o RetroArch!) e <strong>NÃO reinstale o RetroArch</strong>. Esse erro é um limite do navegador em alguns Xbox One.<br><br>" +
                  "<strong>Siga exatamente esta ordem:</strong><br>" +
                  "1) <strong>1ª opção (recomendada):</strong> passe o <code>roms10gb.zip</code> por um <strong>pendrive ou HD externo</strong>.<br>" +
                  "2) <strong>2ª opção (só se não tiver pendrive/HD):</strong> baixe jogos avulsos menores pelo portal <strong>/acesso</strong> e suba um por vez.",
            actions: [
              { label: "1º Fallback: Mudar para caminho Pendrive / HD", style: "btn-blue", switchBranch: { pc: "sim", usb: "sim", passo: 7 } },
              { label: "2º Fallback (sem pendrive): Baixar jogos avulsos no /acesso", style: "btn-secondary", href: URLS.acesso }
            ]
          },
          checkpoint: "As pastas dos consoles (<code>snes</code>, <code>megadrive</code>, <code>psx</code>, <code>n64</code>...) já estão extraídas dentro de <code>LocalState/roms</code>.",
          helps: [
            {
              q: "Subi apenas 1 jogo avulso solto dentro da pasta roms",
              a: "<p>Você pode abrir direto em <strong>Carregar Conteúdo &rarr; roms &rarr; arquivo do jogo</strong>. Se aparecer <em>No cores available</em>, avance para o próximo passo (Análise Manual).</p>"
            }
          ]
        });
      }

      // PASSO 8 RETROARCH — Analise Manual + Tabela de Nucleos + Atalho sair do jogo
      steps.push({
        badge: "Montar Lista de Jogos",
        title: "Faça a Análise Manual no RetroArch e escolha o núcleo",
        sub: "No RetroArch do Xbox os núcleos JÁ VÊM INSTALADOS. Basta fazer a Análise Manual para cada pasta de console.",
        visual: {
          file: "retroarch-analise-manual.svg",
          alt: "Caminho Importar Conteúdo, Análise Manual, Diretório, Sistema, Núcleo Padrão e Iniciar Análise",
          caption: "Nunca procure 'Baixar um Núcleo'. Use sempre Importar Conteúdo → Análise Manual."
        },
        items: [
          "Abra o <strong>RetroArch</strong> no Xbox e vá em <strong>Importar Conteúdo</strong> &rarr; <strong>Análise Manual</strong>.",
          "Em <strong>Diretório de Conteúdo</strong>, abra a pasta do console (" + (isUsb ? "no seu pendrive/HD, letra <code>D:\\</code> ou <code>E:\\</code>" : "em <code>LocalState/roms</code>") + ", ex.: <code>snes</code>, <code>megadrive</code>, <code>psx</code>) e clique em <strong>&lt;Analisar Este Diretório&gt;</strong>.",
          "Em <strong>Nome do Sistema</strong>, escolha o nome daquele console.",
          "Em <strong>Núcleo Padrão</strong>, escolha exatamente o núcleo da tabela abaixo e desça até <strong>Iniciar Análise</strong>."
        ],
        table: {
          headers: ["Console", "Núcleo (Core) para escolher"],
          rows: [
            ["Super Nintendo (SNES)", "Snes9x (Current)"],
            ["Mega Drive / Master System", "Genesis Plus GX"],
            ["Nintendinho (NES)", "FCEUmm ou Nestopia UE"],
            ["PlayStation 1 (PS1 / PSX)", "SwanStation ou PCSX ReARMed"],
            ["Nintendo 64 (N64)", "Mupen64Plus-Next"],
            ["Game Boy Advance (GBA)", "mGBA"],
            ["Game Boy / Color (GB/GBC)", "Gambatte"],
            ["Arcade / Fliperama / Neo Geo", "FinalBurn Neo (FBNeo)"],
            ["Atari 2600", "Stella"]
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
            q: "Como sair de um jogo e voltar ao menu do RetroArch?",
            a: "<p>Vá em <strong>Configurações &rarr; Entrada &rarr; Teclas de Atalho &rarr; Combinação de Botões para Alternar Menu</strong>, escolha <strong>L3 + R3</strong> (ou <strong>Start + Select</strong>) e salve em <strong>Menu Principal &rarr; Arquivo de Configuração &rarr; Salvar Configuração Atual</strong> (mostrado no 2º vídeo acima).</p>"
          }
        ]
      });
    } else if (jogo === "ps2") {
      // PASSO 7 PS2 — BIOS (obrigatorio!)
      var biosDest = isUsb
        ? "Crie uma pasta chamada <code>bios</code> no seu <strong>pendrive ou HD externo</strong> e cole os 5 arquivos extraídos dentro dela."
        : "No <strong>Device Portal</strong> &rarr; <strong>File Explorer</strong> &rarr; <strong>LocalAppData</strong> &rarr; pasta do <strong>XBSX2</strong> &rarr; <strong>LocalState</strong>, crie a pasta <code>bios</code> e suba os 5 arquivos extraídos lá.";

      steps.push({
        badge: "PlayStation 2 · BIOS Obrigatória",
        title: "Coloque os 5 arquivos da BIOS no XBSX2",
        sub: "Sem a BIOS o PlayStation 2 não abre nenhum jogo (aparece 'Select BIOS' ou tela vermelha).",
        actions: [
          { label: "Abrir pasta oficial da BIOS PS2 (5 arquivos)", href: URLS.biosPs2 }
        ],
        items: [
          "Clique no botão verde acima e baixe os <strong>5 arquivos da BIOS</strong> no seu " + deviceLabel + " (se baixar em <code>.zip</code>, <strong>extraia</strong> antes de copiar).",
          biosDest,
          "No Xbox, abra o <strong>XBSX2</strong> &rarr; <strong>Settings (Configurações)</strong> &rarr; <strong>BIOS</strong> &rarr; <strong>BIOS Directory</strong>.",
          "Selecione a pasta <code>bios</code> que você criou e clique em uma BIOS da lista (ex.: <strong>USA</strong>)."
        ],
        videos: [
          { src: "videos/eiE5KkCLMVM/01-apontando-pasta-bios-xbsx2.mp4", start: 158, end: 230, title: "Apontando a pasta da BIOS dentro do XBSX2" }
        ],
        checkpoint: "A BIOS aparece selecionada na lista em <strong>Settings &rarr; BIOS</strong> sem aviso de erro.",
        helps: [
          {
            q: "A lista de BIOS apareceu vazia dentro do XBSX2",
            a: "<p>Confira se os arquivos da BIOS foram <strong>extraídos</strong> (eles não podem ficar dentro de um arquivo <code>.zip</code>).</p>"
          }
        ]
      });

      // PASSO 8 PS2 — Jogos
      var ps2Copy = isUsb
        ? "Coloque os arquivos extraídos (<code>.iso</code> ou <code>.chd</code>) dentro de uma pasta <code>ps2</code> no seu <strong>pendrive/HD externo</strong> e plugue no Xbox escolhendo <strong>Mídia</strong> (nunca Formatar)."
        : "Pelo <strong>Device Portal</strong> &rarr; <strong>File Explorer</strong> &rarr; <strong>LocalAppData</strong> &rarr; <strong>XBSX2</strong> &rarr; <strong>LocalState</strong>, crie a pasta <code>games</code> e envie o arquivo <code>.iso</code> ou <code>.chd</code> do jogo.";

      steps.push({
        badge: "Jogos de PlayStation 2",
        title: "Baixe os jogos de PS2 e adicione a pasta no XBSX2",
        sub: "Baixe os jogos pelo portal /acesso, extraia para .iso ou .chd e aponte a pasta no XBSX2.",
        actions: [
          { label: "Abrir portal de jogos PS2 (/acesso)", href: URLS.acesso }
        ],
        visual: isUsb ? {
          file: "usb-midia-nao-formatar.svg",
          alt: "Escolha Usar para Mídia e nunca Formatar",
          caption: "Ao plugar o pendrive/HD no Xbox, escolha sempre Mídia."
        } : null,
        items: [
          "Clique no botão verde acima, entre com o seu e-mail de compra e baixe os jogos na plataforma <strong>PlayStation 2</strong>.",
          "Se o jogo vier compactado (<code>.zip</code>, <code>.rar</code> ou <code>.7z</code>), <strong>extraia</strong> até obter o arquivo <code>.iso</code> ou <code>.chd</code>.",
          ps2Copy,
          "No <strong>XBSX2</strong>: vá em <strong>Settings</strong> &rarr; <strong>Game List</strong> &rarr; <strong>Add Search Directory</strong> e selecione a pasta onde estão seus jogos de PS2."
        ],
        videos: [
          { src: "videos/eiE5KkCLMVM/02-adicionando-jogos-xbsx2.mp4", start: 318, end: 375, title: "Adicionando a pasta dos jogos no XBSX2 e abrindo o jogo" }
        ],
        checkpoint: "Os jogos de PS2 apareceram na tela inicial do XBSX2 e já abrem normalmente!",
        helps: [
          {
            q: "Um jogo específico de PS2 não abriu no /acesso (contingência)",
            a: "<p>Use a planilha alternativa de jogos PS2:</p><p><a class=\"btn btn-secondary\" href=\"" + URLS.planilhaPs2 + "\" target=\"_blank\" rel=\"noopener\">Abrir planilha alternativa PS2</a></p>"
          }
        ]
      });
    }

    // -----------------------------------------------------------------------
    // ULTIMO PASSO (SEMPRE) — Sair do Modo Dev sem apagar nada!
    // -----------------------------------------------------------------------
    steps.push({
      badge: "Obrigatório saber antes de sair",
      title: "Como voltar ao Xbox normal SEM APAGAR NADA",
      sub: "Você pode ir e voltar entre o Xbox normal e os emuladores quando quiser — só cuide desta única caixinha!",
      visual: {
        file: "leave-dev-mode-desmarcar.svg",
        alt: "Deixe desmarcada a caixinha Delete side loaded games and apps",
        caption: "Deixe a caixinha VAZIA (sem visto). Se ficar marcada, o Xbox apaga tudo do Modo Dev!"
      },
      items: [
        "Na tela do <strong>Dev Home</strong>, clique em <strong>Leave Dev Mode</strong> (Sair do Modo Desenvolvedor).",
        "<strong>DESMARQUE</strong> a caixinha <strong><code>Delete side loaded games and apps</code></strong> — ela precisa ficar vazia.",
        "Confirme para reiniciar no Xbox normal.",
        "Quando quiser jogar nos emuladores de novo, basta abrir o app <strong>Xbox Dev Mode</strong> no Xbox normal e clicar em <strong>Alternar e reiniciar</strong>!"
      ],
      videos: [
        { src: "videos/WluFIguGPq4/01-saindo-modo-dev-sem-apagar.mp4", start: 655, end: 725, title: "Saindo do Modo Dev sem apagar nenhum emulador" }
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
        stepLabel: "Pergunta 1 de 4",
        pct: 10,
        title: "Qual é o seu console Xbox?",
        sub: "Cada modelo usa a versão exata do emulador para não travar.",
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
            desc: "Geração Xbox One — carrega automaticamente a versão SSE4 quando precisa.",
            recommended: false
          }
        ],
        canBack: false
      };
    }

    if (!state.jogo) {
      return {
        key: "jogo",
        stepLabel: "Pergunta 2 de 4",
        pct: 30,
        title: "Quais jogos você quer instalar agora?",
        sub: "Escolha um pacote por vez para seguir um passo a passo curto e sem confusão.",
        choices: [
          {
            value: "retroarch",
            title: "Jogos Clássicos (RetroArch)",
            desc: "Atari, Nintendo, Super Nintendo, Mega Drive, Game Boy, Arcade, N64 e PS1.",
            recommended: false
          },
          {
            value: "xenia",
            title: "Jogos de Xbox 360 (Xenia)",
            desc: "Pacote de jogos do Xbox 360 rodando no seu Xbox One/Series.",
            recommended: false
          },
          {
            value: "ps2",
            title: "Jogos de PlayStation 2 (XBSX2)",
            desc: "Pacote PlayStation 2 ou jogos de PS2 inclusos no Multijogos.",
            recommended: false
          }
        ],
        canBack: true,
        backAction: function () { state.console = null; }
      };
    }

    if (!state.pc) {
      return {
        key: "pc",
        stepLabel: "Pergunta 3 de 4",
        pct: 55,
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
      return {
        key: "usb",
        stepLabel: "Pergunta 4 de 4",
        pct: 80,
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
        state.jogo === "xenia" ? "Xbox 360 (Xenia)" :
        state.jogo === "ps2" ? "PlayStation 2 (XBSX2)" : "Clássicos (RetroArch)"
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
    writeHash();
    renderProfileChips();

    var stage = document.getElementById("stage");
    var progArea = document.getElementById("progress-area");
    var progLabel = document.getElementById("progress-label");
    var progPct = document.getElementById("progress-pct");
    var progFill = document.getElementById("progress-fill");
    var dotsEl = document.getElementById("step-dots");
    var resetBtn = document.getElementById("btn-reset");

    var q = getNextQuestion();
    resetBtn.style.display = (state.console || state.jogo || state.pc) ? "inline-block" : "none";

    if (q) {
      state.passo = 0;
      progArea.style.display = "block";
      progLabel.textContent = q.stepLabel;
      progPct.textContent = q.pct + "%";
      progFill.style.width = q.pct + "%";
      dotsEl.style.display = "none";

      var html = '<span class="stage-badge">' + q.stepLabel + '</span>';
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
    var pct = Math.round((state.passo / steps.length) * 100);

    progArea.style.display = "block";
    progLabel.textContent = "Passo " + state.passo + " de " + steps.length;
    progPct.textContent = pct + "%";
    progFill.style.width = pct + "%";

    var out = '<span class="stage-badge">Passo ' + state.passo + ' de ' + steps.length + ' · ' + step.badge + '</span>';
    out += '<h1 class="stage-title">' + step.title + '</h1>';
    out += '<p class="stage-sub">' + step.sub + '</p>';

    if (step.actions) out += renderActions(step.actions);
    if (step.visual) out += renderVisual(step.visual);
    if (step.extraVisual) out += renderVisual(step.extraVisual);
    if (step.items) out += renderMicroList(step.items);

    if (step.dangerBox) {
      out += '<div class="alert alert-danger"><strong>' + step.dangerBox.title + '</strong>' +
        step.dangerBox.body +
        (step.dangerBox.actions ? '<div style="margin-top:10px;">' + renderActions(step.dangerBox.actions) + '</div>' : '') +
      '</div>';
    }

    if (step.table) {
      out += '<div class="table-wrap"><table><thead><tr>';
      step.table.headers.forEach(function (h) { out += '<th>' + h + '</th>'; });
      out += '</tr></thead><tbody>';
      step.table.rows.forEach(function (r) {
        out += '<tr><td><strong>' + r[0] + '</strong></td><td><code>' + r[1] + '</code></td></tr>';
      });
      out += '</tbody></table></div>';
    }

    if (step.videos && step.videos.length) {
      for (var v = 0; v < step.videos.length; v++) {
        out += renderVideoClip(step.videos[v]);
      }
    }

    if (step.checkpoint) {
      out += '<div class="alert alert-ok"><strong>Como saber que deu certo:</strong>' + step.checkpoint + '</div>';
    }

    out += renderHelps(step.helps);

    // Botoes de navegacao Voltar / Proximo
    var isLast = state.passo === steps.length;
    out += '<div class="nav-row">' +
      '<button type="button" id="btn-prev" class="btn btn-secondary">&larr; Voltar</button>' +
      (isLast
        ? '<button type="button" id="btn-finish" class="btn btn-blue">Instalar outro pacote de jogos</button>'
        : '<button type="button" id="btn-next" class="btn">Já fiz, ir para o Passo ' + (state.passo + 1) + ' &rarr;</button>') +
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

    // Bind branch switch buttons (ex.: fallback 0x80070070 -> Pendrive/HD)
    stage.querySelectorAll("[data-switch]").forEach(function (sw) {
      sw.addEventListener("click", function () {
        var patch = JSON.parse(sw.getAttribute("data-switch"));
        Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    document.getElementById("btn-prev").addEventListener("click", function () {
      if (state.passo > 1) {
        state.passo -= 1;
      } else {
        // Volta para a ultima pergunta de triagem
        state.passo = 0;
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
        state.passo += 1;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var finishBtn = document.getElementById("btn-finish");
    if (finishBtn) {
      finishBtn.addEventListener("click", function () {
        state.jogo = null;
        state.passo = 0;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    dotsEl.querySelectorAll(".step-dot").forEach(function (dot) {
      dot.addEventListener("click", function () {
        state.passo = parseInt(dot.getAttribute("data-step"), 10);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    var note = document.getElementById("whatsapp-note");
    note.textContent = "Travou no Passo " + state.passo + " (" + step.badge + ")? Tire uma foto da tela e mande no nosso WhatsApp dizendo 'Passo " + state.passo + "'.";
  }

  document.getElementById("btn-reset").addEventListener("click", function () {
    state.console = null;
    state.jogo = null;
    state.pc = null;
    state.usb = null;
    state.passo = 0;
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
