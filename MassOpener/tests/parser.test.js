/*
 * Testes do analisador (js/parser.js). Rode com:  node tests/parser.test.js
 * Inclui um teste de equivalência contra o código oficial original (fixtures/official-00033.html).
 */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const P = require('../js/parser.js');
const cfg = require('../js/config.js');

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS ' + name); }
  catch (e) { console.log('FAIL ' + name + '\n     ' + e.message); process.exitCode = 1; }
}

/* ---------- Casos conhecidos ---------- */
test('Item ID puro', () => assert.deepStrictEqual(P.parseLine('41724460599'), { item: '41724460599', shop: '' }));
test('Shop + Item na mesma linha', () => assert.deepStrictEqual(P.parseLine('1573761197 41724460599'), { item: '41724460599', shop: '1573761197' }));
test('Link de produto da Shopee', () => assert.deepStrictEqual(P.parseLine('https://shopee.com.br/x-i.1573761197.41724460599'), { shop: '1573761197', item: '41724460599' }));
test('Link /product/shop/item', () => assert.deepStrictEqual(P.parseLine('https://shopee.com.br/product/1573761197/41724460599'), { shop: '1573761197', item: '41724460599' }));
test('Link do Admin com itemId e shopId', () => assert.deepStrictEqual(P.parseLine('https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=555&itemId=41724460599'), { item: '41724460599', shop: '555' }));
test('Link do Admin só com itemId', () => assert.deepStrictEqual(P.parseLine('detail?itemId=41724460599'), { item: '41724460599', shop: '' }));
test('Rótulo Item ID', () => assert.deepStrictEqual(P.parseLine('Item ID: 41724460599'), { item: '41724460599', shop: '' }));
test('Rótulos Shop e Item', () => assert.deepStrictEqual(P.parseLine('Shop ID: 1573761197 Item ID: 41724460599'), { item: '41724460599', shop: '1573761197' }));
test('Linha só com Shop ID', () => assert.deepStrictEqual(P.parseLine('Shop ID: 777'), { shopOnly: '777' }));
test('Linha vazia', () => assert.strictEqual(P.parseLine('   '), null));
test('10 dígitos é inválido', () => assert.ok(P.parseLine('4172446059').bad));
test('12 dígitos é inválido', () => assert.ok(P.parseLine('417244605991').bad));
test('Texto sem número é inválido', () => assert.ok(P.parseLine('anuncio').bad));
test('Notação científica do Excel é inválida', () => assert.ok(P.parseLine('4.1724460599E+10').bad));

test('Duplicados: mantém a 1ª ocorrência e conta', () => {
  const r = P.parseInput('41724460599\n41724460599\n41724460600');
  assert.deepStrictEqual([r.found, r.duplicates, r.valid], [3, 1, 2]);
  assert.deepStrictEqual(r.items.map(i => i.item), ['41724460599', '41724460600']);
});
test('Quebras de linha do Windows (CRLF)', () => assert.strictEqual(P.parseInput('41724460599\r\n41724460600\r\n').valid, 2));
test('Shop ID de linha própria vale para as seguintes', () => {
  const r = P.parseInput('Shop ID: 777\n41724460599\n1573761197 41724460600');
  assert.deepStrictEqual(r.items.map(i => i.shop), ['777', '1573761197']);
});
test('Prioridade da loja: do item > linha Shop ID > formulário', () => {
  assert.ok(P.buildUrl({ item: '41724460599', shop: '1' }, { defShop: '9' }).includes('shopId=1&'));
  assert.ok(P.buildUrl({ item: '41724460599', shop: '' }, { defShop: '9' }).includes('shopId=9&'));
  assert.ok(P.buildUrl({ item: '41724460599', shop: '' }, {}).includes('shopId=&'));
});
test('URL gerada (Info e Logs)', () => {
  assert.strictEqual(P.buildUrl({ item: '41724460599', shop: '1573761197' }, { tab: 'Info' }),
    'https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=1573761197&itemId=41724460599');
  assert.ok(P.buildUrl({ item: '41724460599', shop: '1' }, { tab: 'Log' }).includes('tab=Log&'));
});
test('normalizeShopId', () => {
  assert.strictEqual(P.normalizeShopId(' 1573761197 '), '1573761197');
  assert.strictEqual(P.normalizeShopId('abc 12 34'), '12');
  assert.strictEqual(P.normalizeShopId(''), '');
});
test('batchSize: vazio, zero e negativo usam o padrão', () => {
  assert.strictEqual(P.batchSize(''), cfg.DEFAULT_BATCH);
  assert.strictEqual(P.batchSize('0'), cfg.DEFAULT_BATCH);
  assert.strictEqual(P.batchSize('-5'), cfg.DEFAULT_BATCH);
  assert.strictEqual(P.batchSize('7'), 7);
});
test('chunk divide em lotes sem perder itens', () => {
  const list = Array.from({ length: 45 }, (_, i) => i);
  const c = P.chunk(list, 20);
  assert.deepStrictEqual(c.map(x => x.length), [20, 20, 5]);
  assert.deepStrictEqual([].concat(...c), list);
});
test('Case Tracker: 19 primeiros, nunca mais que 19', () => {
  for (const n of [0, 1, 18, 19, 20, 25, 45, 100]) {
    const items = Array.from({ length: n }, (_, i) => ({ item: String(41000000000 + i) }));
    const t = P.trackerIds(items);
    assert.strictEqual(t.length, Math.min(n, 19));
    assert.deepStrictEqual(t, items.slice(0, 19).map(i => i.item));
  }
});

