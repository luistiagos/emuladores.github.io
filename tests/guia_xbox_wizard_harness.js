"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const GUIA = path.resolve(__dirname, "..", "guias", "xbox");
const WIZARD_SRC = fs.readFileSync(path.join(GUIA, "wizard.js"), "utf8");

function abrir(hash, storage) {
  const els = {};
  const loc = { hash: hash || "", pathname: "/guias/xbox/index.html" };

  function el() {
    const ev = {};
    return {
      style: {},
      textContent: "",
      innerHTML: "",
      classList: { add() {}, remove() {}, contains: () => false },
      addEventListener(t, f) {
        ev[t] = f;
      },
      click() {
        if (ev.click) ev.click();
      },
      setAttribute() {},
      getAttribute: () => null,
      appendChild() {},
      querySelectorAll(sel) {
        if (sel === ".choice-btn") {
          this.botoes = [...this.innerHTML.matchAll(/data-q="([^"]+)" data-val="([^"]+)"/g)].map((m) => {
            const b = el();
            b.q = m[1];
            b.val = m[2];
            b.getAttribute = (n) => (n === "data-q" ? m[1] : n === "data-val" ? m[2] : null);
            return b;
          });
          return this.botoes;
        }
        if (sel === "[data-switch]") {
          this.switches = [...this.innerHTML.matchAll(/data-switch='([^']+)'[^>]*>([^<]*)/g)].map((m) => {
            const b = el();
            b.raw = m[1];
            b.label = m[2];
            b.getAttribute = (n) => (n === "data-switch" ? m[1] : null);
            return b;
          });
          return this.switches;
        }
        return [];
      },
    };
  }

  const window = { location: loc, addEventListener() {}, scrollTo() {} };
  if (storage) {
    window.localStorage = {
      getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; },
    };
  }
  const ctx = {
    window,
    document: {
      getElementById: (i) => (els[i] = els[i] || el()),
      createElement: el,
      body: el(),
      addEventListener() {},
    },
    history: {
      replaceState(_a, _b, url) {
        loc.hash = String(url).startsWith("#") ? url : "";
      },
    },
    URLSearchParams,
  };

  vm.createContext(ctx);
  vm.runInContext(WIZARD_SRC, ctx, { filename: "wizard.js" });
  const W = window.__xboxWizard;

  return {
    W,
    S: W.state,
    els,
    hash: () => loc.hash,
    stageHtml: () => els.stage ? els.stage.innerHTML : "",
    responder(respostas) {
      for (let n = 0; n < 8 && W.state.passo === 0; n++) {
        const bs = (els.stage && els.stage.botoes) || [];
        if (!bs.length) break;
        const q = bs[0].q;
        const b = bs.find((x) => x.val === respostas[q]);
        if (!b) throw new Error("Pergunta sem resposta no harness: " + q);
        b.click();
        if (respostas.pararApos === q) return;
      }
    },
  };
}

