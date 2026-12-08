// Product configuration and pricing
const STOREID = window.__CHECKOUT__.storeId;
let MAIN_PACKAGE_ID = window.__CHECKOUT__.mainPackageId;
const BASE = {
  id: 'principal-52emul',
  name: 'Plataforma Multijogos',
  original_price: 197.90,
  price: 39.00
};
BASE.economy = BASE.original_price - BASE.price;

let ADDONS = {};
// Old static ADDONS removed
let _mainPackageReady = false;
let _mainPackagePromise = null;

function getMainPackageId() {
  const id = Number(MAIN_PACKAGE_ID);
  if (!Number.isFinite(id) || id <= 0) throw new Error('[bundle.js] MAIN_PACKAGE_ID não resolvido — defina window.MAIN_PACKAGE_ID_OVERRIDE no index.html ou verifique a API /store/principal');
  return id;
}

async function ensureMainPackageIdFromStore() {
  if (_mainPackageReady) return getMainPackageId();
  if (MAIN_PACKAGE_ID > 0) { _mainPackageReady = true; return MAIN_PACKAGE_ID; }
  if (_mainPackagePromise) return _mainPackagePromise;

  _mainPackagePromise = (async () => {
    try {
      const data = await loadPrincipalPackage();
      const resolved = Number(data?.package_id ?? data?.id);
      if (Number.isFinite(resolved) && resolved > 0) {
        MAIN_PACKAGE_ID = resolved;
      }
      return getMainPackageId();
    } finally {
      _mainPackageReady = true;
    }
  })();

  return _mainPackagePromise;
}

// Um fetch so de /packages/principal, servindo as duas pontas: o id do pacote (quando
// o index.html nao o define) e o preco exibido. Falha devolve null.
let _principalPackagePromise = null;
function loadPrincipalPackage() {
  if (!_principalPackagePromise) {
    _principalPackagePromise = (async () => {
      try {
        const response = await fetch(`https://digitalstoregames.pythonanywhere.com/store/${STOREID}/packages/principal`);
        if (!response.ok) return null;
        return await response.json();
      } catch (err) {
        console.warn('Could not resolve principal package for store', STOREID, err);
        return null;
      }
    })();
  }
  return _principalPackagePromise;
}

// O preco que a tela mostra vem do banco, que e quem cobra: StorePackage.price com
// Package.PRICE de reserva (mercadopagohelper._order_item_price). BASE e o HTML sao so
// a primeira pintura, e ficam valendo se a API falhar. So aplica se o pacote da
// resposta for o que vai ser cobrado (?storeid= troca a loja e mantem o pacote).
// Doc: docs/modules/lojas-produtos/bugs/2026-11-02-precos-hardcoded-descentralizados-em-prompts-e-paginas.md
async function hydrateBasePriceFromStore() {
  const data = await loadPrincipalPackage();
  const pid = Number(data?.package_id);
  if (!Number.isFinite(pid) || pid <= 0) return;
  if (MAIN_PACKAGE_ID > 0 && pid !== Number(MAIN_PACKAGE_ID)) return;
  const price = Number(data.price ?? data.package_price);
  if (!Number.isFinite(price) || price <= 0) return;

  BASE.price = price;
  const relprice = Number(data.relprice);
  if (Number.isFinite(relprice) && relprice > price) BASE.original_price = relprice;
  BASE.economy = BASE.original_price - BASE.price;

  const avista = document.getElementById('avistaVlr');
  if (avista) avista.textContent = fmt(BASE.price);
  const strike = document.querySelector('.strike');
  if (strike) strike.textContent = fmt(BASE.original_price);
  renderSummary();
}

const BUMP_DESCRIPTION_FALLBACK = {
  1000001: 'Compatível com PC e celular Android, com milhares de jogos clássicos.',
  100: 'Catálogo Nintendo com acesso digital e atualização contínua.',
  1000000: 'Seleção de jogos do Xbox clássico com acesso imediato.',
  200: 'Pacote Sega Saturn com jogos essenciais da plataforma.'
};

function normalizeBumpDescription(value) {
  if (!value) return '';
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.toLowerCase() === 'null') return '';
    return trimmed;
  }
  if (Array.isArray(value)) return value.filter(Boolean).join(' • ').trim();
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text.toLowerCase() === 'null' ? '' : value.text.trim();
    if (typeof value.description === 'string') return value.description.toLowerCase() === 'null' ? '' : value.description.trim();
    return '';
  }
  return '';
}


// Gallery images
const GALLERIES = {
  xbox: [
    'https://upload.wikimedia.org/wikipedia/en/2/2f/Halo_3_final_boxshot.JPG',
    'https://upload.wikimedia.org/wikipedia/en/a/ab/Forza_Motorsport_4_cover.jpg',
    'https://upload.wikimedia.org/wikipedia/en/0/03/Gears_of_War_3_Game_Cover.jpg',
    'https://upload.wikimedia.org/wikipedia/en/8/80/Skyrim_Cover.jpg'
  ],
  switch: [
    'https://upload.wikimedia.org/wikipedia/en/0/0d/Super_Mario_Odyssey.jpg',
    'https://upload.wikimedia.org/wikipedia/en/5/5e/The_Legend_of_Zelda_Breath_of_the_Wild.jpg',
    'https://upload.wikimedia.org/wikipedia/en/9/98/Mario_Kart_8_Boxart.png',
    'https://upload.wikimedia.org/wikipedia/en/2/2d/Splatoon_2.jpg'
  ]
};