/* ---------- Equivalência com o código oficial ---------- */
const html = fs.readFileSync(path.join(__dirname, 'fixtures', 'official-00033.html'), 'utf8');
const script = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
const pure = script.slice(0, script.indexOf('function currentTab'));   // só a parte sem DOM
const official = {};
vm.runInNewContext(pure + '\nthis.parseLine=parseLine;this.buildUrl=buildUrl;this.isValidItem=isValidItem;', official);

// O código oficial roda em outro contexto do Node; compara-se o conteúdo, não o protótipo
const clone = v => (v === null ? null : JSON.parse(JSON.stringify(v)));

// Gerador pseudo-aleatório com semente fixa (resultado reproduzível)
let seed = 20260101;
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const pick = a => a[Math.floor(rnd() * a.length)];
const digits = n => Array.from({ length: n }, () => Math.floor(rnd() * 10)).join('');
const lens = [4, 5, 9, 10, 11, 11, 11, 11, 12, 13];
function randomLine() {
  const item = digits(pick(lens)), shop = digits(pick([7, 9, 10, 11]));
  return pick([
    () => item, () => `${shop} ${item}`, () => `${item} ${shop}`, () => `${item},${shop}`,
    () => `https://shopee.com.br/prod-i.${shop}.${item}`, () => `https://shopee.com.br/product/${shop}/${item}`,
    () => `https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=${shop}&itemId=${item}`,
    () => `detail?itemId=${item}`, () => `Item ID: ${item}`, () => `item=${item}`, () => `ITEM #${item}`,
    () => `Shop ID: ${shop}`, () => `shop=${shop}`, () => `Shop ID: ${shop} Item ID: ${item}`, () => `shop ${shop} ${item}`,
    () => `   ${item}   `, () => `${item}\t${shop}`, () => '', () => '   ', () => 'texto sem numero',
    () => `${digits(3)}-${item}-${digits(2)}`, () => `4.${digits(10)}E+10`, () => `${item} ${item}`
  ])();
}
test('Equivalência com o oficial: 30.000 linhas aleatórias (parseLine)', () => {
  for (let i = 0; i < 30000; i++) {
    const line = randomLine(), order = pick(['shop-item', 'item-shop']);
    assert.deepStrictEqual(P.parseLine(line, order), clone(official.parseLine(line, order)), 'linha: ' + JSON.stringify(line));
  }
});
test('Equivalência com o oficial: URLs geradas (buildUrl)', () => {
  for (let i = 0; i < 5000; i++) {
    const it = { item: digits(11), shop: pick(['', digits(9), digits(10)]) };
    const def = pick(['', digits(10)]), tab = pick(['Info', 'Log']);
    assert.strictEqual(P.buildUrl(it, { defShop: def, tab }), official.buildUrl(it, 'BR', def, tab));
  }
});

console.log(`\n${passed} testes passaram` + (process.exitCode ? ' (HÁ FALHAS)' : ''));
