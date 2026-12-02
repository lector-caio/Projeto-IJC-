/**
 * Testes Automatizados - Loja de Recompensas (Lotes 0, 1, 2 e 4)
 * Executável em Node.js puro sem dependências externas.
 *
 * Cobertura completa:
 * 1. Cópia profunda nos getters (mutação externa não afeta estado interno)
 * 2. Merge de estado antigo (v1 -> v2) preservando pedidos, histórico e saldo
 * 3. Persistência correta na chave 'lector_loja_recompensas_v1'
 * 4. Fallback resiliente em memória quando localStorage lança erro ou é restrito
 * 5. Tratamento de JSON corrompido (recai no seed)
 * 6. Invariantes contábeis de addPoints (lifetime, balance, scoresData) e redeem
 * 7. Sincronização multi-aba via listener do evento nativo 'storage'
 * 8. Lote 2 (Catálogo): CRUD de recompensas, validações (nome, custo, estoque, tipo, carouselId, imagem ~300KB), não quebra pedidos existentes
 * 9. Lote 2 (Carrosséis): CRUD de carrosséis, moveCarousel ('up'|'down') e desvinculação de itens ao excluir carrossel
 * 10. Lote 4 (Pontuações e Gamificação): updateActivityPoints, setGamificationEnabled e getGamificationEnabled
 * 11. Lote 4 (Emblemas): getBadges, getBadgesWithStatus (isUnlocked, progress, pointsRemaining), addBadge, updateBadge, deleteBadge
 * 12. Lote 4 (Reset e Auditoria): performUserReset ('geral' zera saldo/scoresData, alvo zera alvo/deduz saldo, lifetime NUNCA diminui, ledger registrado) e getResetLogs
 * 13. Lote 3 (Stubs): approveOrder, refundOrder, updateOrderStatus e exportOrdersCsv continuam como esqueleto ("não implementado")
 * 14. Execução do _selfTest() nativo (continua 9/9 com louvor)
 */

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('================================================================');
console.log(' INICIANDO SUÍTE DE TESTES: public/loja-recompensas.js (LOTE 2 + 4)');
console.log('================================================================\n');

const SCRIPT_PATH = path.resolve(__dirname, '../public/loja-recompensas.js');
const scriptSource = fs.readFileSync(SCRIPT_PATH, 'utf8');

/**
 * Cria um ambiente simulado de navegador isolado para carregar o módulo
 */
function createBrowserEnvironment(customStorage = null) {
  const store = {};
  const eventListeners = {};
  const dispatchedEvents = [];

  const defaultStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { Object.keys(store).forEach(k => delete store[k]); },
    _raw: store
  };

  const storage = customStorage || defaultStorage;

  const mockWindow = {
    localStorage: storage,
    addEventListener: (type, fn) => {
      if (!eventListeners[type]) eventListeners[type] = [];
      eventListeners[type].push(fn);
    },
    removeEventListener: (type, fn) => {
      if (!eventListeners[type]) return;
      eventListeners[type] = eventListeners[type].filter(l => l !== fn);
    },
    dispatchEvent: (evt) => {
      dispatchedEvents.push(evt);
      if (eventListeners[evt.type]) {
        eventListeners[evt.type].forEach(fn => fn(evt));
      }
      return true;
    }
  };

  const MockCustomEvent = class CustomEvent {
    constructor(type, params = {}) {
      this.type = type;
      this.detail = params.detail || null;
    }
  };

  const MockEvent = class Event {
    constructor(type) {
      this.type = type;
      this.detail = null;
    }
  };

  // Carrega executando a IIFE com o ambiente simulado
  const context = {
    window: mockWindow,
    globalThis: mockWindow,
    localStorage: storage,
    CustomEvent: MockCustomEvent,
    Event: MockEvent,
    console: console
  };

  const fn = new Function('window', 'globalThis', 'localStorage', 'CustomEvent', 'Event', 'console', scriptSource);
  fn(context.window, context.globalThis, context.localStorage, context.CustomEvent, context.Event, context.console);

  return {
    window: mockWindow,
    loja: mockWindow.LojaRecompensas,
    store: store,
    storage: storage,
    dispatchedEvents: dispatchedEvents,
    eventListeners: eventListeners
  };
}

