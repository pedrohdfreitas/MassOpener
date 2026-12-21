/*
 * MassOpener · configuração central
 * Constantes de negócio em um só lugar. Não depende de DOM nem de outros arquivos.
 */
(function (root) {
  'use strict';

  var config = Object.freeze({
    BASE_URL: 'https://admin.listing.shopee.com/product/listing/detail',
    REGION: 'BR',            // região fixa dos links do Admin Listing
    ORDER: 'shop-item',      // ordem de "Shop Item" quando a linha traz dois números
    DEDUPE: true,            // remove Item IDs repetidos
    ITEM_LEN: 11,            // um Item ID válido tem exatamente 11 dígitos
    TRACKER_LIMIT: 19,       // Case Tracker: somente os 19 primeiros IDs válidos e únicos
    TRACKER_SEP: '; ',       // separador dos IDs no Case Tracker
    DEFAULT_BATCH: 20,       // anúncios por lote quando o campo está vazio ou inválido
    DEFAULT_TAB: 'Info',     // aba aberta por padrão no Admin Listing
    TOAST_MS: 1800,          // duração do aviso temporário
    COPY_FEEDBACK_MS: 1500   // duração do "Copiado" nos botões
  });

  root.MassOpener = root.MassOpener || {};
  root.MassOpener.config = config;
  if (typeof module !== 'undefined' && module.exports) module.exports = config;
})(typeof window !== 'undefined' ? window : globalThis);
