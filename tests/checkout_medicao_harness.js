// Harness node+vm da medicao do checkout (shared/checkout-medicao.js, shared/payment.js e os
// trechos de pagamento dos 3 bundles). DOM, localStorage, sendBeacon, fetch e Clarity dublados.
// Roda um cenario e imprime em JSON os beacons, as chamadas ao Clarity e o que mais o cenario
// expuser.
//
// Uso: node checkout_medicao_harness.js <cenario> [<opcoes JSON>]
// Chamado por tests/test_checkout_medicao.py.
// Doc: docs/modules/telemetria/changes/2026-12-07-medir-o-checkout-entre-formulario-e-pagamento/spec.md
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const cenario = process.argv[2];
const opc = JSON.parse(process.argv[3] || '{}');

const ordem = [];          // tudo o que sai, na ordem: beacons, redirects, alerts
const beacons = [];
const clarity = [];
const listeners = { click: [], focusout: [] };
const byId = {};
function el(id) {
  return {
    id, innerHTML: '', textContent: '', style: {}, value: '', disabled: false,
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {}, focus() {},
    querySelector(sel) { return document.getElementById(sel.replace('#', '')); },
    closest(sel) { return sel.split(',').map((s) => s.trim().replace('#', '')).includes(this.id) ? this : (this.parent || null); },
  };
}
const document = {
  body: { style: {} },
  getElementById(id) { return byId[id] || (byId[id] = el(id)); },
  createElement() { return el(''); },
  head: { appendChild() {} },
  addEventListener(tipo, fn, captura) { (listeners[tipo] || (listeners[tipo] = [])).push({ fn, captura }); },
};

const armazenamento = opc.semArmazenamento ? null : Object.assign({}, opc.armazenamento || {});
const localStorage = {
  getItem(k) { if (!armazenamento) throw new Error('SecurityError'); return k in armazenamento ? armazenamento[k] : null; },
  setItem(k, v) { if (!armazenamento) throw new Error('SecurityError'); armazenamento[k] = String(v); },
};

function sendBeacon(url, corpo) {
  if (opc.beaconLanca) throw new Error('beacon quebrado');
  const ev = JSON.parse(corpo);
  beacons.push({ url, ...ev });
  ordem.push('beacon:' + ev.etapa + (ev.detalhe ? ':' + ev.detalhe : ''));
  return !opc.beaconRecusa;
}

const fetchs = [];
function fetch(url, init) {
  if (String(url).endsWith('/evento')) {
    fetchs.push({ url, ...JSON.parse(init.body) });
    ordem.push('fetch-evento:' + JSON.parse(init.body).etapa);
    return new Promise(() => {}); // nunca resolve
  }
  const r = (opc.respostas || {})[String(url).split('?')[0].replace(/^https?:\/\/[^/]+/, '')];
  if (r === 'rede') return Promise.reject(new TypeError('Failed to fetch'));
  const corpo = r === undefined ? {} : r;
  return Promise.resolve({
    json: () => Promise.resolve(corpo),
    text: () => Promise.resolve(typeof corpo === 'string' ? corpo : JSON.stringify(corpo)),
  });
}

const window = {
  __CHECKOUT__: { storeId: 600004, mainPackageId: 0 },
  location: { pathname: '/52emul/checkout2/', href: 'https://emulators.digitalstoregames.com/52emul/checkout2/' },
  localStorage,
  crypto: { randomUUID: () => 'uuid-' + Math.random().toString(16).slice(2, 10) + '-0000' },
};
if (opc.clarity === 'fila') {
  window.clarity = function () { (window.clarity.q = window.clarity.q || []).push([].slice.call(arguments)); };
} else if (opc.clarity === 'lanca') {
  window.clarity = function () { throw new Error('clarity quebrado'); };
} else if (opc.clarity !== 'ausente') {
  window.clarity = function () { clarity.push([].slice.call(arguments)); };
}

const ctx = {
  console: { log() {}, warn() {}, error() {}, info() {} },
  document, window, navigator: opc.semBeacon ? {} : { sendBeacon, userAgent: 'harness' },
  localStorage, fetch, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
  Date, JSON, Math, Promise, String, Number,
  alert: (m) => ordem.push('alert:' + m),
  confirm: () => false,
  STOREID: 600004, BASE: { price: 45.9 }, currentCouponDiscount: 0, MAIN_PACKAGE_ID: 9021111,
  getSelected: () => [], showSpinnerLoader() {}, hideSpinnerLoader() {}, getCookie: () => '',
  cupomParaCobranca: async () => '', getCurrentSids: () => '9021111',
  ensureMainPackageIdFromStore: async () => {}, getMainPackageId: () => 9021111,
  isValidPhone: (p) => String(p).replace(/\D/g, '').length >= 10,
  tryRedirect: (url) => { ordem.push('redirect:' + url); return true; },
  doLinkConfirmacao() {},
};
ctx.window.document = document;
ctx.window.navigator = ctx.navigator;
// window e o global: o que o script poe em window.x vira x
vm.createContext(ctx);
ctx.window = new Proxy(window, {
  set(alvo, k, v) { alvo[k] = v; ctx[k] = v; return true; },
});
vm.runInContext('var window = this.window;', ctx);

function carregar(rel) {
  if (rel === 'shared/payment.js' && process.env.PAYMENT_JS) rel = process.env.PAYMENT_JS;
  const arq = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
  vm.runInContext(fs.readFileSync(arq, 'utf8'), ctx, { filename: rel });
}

// Extrai uma funcao de topo do bundle (de `function nome`/`async function nome` ate a proxima
// declaracao de topo) e a roda no contexto: o resto do bundle exige o DOM inteiro da pagina.
function carregarFuncaoDoBundle(rel, nome) {
  const fonte = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const re = new RegExp('^(async )?function ' + nome + '\\b[\\s\\S]*?(?=^(?:async )?function |^\\(function|^//|^const |^let |^var |^document\\.)', 'm');
  const m = fonte.match(re);
  if (!m) throw new Error('funcao ' + nome + ' nao achada em ' + rel);
  vm.runInContext(m[0], ctx, { filename: rel + '::' + nome });
}

function clicar(id, filho) {
  const botao = document.getElementById(id);
  const alvo = filho ? Object.assign(el(''), { parent: botao, closest(sel) { return botao.closest(sel); } }) : botao;
  listeners.click.filter((l) => l.captura).forEach((l) => l.fn({ target: alvo }));
  ordem.push('onclick:' + id);
}

function sair(extra) {
  process.stdout.write(JSON.stringify({
    beacons, fetchs, clarity, ordem, armazenamento,
    clarityFila: window.clarity && window.clarity.q || null, ...extra,
  }));
}

const espera = () => new Promise((r) => setTimeout(r, 0));

(async () => {
  const medicao = opc.medicao || 'shared/checkout-medicao.js';
  if (!opc.semMedicao) carregar(medicao);

  if (cenario === 'carga') {
    return sair();
  }
  if (cenario === 'recarga') {
    // segunda carga no mesmo navegador
    carregar(medicao);
    return sair();
  }
  if (cenario === 'botoes') {
    clicar('payBtn');
    clicar('altPixBtn', true);
    clicar('altCardBtn');
    clicar('outroBotao');
    return sair();
  }
  if (cenario === 'duplo_clique') {
    clicar('altPixBtn');
    clicar('altPixBtn');
    return sair();
  }
  if (cenario === 'formulario') {
    const email = document.getElementById('email');
    email.value = 'nao-e-email';
    listeners.focusout.forEach((l) => l.fn({ target: email }));
    email.value = 'cliente@gmail.com';
    listeners.focusout.forEach((l) => l.fn({ target: email }));
    listeners.focusout.forEach((l) => l.fn({ target: email }));
    return sair();
  }
  if (cenario === 'nao_bloqueia') {
    const t0 = Date.now();
    let erro = null;
    try { ctx.medirEtapa('checkout_pagar_pix'); } catch (e) { erro = String(e); }
    return sair({ ms: Date.now() - t0, erro });
  }
  if (cenario === 'pix') {
    carregar('shared/payment.js');
    document.getElementById('email').value = opc.email || 'cliente@gmail.com';
    await ctx.abrirPix();
    await espera();
    return sair({ modal: document.getElementById('pixModal').style.display || '' });
  }
  if (cenario === 'cartao_email_invalido') {
    carregar('shared/payment.js');
    document.getElementById('email').value = 'nada';
    await ctx.abrirCartao();
    return sair();
  }
  if (cenario === 'cartao_erro') {
    carregar('shared/payment.js');
    document.getElementById('email').value = 'cliente@gmail.com';
    vm.runInContext('_loadCardBrick = function () {};', ctx);
    await ctx._processarCartao({ token: 't', installments: 1, payment_method_id: 'visa', payer: { email: 'cliente@gmail.com' } });
    return sair();
  }
  if (cenario === 'mp') {
    const bundle = opc.bundle;
    ctx.validarEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    carregarFuncaoDoBundle(bundle, 'createMLlink_v2');
    carregarFuncaoDoBundle(bundle, 'pagar_v2');
    document.getElementById('email').value = opc.email === undefined ? 'cliente@gmail.com' : opc.email;
    document.getElementById('cel').value = opc.cel || '';
    await ctx.pagar_v2();
    return sair();
  }
  throw new Error('cenario desconhecido: ' + cenario);
})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
