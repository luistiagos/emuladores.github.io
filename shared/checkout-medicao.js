// checkout-medicao.js — etapas do checkout para o Clarity e para o registro de eventos.
// Carregar SINCRONO logo depois do checkout-init.js e SEM data-cfasync (le
// window.__CHECKOUT__.storeId; com o Rocket Loader os dois rodam adiados, na mesma ordem). Expoe window.medirEtapa(etapa, detalhe), que payment.js e os
// bundles chamam sempre atras de `typeof medirEtapa === 'function'`.
//
// Regras (design, Porta 2 e Porta 3):
//  - nada aqui e aguardado nem lanca: o pagamento nunca espera a medicao (EARS-12);
//  - id do aparelho em localStorage['dsg_aparelho']; sem armazenamento, aparelho = null;
//  - id da visita: um por carga de pagina, so em memoria;
//  - a mesma etapa nao sai de novo em menos de 5 s; aberto e formulario, uma vez por visita.
// Doc: docs/modules/telemetria/changes/2026-12-07-medir-o-checkout-entre-formulario-e-pagamento/spec.md
(function () {
  'use strict';

  var ENDPOINT = 'https://digitalstoregames.pythonanywhere.com/evento';
  var CHAVE_APARELHO = 'dsg_aparelho';
  var INTERVALO_MINIMO_MS = 5000;
  var UMA_VEZ_POR_VISITA = { checkout_aberto: true, checkout_formulario: true };
  var BOTOES = {
    payBtn: 'checkout_pagar_mp',
    altPixBtn: 'checkout_pagar_pix',
    altCardBtn: 'checkout_pagar_cartao'
  };

  function novoId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (_e) { /* cai no sorteio abaixo */ }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  function lerAparelho() {
    try {
      var guardado = window.localStorage.getItem(CHAVE_APARELHO);
      if (guardado && /^[A-Za-z0-9-]{8,64}$/.test(guardado)) return guardado;
      var novo = novoId();
      window.localStorage.setItem(CHAVE_APARELHO, novo);
      return window.localStorage.getItem(CHAVE_APARELHO) === novo ? novo : null;
    } catch (_e) {
      return null; // navegador bloqueia armazenamento: evento anonimo
    }
  }

  var aparelho = lerAparelho();
  var visita = novoId();
  var ultimoEnvio = {};

  function loja() {
    try { return (window.__CHECKOUT__ && window.__CHECKOUT__.storeId) || null; } catch (_e) { return null; }
  }

  function emailDigitado() {
    try {
      var el = document.getElementById('email');
      var v = el && el.value ? String(el.value).trim() : '';
      return v.indexOf('@') > 0 ? v : null;
    } catch (_e) { return null; }
  }

  function enviar(corpo) {
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, corpo)) return;
    } catch (_e) { /* cai no fetch */ }
    try {
      if (typeof fetch === 'function') {
        var p = fetch(ENDPOINT, {
          method: 'POST', body: corpo, keepalive: true, mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain' }
        });
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (_e) { /* medicao nunca derruba o checkout */ }
  }

  function medirEtapa(etapa, detalhe) {
    try {
      var agora = Date.now();
      if (UMA_VEZ_POR_VISITA[etapa] && ultimoEnvio[etapa]) return;
      if (ultimoEnvio[etapa] && agora - ultimoEnvio[etapa] < INTERVALO_MINIMO_MS) return;
      ultimoEnvio[etapa] = agora;

      try {
        if (typeof window.clarity === 'function') window.clarity('event', etapa);
      } catch (_e) { /* Clarity fora nao muda nada */ }

      var evento = {
        etapa: etapa, loja: loja(), aparelho: aparelho, visita: visita,
        email: emailDigitado(), pagina: String(window.location && window.location.pathname || '')
      };
      if (detalhe) evento.detalhe = String(detalhe).slice(0, 120);
      enviar(JSON.stringify(evento));
    } catch (_e) { /* medicao nunca derruba o checkout */ }
  }

  window.medirEtapa = medirEtapa;

  // Toque num botao de pagar: listener em CAPTURA no document roda antes do onclick do botao.
  document.addEventListener('click', function (e) {
    try {
      var alvo = e && e.target;
      var botao = alvo && alvo.closest ? alvo.closest('#payBtn, #altPixBtn, #altCardBtn') : null;
      if (botao && BOTOES[botao.id]) medirEtapa(BOTOES[botao.id]);
    } catch (_e) { /* idem */ }
  }, true);

  // E-mail valido informado: o mesmo momento do savelead('Lead') do bundle (blur do #email).
  document.addEventListener('focusout', function (e) {
    try {
      var alvo = e && e.target;
      if (!alvo || alvo.id !== 'email') return;
      var v = String(alvo.value || '').trim();
      var valido = typeof window.validarEmail === 'function'
        ? window.validarEmail(v) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (valido) medirEtapa('checkout_formulario');
    } catch (_e) { /* idem */ }
  }, true);

  medirEtapa('checkout_aberto');
}());