// Testimonials data
const TESTIMONIALS = [
  { name: 'Gabriel S.', stars: 5, text: 'Recebi tudo certinho e o tutorial ajudou muito. Valeu cada centavo!', avatar: 'https://i.pravatar.cc/80?img=12' },
  { name: 'Marina A.', stars: 5, text: 'Instalação rápida no notebook, catálogo enorme. Recomendo!', avatar: 'https://i.pravatar.cc/80?img=45' },
  { name: 'Rogério M.', stars: 4, text: 'Suporte pelo Whats funcionou de primeira. Ótimo custo-benefício.', avatar: 'https://i.pravatar.cc/80?img=22' },
  { name: 'Bianca T.', stars: 5, text: 'Comprei e em menos de 5 minutos já estava jogando. Sensacional!', avatar: 'https://i.pravatar.cc/80?img=15' },
  { name: 'Angela N.', stars: 5, text: 'A parte do Switch com DLCs é top! Conteúdo atualizado.', avatar: 'https://i.pravatar.cc/80?img=31' },
  { name: 'Carlos E.', stars: 5, text: 'Muito bom, revivi minha infância com o PS1.', avatar: 'https://i.pravatar.cc/80?img=3' },
  { name: 'Fernanda L.', stars: 5, text: 'Fácil de instalar e roda liso no meu PC antigo.', avatar: 'https://i.pravatar.cc/80?img=5' },
  { name: 'João P.', stars: 4, text: 'Bastante jogo, demorei pra escolher o que jogar kkk.', avatar: 'https://i.pravatar.cc/80?img=8' },
  { name: 'Lucas R.', stars: 5, text: 'O suporte me ajudou a configurar o controle. Nota 10.', avatar: 'https://i.pravatar.cc/80?img=11' },
  { name: 'Ana C.', stars: 5, text: 'Adorei os jogos de Super Nintendo, nostálgico demais.', avatar: 'https://i.pravatar.cc/80?img=9' },
  { name: 'Pedro H.', stars: 5, text: 'Entrega imediata mesmo, paguei e chegou no email.', avatar: 'https://i.pravatar.cc/80?img=13' },
  { name: 'Mariana S.', stars: 5, text: 'Tudo organizado, pastas separadas por console.', avatar: 'https://i.pravatar.cc/80?img=16' },
  { name: 'Rafael K.', stars: 4, text: 'Recomendo, era o que eu esperava.', avatar: 'https://i.pravatar.cc/80?img=18' },
  { name: 'Juliana M.', stars: 5, text: 'Comprei pro meu filho e ele adorou.', avatar: 'https://i.pravatar.cc/80?img=20' },
  { name: 'Bruno V.', stars: 5, text: 'Melhor pack que já comprei, sem vírus e sem enrolação.', avatar: 'https://i.pravatar.cc/80?img=23' },
  { name: 'Camila D.', stars: 5, text: 'Recomendo muito, vale a pena.', avatar: 'https://i.pravatar.cc/80?img=25' },
  { name: 'Gustavo L.', stars: 5, text: 'Top demais, rodando liso.', avatar: 'https://i.pravatar.cc/80?img=28' },
  { name: 'Patricia B.', stars: 5, text: 'Atendimento excelente e produto de qualidade.', avatar: 'https://i.pravatar.cc/80?img=29' },
  { name: 'Felipe N.', stars: 4, text: 'Nostalgia pura com os jogos de Dreamcast.', avatar: 'https://i.pravatar.cc/80?img=33' },
  { name: 'Larissa G.', stars: 5, text: 'Amei, jogo todo dia.', avatar: 'https://i.pravatar.cc/80?img=35' },
  { name: 'Rodrigo S.', stars: 5, text: 'Sensacional, biblioteca gigantesca.', avatar: 'https://i.pravatar.cc/80?img=38' },
  { name: 'Tatiane F.', stars: 5, text: 'Muito fácil de usar, só clicar e jogar.', avatar: 'https://i.pravatar.cc/80?img=40' },
  { name: 'Eduardo J.', stars: 5, text: 'Preço justo pelo que oferece.', avatar: 'https://i.pravatar.cc/80?img=42' },
  { name: 'Vanessa P.', stars: 5, text: 'Show de bola!', avatar: 'https://i.pravatar.cc/80?img=44' },
  { name: 'Ricardo A.', stars: 5, text: 'Recomendo a todos os amigos.', avatar: 'https://i.pravatar.cc/80?img=48' },
  { name: 'Aline R.', stars: 5, text: 'Muito satisfeita com a compra.', avatar: 'https://i.pravatar.cc/80?img=49' },
  { name: 'Marcelo T.', stars: 4, text: 'Bom, mas o download demorou um pouco na minha net.', avatar: 'https://i.pravatar.cc/80?img=51' },
  { name: 'Beatriz L.', stars: 5, text: 'Perfeito, nada a reclamar.', avatar: 'https://i.pravatar.cc/80?img=52' },
  { name: 'Thiago M.', stars: 5, text: 'Os jogos de arcade são os melhores.', avatar: 'https://i.pravatar.cc/80?img=54' },
  { name: 'Cristiane O.', stars: 5, text: 'Diversão garantida pra família toda.', avatar: 'https://i.pravatar.cc/80?img=55' },
  { name: 'Leandro P.', stars: 5, text: 'Muito bom mesmo.', avatar: 'https://i.pravatar.cc/80?img=58' },
  { name: 'Renata S.', stars: 5, text: 'Adorei a organização.', avatar: 'https://i.pravatar.cc/80?img=59' },
  { name: 'André F.', stars: 5, text: 'Funciona perfeitamente.', avatar: 'https://i.pravatar.cc/80?img=60' },
  { name: 'Daniela C.', stars: 5, text: 'Ótimo atendimento.', avatar: 'https://i.pravatar.cc/80?img=61' },
  { name: 'Fabio H.', stars: 5, text: 'Valeu a pena.', avatar: 'https://i.pravatar.cc/80?img=62' },
  { name: 'Gisele M.', stars: 5, text: 'Muito legal.', avatar: 'https://i.pravatar.cc/80?img=63' },
  { name: 'Hugo R.', stars: 5, text: 'Recomendo.', avatar: 'https://i.pravatar.cc/80?img=64' },
  { name: 'Isabela T.', stars: 4, text: 'Tudo certo.', avatar: 'https://i.pravatar.cc/80?img=65' },
  { name: 'Jorge L.', stars: 5, text: 'Excelente.', avatar: 'https://i.pravatar.cc/80?img=66' },
  { name: 'Karina B.', stars: 5, text: 'Maravilhoso.', avatar: 'https://i.pravatar.cc/80?img=67' },
  { name: 'Luis G.', stars: 5, text: 'Gostei muito.', avatar: 'https://i.pravatar.cc/80?img=68' },
  { name: 'Monica P.', stars: 5, text: 'Aprovado.', avatar: 'https://i.pravatar.cc/80?img=69' },
  { name: 'Nelson D.', stars: 5, text: 'Show.', avatar: 'https://i.pravatar.cc/80?img=70' },
  { name: 'Olivia S.', stars: 5, text: 'Muito bom.', avatar: 'https://i.pravatar.cc/80?img=1' },
  { name: 'Paulo V.', stars: 5, text: 'Legal.', avatar: 'https://i.pravatar.cc/80?img=2' },
  { name: 'Quezia N.', stars: 5, text: 'Bacana.', avatar: 'https://i.pravatar.cc/80?img=10' },
  { name: 'Roberto J.', stars: 5, text: 'Top.', avatar: 'https://i.pravatar.cc/80?img=14' },
  { name: 'Sandra K.', stars: 5, text: 'Joia.', avatar: 'https://i.pravatar.cc/80?img=17' },
  { name: 'Tiago L.', stars: 5, text: 'Massa.', avatar: 'https://i.pravatar.cc/80?img=19' },
  { name: 'Ursula M.', stars: 4, text: 'Beleza.', avatar: 'https://i.pravatar.cc/80?img=21' },
  { name: 'Vinicius O.', stars: 5, text: '10/10.', avatar: 'https://i.pravatar.cc/80?img=24' },
  { name: 'Wagner P.', stars: 5, text: 'Curti.', avatar: 'https://i.pravatar.cc/80?img=26' },
  { name: 'Xuxa Q.', stars: 5, text: 'Bom demais.', avatar: 'https://i.pravatar.cc/80?img=27' },
  { name: 'Yara R.', stars: 5, text: 'Supimpa.', avatar: 'https://i.pravatar.cc/80?img=30' },
  { name: 'Zeca S.', stars: 5, text: 'Arretado.', avatar: 'https://i.pravatar.cc/80?img=32' },
  { name: 'Alice T.', stars: 5, text: 'Fiquei feliz.', avatar: 'https://i.pravatar.cc/80?img=34' },
  { name: 'Breno U.', stars: 5, text: 'Me diverti muito.', avatar: 'https://i.pravatar.cc/80?img=36' },
  { name: 'Clara V.', stars: 5, text: 'Relembrei os velhos tempos.', avatar: 'https://i.pravatar.cc/80?img=37' },
  { name: 'Davi W.', stars: 5, text: 'Jogos clássicos.', avatar: 'https://i.pravatar.cc/80?img=39' },
  { name: 'Eliana X.', stars: 5, text: 'Tudo funcionando.', avatar: 'https://i.pravatar.cc/80?img=41' },
  { name: 'Fabio Y.', stars: 5, text: 'Sem problemas.', avatar: 'https://i.pravatar.cc/80?img=43' },
  { name: 'Giovana Z.', stars: 5, text: 'Rápido e fácil.', avatar: 'https://i.pravatar.cc/80?img=46' },
  { name: 'Helio A.', stars: 5, text: 'Prático.', avatar: 'https://i.pravatar.cc/80?img=47' },
  { name: 'Igor B.', stars: 5, text: 'Eficiente.', avatar: 'https://i.pravatar.cc/80?img=50' },
  { name: 'Joana C.', stars: 5, text: 'Confiável.', avatar: 'https://i.pravatar.cc/80?img=53' },
  { name: 'Kleber D.', stars: 5, text: 'Seguro.', avatar: 'https://i.pravatar.cc/80?img=56' },
  { name: 'Lorena E.', stars: 5, text: 'Garantido.', avatar: 'https://i.pravatar.cc/80?img=57' },
  { name: 'Marcio F.', stars: 5, text: 'Qualidade.', avatar: 'https://i.pravatar.cc/80?img=12' },
  { name: 'Natalia G.', stars: 5, text: 'Preço bom.', avatar: 'https://i.pravatar.cc/80?img=45' },
  { name: 'Otavio H.', stars: 5, text: 'Barato.', avatar: 'https://i.pravatar.cc/80?img=22' },
  { name: 'Priscila I.', stars: 5, text: 'Promoção boa.', avatar: 'https://i.pravatar.cc/80?img=15' },
  { name: 'Quiteria J.', stars: 5, text: 'Desconto legal.', avatar: 'https://i.pravatar.cc/80?img=31' },
  { name: 'Renan K.', stars: 5, text: 'Oferta imperdível.', avatar: 'https://i.pravatar.cc/80?img=3' },
  { name: 'Simone L.', stars: 5, text: 'Compra segura.', avatar: 'https://i.pravatar.cc/80?img=5' },
  { name: 'Tomas M.', stars: 5, text: 'Pagamento facilitado.', avatar: 'https://i.pravatar.cc/80?img=8' },
  { name: 'Ubirajara N.', stars: 5, text: 'Recebi na hora.', avatar: 'https://i.pravatar.cc/80?img=11' },
  { name: 'Vitoria O.', stars: 5, text: 'Email chegou rápido.', avatar: 'https://i.pravatar.cc/80?img=9' },
  { name: 'Wesley P.', stars: 5, text: 'Acesso liberado.', avatar: 'https://i.pravatar.cc/80?img=13' },
  { name: 'Ximena Q.', stars: 5, text: 'Login funcionou.', avatar: 'https://i.pravatar.cc/80?img=16' },
  { name: 'Yuri R.', stars: 5, text: 'Plataforma boa.', avatar: 'https://i.pravatar.cc/80?img=18' },
  { name: 'Zuleica S.', stars: 5, text: 'Site confiável.', avatar: 'https://i.pravatar.cc/80?img=20' },
  { name: 'Adriano T.', stars: 5, text: 'Navegação fácil.', avatar: 'https://i.pravatar.cc/80?img=23' },
  { name: 'Brenda U.', stars: 5, text: 'Layout bonito.', avatar: 'https://i.pravatar.cc/80?img=25' },
  { name: 'Caio V.', stars: 5, text: 'Design limpo.', avatar: 'https://i.pravatar.cc/80?img=28' },
  { name: 'Diana W.', stars: 5, text: 'Informações claras.', avatar: 'https://i.pravatar.cc/80?img=29' },
  { name: 'Elias X.', stars: 5, text: 'Sem dúvidas.', avatar: 'https://i.pravatar.cc/80?img=33' },
  { name: 'Flavia Y.', stars: 5, text: 'Suporte atencioso.', avatar: 'https://i.pravatar.cc/80?img=35' },
  { name: 'Gilberto Z.', stars: 5, text: 'Resolveram meu problema.', avatar: 'https://i.pravatar.cc/80?img=38' },
  { name: 'Helena A.', stars: 5, text: 'Muito prestativos.', avatar: 'https://i.pravatar.cc/80?img=40' },
  { name: 'Ivan B.', stars: 5, text: 'Educados.', avatar: 'https://i.pravatar.cc/80?img=42' },
  { name: 'Julia C.', stars: 5, text: 'Simpáticos.', avatar: 'https://i.pravatar.cc/80?img=44' },
  { name: 'Kevin D.', stars: 5, text: 'Profissionais.', avatar: 'https://i.pravatar.cc/80?img=48' },
  { name: 'Livia E.', stars: 5, text: 'Competentes.', avatar: 'https://i.pravatar.cc/80?img=49' },
  { name: 'Mateus F.', stars: 5, text: 'Experiência ótima.', avatar: 'https://i.pravatar.cc/80?img=51' },
  { name: 'Nicole G.', stars: 5, text: 'Voltarei a comprar.', avatar: 'https://i.pravatar.cc/80?img=52' },
  { name: 'Orlando H.', stars: 5, text: 'Fidelizado.', avatar: 'https://i.pravatar.cc/80?img=54' },
  { name: 'Paloma I.', stars: 5, text: 'Cliente satisfeito.', avatar: 'https://i.pravatar.cc/80?img=55' },
  { name: 'Quirino J.', stars: 5, text: 'Indico.', avatar: 'https://i.pravatar.cc/80?img=58' },
  { name: 'Raquel K.', stars: 5, text: 'Assino embaixo.', avatar: 'https://i.pravatar.cc/80?img=59' }
];
// Utility functions
function fmt(v) {
  return 'R$ ' + v.toFixed(2).replace('.', ',');
}

