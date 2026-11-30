// Harness node+vm do onError do CardBrick (shared/payment.js::_loadCardBrick): roda
// payment.js com DOM e MercadoPago dublados, monta o Brick, dispara onError com o erro do
// cenario e imprime em JSON o que ficou na tela e o que foi para a telemetria.
//
// Uso: node checkout_cardbrick_error_harness.js '<erro JSON>' [semLogError]
// Chamado por tests/test_checkout_cardbrick_error.py.
// Doc: docs/modules/pagamentos/bugs/2026-11-30-erro-do-cardbrick-apaga-o-formulario-e-esconde-a-causa-do-cartao-recusado.md
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const erro = JSON.parse(process.argv[2] || 'null');
const semLogError = process.argv[3] === 'semLogError';

const byId = {};
function el() { return { innerHTML: '', style: {}, value: '' }; }
const document = {
  body: { style: {} },
  getElementById(id) { return byId[id] || (byId[id] = el()); },
  createElement() { return el(); },
  head: { appendChild() {} },
};

let callbacks = null;
let unmounts = 0;
function MercadoPago() {}
MercadoPago.prototype.bricks = function () {
  return {
    create(_tipo, container, opts) {
      callbacks = opts.callbacks;
      document.getElementById(container).innerHTML = 'BRICK-MONTADO';
      return Promise.resolve({ unmount() { unmounts += 1; } });
    },
  };
};

const logs = [];
const ctx = {
  console: { log() {}, warn() {}, error() {}, info() {} },
  document, navigator: {}, window: {}, setTimeout, clearTimeout, setInterval, clearInterval,
  MercadoPago, fetch: () => Promise.resolve({ json: () => Promise.resolve({}) }),
  STOREID: 600004, BASE: { price: 45.9 }, currentCouponDiscount: 0,
  getSelected: () => [],
};
ctx.window.MercadoPago = MercadoPago;
if (!semLogError) ctx.logError = (file, method, message) => logs.push({ file, method, message });
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.env.PAYMENT_JS || path.join(ROOT, 'shared', 'payment.js'), 'utf8'), ctx);

(async () => {
  document.getElementById('cardModalStatus').innerHTML = 'AVISO-ANTIGO';
  vm.runInContext('_loadCardBrick("c@x.com")', ctx);
  await new Promise((r) => setTimeout(r, 0));
  const statusAposMontar = document.getElementById('cardModalStatus').innerHTML;
  callbacks.onError(erro);
  const depoisDoErro = {
    brick: document.getElementById('cardBrickInner').innerHTML,
    status: document.getElementById('cardModalStatus').innerHTML,
  };
  callbacks.onBinChange && callbacks.onBinChange({ bin: '12345678' });
  process.stdout.write(JSON.stringify({
    statusAposMontar, ...depoisDoErro, unmounts, logs,
    statusAposBinChange: document.getElementById('cardModalStatus').innerHTML,
  }));
})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });
