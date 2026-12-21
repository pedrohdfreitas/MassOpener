/*
 * MassOpener · leitura e validação dos Item IDs
 * Lógica pura (sem DOM): recebe texto e devolve dados. As regras abaixo são as da
 * versão oficial (00033.html) e não devem mudar sem necessidade.
 */
(function (root) {
  'use strict';

  var cfg = (typeof require === 'function' && typeof module !== 'undefined')
    ? require('./config.js')
    : root.MassOpener.config;

  /** Item ID válido = exatamente ITEM_LEN dígitos. */
  function isValidItem(v) {
    return typeof v === 'string' && v.length === cfg.ITEM_LEN && /^\d+$/.test(v);
  }

  /**
   * Interpreta UMA linha. Retorna:
   *   null                       linha vazia
   *   { item, shop }             ID válido (shop pode ser '')
   *   { shopOnly }               linha só com "Shop ID: 123" (vale para as próximas)
   *   { bad }                    linha inválida (texto original)
   */
  function parseLine(line, order) {
    order = order || cfg.ORDER;
    var t = String(line).trim();
    if (!t) return null;

    // 1) link de produto da Shopee: ...-i.<shop>.<item>  ou  /product/<shop>/<item>
    var m = t.match(/i\.(\d+)\.(\d+)/) || t.match(/\/product\/(\d+)\/(\d+)/);
    if (m) return isValidItem(m[2]) ? { shop: m[1], item: m[2] } : { bad: t };

    // 2) link do Admin com itemId= (e opcionalmente shopId=)
    var qi = t.match(/itemId=(\d+)/i), qs = t.match(/shopId=(\d+)/i);
    if (qi) return isValidItem(qi[1]) ? { item: qi[1], shop: qs ? qs[1] : '' } : { bad: t };

    // 3) rótulos: "Item ID: 123", "Shop ID: 456"
    var ls = t.match(/shop\s*(?:id)?\s*[:=#]?\s*(\d+)/i);
    var li = t.match(/item\s*(?:id)?\s*[:=#]?\s*(\d+)/i);
    if (li || ls) {
      if (li) return isValidItem(li[1]) ? { item: li[1], shop: ls ? ls[1] : '' } : { bad: t };
      var rest = t.replace(ls[0], '').match(/\d{5,}/);
      if (rest) return isValidItem(rest[0]) ? { item: rest[0], shop: ls[1] } : { bad: t };
      return { shopOnly: ls[1] };
    }

    // 4) números soltos: um só = Item ID; dois = Shop e Item (ordem configurável)
    var nums = t.match(/\d{5,}/g);
    if (!nums) return { bad: t };
    if (nums.length === 1) return isValidItem(nums[0]) ? { item: nums[0], shop: '' } : { bad: t };

    var item = order === 'item-shop' ? nums[0] : nums[1];
    var shop = order === 'item-shop' ? nums[1] : nums[0];
    return isValidItem(item) ? { item: item, shop: shop } : { bad: t };
  }

  /**
   * Interpreta o texto inteiro.
   * Retorna { items, invalid, found, duplicates, valid }
   *   items       IDs únicos, na ordem, já com a loja resolvida pela linha "Shop ID:" anterior
   *   invalid     linhas ignoradas
   *   found       IDs reconhecidos (contando repetições)
   *   duplicates  repetições removidas
   *   valid       IDs únicos
   */
  function parseInput(text, opts) {
    opts = opts || {};
    var order = opts.order || cfg.ORDER;
    var dedupe = opts.dedupe === undefined ? cfg.DEDUPE : opts.dedupe;
    var lines = String(text).split(/\r?\n/);
    var seen = new Set();
    var items = [], invalid = [];
    var found = 0, duplicates = 0, pendingShop = '';

    for (var i = 0; i < lines.length; i++) {
      var r = parseLine(lines[i], order);
      if (!r) continue;
      if (r.bad) { invalid.push(r.bad); continue; }
      if (r.shopOnly) { pendingShop = r.shopOnly; continue; }
      found++;
      var shop = r.shop || pendingShop;
      if (dedupe) {
        if (seen.has(r.item)) { duplicates++; continue; }
        seen.add(r.item);
      }
      items.push({ item: r.item, shop: shop });
    }
    return { items: items, invalid: invalid, found: found, duplicates: duplicates, valid: items.length };
  }

  /** Primeiro grupo de dígitos do campo Shop ID ('' se não houver). */
  function normalizeShopId(raw) {
    var m = String(raw || '').match(/\d+/);
    return m ? m[0] : '';
  }

  /** Link do Admin Listing. A loja do próprio item tem prioridade sobre a do formulário. */
  function buildUrl(item, o) {
    o = o || {};
    var shop = item.shop || o.defShop || '';
    var region = o.region || cfg.REGION;
    var tab = o.tab || cfg.DEFAULT_TAB;
    return cfg.BASE_URL + '?tab=' + encodeURIComponent(tab) +
      '&region=' + encodeURIComponent(region) +
      '&shopId=' + shop + '&itemId=' + item.item;
  }

  /** Tamanho do lote: número digitado se > 0; senão o padrão. */
  function batchSize(raw) {
    var n = parseInt(raw, 10);
    return n > 0 ? n : cfg.DEFAULT_BATCH;
  }

  /** Divide uma lista em lotes. */
  function chunk(list, size) {
    var out = [];
    for (var i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  }

  /** Case Tracker: somente os TRACKER_LIMIT primeiros IDs (válidos e únicos). */
  function trackerIds(items) {
    return items.slice(0, cfg.TRACKER_LIMIT).map(function (it) { return it.item; });
  }

  var api = {
    isValidItem: isValidItem, parseLine: parseLine, parseInput: parseInput,
    normalizeShopId: normalizeShopId, buildUrl: buildUrl, batchSize: batchSize,
    chunk: chunk, trackerIds: trackerIds
  };

  root.MassOpener = root.MassOpener || {};
  root.MassOpener.parser = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