function show(el, yes) {
  el.style.display = yes ? 'block' : 'none';
}

function getSelected() {
  return Object.keys(ADDONS).reduce((acc, key) => {
    const cb = document.getElementById(key);
    if (cb && cb.checked) acc.push(ADDONS[key]);
    return acc;
  }, []);
}

function isAddonChecked(addonId) {
  const key = Object.keys(ADDONS).find(k => ADDONS[k].id === addonId);
  if (!key) return false;
  const cb = document.getElementById(key);
  return cb ? cb.checked : false;
}

function validarEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function formatPct(from, to) {
  return Math.round((1 - (to / from)) * 100);
}

function starSVG(size = 14) {
  return `<svg viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true"><path fill="#fbbf24" d="M10 15l-5.878 3.09L5.5 11.545 1 7.91l6.061-.88L10 1l2.939 6.03L19 7.91l-4.5 3.636 1.378 6.545z"/></svg>`;
}

function maskPhone(v) {
  // Numero de fora do pais: comeca com '+'; fica '+' + digitos (ate 15, E.164), sem mascara BR.
  // docs/modules/pagamentos/changes/2026-11-21-whatsapp-internacional-no-checkout/spec.md
  if ((v || '').replace(/^\s+/, '').charAt(0) === '+') {
    return '+' + v.replace(/\D+/g, '').slice(0, 15);
  }
  const n = (v || '').replace(/\D+/g, '').slice(0, 12);
  if (n.length <= 10) {
    return n.replace(/(\d{0,2})(\d{0,4})(\d{0,4}).*/, function (_, a, b, c) {
      let out = '';
      if (a) out += '(' + a;
      // So fecha o DDD quando ha digito depois: com ') ' fixo o backspace apagava o
      // separador, a mascara o recolocava e o DDD nunca era apagado.
      // docs/modules/pagamentos/bugs/2026-11-21-mascara-de-telefone-do-checkout-impede-apagar-o-ddd.md
      if (b) out += ') ' + b;
      if (c) out += '-' + c;
      return out;
    });
  } else if (n.length === 11) {
    return n.replace(/(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  } else {
    return n.replace(/(\d{2})(\d{5})(\d{5}).*/, '($1) $2-$3');
  }
}

function isValidPhone(phone) {
  if (!phone) return false;
  const digits = phone.replace(/\D/g, '');
  if (phone.trim().charAt(0) === '+') {
    // DDI 55 segue a regra BR do backend (55 + DDD + 8 ou 9 digitos); outro DDI: 8 a 15
    // digitos sem 0 inicial. docs/modules/pagamentos/changes/2026-11-21-whatsapp-internacional-no-checkout/spec.md
    if (digits.indexOf('55') === 0) return digits.length === 12 || digits.length === 13;
    return digits.length >= 8 && digits.length <= 15 && digits.charAt(0) !== '0';
  }
  return digits.length >= 10 && digits.length <= 12;
}

function getCookie(name) {
  try {
    if (document && document.cookie) {
      let value = "; " + document.cookie;
      let parts = value.split("; " + name + "=");
      if (parts.length === 2) return parts.pop().split(";").shift();
    }
  } catch (error) {
    console.log(error);
    logError('utils.js', 'getCookie', error);
  }
  return undefined;
}

function logError(file, method, message) {
  var params = new URLSearchParams({
    file: file,
    method: method,
    message: String(message),
    user_agent: navigator.userAgent || '',
    platform: navigator.platform || '',
    screen: (screen.width || '') + 'x' + (screen.height || ''),
    page_url: window.location.href || '',
    project: 'emuladores.github.io'
  });
  fetch('https://digitalstoregames.pythonanywhere.com/logErr?' + params.toString());
}

function showSpinnerLoader() {
  const el = document.getElementById("spinner-loader");
  if (el) el.style.display = "flex";
}

function hideSpinnerLoader() {
  const el = document.getElementById("spinner-loader");
  if (el) el.style.display = "none";
}

function showSpinner() {
  const el = document.getElementById("spinner");
  if (el) el.style.display = "flex";
}

function hideSpinner() {
  const el = document.getElementById("spinner");
  if (el) el.style.display = "none";
}

function sleep(time) {
  return new Promise((resolve) => setTimeout(resolve, time));
}

function efetuarPagamento(storeid, email, telefone, sid, cupom = undefined) {
  try {
    createMLlink(storeid, email, telefone, sid, cupom);
  } catch (error) {
    try {
      logError('utils.js', 'efetuarPagamento', error);
    } catch (error) {
      console.log(error);
    }

    setTimeout(() => {
      efetuarPagamento(storeid, email, telefone, sid, cupom);
    }, 500);
  }
}

async function getCupomDiscount(cupom, productid = undefined) {
  var urlServico = 'https://digitalstoregames.pythonanywhere.com/cupom?cupom=' + encodeURIComponent(cupom.toUpperCase());
  if (productid) {
    urlServico += '&productid=' + productid;
  }
  const response = await fetch(urlServico);
  if (response.status == 200) {
    const data = await response.json();
    return (!!data) ? parseFloat(data) : 0.0;
  }

  return 0.0;
}

async function createMLlink(storeid, email, telefone, sid, cupom = undefined) {
  var urlServico = 'https://digitalstoregames.pythonanywhere.com/createMLlink?storeid=' + storeid;
  var fbp = getCookie('_fbp');
  var fbc = getCookie('_fbc');

  if (email) {
    urlServico += '&email=' + encodeURIComponent(email);
  }
  if (sid) {
    urlServico += '&sid=' + encodeURIComponent(sid);
  }
  if (telefone) {
    urlServico += '&telefone=' + encodeURIComponent(telefone);
  }
  if (fbp) {
    urlServico += '&fbp=' + encodeURIComponent(fbp);
  }
  if (fbc) {
    urlServico += '&fbc=' + fbc;
  }
  if (cupom) {
    urlServico += '&cupom=' + encodeURIComponent(cupom)
  }

  const response = await fetch(urlServico);
  const data = await response.text();
  const returnedUrl = data;

  if (!tryRedirect(returnedUrl)) {
    doLinkConfirmacao(returnedUrl);
  } else {
    //hideSpinner();
    console.log("redirect failed");
  }
}

async function createMLlink_v2(storeid, email, telefone, sid, cupom = undefined) {
  var urlServico = 'https://digitalstoregames.pythonanywhere.com/createMLlink_v2?storeid=' + storeid;
  var fbp = getCookie('_fbp');
  var fbc = getCookie('_fbc');

  if (email) {
    urlServico += '&email=' + encodeURIComponent(email);
  }
  if (sid) {
    urlServico += '&sids=' + encodeURIComponent(sid);
  }
  if (telefone) {
    urlServico += '&telefone=' + encodeURIComponent(telefone);
  }
  if (fbp) {
    urlServico += '&fbp=' + encodeURIComponent(fbp);
  }
  if (fbc) {
    urlServico += '&fbc=' + fbc;
  }
  if (cupom) {
    urlServico += '&cupom=' + encodeURIComponent(cupom)
  }

  const response = await fetch(urlServico);
  const data = await response.text();

  // Check for JSON response (error or success object)
  if (data.trim().startsWith('{')) {
    try {
      const json = JSON.parse(data);
      if (json.error) {
        if (typeof medirEtapa === 'function') medirEtapa('checkout_erro', 'mp servidor: ' + json.error);
        alert('Erro ao processar pagamento: ' + json.error);
        console.error('Payment API Error:', json);
        return;
      }
      if (json.checkout_url) {
        const returnedUrl = json.checkout_url;
        if (typeof medirEtapa === 'function') medirEtapa('checkout_indo_ao_mp');
        if (!tryRedirect(returnedUrl)) {
          doLinkConfirmacao(returnedUrl);
        } else {
          console.log("redirect success");
        }
        return;
      }
    } catch (e) {
      // Not valid JSON, proceed as URL string fallback
      console.warn('Failed to parse JSON response, treating as URL string', e);
    }
  }

  // Fallback for plain text URL response
  const returnedUrl = data;
  if (typeof medirEtapa === 'function') medirEtapa('checkout_indo_ao_mp');

  if (!tryRedirect(returnedUrl)) {
    doLinkConfirmacao(returnedUrl);
  } else {
    console.log("redirect failed");
  }
}

async function fetchBumpOrders() {
  const bumpStack = document.querySelector('.bump-stack');
  if (!bumpStack) return;

  await ensureMainPackageIdFromStore();

  // Show loader inside bump-stack or just ensure we don't show empty content
  // We'll use a simple indicator or just render when ready
  // For now let's show a small spinner in bump-stack if possible, or just wait.
  // The user asked: "when call the service show a loader icon until the information appears"

  bumpStack.innerHTML = '<div style="padding: 20px; text-align: center;"><div style="display: inline-block; width: 30px; height: 30px; border: 3px solid #f3f3f3; border-top: 3px solid #5271ff; border-radius: 50%; animation: spin 1s linear infinite;"></div><p style="margin-top:10px; font-size:0.9rem; color:#666;">Carregando ofertas...</p></div>';

  try {
    const response = await fetch(`https://digitalstoregames.pythonanywhere.com/store/${STOREID}/packages/extra`);
    if (!response.ok) throw new Error('Failed to fetch bumps');
    const data = await response.json();

    // Clear ADDONS
    ADDONS = {};

    // Populate ADDONS
    // API returns: [{ id, package_id, package_price, package_title, price, relprice, title, description, image, ... }, ...]
    data.forEach(item => {
      // Create a unique key for the checkbox
      const key = `bump_${item.id}_check`;

      const getValidText = (...args) => {
        const val = args.find(v => v && String(v).trim().toLowerCase() !== 'null');
        return val || '';
      };
      const name = getValidText(item.title, item.package_title, item.name) || 'Pacote adicional';
      const price = Number(item.price ?? item.package_price ?? 0);
      const originalPrice = Number(item.relprice ?? item.original_price ?? 0);
      const description =
        normalizeBumpDescription(item.description) ||
        normalizeBumpDescription(item.prd_content) ||
        normalizeBumpDescription(item.package_description) ||
        BUMP_DESCRIPTION_FALLBACK[item.package_id] ||
        '';
      const image = item.image || item.package_image || '';

      ADDONS[key] = {
        id: item.id, // internal id
        package_id: item.package_id, // needed for payment
        name,
        original_price: originalPrice,
        price,
        description,
        image,
        economy: originalPrice - price
      };
    });

    renderBumpItems();
    renderSummary();

  } catch (e) {
    console.error('Error fetching bump orders:', e);
    bumpStack.innerHTML = ''; // Hide loader if error
  }
}

function renderBumpItems() {
  const bumpStack = document.querySelector('.bump-stack');
  if (!bumpStack) return;

  bumpStack.innerHTML = ''; // Clear loader

  Object.keys(ADDONS).forEach(key => {
    const item = ADDONS[key];
    const boxId = key.replace('_check', '');

    // Calculate badge percentage if possible
    let badgeText = '';
    if (item.original_price > 0 && item.price < item.original_price) {
      const pct = Math.round((1 - (item.price / item.original_price)) * 100);
      badgeText = `-${pct}%`;
    }

    const html = `
      <div class="bump" id="${boxId}">
        <div class="bump-head">
          <div class="bump-title">${item.name}</div>
          ${badgeText ? `<span class="bump-badge">${badgeText}</span>` : ''}
        </div>
        <div class="bump-body">
          <div class="bump-hero">
            ${item.original_price > 0 ? `<span class="bump-strike">de ${fmt(item.original_price)}</span>` : ''}
            por <span class="bump-price">${fmt(item.price)}</span>
            ${item.economy > 0 ? `<span class="bump-economy">(Economia ${fmt(item.economy)})</span>` : ''}
          </div>
          <div class="bump-main">
            <span class="bump-pointer" aria-hidden="true">➜</span>
            <input type="checkbox" id="${key}" onclick="updateAll()" aria-label="Adicionar ${item.name}">
            ${item.image ? `<img class="bump-thumb clickable" data-target="${key}" src="${item.image}" alt="${item.name}" loading="lazy">` : ''}
            <div>
              <div class="bump-sub">${item.description || ''}</div>
              <div class="bump-note">Pacote extra opcional. Será adicionado ao seu pedido.</div>
            </div>
          </div>
        </div>
      </div>
    `;

    bumpStack.insertAdjacentHTML('beforeend', html);
  });
}

function tryRedirect(url) {
  try {
    window.location.href = url;
    return true;
  } catch (e) {
    console.log("window.location.href failed, trying window.location.assign", e);
    try {
      window.location.assign(url);
      return true;
    } catch (e) {
      console.log("window.location.assign failed, trying window.location.replace", e);
      try {
        window.location.replace(url);
        return true;
      } catch (e) {
        console.log("window.location.replace failed, trying window.open", e);
        try {
          var newTab = window.open(url, '_blank');
          if (!newTab || newTab.closed || typeof newTab.closed == 'undefined') {
            throw new Error("Pop-up blocked");
          }
          return true;
        } catch (e) {
          console.log("window.open failed, trying form submission", e);
          try {
            // Create and submit a form dynamically
            var form = document.createElement('form');
            form.method = 'GET';
            form.action = url;
            document.body.appendChild(form);
            form.submit();
            return true;
          } catch (e) {
            console.log("Form submission failed", e);
            try {
              var fallbackLink = document.createElement('a');
              fallbackLink.href = url;
              fallbackLink.target = 'blank';
              fallbackLink.style.display = 'none'; // Hide the link
              document.body.appendChild(fallbackLink);
              // Programmatically click the link
              fallbackLink.click();
              return true;
            } catch (e) {
              console.log("Click link failed", e);
            }
            return false;
          }
        }
      }
    }
  }
}

function doLinkConfirmacao(url) {
  const innerSpinner = document.getElementById("inner_spinner");
  if (innerSpinner) innerSpinner.style.display = "none";

  const linkConfirmacao = document.getElementById("linkConfirmacao");
  if (linkConfirmacao) {
    linkConfirmacao.innerHTML = '<a href="' + url + '" class="w-full button hover:opacity-75 next-button font-bold p-4 text-white text-base rounded text-center uppercase" style="background-color: #5271ff;">Confirmar</a>';
    linkConfirmacao.style.display = "block";
  }
}

function savelead(storeid, status = undefined, email = undefined, telefone = undefined) {
  var fbp = getCookie('_fbp');
  var fbc = getCookie('_fbc');

  try {
    var urlServico = 'https://digitalstoregames.pythonanywhere.com/savelead?storeid=' + storeid;

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(email)) {
        urlServico += '&email=' + encodeURIComponent(email);
      }
    }
    if (telefone && isValidPhone(telefone)) {
      urlServico += '&phone=' + encodeURIComponent(telefone);
    }
    if (fbp) {
      urlServico += '&fbp=' + encodeURIComponent(fbp);
    }
    if (fbc) {
      urlServico += '&fbc=' + fbc;
    }
    if (status) {
      urlServico += '&status=' + status;
    }

    fetch(urlServico);
  } catch (error) {
    console.log(error);
    logError('utils.js', 'createCustomer', error);
  }
}