function cmd() {
  const mode = process.argv[2];
  if (mode === "t1") {
    const out = { segundoPacote: [], linksEtapas: [], fallbackLinks: [], linksAntigos: [], passo2Texto: {}, passo2Preparado: "", passo7Escape: {} };

    // 1. Segundo pacote em todos os 15 caminhos (console one e series)
    for (const c of ["one", "series"]) {
      for (const de of ["retroarch", "xenia", "ps2"]) {
        const para = de === "retroarch" ? "xenia" : de === "xenia" ? "ps2" : "retroarch";
        for (const [pc, usb] of [["sim", "sim"], ["sim", "nao"], ["nao", "nao"]]) {
          const h = abrir("");
          h.responder({ console: c, jogo: de, pc, usb });
          h.S.passo = h.W.buildSteps().length;
          h.W.render();
          h.els["btn-finish"].click();
          h.responder({ console: c, jogo: para, pc, usb });
          out.segundoPacote.push({
            combo: `${c}/${de}->${para} pc=${pc} usb=${usb}`,
            de,
            para,
            passo: h.S.passo,
            preparado: !!h.S.preparado,
            hash: h.hash(),
          });
        }
      }
    }

    // Passo 2 quando preparado === true
    const hp2 = abrir("#console=one&jogo=xenia&pc=sim&usb=nao&passo=2&prep=1");
    out.passo2Preparado = hp2.stageHtml();

    // 2. Links das paginas 1..6 + reload no meio das perguntas
    const paginas = ["1-modo-dev.html", "2-device-portal.html", "3-emuladores.html", "4-xbox360-xenia.html", "5-classicos-retroarch.html", "6-ps2-xbsx2.html"];
    for (const pg of paginas) {
      const html = fs.readFileSync(path.join(GUIA, pg), "utf8");
      const m = html.match(/location\.replace\("index\.html(#[^"]*)"\)/);
      const hashInicial = m ? m[1] : "";
      const jogoResp = pg.startsWith("4-") ? "xenia" : pg.startsWith("5-") ? "retroarch" : "ps2";
      const resp = { console: "one", jogo: jogoResp, pc: "sim", usb: "nao" };

      const h1 = abrir(hashInicial);
      h1.responder(resp);

      const h2a = abrir(hashInicial);
      h2a.responder({ ...resp, pararApos: "console" });
      const hashMeio = h2a.hash();
      const h2b = abrir(hashMeio);
      h2b.responder(resp);

      out.linksEtapas.push({
        pagina: pg,
        hashInicial,
        passo: h1.S.passo,
        hashMeio,
        passoAposReload: h2b.S.passo,
        stageHtml: h1.stageHtml(),
      });
    }

    // 3. Links modo=fallback sem passo/target
    for (const jogo of ["xenia", "ps2"]) {
      const h = abrir(`#jogo=${jogo}&modo=fallback`);
      h.responder({ console: "one", jogo, pc: "sim", usb: "nao" });
      out.fallbackLinks.push({
        jogo,
        passo: h.S.passo,
        modo: jogo === "ps2" ? h.S.ps2Modo : h.S.xeniaModo,
      });
    }

    // 4. Links antigos com passo e com target completo
    for (const [label, hstr] of [
      ["passo7", "#console=one&jogo=retroarch&pc=sim&usb=nao&passo=7"],
      ["passo8", "#console=series&jogo=ps2&pc=sim&usb=sim&passo=8"],
      ["target7completo", "#console=one&jogo=xenia&pc=sim&usb=nao&target=7"],
    ]) {
      const h = abrir(hstr);
      out.linksAntigos.push({ label, passo: h.S.passo, jogo: h.S.jogo });
    }

    // 5. Texto do Passo 2 (Manage dev storage) para os pacotes de Modo Dev na memoria interna
    for (const jogo of ["xenia", "ps2"]) {
      const h = abrir(`#console=one&jogo=${jogo}&pc=sim&usb=nao&passo=2`);
      out.passo2Texto[jogo] = h.stageHtml();
    }

    console.log(JSON.stringify(out));
    return;
  }

  if (mode === "t3") {
    const out = {};
    for (const [k, hstr] of [
      ["xenia_app_usb", "#console=one&jogo=xenia&pc=sim&usb=sim&passo=7"],
      ["xenia_fb_usb", "#console=one&jogo=xenia&modo=fallback&pc=sim&usb=sim&passo=7"],
      ["ps2_app_usb", "#console=one&jogo=ps2&pc=sim&usb=sim&passo=7"],
    ]) {
      const h = abrir(hstr);
      out[k] = h.stageHtml();
    }
    console.log(JSON.stringify(out));
    return;
  }

  if (mode === "t4") {
    const out = {};
    for (const [k, hstr] of [
      ["xenia_app", "#console=one&jogo=xenia&pc=sim&usb=nao&passo=5"],
      ["xenia_fb", "#console=one&jogo=xenia&modo=fallback&pc=sim&usb=nao&passo=5"],
      ["ps2_app_one", "#console=one&jogo=ps2&pc=sim&usb=nao&passo=5"],
      ["ps2_app_series", "#console=series&jogo=ps2&pc=sim&usb=nao&passo=5"],
    ]) {
      const h = abrir(hstr);
      out[k] = h.stageHtml();
    }
    console.log(JSON.stringify(out));
    return;
  }

  if (mode === "t6") {
    const problemas = [];
    const combos = [];
    for (const c of ["one", "series"]) {
      for (const jogo of ["retroarch", "xenia", "ps2"]) {
        for (const modo of jogo === "retroarch" ? ["app"] : ["app", "fallback"]) {
          for (const [pc, usb] of [["sim", "sim"], ["sim", "nao"], ["nao", "nao"]]) {
            combos.push({ console: c, jogo, modo, pc, usb });
          }
        }
      }
    }
    for (const c of combos) {
      const h = abrir("");
      Object.assign(h.S, {
        console: c.console,
        jogo: c.jogo,
        pc: c.pc,
        usb: c.usb,
        xeniaModo: c.jogo === "xenia" ? c.modo : "app",
        ps2Modo: c.jogo === "ps2" ? c.modo : "app",
        passo: 1,
        target: 0,
        preparado: false,
      });
      const steps = h.W.buildSteps();
      for (let i = 0; i < steps.length; i++) {
        const partes = steps[i].splitAt ? [0, 1] : [0];
        for (const pt of partes) {
          h.S.passo = i + 1;
          h.S.parte = pt;
          h.W.render();
          const html = h.stageHtml();
          for (const m of html.matchAll(/data-switch='([^']+)'[^>]*>([^<]*)/g)) {
            const patch = JSON.parse(m[1]);
            const label = m[2];
            if (c.pc === "nao" && patch.pc === "sim") {
              problemas.push(`${c.console}/${c.jogo}/${c.modo} pc=nao p${i + 1}: "${label}" muda para pc=sim`);
            }
            const modoNovo = c.jogo === "ps2" ? patch.ps2Modo : patch.xeniaModo;
            if (modoNovo && modoNovo !== c.modo && (patch.passo || 0) > 5) {
              problemas.push(`${c.console}/${c.jogo}/${c.modo} p${i + 1}: "${label}" troca modo e pula para passo ${patch.passo}`);
            }
            const antes = { ...h.S };
            Object.assign(h.S, patch);
            const n = h.W.buildSteps().length;
            if ((patch.passo || 1) > n) {
              problemas.push(`${c.console}/${c.jogo}/${c.modo} p${i + 1}: "${label}" vai para passo inexistente ${patch.passo}/${n}`);
            }
            Object.assign(h.S, antes);
          }
        }
      }
    }
    const xeniaFbSemUsb = abrir("#console=one&jogo=xenia&modo=fallback&pc=nao&usb=nao&passo=7").stageHtml();
    const xeniaFbUsbP8 = abrir("#console=one&jogo=xenia&modo=fallback&pc=sim&usb=sim&passo=8").stageHtml();
    console.log(JSON.stringify({ problemas, xeniaFbSemUsb, xeniaFbUsbP8 }));
    return;
  }

  if (mode === "t7") {
    const h = abrir("");
    h.responder({ console: "series", jogo: "retroarch" });
    const totalPassos = h.W.buildSteps().length;
    const passoInicio = h.S.passo;
    const pcSkipped = h.S.pc === null && h.S.usb === null;
    const p1Html = h.stageHtml();
    const hPrev = abrir("#console=series&jogo=retroarch&passo=1");
    hPrev.els["btn-prev"].click();
    const voltaPergunta = { passo: hPrev.S.passo, jogo: hPrev.S.jogo, stage: hPrev.stageHtml() };

    const q2Html = (() => {
      const hq = abrir("");
      hq.responder({ console: "one", pararApos: "console" });
      return hq.stageHtml();
    })();
    console.log(JSON.stringify({
      totalPassos,
      passoInicio,
      pcSkipped,
      voltaPergunta,
      q2Html,
      p1Html,
      chipsP1: h.els["profile-chips"].innerHTML,
      whatsappP1: h.els["whatsapp-note"].textContent,
    }));
    return;
  }

  if (mode === "t8") {
    const out = { perguntas: [] };
    const hq = abrir("");
    for (const [k, v] of [["console", "one"], ["jogo", "xenia"], ["pc", "nao"]]) {
      out.perguntas.push(hq.els["progress-label"].textContent);
      hq.responder({ [k]: v, pararApos: k });
    }

    const hp1 = abrir("#console=one&jogo=ps2&pc=nao&usb=nao&passo=1");
    out.p1Parte1 = hp1.stageHtml();
    hp1.els["btn-next"].click();
    out.p1Parte2 = hp1.stageHtml();
    out.p1AposNext1 = { passo: hp1.S.passo, parte: hp1.S.parte };
    hp1.els["btn-next"].click();
    out.p1AposNext2 = { passo: hp1.S.passo, parte: hp1.S.parte };

    out.p2Xenia = abrir("#console=one&jogo=xenia&pc=sim&usb=nao&passo=2").stageHtml();
    out.p4Mob = abrir("#console=one&jogo=ps2&pc=nao&usb=nao&passo=4").stageHtml();
    out.p5 = abrir("#console=one&jogo=xenia&pc=sim&usb=nao&passo=5").stageHtml();
    out.p6 = abrir("#console=one&jogo=xenia&pc=sim&usb=nao&passo=6").stageHtml();

    const hp1Nav = abrir("#console=one&jogo=retroarch&passo=1");
    out.p1Nav = hp1Nav.stageHtml();
    out.whatsappNote = hp1Nav.els["whatsapp-note"].textContent;

    out.p7Ps2Usb = abrir("#console=one&jogo=ps2&pc=sim&usb=sim&passo=7").stageHtml();
    out.p8Xenia = abrir("#console=one&jogo=xenia&pc=sim&usb=nao&passo=7").stageHtml();

    console.log(JSON.stringify(out));
    return;
  }

  if (mode === "t12") {
    const hp1 = abrir("#console=one&jogo=ps2&pc=nao&usb=nao&passo=1");
    const p1Parte1 = hp1.stageHtml();
    hp1.els["btn-next"].click();
    const p1HashParte2 = hp1.hash();
    const p1Parte2 = hp1.stageHtml();
    const hp1Reload = abrir(p1HashParte2);

    const hp7 = abrir("#console=one&jogo=xenia&modo=fallback&pc=sim&usb=sim&passo=7");
    const p7Parte1 = hp7.stageHtml();
    hp7.els["btn-next"].click();
    const p7HashParte2 = hp7.hash();
    const p7Parte2 = hp7.stageHtml();
    const hp7Reload = abrir(p7HashParte2);

    // Passo nao dividido com parte=1 na URL deve normalizar para parte=0
    const hp2Stale = abrir("#console=one&jogo=ps2&pc=nao&usb=nao&passo=2&parte=1");

    console.log(JSON.stringify({
      p1Parte1,
      p1Parte2,
      p1HashParte2,
      p1ReloadParte: hp1Reload.S.parte,
      p7Parte1,
      p7Parte2,
      p7HashParte2,
      p7ReloadParte: hp7Reload.S.parte,
      p2StaleParte: hp2Stale.S.parte,
      p2StaleHash: hp2Stale.hash(),
    }));
    return;
  }

  if (mode === "t13") {
    const ps2FbUsbP7 = abrir("#console=one&jogo=ps2&modo=fallback&pc=sim&usb=sim&passo=7").stageHtml();
    const ps2FbMobP8 = abrir("#console=one&jogo=ps2&modo=fallback&pc=nao&usb=nao&passo=8").stageHtml();
    const ps2AppUsbP8 = abrir("#console=one&jogo=ps2&pc=sim&usb=sim&passo=8").stageHtml();
    const p5Mob = abrir("#console=one&jogo=ps2&pc=nao&usb=nao&passo=5").stageHtml();
    const xFbUsbP7 = abrir("#console=one&jogo=xenia&modo=fallback&pc=sim&usb=sim&passo=7");
    const xFbUsbP7P1 = xFbUsbP7.stageHtml();
    xFbUsbP7.els["btn-next"].click();
    const xFbUsbP7P2 = xFbUsbP7.stageHtml();
    console.log(JSON.stringify({ ps2FbUsbP7, ps2FbMobP8, ps2AppUsbP8, p5Mob, xFbUsbP7P1, xFbUsbP7P2 }));
    return;
  }

  if (mode === "t18") {
    const store = {};
    // 1. Primeira visita via 2-device-portal.html (#target=2) sem perfil salvo mostra banner claro de guia de fotos
    const hSemPerfil = abrir("#target=2", store);
    const htmlBannerTarget2 = hSemPerfil.stageHtml();
    const hIndexPuro = abrir("", store);
    const htmlIndexPuro = hIndexPuro.stageHtml();

    // 2. Cliente responde o perfil na Etapa 1 (1-modo-dev.html -> #target=1) -> salva no localStorage
    const h1 = abrir("#target=1", store);
    h1.responder({ console: "one", jogo: "xenia", pc: "sim", usb: "nao" });

    // 3. Ao abrir depois 2-device-portal.html (#target=2), pula as perguntas e abre direto no Passo 2
    const h2 = abrir("#target=2", store);
    const h2Snap = { passo: h2.S.passo, console: h2.S.console, jogo: h2.S.jogo, pc: h2.S.pc };

    // 4. Ao abrir 6-ps2-xbsx2.html (#jogo=ps2&target=7), o jogo da URL prevalece sobre o salvo (xenia -> ps2)
    const hPs2 = abrir("#jogo=ps2&target=7", store);

    // 5. Abrir index.html puro (sem target) continua comecando limpo nas perguntas
    const hPuroDepois = abrir("", store);

    // 6. Clicar em Recomecar limpa o perfil salvo
    h2.els["btn-reset"].click();
    const hAposReset = abrir("#target=2", store);

    console.log(JSON.stringify({
      htmlBannerTarget2,
      htmlIndexPuro,
      h1Passo: h1.S.passo,
      h2Passo: h2Snap.passo,
      h2Console: h2Snap.console,
      h2Jogo: h2Snap.jogo,
      h2Pc: h2Snap.pc,
      hPs2Passo: hPs2.S.passo,
      hPs2Jogo: hPs2.S.jogo,
      hPs2Console: hPs2.S.console,
      hPuroDepoisPasso: hPuroDepois.S.passo,
      hAposResetPasso: hAposReset.S.passo,
    }));
    return;
  }

  if (mode === "atualizar") {
    // Doc: docs/modules/chatbot-whatsapp/areas/prompt-kb/bugs/2026-12-07-guia-xbox-nao-ensina-a-atualizar-o-novo-xenia-e-o-link-curto-do-app-cai-num-aviso-de-so-fotos.md
    const LINK = "#jogo=xenia&target=5&atualizar=1";
    const hCel = abrir(LINK, {});
    const bannerPerguntas = hCel.stageHtml();
    hCel.responder({ console: "one", pc: "nao", usb: "nao" });
    const cel = { passo: hCel.S.passo, hash: hCel.hash(), html: hCel.stageHtml() };
    const sw3 = hCel.els.stage.switches.find((s) => JSON.parse(s.raw).passo === 3);
    sw3.click();
    const aposPasso3 = { passo: hCel.S.passo, hash: hCel.hash() };

    const hPc = abrir(LINK, {});
    hPc.responder({ console: "series", pc: "sim", usb: "nao" });
    const pc = { passo: hPc.S.passo, hash: hPc.hash(), html: hPc.stageHtml() };

    const semParam = abrir("#jogo=xenia&target=5", {});
    const bannerSemParam = semParam.stageHtml();
    semParam.responder({ console: "one", pc: "sim", usb: "nao" });

    const fallback = abrir("#console=one&jogo=xenia&modo=fallback&pc=nao&usb=nao&passo=5&atualizar=1", {});

    const helps = {};
    for (const [jogo, modo] of [["xenia", "app"], ["xenia", "fallback"], ["ps2", "app"]]) {
      const h = abrir(`#console=one&jogo=${jogo}&modo=${modo}&pc=sim&usb=nao&passo=5`, {});
      helps[`${jogo}/${modo}`] = h.W.buildSteps()[4].helps[0].a;
    }

    console.log(JSON.stringify({
      bannerPerguntas,
      cel,
      aposPasso3,
      pc,
      bannerSemParam,
      semParamHtml: semParam.stageHtml(),
      fallbackHtml: fallback.stageHtml(),
      fallbackHash: fallback.hash(),
      helps,
    }));
    return;
  }

  if (mode === "xenia_celular") {
    const hSeries = abrir("");
    hSeries.responder({ console: "series", jogo: "xenia", pc: "nao" });
    const hOne = abrir("#console=one&jogo=xenia&pc=nao&passo=1");
    const hPrev = abrir("#console=series&jogo=xenia&pc=nao&passo=1");
    hPrev.els["btn-prev"].click();
    const hClamped = abrir("#console=series&jogo=xenia&pc=nao&passo=7");
    const hSwFb = abrir("#console=series&jogo=xenia&pc=nao&passo=1");
    hSwFb.els.stage.switches[0].click();
    const fbStep = hSwFb.S.passo;
    const fbModo = hSwFb.S.xeniaModo;
    const hSwBack = hSwFb.els.stage.switches.find((s) => JSON.parse(s.raw).xeniaModo === "app");
    hSwBack.click();
    console.log(JSON.stringify({
      seriesPassos: hSeries.W.buildSteps().length,
      seriesPassoInicio: hSeries.S.passo,
      seriesHtml: hSeries.stageHtml(),
      onePassos: hOne.W.buildSteps().length,
      oneHtml: hOne.stageHtml(),
      voltaPergunta: { passo: hPrev.S.passo, pc: hPrev.S.pc, jogo: hPrev.S.jogo, html: hPrev.stageHtml() },
      clampedPasso: hClamped.S.passo,
      fbStep,
      fbModo,
      backPasso: hSwFb.S.passo,
      backModo: hSwFb.S.xeniaModo,
      chips: hSeries.els["profile-chips"].innerHTML,
      whatsapp: hSeries.els["whatsapp-note"].textContent,
    }));
    return;
  }

  throw new Error("Modo desconhecido: " + mode);
}

cmd();
