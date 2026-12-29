(function () {
  "use strict";

  var ASSET_VER = window.__XBOX360_GUIDE_VER || "20261205-232000";
  var DOWNLOAD_URL = "https://versions.digitalstoregames.com/xboxcompanion.exe";
  var BADAVATAR_URL = "https://versions.digitalstoregames.com/XBOX360Companion/badavatar-1.3.zip";
  var AURORA_RGH_URL = "https://versions.digitalstoregames.com/XBOX360Companion/aurora-rgh.zip";
  var CATALOG_URL = "https://digitalmemberarea.digitalstoregames.com/acesso/xbox360rgh";

  var VIDEOS = {
    identificar: {
      src: "videos/tutorial-xbox360-identificar-desbloqueio.mp4",
      poster: "videos/tutorial-xbox360-identificar-desbloqueio.jpg",
      header: "Descubra em 1 minuto: Bloqueado, LT ou RGH",
      duration: "1:12 min",
      aria: "Reproduzir vídeo: Como descobrir se o Xbox 360 é Bloqueado, LT ou RGH",
      alt: "Miniatura do vídeo Como descobrir se o Xbox 360 é Bloqueado, LT ou RGH"
    },
    celCompleto: {
      src: "videos/tutorial-xbox360-badavatar-jogos-celular-completo.mp4",
      poster: "videos/tutorial-xbox360-badavatar-jogos-celular-completo.jpg",
      header: "Guia Completo pelo Celular: BadAvatar (OTG) + Jogos via Wi-Fi (FTP)",
      duration: "8:25 min",
      aria: "Reproduzir vídeo: Guia completo pelo celular preparando pendrive via OTG e enviando jogos via Wi-Fi",
      alt: "Miniatura do vídeo Guia Completo pelo Celular (BadAvatar OTG + Wi-Fi FTP)"
    },
    celParte1: {
      src: "videos/tutorial-xbox360-badavatar-celular-otg.mp4",
      poster: "videos/tutorial-xbox360-badavatar-celular-otg.jpg",
      header: "Parte 1 · Preparar o pendrive BadAvatar pelo celular (OTG)",
      duration: "4:29 min",
      aria: "Reproduzir vídeo: Parte 1 preparar pendrive BadAvatar no celular com cabo OTG",
      alt: "Miniatura do vídeo Parte 1 Preparar pendrive BadAvatar pelo celular"
    },
    celParte2: {
      src: "videos/tutorial-xbox360-jogos-celular-ftp.mp4",
      poster: "videos/tutorial-xbox360-jogos-celular-ftp.jpg",
      header: "Parte 2 · Baixar jogos no celular e enviar por Wi-Fi (FTP)",
      duration: "3:56 min",
      aria: "Reproduzir vídeo: Baixar jogos no celular e enviar via Wi-Fi FTP para a Aurora",
      alt: "Miniatura do vídeo Baixar e enviar jogos pelo celular via Wi-Fi (FTP)"
    },
    celOtgJogos: {
      src: "videos/tutorial-xbox360-jogos-celular-otg.mp4",
      poster: "videos/tutorial-xbox360-jogos-celular-otg.jpg",
      header: "Colocar mais jogos no pendrive pelo celular (Cabo OTG)",
      duration: "2:48 min",
      aria: "Reproduzir vídeo: Baixar jogos no celular e copiar para o pendrive via cabo OTG",
      alt: "Miniatura do vídeo Colocar jogos no pendrive pelo celular (Cabo OTG)"
    },
    celTrocar: {
      src: "videos/tutorial-xbox360-trocar-jogos-celular.mp4",
      poster: "videos/tutorial-xbox360-trocar-jogos-celular.jpg",
      header: "Trocar ou apagar jogos pelo celular (OTG, Aurora ou FTP)",
      duration: "2:03 min",
      aria: "Reproduzir vídeo: Trocar ou apagar jogos pelo celular sem computador",
      alt: "Miniatura do vídeo Trocar ou apagar jogos pelo celular"
    },
    rghCelPreparo: {
      src: "videos/tutorial-xbox360-rgh-celular-otg.mp4",
      poster: "videos/tutorial-xbox360-rgh-celular-otg.jpg",
      header: "Preparar o pendrive com Aurora pelo celular (RGH · OTG)",
      duration: "2:11 min",
      aria: "Reproduzir vídeo: Preparar pendrive com Aurora para Xbox 360 RGH pelo celular com cabo OTG",
      alt: "Miniatura do vídeo Preparar pendrive com Aurora para Xbox 360 RGH pelo celular (OTG)"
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
    },
    copiarPendriveHd: {
      src: "videos/tutorial-xbox360-aurora-copiar-pendrive-hd.mp4",
      poster: "videos/tutorial-xbox360-aurora-copiar-pendrive-hd.jpg",
      header: "Copiar jogos do Pendrive para o HD Interno direto na Aurora",
      duration: "2:54 min",
      aria: "Reproduzir vídeo: Copiar jogos do pendrive para o HD interno do Xbox 360 direto na Aurora",
      alt: "Miniatura do vídeo Copiar jogos do Pendrive para o HD Interno direto na Aurora"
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
      showCopyToHddTip: true,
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
      showCopyToHddTip: true,
      backStep: "rgh-preparo-dispositivo"
    },
    "rgh-celular-preparo": {
      id: "rgh-celular-preparo",
      isMobile: true,
      label: "Celular Android (OTG) · RGH sem Aurora",
      chips: ["Xbox RGH / JTAG", "Pelo Celular (Sem PC)", "Pendrive OTG"],
      badge: "Seu Guia · RGH pelo Celular (Sem PC)",
      title: "Preparar o pendrive com Aurora pelo celular",
      sub: "Você usa o celular Android e um cabo OTG para colocar a Aurora pronta no pendrive. Ao ligar o Xbox 360 RGH com esse pendrive, ele já abre direto na Aurora.",
      requirements: [
        "Um <strong>celular Android</strong> com o app gratuito <strong>ZArchiver</strong> (mostramos como instalar no vídeo)",
        "Um <strong>cabo OTG / adaptador</strong> e um <strong>pendrive vazio</strong> de até 32 GB, em FAT32",
        "No modo RGH, <strong>não precisa</strong> de BadAvatar e nem da versão 17559"
      ],
      showVersionHelp: false,
      downloadType: "aurora-rgh",
      setupTitle: "Preparar o pendrive com Aurora pelo celular (OTG)",
      setupDesc: "Mostra do zero como baixar o pacote Aurora RGH (28 MB), extrair direto na raiz do pendrive pelo ZArchiver, ejetar com segurança e ligar no Xbox.",
      setupVideo: VIDEOS.rghCelPreparo,
      setupAlert: {
        type: "warn",
        title: "Não use o HD ou pendrive que já tem seus jogos",
        text: "O celular pode pedir para <strong>formatar</strong> o dispositivo, e isso <strong>apaga tudo</strong> o que está nele. Use um pendrive vazio. Se esse aviso aparecer em um HD ou pendrive com jogos, <strong>não aceite</strong> e tire do celular. Com a Aurora pronta no pendrive, é só plugar no Xbox RGH e ligar."
      },
      extraSection: {
        pill: "Próximo passo · Colocar jogos",
        title: "Baixar jogos no celular e copiar para o pendrive (OTG)",
        desc: "Com o pendrive já preparado, assista a este vídeo para baixar jogos no celular e copiar para a pasta games pelo cabo OTG.",
        video: VIDEOS.celOtgJogos,
        showCatalogBtn: true
      },
      editTitle: "Como trocar ou apagar jogos pelo celular",
      editDesc: "Só precisa assistir este vídeo <strong>depois</strong>, quando o espaço encher e você quiser apagar um jogo e colocar outro direto pelo celular.",
      editVideo: VIDEOS.celTrocar,
      editNote: "Funciona tanto pelo cabo OTG quanto na própria Aurora ou via Wi-Fi (FTP), sem precisar de computador.",
      backStep: "rgh-preparo-dispositivo"
    },
    "lt-celular-ftp": {
      id: "lt-celular-ftp",
      isMobile: true,
      label: "Celular Android (OTG + Wi-Fi) · Bloqueado/LT",
      chips: ["Xbox Bloqueado / LT", "Pelo Celular (Sem PC)", "Pendrive OTG + Wi-Fi FTP"],
      badge: "Seu Guia · Pelo Celular (OTG + Wi-Fi)",
      title: "Desbloquear via OTG e enviar jogos pelo Wi-Fi sem computador",
      sub: "Você usa o celular e um cabo OTG apenas na primeira vez para preparar o pendrive com o BadAvatar. Depois envia os jogos pelo Wi-Fi direto para o HD interno do Xbox.",
      requirements: [
        "Um <strong>celular Android</strong> com o app gratuito <strong>ZArchiver</strong> e <strong>File Manager Plus</strong> (mostramos como instalar nos vídeos)",
        "Um <strong>cabo OTG / adaptador</strong> e um <strong>pendrive de até 32 GB</strong> (apenas para iniciar a Aurora no Xbox)",
        "<strong>HD interno com espaço livre</strong> no Xbox 360 e celular/Xbox no <strong>mesmo Wi-Fi</strong>",
        "Xbox 360 atualizado na <strong>versão 17559 com avatares</strong>"
      ],
      showVersionHelp: true,
      downloadType: "badavatar",
      setupTitle: "Passo a passo completo pelo celular (Parte 1 + Parte 2)",
      setupDesc: "O vídeo abaixo mostra tudo seguido com calma: preparar o pendrive via OTG, abrir a Aurora offline, baixar o jogo no catálogo, extrair no celular e enviar por Wi-Fi.",
      setupVideo: VIDEOS.celCompleto,
      showCatalogBtnAfterSetup: true,
      splitVideos: {
        summary: "Prefere assistir em duas partes separadas (Parte 1 OTG e Parte 2 Wi-Fi)?",
        first: VIDEOS.celParte1,
        second: VIDEOS.celParte2
      },
      setupAlert: {
        type: "warn",
        title: "Regra de ouro no Xbox Bloqueado ou LT",
        text: "Ligue sempre o Xbox 360 <strong>SEM INTERNET</strong> (sem cabo e sem Wi-Fi) até a tela da Aurora abrir. Só conecte o Wi-Fi depois, já dentro da Aurora, para enviar os jogos pelo celular."
      },
      editTitle: "Para depois: como trocar ou apagar um jogo pelo celular",
      editDesc: "Quando o espaço encher, veja como apagar um jogo antigo (pela Aurora na TV, pelo File Manager Plus no FTP ou direto no pendrive) sem apagar seus saves.",
      editVideo: VIDEOS.celTrocar,
      editNote: "Não precisa fazer isso agora — use só quando quiser liberar espaço para novos jogos.",
      showCelOtgTip: true,
      backStep: "lt-celular-destino"
    },
    "lt-celular-otg": {
      id: "lt-celular-otg",
      isMobile: true,
      label: "Celular Android (Tudo via OTG) · Bloqueado/LT",
      chips: ["Xbox Bloqueado / LT", "Pelo Celular (Sem PC)", "Jogos no Pendrive (OTG)"],
      badge: "Seu Guia · Tudo no Pendrive pelo Celular",
      title: "Preparar o pendrive e colocar seus jogos via cabo OTG",
      sub: "Ideal se o seu Xbox não tiver HD interno com espaço (4 GB) ou não estiver conectado no Wi-Fi: tudo fica no próprio pendrive.",
      requirements: [
        "Um <strong>celular Android</strong> com o app gratuito <strong>ZArchiver</strong>",
        "Um <strong>cabo OTG / adaptador</strong> compatível com a entrada do seu celular (USB-C ou micro-USB)",
        "Um <strong>pendrive de até 32 GB</strong> com espaço para o BadAvatar (~1 GB) e seus jogos",
        "Xbox 360 atualizado na <strong>versão 17559 com avatares</strong>"
      ],
      showVersionHelp: true,
      downloadType: "badavatar",
      setupTitle: "1º Vídeo · Preparar o pendrive BadAvatar (Parte 1)",
      setupDesc: "Mostra como formatar o pendrive no Xbox, baixar o pacote BadAvatar 1.3 no celular, extrair direto no pendrive pelo cabo OTG e abrir a Aurora com Street Fighter II pronto.",
      setupVideo: VIDEOS.celParte1,
      setupAlert: {
        type: "warn",
        title: "Regra de ouro no Xbox Bloqueado ou LT",
        text: "Ligue sempre o Xbox 360 <strong>SEM INTERNET</strong> até a tela da Aurora abrir e sempre use a opção <strong>Ejetar</strong> no celular antes de puxar o cabo OTG."
      },
      extraSection: {
        pill: "2º Vídeo · Colocar mais jogos",
        title: "Baixar novos jogos e copiar para o pendrive via OTG",
        desc: "Depois que o pendrive já estiver abrindo a Aurora no Xbox, use este vídeo para baixar novos jogos no catálogo, extrair no ZArchiver e copiar para a pasta certa do pendrive.",
        video: VIDEOS.celOtgJogos,
        showCatalogBtn: true
      },
      editTitle: "Para depois · Trocar ou apagar um jogo no pendrive",
      editDesc: "Quando o pendrive encher, veja como apagar apenas o jogo antigo pelo ZArchiver (sem tocar nas pastas Aurora/BadUpdatePayload) e colocar outro.",
      editVideo: VIDEOS.celTrocar,
      editNote: "Use só quando precisar liberar espaço no pendrive para colocar um jogo novo.",
      showCopyToHddTip: true,
      backStep: "lt-celular-destino"
    },
    "rgh-celular-ftp": {
      id: "rgh-celular-ftp",
      isMobile: true,
      label: "RGH com Aurora · Pelo Celular (Wi-Fi FTP)",
      chips: ["Xbox RGH / JTAG", "Já tem Aurora", "Pelo Celular (Wi-Fi FTP)"],
      badge: "Seu Guia · RGH pelo Celular (Wi-Fi)",
      title: "Baixar e enviar jogos direto pelo celular via Wi-Fi (FTP)",
      sub: "Como seu Xbox RGH já abre a Aurora, não precisa de computador nem de pendrive: baixe os jogos pelo celular e envie direto para o HD interno via Wi-Fi.",
      requirements: [
        "Um <strong>celular Android</strong> com os apps gratuitos <strong>ZArchiver</strong> e <strong>File Manager Plus</strong>",
        "Xbox 360 RGH com a <strong>Aurora aberta</strong> e conectado no <strong>mesmo Wi-Fi</strong> do celular",
        "<strong>Não precisa de computador</strong> nem de pendrive"
      ],
      showVersionHelp: false,
      downloadType: "catalog-only",
      setupTitle: "Como baixar o jogo no catálogo e enviar pela rede",
      setupDesc: "Mostra como ver o IP na Aurora, baixar o jogo pelo botão abaixo, extrair com ZArchiver e colar em Hdd1 > Games pelo File Manager Plus.",
      setupVideo: VIDEOS.celParte2,
      showCatalogBtnAfterSetup: true,
      setupAlert: {
        type: "success",
        title: "Dica rápida ao terminar o envio",
        text: "Volte para a TV na Aurora e aperte <strong>Start → Content → Manage Paths → Scan Now</strong> para o jogo novo aparecer com capa na hora."
      },
      editTitle: "Para depois · Trocar ou apagar um jogo pelo celular",
      editDesc: "Quando quiser liberar espaço no HD interno, veja como apagar um jogo pela Aurora na TV ou direto pelo File Manager Plus no celular.",
      editVideo: VIDEOS.celTrocar,
      editNote: "Seus saves continuam salvos normalmente no console mesmo após apagar um jogo.",
      showCelOtgTip: true,
      backStep: "rgh-metodo"
    },
    "rgh-celular-otg": {
      id: "rgh-celular-otg",
      isMobile: true,
      label: "RGH · Jogos no Pendrive pelo Celular (OTG)",
      chips: ["Xbox RGH / JTAG", "Pelo Celular (Sem PC)", "Pendrive via Cabo OTG"],
      badge: "Seu Guia · RGH no Pendrive pelo Celular",
      title: "Baixar jogos no celular e copiar para o pendrive via OTG",
      sub: "Para quem já tem a Aurora funcionando no pendrive/HD externo e prefere copiar os jogos pelo cabo OTG sem depender de Wi-Fi no Xbox.",
      requirements: [
        "Um <strong>celular Android</strong> com o app gratuito <strong>ZArchiver</strong>",
        "Um <strong>cabo OTG / adaptador</strong> e o pendrive/HD já preparado com a Aurora",
        "<strong>Não precisa de computador</strong> nem de Wi-Fi no Xbox"
      ],
      showVersionHelp: false,
      downloadType: "catalog-only",
      setupTitle: "Baixar jogos e copiar para o pendrive pelo cabo OTG",
      setupDesc: "Mostra passo a passo como baixar o jogo no catálogo pelo botão abaixo, extrair com ZArchiver, copiar para a pasta games (ou Content) e ejetar com segurança.",
      setupVideo: VIDEOS.celOtgJogos,
      showCatalogBtnAfterSetup: true,
      setupAlert: {
        type: "success",
        title: "Ejete sempre antes de desconectar",
        text: "Antes de tirar o pendrive do celular, vá em <strong>Configurações → Armazenamento → ⋮ → Ejetar</strong> para não corromper nenhum arquivo."
      },
      editTitle: "Para depois · Trocar ou apagar jogos no pendrive",
      editDesc: "Quando o espaço encher, veja como apagar um jogo antigo direto pelo ZArchiver mantendo sua Aurora intacta.",
      editVideo: VIDEOS.celTrocar,
      editNote: "Use só quando o pendrive encher e você quiser trocar algum jogo.",
      showCopyToHddTip: true,
      backStep: "rgh-metodo"
    },
    "trocar-celular": {
      id: "trocar-celular",
      isMobile: true,
      isQuickSwap: true,
      label: "Troca rápida · Pelo Celular (OTG ou Wi-Fi)",
      chips: ["Troca de jogos", "Pelo Celular (Sem PC)"],
      badge: "Troca de Jogos · Pelo Celular",
      title: "Apagar um jogo antigo e colocar outro pelo celular",
      sub: "Veja como liberar espaço no pendrive via OTG, direto na Aurora pela TV ou pelo File Manager Plus (FTP) — seus saves não são apagados.",
      video: VIDEOS.celTrocar,
      showCatalogBtn: true,
      note: "Nunca apague as pastas Aurora, BadUpdatePayload ou arquivos da raiz do pendrive — apague apenas os jogos dentro de games ou pela Aurora.",
      backStep: "troca-metodo"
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
    },
    "copiar-pendrive-hd": {
      id: "copiar-pendrive-hd",
      label: "Copiar do Pendrive para o HD Interno (Aurora)",
      chips: ["Já tem Aurora", "Direto na TV (Sem PC / Sem Celular)"],
      badge: "Copiar para o HD Interno · Direto na Aurora",
      title: "Copiar jogos do Pendrive para o HD Interno pela Aurora",
      sub: "Com o pendrive espetado e a Aurora aberta na TV, copie qualquer jogo para o HD interno usando só o controle — sem computador, sem celular e 100% offline.",
      isQuickSwap: true,
      noDownload: true,
      video: VIDEOS.copiarPendriveHd,
      note: "Aguarde a cópia chegar em 100% sem desligar o Xbox nem tirar o pendrive. No Bloqueado/LT (BadAvatar), continue usando o pendrive apenas ao ligar (offline) para abrir a Aurora — mas você já pode apagar esse jogo do pendrive para liberar espaço.",
      backStep: "start"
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

  function renderCatalogCta() {
    return (
      '<div class="catalog-cta" style="margin-top:14px;">' +
        '<a class="btn" href="' + CATALOG_URL + '" target="_blank" rel="noopener">' +
          "&#127918; Acessar Catálogo de Jogos Xbox 360" +
        "</a>" +
        '<p class="download-meta">Abre o catálogo oficial para buscar e baixar seus jogos direto no celular.</p>' +
      "</div>"
    );
  }

  function renderDownloadSection(compact, downloadType) {
    if (downloadType === "catalog-only") {
      return "";
    }
    if (downloadType === "aurora-rgh") {
      return (
        '<section id="download-aurora-rgh" class="video-section" aria-labelledby="titulo-download-rgh">' +
          '<span class="video-step-pill">1º Passo · Pacote Aurora RGH no Celular</span>' +
          '<h2 id="titulo-download-rgh" class="video-section-title">Baixar o pacote Aurora RGH</h2>' +
          '<p class="video-section-desc">Este é o pacote leve (<strong>~28 MB</strong>) já configurado com a <strong>Aurora</strong> e o <strong>launch.ini</strong> para Xbox 360 RGH abrir direto na tela de jogos.</p>' +
          '<a class="btn" href="' + AURORA_RGH_URL + '" target="_blank" rel="noopener">' +
            "&#11015; Baixar pacote Aurora RGH (aurora-rgh.zip)" +
          "</a>" +
          '<p class="download-meta">Arquivo oficial (~28 MB) · Baixe no celular e extraia na raiz do pendrive seguindo o vídeo abaixo.</p>' +
        "</section>"
      );
    }
    if (downloadType === "badavatar") {
      return (
        '<section id="download-badavatar" class="video-section" aria-labelledby="titulo-download-ba">' +
          '<span class="video-step-pill">1º Passo · Pacote BadAvatar no Celular</span>' +
          '<h2 id="titulo-download-ba" class="video-section-title">Baixar o pacote BadAvatar 1.3</h2>' +
          '<p class="video-section-desc">Este é o pacote único (~301 MB) que prepara o pendrive com o desbloqueio, a Aurora e <strong>Street Fighter II</strong> pronto para testar.</p>' +
          '<a class="btn" href="' + BADAVATAR_URL + '" target="_blank" rel="noopener">' +
            "&#11015; Baixar pacote BadAvatar 1.3 (badavatar-1.3.zip)" +
          "</a>" +
          '<p class="download-meta">Arquivo oficial (~301 MB) · Baixe no celular e extraia na raiz do pendrive seguindo o vídeo abaixo.</p>' +
        "</section>"
      );
    }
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
        "<strong>PC ou Celular:</strong> escolha abaixo como o seu Xbox liga — nas próximas etapas você escolhe se vai fazer pelo <strong>computador Windows</strong> ou direto pelo <strong>celular Android</strong>." +
      "</div>" +
      '<div class="alert alert-warn req-box" role="note">' +
        "<strong>Antes do teste:</strong> " +
        "Xbox desligado, sem CD na bandeja e sem pendrive ou HD externo ligado." +
      "</div>" +
      renderVideoCard(VIDEOS.identificar, true) +
      '<div class="alert alert-warn" role="note">' +
        "<strong>Ficou tela preta?</strong> " +
        "Veja se não ficou um CD dentro e repita o teste. Continuou preta sem CD: toque em <strong>RGH / JTAG</strong>." +
      "</div>" +
      '<h2 class="choice-prompt">Assistiu ao vídeo? Agora toque no que aconteceu no seu Xbox:</h2>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn" data-action="go" data-step="lt-dispositivo">' +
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
        '<button type="button" class="shortcut-btn" style="margin-top:10px;" data-action="result" data-flow="copiar-pendrive-hd">' +
          "Já tenho jogos no pendrive — copiar para o HD interno pela Aurora &rarr;" +
        "</button>" +
      "</div>"
    );
  }

  function renderLtDispositivo() {
    return (
      '<span class="stage-badge">2º Passo · Computador ou Celular</span>' +
      '<h1 class="stage-title">Você vai fazer pelo computador ou pelo celular?</h1>' +
      '<p class="stage-sub">Dá para preparar seu pendrive e enviar jogos tanto pelo Windows quanto usando apenas um celular Android com cabo OTG.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="go" data-step="lt-destino">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Tenho computador ou notebook Windows</span>' +
            '<span class="choice-pill">Mais rápido · Recomendado</span>' +
          "</div>" +
          '<span class="choice-desc">Você usa o programa <strong>Xbox 360 Companion</strong> no computador para preparar o pendrive e instalar jogos automaticamente.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="go" data-step="lt-celular-destino">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Não tenho computador — fazer tudo pelo celular Android</span>' +
            '<span class="choice-pill choice-pill-muted">Sem PC (OTG)</span>' +
          "</div>" +
          '<span class="choice-desc">Você conecta o pendrive no celular usando um <strong>cabo OTG / adaptador</strong> e faz tudo passo a passo sem precisar de PC.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderLtCelularDestino() {
    return (
      '<span class="stage-badge">3º Passo · Como enviar os jogos pelo celular</span>' +
      '<h1 class="stage-title">Onde quer guardar seus jogos depois do pendrive pronto?</h1>' +
      '<p class="stage-sub">Você sempre usa o pendrive no cabo OTG para preparar o desbloqueio na primeira vez. Depois, escolha como prefere mandar mais jogos:</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="lt-celular-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Enviar jogos do celular pelo Wi-Fi (para o HD interno)</span>' +
            '<span class="choice-pill">Mais prático · Recomendado</span>' +
          "</div>" +
          '<span class="choice-desc">O pendrive fica espetado no Xbox para abrir a Aurora, e depois você manda qualquer jogo do celular direto para o HD interno pelo <strong>Wi-Fi (FTP)</strong>.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="lt-celular-otg">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Gravar todos os jogos direto no pendrive (cabo OTG)</span>' +
            '<span class="choice-pill choice-pill-muted">Sem Wi-Fi no Xbox</span>' +
          "</div>" +
          '<span class="choice-desc">Ideal para Xbox sem HD interno grande (4 GB) ou sem Wi-Fi: você espeta o pendrive no celular pelo cabo OTG sempre que quiser adicionar jogos.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="lt-dispositivo">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderLtDestino() {
    return (
      '<span class="stage-badge">3º Passo · Onde salvar os jogos</span>' +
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
        '<button type="button" class="nav-btn" data-action="go" data-step="lt-dispositivo">&larr; Voltar</button>' +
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
        '<button type="button" class="choice-btn recommended" data-action="go" data-step="rgh-preparo-dispositivo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Não tenho Aurora / É outra tela / Não tenho certeza</span>' +
            '<span class="choice-pill">Caminho seguro</span>' +
          "</div>" +
          '<span class="choice-desc">Sem problema! Vamos preparar um pendrive ou HD externo já com a Aurora pronta — pelo computador ou direto pelo celular Android.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderRghPreparoDispositivo() {
    return (
      '<span class="stage-badge">3º Passo · Computador ou Celular</span>' +
      '<h1 class="stage-title">Como você quer preparar o pendrive com a Aurora?</h1>' +
      '<p class="stage-sub">Você pode fazer pelo computador Windows (que já instala a Aurora e seus primeiros jogos juntos) ou direto pelo celular Android usando um cabo OTG.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="rgh-pendrive" data-from="rgh-preparo-dispositivo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Tenho computador ou notebook Windows</span>' +
            '<span class="choice-pill">Mais completo</span>' +
          "</div>" +
          '<span class="choice-desc">O Xbox 360 Companion formata e prepara o pendrive/HD com a Aurora e já grava os jogos tudo de uma vez.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="rgh-celular-preparo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Não tenho computador — fazer pelo celular Android (OTG)</span>' +
            '<span class="choice-pill choice-pill-muted">Pelo Celular</span>' +
          "</div>" +
          '<span class="choice-desc">Baixe o pacote leve Aurora RGH (28 MB) no celular, extraia na raiz do pendrive com o cabo OTG e ligue direto no Xbox.</span>' +
        "</button>" +
      "</div>" +
      '<div class="nav-row">' +
        '<button type="button" class="nav-btn" data-action="go" data-step="rgh-aurora">&larr; Voltar</button>' +
      "</div>"
    );
  }

  function renderRghMetodo() {
    return (
      '<span class="stage-badge">3º Passo · Como passar os jogos</span>' +
      '<h1 class="stage-title">Como você prefere passar os jogos para o Xbox?</h1>' +
      '<p class="stage-sub">Como o seu Xbox RGH já tem a Aurora, você pode enviar pela rede (pelo computador ou direto do celular) ou gravar em pendrive/HD.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="rgh-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Pelo computador via rede (Wi-Fi ou cabo)</span>' +
            '<span class="choice-pill">Sem pendrive · Mais prático</span>' +
          "</div>" +
          '<span class="choice-desc"><strong>Não precisa de pendrive.</strong> O computador Windows e o Xbox ficam na mesma rede e o Companion envia direto para o HD interno (via FTP).</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="rgh-celular-ftp" data-from="rgh-metodo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Sem computador — enviar pelo celular Android (Wi-Fi FTP)</span>' +
            '<span class="choice-pill choice-pill-muted">Pelo Celular</span>' +
          "</div>" +
          '<span class="choice-desc">Baixe os jogos direto no celular, extraia no ZArchiver e envie para o HD interno do Xbox pelo Wi-Fi sem usar computador.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="rgh-pendrive" data-from="rgh-metodo">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Pelo computador usando um Pendrive ou HD externo</span>' +
          "</div>" +
          '<span class="choice-desc">Você grava os jogos no pendrive/HD externo pelo computador e espeta no Xbox. Ideal se o Xbox não estiver na mesma rede.</span>' +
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
      '<h1 class="stage-title">Como você quer trocar ou apagar um jogo?</h1>' +
      '<p class="stage-sub">Escolha se vai fazer direto pelo celular (sem PC) ou usando o computador.</p>' +
      '<div class="choices">' +
        '<button type="button" class="choice-btn recommended" data-action="result" data-flow="trocar-celular">' +
          '<div class="choice-top">' +
            '<span class="choice-title">Pelo celular (Pendrive OTG, Wi-Fi FTP ou direto na Aurora)</span>' +
            '<span class="choice-pill">Sem PC</span>' +
          "</div>" +
          '<span class="choice-desc">Veja como apagar um jogo antigo pelo ZArchiver (OTG), pela TV na Aurora ou pelo File Manager Plus e liberar espaço sem perder seus saves.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="trocar-pendrive">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No Pendrive ou HD externo (pelo computador)</span>' +
          "</div>" +
          '<span class="choice-desc">Eu tiro o pendrive/HD do Xbox e coloco no computador para apagar um jogo e gravar outro.</span>' +
        "</button>" +
        '<button type="button" class="choice-btn" data-action="result" data-flow="trocar-ftp">' +
          '<div class="choice-top">' +
            '<span class="choice-title">No HD interno do Xbox pela rede (pelo computador)</span>' +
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
      var quickNavHtml = flow.backStep === "start"
        ? '<button type="button" class="nav-btn" data-action="go" data-step="start">&larr; Voltar ao início</button>'
        : '<button type="button" class="nav-btn" data-action="go" data-step="troca-metodo">&larr; Voltar</button>' +
          '<button type="button" class="nav-btn" data-action="go" data-step="start">Fazer configuração inicial</button>';
      return (
        '<span class="stage-badge">' + flow.badge + "</span>" +
        '<h1 class="stage-title">' + flow.title + "</h1>" +
        '<p class="stage-sub">' + flow.sub + "</p>" +
        renderVideoCard(flow.video) +
        (flow.showCatalogBtn ? renderCatalogCta() : "") +
        '<div class="alert alert-warn" role="note">' +
          "<strong>Atenção</strong>" +
          flow.note +
        "</div>" +
        (flow.isMobile || flow.noDownload ? "" : renderDownloadSection(true)) +
        '<div class="nav-row">' +
          quickNavHtml +
        "</div>"
      );
    }

    var reqItems = flow.requirements.map(function (item) {
      return "<li>" + item + "</li>";
    }).join("");

    var versionHelp = flow.showVersionHelp
      ? '<details class="details-help">' +
          "<summary>Como ver a versão do meu Xbox 360?</summary>" +
          "<p>No menu normal do Xbox vá em <strong>Configurações → Sistema → Configurações do Console → Informações do Sistema</strong> e confira o número do Painel (ex.: 2.0.<strong>17559</strong>.0).</p>" +
        "</details>"
      : "";

    var setupAlertHtml = flow.setupAlert
      ? '<div class="alert alert-' + flow.setupAlert.type + '" role="note">' +
          "<strong>" + flow.setupAlert.title + "</strong>" +
          flow.setupAlert.text +
        "</div>"
      : "";

    var splitVideosHtml = flow.splitVideos
      ? '<details class="details-help" style="margin-top:16px;padding-top:12px;">' +
          "<summary>" + flow.splitVideos.summary + "</summary>" +
          '<div style="margin-top:14px;">' +
            renderVideoCard(flow.splitVideos.first) +
            '<div style="height:14px;"></div>' +
            renderVideoCard(flow.splitVideos.second) +
            renderCatalogCta() +
          "</div>" +
        "</details>"
      : "";

    var extraSectionHtml = flow.extraSection
      ? '<hr class="section-divider">' +
        '<section class="video-section video-section-highlight">' +
          '<span class="video-step-pill video-step-pill-primary">' + flow.extraSection.pill + "</span>" +
          '<h2 class="video-section-title">' + flow.extraSection.title + "</h2>" +
          '<p class="video-section-desc">' + flow.extraSection.desc + "</p>" +
          renderVideoCard(flow.extraSection.video) +
          (flow.extraSection.showCatalogBtn ? renderCatalogCta() : "") +
        "</section>"
      : "";

    var ftpTipHtml = flow.showFtpTip
      ? '<div class="alert alert-info" role="note">' +
          "<strong>Dica para depois (opcional)</strong>" +
          "Quando a Aurora já estiver abrindo no seu Xbox 360 RGH, se quiser enviar novos jogos direto para o HD interno pelo Wi-Fi/cabo sem tirar o pendrive, você pode usar o guia pela rede." +
          '<div><button type="button" class="tip-action-btn" data-action="result" data-flow="rgh-ftp">Ver guia de envio pela rede (FTP) &rarr;</button></div>' +
        "</div>"
      : "";

    var celOtgTipHtml = flow.showCelOtgTip
      ? '<div class="alert alert-info" role="note">' +
          "<strong>Xbox sem Wi-Fi ou sem HD interno com espaço?</strong>" +
          "Você também pode baixar os jogos no celular e gravar direto no pendrive usando o cabo OTG (sem depender de Wi-Fi no Xbox)." +
          '<div><button type="button" class="tip-action-btn" data-action="result" data-flow="' + (flow.id === "rgh-celular-ftp" ? "rgh-celular-otg" : "lt-celular-otg") + '">Ver vídeo colocando jogos pelo cabo OTG &rarr;</button></div>' +
        "</div>"
      : "";

    var copyToHddTipHtml = flow.showCopyToHddTip
      ? '<div class="alert alert-info" role="note">' +
          "<strong>Quer copiar um jogo do pendrive para o HD interno do Xbox?</strong>" +
          "Você pode copiar qualquer jogo do pendrive direto para o HD interno pela própria Aurora na TV, usando só o controle — sem computador, sem celular e sem internet." +
          '<div><button type="button" class="tip-action-btn" data-action="result" data-flow="copiar-pendrive-hd">Ver vídeo copiando do pendrive para o HD interno &rarr;</button></div>' +
        "</div>"
      : "";

    var downloadHtml = renderDownloadSection(false, flow.downloadType);
    var setupBadgeNum = flow.downloadType === "catalog-only" ? "1º Passo" : "2º Passo";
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

      downloadHtml +
      (downloadHtml ? '<hr class="section-divider">' : "") +

      '<section id="video-configuracao" class="video-section video-section-highlight" aria-labelledby="titulo-video-1">' +
        '<span class="video-step-pill video-step-pill-primary">' + setupBadgeNum + " · Comece por aqui</span>" +
        '<h2 id="titulo-video-1" class="video-section-title">' + flow.setupTitle + "</h2>" +
        '<p class="video-section-desc">' + flow.setupDesc + "</p>" +
        renderVideoCard(flow.setupVideo) +
        (flow.showCatalogBtnAfterSetup ? renderCatalogCta() : "") +
        splitVideosHtml +
        setupAlertHtml +
      "</section>" +

      extraSectionHtml +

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
      celOtgTipHtml +
      copyToHddTipHtml +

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
    if (state.step === "lt-dispositivo") {
      return { label: "Passo 2 de 4 · Computador ou Celular", pct: 50 };
    }
    if (state.step === "lt-celular-destino" || state.step === "lt-destino") {
      return { label: "Passo 3 de 4 · Onde guardar os jogos", pct: 75 };
    }
    if (state.step === "rgh-aurora") {
      return { label: "Passo 2 de 3 · Conferir a tela Aurora", pct: 66 };
    }
    if (state.step === "rgh-preparo-dispositivo") {
      return { label: "Passo 3 de 4 · Computador ou Celular", pct: 75 };
    }
    if (state.step === "rgh-metodo") {
      return { label: "Passo 3 de 4 · Como enviar os jogos", pct: 75 };
    }
    if (state.step === "troca-metodo") {
      return { label: "Troca rápida · Escolha como quer trocar", pct: 50 };
    }
    return { label: "Guia pronto · Siga os vídeos abaixo", pct: 100 };
  }

  function getChips() {
    if (state.step === "lt-dispositivo") return ["Xbox Bloqueado / LT"];
    if (state.step === "lt-destino") return ["Xbox Bloqueado / LT", "Pelo Computador"];
    if (state.step === "lt-celular-destino") return ["Xbox Bloqueado / LT", "Pelo Celular (Sem PC)"];
    if (state.step === "rgh-aurora") return ["Xbox RGH / JTAG"];
    if (state.step === "rgh-preparo-dispositivo") return ["Xbox RGH / JTAG", "Sem Aurora"];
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
    else if (state.step === "lt-dispositivo") html = renderLtDispositivo();
    else if (state.step === "lt-celular-destino") html = renderLtCelularDestino();
    else if (state.step === "lt-destino") html = renderLtDestino();
    else if (state.step === "rgh-aurora") html = renderRghAurora();
    else if (state.step === "rgh-preparo-dispositivo") html = renderRghPreparoDispositivo();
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