function fbPixelRequest(event, productid) {
  var storeid = (typeof STOREID !== 'undefined') ? STOREID : '';
  var urlServico = 'https://digitalstoregames.pythonanywhere.com/fbPixel?event=' + encodeURIComponent(event) + '&productid=' + encodeURIComponent(productid) + '&storeid=' + storeid;
  var fbp = getCookie('_fbp');
  var fbc = getCookie('_fbc');

  if (fbc) {
    urlServico += '&fbc=' + fbc;
    if (fbp) {
      urlServico += '&fbp=' + encodeURIComponent(fbp);
    }
    fetch(urlServico);
  }
}
// Order summary and cart management
function renderSummary() {
  const body = document.getElementById('summaryBody');
  const summary = document.getElementById('summary');
  const banner = document.getElementById('savingsBanner');
  const selected = getSelected();

  show(summary, true);
  show(banner, true);

  body.innerHTML = '';
  const tr0 = document.createElement('tr');

  // Calculate Base Price with Discount
  let basePrice = BASE.price;
  if (currentCouponDiscount > 0) {
    basePrice = basePrice * (1 - currentCouponDiscount / 100);
  }

  // Calculate Economy for Base (Original - New Price)
  let baseEconomy = BASE.original_price - basePrice;

  tr0.innerHTML = `<td>
      ${BASE.name}
      ${currentCouponDiscount > 0 ? `<span class="badge-discount" style="background:#22c55e; color:white; padding:2px 6px; border-radius:4px; font-size:10px; margin-left:5px;">-${currentCouponDiscount}% OFF</span>` : ''}
      <div class="summary-small">
        <span class="summary-strike">de ${fmt(BASE.original_price)}</span>
        → por <span class="summary-price">${fmt(basePrice)}</span>
        <span class="economy">• Economia ${fmt(baseEconomy)}</span>
      </div>
    </td>
    <td style="text-align:right">${fmt(basePrice)}</td>`;
  body.appendChild(tr0);

  let total = basePrice;
  let totalEconomy = baseEconomy;

  getSelected().forEach(a => {
    // Calculate Addon Price with Discount
    let addonPrice = a.price;
    if (currentCouponDiscount > 0) {
      addonPrice = addonPrice * (1 - currentCouponDiscount / 100);
    }
    let addonEconomy = a.original_price - addonPrice;

    total += addonPrice;
    totalEconomy += addonEconomy;

    const tr = document.createElement('tr');
    tr.innerHTML = `<td>
        ${a.name}
        ${currentCouponDiscount > 0 ? `<span class="badge-discount" style="background:#22c55e; color:white; padding:2px 6px; border-radius:4px; font-size:10px; margin-left:5px;">-${currentCouponDiscount}%</span>` : ''}
        <div class="summary-small">
          <span class="summary-strike">de ${fmt(a.original_price)}</span>
          → por <span class="summary-price">${fmt(addonPrice)}</span>
          <span class="economy">• Economia ${fmt(addonEconomy)}</span>
        </div>
      </td>
      <td style="text-align:right">${fmt(addonPrice)}</td>`;
    body.appendChild(tr);
  });

  document.getElementById('totalVlr').textContent = fmt(total);
  document.getElementById('totalEconomy').textContent = `(Economia ${fmt(totalEconomy)})`;
  show(banner, true);
  document.getElementById('savingsValue') && (document.getElementById('savingsValue').textContent = fmt(totalEconomy));

  updateBumpVisuals();
}