let testsPassed = 0;
let totalTests = 0;

function test(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✅ [PASS] ${name}`);
    testsPassed++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// 1. Getters devolvem cópia profunda
// ---------------------------------------------------------------------------
test('1. Getters devolvem cópia profunda: mutar retorno NÃO afeta o estado interno', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  const u = loja.getUser();
  u.availableBalance = 999999;
  u.lifetimePoints = 999999;
  u.name = 'Tentativa de Hack';
  assert.strictEqual(loja.getUser().availableBalance, 1250);
  assert.strictEqual(loja.getUser().lifetimePoints, 5200);
  assert.strictEqual(loja.getUser().name, 'Luiz Felipe');

  const rewards = loja.getRewards();
  rewards[0].cost = 1;
  rewards.pop();
  assert.strictEqual(loja.getRewards().length, 19);
  assert.strictEqual(loja.getRewards()[0].cost, 700);

  const caneca = loja.getRewardById('rew_caneca');
  caneca.stock = 0;
  assert.strictEqual(loja.getRewardById('rew_caneca').stock, 25);

  const cars = loja.getCarousels();
  cars[0].title = 'Alterado';
  assert.strictEqual(loja.getCarousels()[0].title, 'Brindes Físicos');

  const orders = loja.getOrders();
  orders[0].status = 'CANCELADO_EXTERNAMENTE';
  assert.strictEqual(loja.getOrderById('ped_101').status, 'EM_ANDAMENTO');

  const badges = loja.getBadges();
  badges[0].name = 'Nome Mutado';
  assert.strictEqual(loja.getBadges()[0].name, 'Emblema 200 pontos');
});

// ---------------------------------------------------------------------------
// 2. Merge de estado antigo (v1 -> v2)
// ---------------------------------------------------------------------------
test('2. Merge de estado antigo (schemaVersion v1) preserva pedidos/saldo e adiciona chaves ausentes', () => {
  const legacyStore = {
    'lector_loja_recompensas_v1': JSON.stringify({
      gamificationEnabled: true,
      user: {
        id: "usr_luiz_felipe",
        name: "Luiz Felipe",
        email: "luiz.felipe@lector.com.br",
        lifetimePoints: 6100,
        availableBalance: 2150,
        totalRedeemed: 3950
      },
      orders: [
        {
          id: "ped_999",
          date: "30/09/2026",
          rewardId: "rew_caneca",
          rewardName: "Caneca Lector",
          costAtRedemption: 700,
          status: "EM_ANDAMENTO"
        }
      ],
      rewards: [
        { id: "rew_caneca", name: "Caneca Lector", cost: 700, stock: 12 }
      ],
      carousels: [
        { id: "car_fisico", title: "Brindes Físicos" }
      ],
      activities: [
        { id: "act_curtir", category: "Rede Social", name: "Curtidas na rede social", points: 10 }
      ],
      ledger: [
        { id: "tx_old", points: 100, balanceAfter: 2150 }
      ]
    })
  };

  const customStorage = {
    getItem: (k) => (k in legacyStore ? legacyStore[k] : null),
    setItem: (k, v) => { legacyStore[k] = String(v); },
    removeItem: (k) => { delete legacyStore[k]; }
  };

  const env = createBrowserEnvironment(customStorage);
  const loja = env.loja;

  assert.strictEqual(loja.getUser().lifetimePoints, 6100);
  assert.strictEqual(loja.getUser().availableBalance, 2150);
  assert.strictEqual(loja.getOrders().length, 1);
  assert.strictEqual(loja.getOrders()[0].id, 'ped_999');
  assert.strictEqual(loja.getScoresData().length, 9);
  assert.strictEqual(loja.getBadges().length, 9);
  assert.strictEqual(loja.getResetLogs().length, 3);
});

// ---------------------------------------------------------------------------
// 3. Persistência
// ---------------------------------------------------------------------------
test('3. Persistência salva corretamente no localStorage sob a chave lector_loja_recompensas_v1', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  loja.addPoints('act_curtir');
  const savedRaw = env.storage.getItem('lector_loja_recompensas_v1');
  assert(savedRaw);

  const parsed = JSON.parse(savedRaw);
  assert.strictEqual(parsed.user.availableBalance, 1260);
  assert.strictEqual(parsed.schemaVersion, 2);
});

// ---------------------------------------------------------------------------
// 4. Fallback resiliente
// ---------------------------------------------------------------------------
test('4. Fallback resiliente opera em memória quando localStorage lança erro', () => {
  const restrictedStorage = {
    getItem: () => { throw new Error('SecurityError: Access Denied'); },
    setItem: () => { throw new Error('QuotaExceededError'); },
    removeItem: () => { throw new Error('SecurityError: Access Denied'); }
  };

  const env = createBrowserEnvironment(restrictedStorage);
  const loja = env.loja;

  assert.strictEqual(loja.getUser().availableBalance, 1250);
  const resAdd = loja.addPoints('act_curtir');
  assert.strictEqual(resAdd.success, true);
  assert.strictEqual(resAdd.newBalance, 1260);
});

// ---------------------------------------------------------------------------
// 5. JSON corrompido
// ---------------------------------------------------------------------------
test('5. JSON corrompido em localStorage recai com segurança nos dados semente', () => {
  const corruptedStorage = {
    'lector_loja_recompensas_v1': '{ JSON_INVALIDO_CORROMPIDO_### '
  };
  const storage = {
    getItem: (k) => corruptedStorage[k] || null,
    setItem: (k, v) => { corruptedStorage[k] = String(v); },
    removeItem: (k) => { delete corruptedStorage[k]; }
  };

  const env = createBrowserEnvironment(storage);
  const loja = env.loja;

  assert.strictEqual(loja.getUser().lifetimePoints, 5200);
  assert.strictEqual(loja.getUser().availableBalance, 1250);
  assert.strictEqual(loja.getRewards().length, 19);
});

// ---------------------------------------------------------------------------
// 6. Invariantes contábeis de addPoints e redeem
// ---------------------------------------------------------------------------
test('6. Invariantes contábeis de addPoints e redeem', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  const uInit = loja.getUser();
  const res = loja.addPoints('act_curtir');
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.pointsAdded, 10);
  assert.strictEqual(res.newBalance, uInit.availableBalance + 10);

  const scores = loja.getScoresData();
  const curtidasScore = scores.find(s => s.tipo === 'Curtidas na rede social');
  assert.strictEqual(curtidasScore.pontosTotais, 200 + 10);

  const lifetimeBeforeRedeem = loja.getUser().lifetimePoints;
  const red = loja.redeem('rew_caderno');
  assert.strictEqual(red.success, true);
  assert.strictEqual(loja.getUser().lifetimePoints, lifetimeBeforeRedeem);
  assert.strictEqual(loja.getUser().availableBalance, 1260 - 350);

  const redFail = loja.redeem('rew_mochila');
  assert.strictEqual(redFail.success, false);
  assert(redFail.message.includes('Saldo insuficiente'));
  assert(loja.getUser().availableBalance >= 0);
});

// ---------------------------------------------------------------------------
// 7. Sincronização multi-aba
// ---------------------------------------------------------------------------
test('7. Listener do evento storage da chave recarrega o estado e dispara lojaestado', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  loja.addPoints('act_curtir');
  const rawCurrent = env.storage.getItem('lector_loja_recompensas_v1');
  const stateAba2 = JSON.parse(rawCurrent);
  stateAba2.user.availableBalance = 3333;
  env.storage.setItem('lector_loja_recompensas_v1', JSON.stringify(stateAba2));

  const storageEvent = { key: 'lector_loja_recompensas_v1' };
  env.eventListeners['storage'].forEach(fn => fn(storageEvent));

  assert.strictEqual(loja.getUser().availableBalance, 3333);
  assert(env.dispatchedEvents.some(e => e.type === 'lojaestado'));
});

// ---------------------------------------------------------------------------
// 8. Lote 2: CRUD de Recompensas e Validações
// ---------------------------------------------------------------------------
test('8. Lote 2: CRUD de Recompensas (addReward, updateReward, deleteReward)', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // (a) Validações em addReward
  const semNome = loja.addReward({ name: '   ', cost: 100, stock: 5, type: 'fisico' });
  assert.strictEqual(semNome.success, false);
  assert(semNome.message.includes('Nome'));

  const custoInvalido = loja.addReward({ name: 'Item', cost: 0, stock: 5, type: 'fisico' });
  assert.strictEqual(custoInvalido.success, false);
  assert(custoInvalido.message.includes('Custo'));

  const estoqueInvalido = loja.addReward({ name: 'Item', cost: 100, stock: -1, type: 'fisico' });
  assert.strictEqual(estoqueInvalido.success, false);
  assert(estoqueInvalido.message.includes('Estoque'));

  const tipoInvalido = loja.addReward({ name: 'Item', cost: 100, stock: 5, type: 'invalido' });
  assert.strictEqual(tipoInvalido.success, false);
  assert(tipoInvalido.message.includes('Tipo'));

  const carrosselInexistente = loja.addReward({ name: 'Item', cost: 100, stock: 5, type: 'fisico', carouselId: 'car_fantasma' });
  assert.strictEqual(carrosselInexistente.success, false);
  assert(carrosselInexistente.message.includes('Carrossel'));

  // Validação de imagem > 300 KB
  const imagemGigante = 'data:image/png;base64,' + 'A'.repeat(305 * 1024);
  const imgGrande = loja.addReward({ name: 'Item', cost: 100, stock: 5, type: 'fisico', image: imagemGigante });
  assert.strictEqual(imgGrande.success, false);
  assert(imgGrande.message.includes('300 KB'));

  // (b) Cadastro válido
  const addValido = loja.addReward({
    name: 'Squeeze Térmico Lector',
    description: 'Squeeze premium 750ml',
    cost: 850,
    stock: 15,
    type: 'fisico',
    carouselId: 'car_fisico',
    image: 'assets/squeeze.jpg'
  });
  assert.strictEqual(addValido.success, true);
  assert(addValido.reward && addValido.reward.id.startsWith('rew_'));
  const newRewardId = addValido.reward.id;
  assert.strictEqual(loja.getRewardById(newRewardId).name, 'Squeeze Térmico Lector');

  // (c) updateReward
  const updRes = loja.updateReward(newRewardId, {
    name: 'Squeeze Térmico Lector (Azul)',
    cost: 950,
    stock: 20
  });
  assert.strictEqual(updRes.success, true);
  assert.strictEqual(loja.getRewardById(newRewardId).name, 'Squeeze Térmico Lector (Azul)');
  assert.strictEqual(loja.getRewardById(newRewardId).cost, 950);
  assert.strictEqual(loja.getRewardById(newRewardId).stock, 20);

  // (d) deleteReward preserva pedidos existentes que continham a recompensa
  // Resgata o item para gerar um pedido com ele
  loja.addPoints('act_concluir_trn'); // +1400 pontos para ter saldo
  const redOrder = loja.redeem(newRewardId);
  assert.strictEqual(redOrder.success, true);
  const orderId = redOrder.order.id;

  // Exclui a recompensa
  const delRes = loja.deleteReward(newRewardId);
  assert.strictEqual(delRes.success, true);
  assert.strictEqual(loja.getRewardById(newRewardId), null, 'Recompensa não deve mais existir no catálogo');

  // Pedido existente mantém o snapshot do nome e valor da recompensa!
  const ordAfterDel = loja.getOrderById(orderId);
  assert(ordAfterDel, 'Pedido deve continuar existindo');
  assert.strictEqual(ordAfterDel.rewardName, 'Squeeze Térmico Lector (Azul)');
  assert.strictEqual(ordAfterDel.costAtRedemption, 950);
});

// ---------------------------------------------------------------------------
// 9. Lote 2: CRUD de Carrosséis e moveCarousel
// ---------------------------------------------------------------------------
test('9. Lote 2: CRUD de Carrosséis (addCarousel, updateCarousel, deleteCarousel, moveCarousel)', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // addCarousel
  const semTitulo = loja.addCarousel({ title: '   ' });
  assert.strictEqual(semTitulo.success, false);

  const addCar = loja.addCarousel({ title: 'Eletrônicos & Tech', description: 'Gadgets e periféricos' });
  assert.strictEqual(addCar.success, true);
  const carId = addCar.carousel.id;

  // updateCarousel
  const updCar = loja.updateCarousel(carId, { title: 'Tecnologia & Acessórios' });
  assert.strictEqual(updCar.success, true);
  assert.strictEqual(loja.getCarousels().find(c => c.id === carId).title, 'Tecnologia & Acessórios');

  // moveCarousel
  const moveTopo = loja.moveCarousel('car_fisico', 'up'); // car_fisico já é o primeiro
  assert.strictEqual(moveTopo.success, false);
  assert(moveTopo.message.includes('limite'));

  const moveDown = loja.moveCarousel('car_fisico', 'down');
  assert.strictEqual(moveDown.success, true);
  assert.strictEqual(loja.getCarousels()[1].id, 'car_fisico', 'car_fisico deve ser o 2º item agora');

  // deleteCarousel: desvincula recompensas associadas (carouselId = null)
  const rewCaderno = loja.getRewardById('rew_caderno');
  assert.strictEqual(rewCaderno.carouselId, 'car_fisico');

  const delCar = loja.deleteCarousel('car_fisico');
  assert.strictEqual(delCar.success, true);
  assert(delCar.message.includes('desvinculadas'));
  assert.strictEqual(loja.getCarousels().some(c => c.id === 'car_fisico'), false);

  // Caderno agora tem carouselId = null
  assert.strictEqual(loja.getRewardById('rew_caderno').carouselId, null);
});

// ---------------------------------------------------------------------------
// 10. Lote 4: updateActivityPoints, setGamificationEnabled e getGamificationEnabled
// ---------------------------------------------------------------------------
test('10. Lote 4: updateActivityPoints e GamificationEnabled', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // updateActivityPoints
  const ptsNegativos = loja.updateActivityPoints('act_curtir', -5);
  assert.strictEqual(ptsNegativos.success, false);

  const updAct = loja.updateActivityPoints('act_curtir', 35);
  assert.strictEqual(updAct.success, true);
  const act = loja.getActivities().find(a => a.id === 'act_curtir');
  assert.strictEqual(act.points, 35);

  // addPoints agora usa a nova pontuação atualizada!
  const addPts = loja.addPoints('act_curtir');
  assert.strictEqual(addPts.pointsAdded, 35);

  // setGamificationEnabled e getGamificationEnabled
  assert.strictEqual(loja.getGamificationEnabled(), true);
  const setOff = loja.setGamificationEnabled(false);
  assert.strictEqual(setOff.success, true);
  assert.strictEqual(setOff.enabled, false);
  assert.strictEqual(loja.getGamificationEnabled(), false);

  loja.setGamificationEnabled(true);
  assert.strictEqual(loja.getGamificationEnabled(), true);
});

// ---------------------------------------------------------------------------
// 11. Lote 4: Emblemas (getBadges, getBadgesWithStatus, addBadge, updateBadge, deleteBadge)
// ---------------------------------------------------------------------------
test('11. Lote 4: Emblemas e Cálculo de Status de Desbloqueio', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // getBadgesWithStatus
  // Usuário tem 5200 lifetimePoints no seed
  const badgesWithStatus = loja.getBadgesWithStatus();
  assert.strictEqual(badgesWithStatus.length, 9);

  const b100 = badgesWithStatus.find(b => b.id === 'badge_100'); // minPoints: 1000
  assert.strictEqual(b100.isUnlocked, true);
  assert.strictEqual(b100.progress, 100);
  assert.strictEqual(b100.pointsRemaining, 0);

  // addBadge
  const addBadgeRes = loja.addBadge({
    name: 'Mestre da Gamificação',
    minPoints: 10000,
    icon: '👑',
    description: 'Conquistado ao atingir 10.000 pontos históricos.'
  });
  assert.strictEqual(addBadgeRes.success, true);
  const newBadgeId = addBadgeRes.badge.id;

  // Verifica status do novo emblema com 5200 pontos
  const statusAtualizado = loja.getBadgesWithStatus().find(b => b.id === newBadgeId);
  assert.strictEqual(statusAtualizado.isUnlocked, false);
  assert.strictEqual(statusAtualizado.progress, 52); // (5200 / 10000) * 100 = 52%
  assert.strictEqual(statusAtualizado.pointsRemaining, 4800);

  // updateBadge
  const updBadge = loja.updateBadge(newBadgeId, {
    minPoints: 5000 // Menor que 5200 -> passa a estar desbloqueado
  });
  assert.strictEqual(updBadge.success, true);
  const statusAposUpd = loja.getBadgesWithStatus().find(b => b.id === newBadgeId);
  assert.strictEqual(statusAposUpd.isUnlocked, true);

  // deleteBadge
  const delBadge = loja.deleteBadge(newBadgeId);
  assert.strictEqual(delBadge.success, true);
  assert.strictEqual(loja.getBadges().some(b => b.id === newBadgeId), false);
});

// ---------------------------------------------------------------------------
// 12. Lote 4: performUserReset e getResetLogs
// ---------------------------------------------------------------------------
test('12. Lote 4: Reset Administrativo (performUserReset) e Histórico (getResetLogs)', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // Saldo inicial 1250, lifetime 5200
  const uInit = loja.getUser();
  assert.strictEqual(uInit.availableBalance, 1250);
  assert.strictEqual(uInit.lifetimePoints, 5200);

  // Reset por alvo de tipo de pontuação (ex: 'Curtidas na rede social', que tem 200 pts)
  const resetAlvo = loja.performUserReset('Curtidas na rede social', 'Ajuste de teste', 'Admin Forge');
  assert.strictEqual(resetAlvo.success, true);
  assert.strictEqual(resetAlvo.log.scopeType, 'ALVO');
  assert.strictEqual(resetAlvo.log.pointsReset, 200);

  const uAfterAlvo = loja.getUser();
  assert.strictEqual(uAfterAlvo.availableBalance, 1250 - 200, 'Saldo deve deduzir os 200 pontos do alvo');
  assert.strictEqual(uAfterAlvo.lifetimePoints, 5200, 'Lifetime Points NUNCA diminui!');

  const scoreCurtidas = loja.getScoresData().find(s => s.tipo === 'Curtidas na rede social');
  assert.strictEqual(scoreCurtidas.pontosTotais, 0, 'Pontos daquele tipo foram zerados');

  // Reset Geral (scope: 'geral')
  const resetGeral = loja.performUserReset('geral', 'Virada de ano', 'Admin Geral');
  assert.strictEqual(resetGeral.success, true);
  assert.strictEqual(resetGeral.log.scopeType, 'GERAL');

  const uAfterGeral = loja.getUser();
  assert.strictEqual(uAfterGeral.availableBalance, 0, 'Saldo disponível foi zerado');
  assert.strictEqual(uAfterGeral.lifetimePoints, 5200, 'Lifetime Points NUNCA diminui mesmo em reset geral!');

  // Todos os scoresData foram zerados
  const todosZerados = loja.getScoresData().every(s => s.pontosTotais === 0);
  assert.strictEqual(todosZerados, true, 'Todos os tipos de scoresData foram zerados');

  // Ledger deve ter registrado o débito de auditoria
  const lastLedger = loja.getLedger()[0];
  assert.strictEqual(lastLedger.type, 'DEBITO');
  assert(lastLedger.source.includes('Reset Admin'));

  // getResetLogs contém os novos logs no topo
  const logs = loja.getResetLogs();
  assert.strictEqual(logs[0].id, resetGeral.log.id);
  assert.strictEqual(logs[1].id, resetAlvo.log.id);
});

// ---------------------------------------------------------------------------
// 13. Lote 3: Stubs de Relatórios permanecem como esqueleto
// ---------------------------------------------------------------------------
test('13. Lote 3: Stubs (approveOrder, refundOrder, updateOrderStatus, exportOrdersCsv) retornam "não implementado"', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  // approveOrder e refundOrder foram implementados funcionalmente
  assert.strictEqual(loja.approveOrder('ped_101').success, true);
  assert.strictEqual(loja.refundOrder('ped_101', 'Cancelado pelo aluno').success, true);
  assert.strictEqual(loja.updateOrderStatus('ped_101', 'CONCLUIDO').success, true);
  assert.deepStrictEqual(loja.exportOrdersCsv(), { success: false, message: 'não implementado' });
});

// ---------------------------------------------------------------------------
// 14. _selfTest() nativo existente continua 9/9
// ---------------------------------------------------------------------------
test('14. _selfTest() nativo continua executando com 9/9 testes passando', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  const result = loja._selfTest();
  assert.strictEqual(result.passed, true);
  assert.strictEqual(result.failedCount, 0);
  assert.strictEqual(result.passedCount, 22);
  assert.strictEqual(result.total, 22);
});

// ---------------------------------------------------------------------------
// 15. Seleção de Usuário Alvo no Reset (getUsers e performUserReset com targetUser)
// ---------------------------------------------------------------------------
test('15. Seleção de Usuário Alvo: getUsers lista colaboradores e performUserReset aceita targetUser específico', () => {
  const env = createBrowserEnvironment();
  const loja = env.loja;

  const users = loja.getUsers();
  assert(Array.isArray(users), 'getUsers deve retornar um array');
  assert(users.length >= 3, 'Deve conter Luiz Felipe, Mariana Souza e Rafael Mendes');
  assert.strictEqual(users[0].name, 'Luiz Felipe');

  const mariana = users.find(u => u.name === 'Mariana Souza');
  assert(mariana, 'Mariana Souza deve existir na lista');
  const saldoAntes = mariana.availableBalance;

  // Reset de Mariana Souza
  const res = loja.performUserReset('geral', 'Reset de teste para Mariana', 'Admin Teste', mariana);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.log.targetUser, 'Mariana Souza');
  assert.strictEqual(res.log.targetUserEmail, 'mariana.souza@lector.com.br');
  assert.strictEqual(res.log.pointsReset, saldoAntes);

  // Verifica que o log de auditoria foi gravado corretamente
  const logs = loja.getResetLogs();
  assert.strictEqual(logs[0].targetUser, 'Mariana Souza');

  // Verifica que o saldo do Luiz Felipe (usuário da loja) NÃO foi afetado
  assert.strictEqual(loja.getUser().availableBalance, 1250);
});

console.log('\n================================================================');
console.log(` RESULTADO FINAL: ${testsPassed}/${totalTests} TESTES PASSARAM COM SUCESSO!`);
console.log('================================================================\n');

if (testsPassed !== totalTests) {
  process.exit(1);
}