// Coupon Logic
//
// `appliedCouponCode` e o cupom que a TELA esta mostrando. Ele existe porque a tela
// descontava pelo cupom APLICADO enquanto o pagamento mandava o texto que estivesse no
// campo na hora de pagar: editar (ou apagar) o campo depois de clicar em Aplicar deixava
// a tela com desconto e a cobranca sem ele. Os dois numeros saem daqui agora.
// Doc: docs/modules/pagamentos/bugs/2026-09-11-cupom-editado-apos-aplicar.md
let currentCouponDiscount = 0;
let appliedCouponCode = '';

async function applyCoupon() {
  const input = document.getElementById('cupom');
  const code = (input && input.value || '').trim();
  const btn = document.querySelector('.btn-apply');

  if (!code) {
    // Campo vazio = nenhum cupom, na tela E na cobranca.
    currentCouponDiscount = 0;
    appliedCouponCode = '';
    renderSummary();
    return;
  }

  if (btn) {
    btn.textContent = 'Verificando...';
    btn.disabled = true;
  }

  try {
    const discount = await getCupomDiscount(code);

    if (discount > 0) {
      currentCouponDiscount = discount * 100;
      appliedCouponCode = code;
      // Show success feedback
      if (btn) {
        btn.textContent = 'Aplicado!';
        btn.style.backgroundColor = '#22c55e';
        setTimeout(() => {
          btn.textContent = 'Aplicar';
          btn.style.backgroundColor = '';
          btn.disabled = false;
        }, 2000);
      }
      renderSummary();
    } else {
      currentCouponDiscount = 0;
      appliedCouponCode = '';
      // Show error feedback
      if (btn) {
        btn.textContent = 'Inválido';
        btn.style.backgroundColor = '#ef4444';
        setTimeout(() => {
          btn.textContent = 'Aplicar';
          btn.style.backgroundColor = '';
          btn.disabled = false;
        }, 2000);
      }
      renderSummary(); // Reset if previously valid
    }
  } catch (e) {
    // Falhou a consulta: a tela volta para o preco cheio em vez de mostrar um desconto
    // que a cobranca nao teria.
    console.error(e);
    currentCouponDiscount = 0;
    appliedCouponCode = '';
    renderSummary();
    if (btn) {
      btn.textContent = 'Erro';
      btn.disabled = false;
    }
  }
}

// O cupom que vale na hora de cobrar: sempre o que a TELA esta mostrando.
// Digitou e nao clicou em Aplicar -> valida agora, e a tela passa a mostrar o desconto
// ANTES de cobrar. Editou depois de aplicar -> revalida o texto novo. Nos dois casos o
// que o cliente ve e o que vai ser cobrado.
async function cupomParaCobranca() {
  const el = document.getElementById('cupom');
  const code = (el && el.value || '').trim();
  if (code !== appliedCouponCode) await applyCoupon();
  return appliedCouponCode;
}

// Add Click Handler for Coupon Button
// Static ADDONS definition for index.html (non-dynamic pages)
const STATIC_ADDONS = {
  bumpXbox360_check: {
    id: 'xbox360',
    name: 'Plataforma Xbox 360 (+3.000 jogos)',
    original_price: 48.00,
    price: 30.00,
    economy: 18.00
  },
  bumpXboxClassico_check: {
    id: 'xbox_classic',
    name: 'Plataforma Xbox Clássico',
    original_price: 67.00,
    price: 20.00,
    economy: 47.00
  },
  bumpSwitch_check: {
    id: 'switch',
    name: 'Plataforma Nintendo Switch',
    original_price: 75.00,
    price: 30.00,
    economy: 45.00
  },
  bumpSaturn_check: {
    id: 'saturn',
    name: 'Plataforma Sega Saturn',
    original_price: 25.00,
    price: 10.00,
    economy: 15.00
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const btnApply = document.querySelector('.btn-apply');
  if (btnApply) {
    btnApply.addEventListener('click', applyCoupon);
  }
  // Only fetch dynamic bumps on pages that opt in (e.g. index2.html)
  if (document.body.dataset.dynamicBumps === 'true') {
    fetchBumpOrders();
  } else {
    // Populate ADDONS from static definitions for static pages (e.g. index.html)
    ADDONS = Object.assign({}, STATIC_ADDONS);
    renderSummary();
  }
});

function updateBumpVisuals() {
  Object.keys(ADDONS).forEach(key => {
    const cb = document.getElementById(key);
    // Assumes box ID is the checkbox ID without '_check' suffix
    const boxId = key.replace('_check', '');
    const box = document.getElementById(boxId);
    if (cb && box) {
      if (cb.checked) {
        box.classList.add('selected');
      } else {
        box.classList.remove('selected');
      }
    }
  });
}

function updateAll() {
  renderSummary();
}

// Click handler for clickable elements
document.addEventListener('click', (e) => {
  const el = e.target;
  if (el.classList.contains('clickable') && el.dataset.target) {
    const cb = document.getElementById(el.dataset.target);
    if (cb) {
      cb.checked = !cb.checked;
      renderSummary();
    }
  }
});
// Checkout and payment handling
const emailEl = document.getElementById('email');
const emailErr = document.getElementById('emailErr');

async function pagar_v2() {
  const btn = document.getElementById('payBtn');
  const emailEl = document.getElementById('email');
  const emailErr = document.getElementById('emailErr');
  const email = emailEl.value.trim();

  if (!validarEmail(email)) {
    if (typeof medirEtapa === 'function') medirEtapa('checkout_recusado', 'email');
    if (emailErr) {
      emailErr.style.display = 'block';
      emailErr.setAttribute('aria-hidden', 'false');
    }
    emailEl.classList.add('is-invalid');
    emailEl.focus();
    return;
  }

  const celEl = document.getElementById('cel');
  const celErr = document.getElementById('celErr');
  const cel = (celEl && celEl.value || '').trim();

  if (celErr) celErr.style.display = 'none';
  if (celEl) celEl.classList.remove('is-invalid');

  if (cel && typeof isValidPhone === 'function' && !isValidPhone(cel)) {
    if (typeof medirEtapa === 'function') medirEtapa('checkout_recusado', 'telefone');
    if (celErr) {
      celErr.style.display = 'block';
      celErr.setAttribute('aria-hidden', 'false');
    }
    if (celEl) {
      celEl.classList.add('is-invalid');
      celEl.focus();
    }
    return;
  }

  // Collect selected package IDs
  await ensureMainPackageIdFromStore();
  const cupom = await cupomParaCobranca();

  let sidParts = [getMainPackageId()];
  const selected = getSelected();
  // selected returns array   of ADDONS objects, each has .package_id
  selected.forEach(item => {
    const pid = item.package_id ?? item.id;
    if (pid != null) {
      sidParts.push(pid);
    }
  });

  const sid = sidParts.join(',');

  if (btn) btn.disabled = true;
  showSpinnerLoader();

  try {
    await createMLlink_v2(STOREID, email, cel, sid, cupom);
  } catch (e) {
    console.error('Erro ao iniciar pagamento V2:', e);
    if (typeof medirEtapa === 'function') medirEtapa('checkout_erro', 'mp rede: ' + String(e && e.message || e));
    alert('Erro ao iniciar pagamento: ' + e.message);
  } finally {
    if (btn) btn.disabled = false;
    hideSpinnerLoader();
  }
}
// Testimonials display and rotation
function renderTestimonials(list) {
  const el = document.getElementById('tlist');
  if (!el) return;
  el.innerHTML = '';

  const colors = ['#eab308', '#22c55e', '#3b82f6', '#f97316', '#a855f7', '#ec4899'];

  list.forEach(t => {
    const item = document.createElement('div');
    item.className = 't-item';

    const initial = t.name.charAt(0).toUpperCase();
    const colorIndex = t.name.charCodeAt(0) % colors.length;
    const bgColor = colors[colorIndex];

    // Random time ago for realism
    const times = ['há 2 dias', 'há 1 semana', 'há 3 semanas', 'há 1 mês', 'há 2 meses'];
    const timeAgo = times[Math.floor(Math.random() * times.length)];

    item.innerHTML = `
      <div class="t-head-row">
        <div class="t-initial" style="background-color: ${bgColor}">${initial}</div>
        <div class="t-meta">
          <div class="t-name">${t.name}</div>
          <div class="t-time">${timeAgo}</div>
        </div>
      </div>
      <div class="t-rating-block">
        <div class="t-stars" aria-label="${t.stars} de 5 estrelas">
          ${Array.from({ length: t.stars }).map(() => starSVG()).join('')}
        </div>
        <svg class="t-verified" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" /></svg>
      </div>
      <div class="t-comment">${t.text}</div>
    `;
    el.appendChild(item);
  });
}

function startRotation() {
  const chunk = 3;
  let idx = 0;
  const show = () => {
    let slice = TESTIMONIALS.slice(idx, idx + chunk);
    if (slice.length < chunk) {
      slice = slice.concat(TESTIMONIALS.slice(0, chunk - slice.length));
    }
    renderTestimonials(slice);
    idx = (idx + chunk) % TESTIMONIALS.length;
  };
  show();
  setInterval(show, 8000);
}
// Modal and gallery functionality
(function () {
  const modal = document.getElementById('modal');
  const gallery = document.getElementById('gallery');
  const modalTitle = document.getElementById('modalTitle');

  if (modal) {
    document.querySelectorAll('.gallery').forEach(el => {
      el.addEventListener('click', () => {
        const key = el.dataset.gallery;
        const items = GALLERIES[key] || [];
        modalTitle.textContent = key === 'xbox' ? 'Mais jogados no Xbox 360' : 'Favoritos no Switch';
        gallery.innerHTML = items.map(src => `<img src="${src}" alt="">`).join('');
        modal.style.display = 'flex';
      });
    });

    document.getElementById('closeModal').addEventListener('click', () => modal.style.display = 'none');
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.style.display = 'none';
    });
  }
})();
// Form validation and input handling
(function () {
  const form = document.getElementById('checkoutForm');
  const email = document.getElementById('email');
  const emailErr = document.getElementById('emailErr');
  const cel = document.getElementById('cel');

  // Load cached form data
  try {
    const cache = JSON.parse(localStorage.getItem('checkout_cache') || '{}');
    if (cache.email) email.value = cache.email;
    if (cache.cel) cel.value = cache.cel;
  } catch (_) { }

  const setErr = (el, errEl, isBad, msg) => {
    if (!errEl) return;
    el.classList.toggle('is-invalid', !!isBad);
    errEl.textContent = msg || errEl.textContent;
    errEl.setAttribute('aria-hidden', isBad ? 'false' : 'true');
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  // Email validation on blur
  email.addEventListener('blur', () => {
    const ok = isEmail(email.value.trim());
    setErr(email, emailErr, !ok, 'E-mail inválido. Ex.: nome@site.com');
    if (ok) {
      savelead(STOREID, 'Lead', email.value.trim(), cel.value.trim());
    }
  });

  // Cache form data on input
  [email, cel].forEach(el => el.addEventListener('input', () => {
    try {
      localStorage.setItem('checkout_cache', JSON.stringify({
        email: email.value.trim(),
        cel: cel.value.trim()
      }));
    } catch (_) { }
  }));

  // Phone mask
  // Backspace que pega so um separador ('(', ')', ' ', '-') apaga o digito anterior,
  // senao a mascara recoloca o separador e o campo trava. O cursor volta para depois do
  // mesmo numero de digitos que tinha antes dele.
  // docs/modules/pagamentos/bugs/2026-11-21-mascara-de-telefone-do-checkout-impede-apagar-o-ddd.md
  let celPrev = cel.value;
  cel.addEventListener('focus', () => { celPrev = cel.value; });
  cel.addEventListener('input', (e) => {
    const digitsOf = (s) => (s || '').replace(/\D+/g, '');
    let raw = cel.value;
    let pos = cel.selectionStart;
    if (pos == null) pos = raw.length;
    if (e && e.inputType === 'deleteContentBackward' &&
        raw.length < celPrev.length && digitsOf(raw) === digitsOf(celPrev)) {
      let i = pos - 1;
      while (i >= 0 && !/\d/.test(raw[i])) i--;
      if (i >= 0) {
        raw = raw.slice(0, i) + raw.slice(i + 1);
        pos = i;
      }
    }
    const digitsBefore = digitsOf(raw.slice(0, pos)).length;
    cel.value = maskPhone(raw);
    celPrev = cel.value;
    let caret = cel.value.length;
    if (digitsBefore === 0) {
      // Com o '+' antes do cursor, o cursor fica depois dele: em 0, o proximo digito
      // entraria antes do '+' e o numero voltaria ao modo BR.
      caret = (pos > 0 && cel.value.charAt(0) === '+') ? 1 : 0;
    } else {
      let seen = 0;
      for (let k = 0; k < cel.value.length; k++) {
        if (/\d/.test(cel.value[k]) && ++seen === digitsBefore) { caret = k + 1; break; }
      }
    }
    try {
      cel.setSelectionRange(caret, caret);
    } catch (_) { }
  });

  // Phone validation on blur
  cel.addEventListener('blur', () => {
    const val = cel.value.trim();
    if (val && isValidPhone(val)) {
      savelead(STOREID, 'Lead', email.value.trim(), val);
    }
  });

  // Keyboard navigation
  email.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      cel.focus();
    }
  });

  cel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const btn = document.getElementById('payBtn');
      btn && btn.click();
    }
  });

  if (emailErr) emailErr.setAttribute('aria-hidden', 'true');
})();
// FAQ accordion functionality
(function () {
  const faq = document.getElementById('checkoutFAQ');

  if (faq) {
    faq.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }
})();

// Initialize discount badges and run startup functions
(function () {
  const bx = document.getElementById('bxBadge');
  if (bx) bx.textContent = `-${formatPct(48, 30)}%`;

  const cl = document.getElementById('clBadge');
  if (cl) cl.textContent = `-${formatPct(67, 20)}%`;

  const sw = document.getElementById('swBadge');
  if (sw) sw.textContent = `-${formatPct(75, 30)}%`;

  const sat = document.getElementById('satBadge');
  if (sat) sat.textContent = `-${formatPct(20, 10)}%`;
})();

// Initialize the page
renderSummary();
hydrateBasePriceFromStore();
startRotation();
savelead(STOREID, 'AddToCart');

// getCurrentSids e o unico simbolo de pagamento que fica AQUI: ele depende do
// catalogo desta loja (ADDONS/MAIN_PACKAGE_ID). PIX, cartao e a validacao de e-mail
// vivem em shared/payment.js -- este bundle tinha uma copia velha deles, e as
// declaracoes `let` repetidas faziam o payment.js inteiro morrer com SyntaxError.
// Doc: docs/modules/pagamentos/bugs/2026-09-11-payment-js-nao-carrega-no-52emul.md
function getCurrentSids() {
  const selected = getSelected();
  const parts = [getMainPackageId()];
  selected.forEach(item => {
    const pid = item.package_id ?? item.id;
    if (pid != null) parts.push(pid);
  });
  return parts.join(',');
}
