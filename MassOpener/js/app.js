/*
 * MassOpener · aplicação
 * Estado, renderização dos três cards e eventos. Depende de config.js, parser.js e ui.js.
 */
(function (root) {
  'use strict';

  var M = root.MassOpener;
  var cfg = M.config, P = M.parser, ui = M.ui;
  var $ = ui.$;

  /* ---------- Estado ---------- */
  var state = {
    items: [],          // IDs únicos com { item, shop, url, opened }
    batches: [],        // lotes (listas de itens); cada lote tem a flag `opened`
    nextIdx: 0,         // próximo lote a abrir
    opened: 0,          // anúncios abertos
    removedDup: 0,      // repetidos removidos na última geração
    trackerIds: [],     // IDs do Case Tracker (até 19)
    blockedInfo: null   // { ok, blocked } quando o Chrome bloqueou abas
  };

  function currentTab() {
    var active = document.querySelector('#tabSeg button.active');
    return active ? active.dataset.tab : cfg.DEFAULT_TAB;
  }

  /* ---------- Contadores ao vivo (card 1) ---------- */
  function countIds() {
    var r = P.parseInput($('input').value);
    $('sFound').textContent = r.found;
    $('sDup').textContent = r.duplicates;
    $('sValid').textContent = r.valid;
    $('sInvalid').textContent = r.invalid.length;
    $('pInvalid').hidden = r.invalid.length === 0;
  }

  /* ---------- Gerar links ---------- */
  function build() {
    var r = P.parseInput($('input').value);
    var defShop = P.normalizeShopId($('defShop').value);
    var tab = currentTab();
    var size = P.batchSize($('size').value);

    state.items = r.items.map(function (it) {
      return { item: it.item, shop: it.shop, opened: false,
               url: P.buildUrl(it, { defShop: defShop, tab: tab }) };
    });
    state.removedDup = r.duplicates;
    state.batches = P.chunk(state.items, size);
    state.trackerIds = state.items.length ? P.trackerIds(state.items) : [];
    state.nextIdx = 0; state.opened = 0; state.blockedInfo = null;

    var parts = [], bad = r.invalid;
    if (!state.items.length) {
      parts.push(bad.length
        ? 'Nenhum Item ID válido encontrado. Confira se cada ID tem ' + cfg.ITEM_LEN + ' dígitos.'
        : 'Nenhum Item ID encontrado. Cole os IDs na caixa acima.');
    } else if (!defShop && state.items.some(function (it) { return !it.shop; })) {
      parts.push('Shop ID não informado. Os links serão gerados sem a loja; preencha o Shop ID se precisar dela.');
    }
    if (bad.length) {
      parts.push('Linhas ignoradas (o Item ID precisa ter ' + cfg.ITEM_LEN + ' dígitos):\n' +
        bad.slice(0, 10).join('\n') + (bad.length > 10 ? '\n… e mais ' + (bad.length - 10) : ''));
    }
    ui.showMsg(parts.join('\n\n'), state.items.length ? '' : 'error');

    countIds();
    render();
    renderTracker();
    if (state.items.length) {
      var n = state.items.length;
      ui.toast(n + ' link' + (n > 1 ? 's' : '') + ' gerado' + (n > 1 ? 's' : ''));
    }
  }

  /* ---------- Abrir um lote ---------- */
  function openBatch(i) {
    var b = state.batches[i]; if (!b) return;
    var reopen = b.every(function (it) { return it.opened; });
    var todo = b.filter(function (it) { return reopen || !it.opened; });
    var ok = 0, blocked = 0;
    for (var k = 0; k < todo.length; k++) {
      var w = window.open(todo[k].url, '_blank');
      if (!w) { blocked = todo.length - ok; break; }   // o Chrome bloqueou: guarda o resto
      try { w.opener = null; } catch (e) { /* aba de outro domínio: nada a fazer */ }
      todo[k].opened = true; ok++;
    }
    b.opened = b.every(function (it) { return it.opened; });
    state.opened = state.items.filter(function (it) { return it.opened; }).length;
    while (state.nextIdx < state.batches.length && state.batches[state.nextIdx].opened) state.nextIdx++;
    state.blockedInfo = blocked ? { ok: ok, blocked: blocked } : null;
    render();
  }

  /* ---------- Render: card 2 ---------- */
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function render() {
    var s = state, nb = s.batches.length;
    $('sTotal').textContent = s.items.length;
    $('sBatches').textContent = nb;
    $('sOpened').textContent = s.opened;
    $('sRemoved').textContent = s.removedDup;
    var pct = s.items.length ? (s.opened / s.items.length * 100) : 0;
    $('bar').style.width = pct + '%';
    $('progress').setAttribute('aria-valuenow', Math.round(pct));

    var has = nb > 0;
    var finished = has && s.nextIdx >= nb;
    $('next').disabled = !has || finished;
    $('next').classList.toggle('done', finished);
    $('progress').classList.toggle('complete', finished);
    // O aviso de pop-ups é sempre derivado do estado (nunca fica órfão)
    $('popupFix').hidden = !(has && s.blockedInfo);

    var cur = has && !finished ? s.batches[s.nextIdx] : null;
    var pend = cur ? cur.filter(function (it) { return !it.opened; }).length : 0;
    var partial = !!cur && pend < cur.length;

    $('nextLabel').textContent = !has ? 'Abrir anúncios'
      : finished ? 'Todos abertos'
      : partial ? 'Abrir restantes (' + pend + ')'
      : nb === 1 ? 'Abrir os ' + s.items.length + ' anúncios'
      : 'Abrir lote ' + (s.nextIdx + 1) + ' de ' + nb + ' (' + cur.length + ')';

    var st = $('status');
    st.className = 'status-msg';
    if (!has) {
      st.textContent = 'Nenhum anúncio carregado. Cole os IDs ao lado e clique em Gerar links.';
      ui.setState('wait', 'Aguardando processamento');
    } else if (s.blockedInfo) {
      st.textContent = 'Abriu ' + s.blockedInfo.ok + ', o Chrome bloqueou ' + s.blockedInfo.blocked +
        '. Libere os pop-ups conforme o aviso abaixo e continue em "Abrir restantes". Nenhum anúncio se perde.';
      st.className = 'status-msg warn';
      ui.setState('blocked', 'Pop-ups bloqueados');
    } else if (finished) {
      st.textContent = 'Concluído: todos os ' + s.items.length + ' anúncios foram abertos.';
      ui.setState('done', 'Concluído');
    } else if (s.opened === 0) {
      st.textContent = 'Pronto: ' + s.items.length + ' anúncios em ' + nb + ' lote' + (nb > 1 ? 's' : '') + '. Clique em abrir para começar.';
      ui.setState('ready', 'Pronto para abrir');
    } else if (partial) {
      st.textContent = 'Existem anúncios restantes neste lote: faltam ' + pend + '.';
      ui.setState('rest', 'Existem anúncios restantes');
    } else {
      st.textContent = 'Próximo: lote ' + (s.nextIdx + 1) + ' de ' + nb + ' (' + cur.length + ' anúncios). Faltam ' + (s.items.length - s.opened) + ' no total.';
      ui.setState('run', 'Processando');
    }

    renderBatches(finished);
    updateStepper(has, finished);
  }

  function renderBatches(finished) {
    var box = $('batches');
    box.textContent = '';
    var offset = 0;
    state.batches.forEach(function (b, i) {
      var d = document.createElement('div');
      d.className = 'batch' + (b.opened ? ' done' : '') + (!finished && i === state.nextIdx ? ' next' : '');

      var okN = b.filter(function (it) { return it.opened; }).length;
      var head = document.createElement('div'); head.className = 'batch-head';
      var title = document.createElement('span');
      var strong = document.createElement('b'); strong.textContent = 'Lote ' + (i + 1);
      var tag = document.createElement('span'); tag.className = 'tag';
      tag.textContent = ' ' + b.length + ' anúncios' +
        (b.opened ? ' · aberto ✓' : okN ? ' · ' + okN + ' abertos, faltam ' + (b.length - okN) : '');
      title.appendChild(strong); title.appendChild(tag);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline';
      btn.textContent = b.opened ? 'Abrir de novo' : okN ? 'Abrir restantes (' + (b.length - okN) + ')' : 'Abrir';
      btn.setAttribute('aria-label', btn.textContent + ' · lote ' + (i + 1));
      btn.onclick = function () { openBatch(i); };
      head.appendChild(title); head.appendChild(btn);
      d.appendChild(head);

      var ol = document.createElement('ol');
      ol.start = offset + 1;
      b.forEach(function (it) {
        var li = document.createElement('li');
        if (it.opened) li.appendChild(document.createTextNode('✓ '));
        var a = document.createElement('a');
        a.href = it.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = it.item;
        li.appendChild(a);
        if (it.shop) {
          li.appendChild(document.createTextNode(' '));
          var sp = document.createElement('span');
          sp.className = 'tag'; sp.textContent = 'shop ' + it.shop;
          li.appendChild(sp);
        }
        ol.appendChild(li);
      });
      offset += b.length;
      d.appendChild(ol); box.appendChild(d);
    });
  }

  /* ---------- Indicador de etapa (topo) ---------- */
  function updateStepper(has, finished) {
    var cur = !has ? 1 : finished ? 3 : 2;
    document.querySelectorAll('#stepper li').forEach(function (li) {
      var n = +li.dataset.step;
      li.classList.toggle('active', !finished && n === cur);
      li.classList.toggle('done', finished || n < cur);
      if (!finished && n === cur) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('card1').classList.toggle('current', cur === 1);
    $('card2').classList.toggle('current', cur === 2);
    $('card3').classList.toggle('current', cur === 3);
  }

  /* ---------- Card 3: Case Tracker ---------- */
  function renderTracker() {
    var box = $('tracker'), empty = $('trackerStatus'), note = $('trackerNote');
    box.textContent = '';
    note.hidden = true;

    var ids = state.trackerIds;
    if (!ids.length) {
      empty.hidden = false;
      empty.textContent = 'Nenhum ID gerado ainda. Cole os IDs e clique em Gerar links.';
      return;
    }
    empty.hidden = true;

    var extra = state.items.length - ids.length;
    if (extra > 0) {
      note.hidden = false;
      note.textContent = extra + ' ' + (extra === 1 ? 'ID excedente não entra' : 'IDs excedentes não entram') +
        ' no Case Tracker. Os links e a abertura continuam usando todos os ' + state.items.length + ' anúncios.';
    }

    var txt = ids.join(cfg.TRACKER_SEP);
    var d = document.createElement('div'); d.className = 'block';

    var head = document.createElement('div'); head.className = 'block-head';
    var title = document.createElement('b'); title.textContent = 'IDs para o Case Tracker';
    var count = document.createElement('span'); count.className = 'block-count';
    count.textContent = plural(ids.length, 'ID', 'IDs');
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'btn btn-outline';
    btn.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-copy"/></svg><span>Copiar IDs</span>';
    btn.onclick = function () {
      ui.copyText(txt, btn, ids.length + ' ' + (ids.length === 1 ? 'ID copiado' : 'IDs copiados') + ' para o Case Tracker');
    };
    head.appendChild(title); head.appendChild(count); head.appendChild(btn);

    var ta = document.createElement('textarea');
    ta.className = 'block-text'; ta.readOnly = true; ta.value = txt;
    ta.setAttribute('aria-label', 'IDs para o Case Tracker');

    d.appendChild(head); d.appendChild(ta); box.appendChild(d);
  }

  /* ---------- Reset ---------- */
  function reset() {
    $('defShop').value = '';
    $('input').value = '';
    document.querySelectorAll('#tabSeg button').forEach(function (b) { setTabActive(b, b.dataset.tab === cfg.DEFAULT_TAB); });
    ui.hideToast();
    $('trackerNote').textContent = '';
    state.items = []; state.batches = []; state.trackerIds = [];
    state.nextIdx = 0; state.opened = 0; state.removedDup = 0; state.blockedInfo = null;
    ui.showMsg('');
    countIds(); render(); renderTracker();
    $('input').focus();
  }

  /* ---------- Seletor Info / Logs ---------- */
  function setTabActive(btn, on) {
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  function wireTabToggle() {
    var buttons = document.querySelectorAll('#tabSeg button');
    buttons.forEach(function (b) {
      setTabActive(b, b.classList.contains('active'));
      b.onclick = function () { buttons.forEach(function (x) { setTabActive(x, x === b); }); };
    });
  }

  /* ---------- Guia "Como funciona" ---------- */
  function wireHelp() {
    var btn = $('helpToggle'), panel = $('helpPanel');
    btn.onclick = function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      $('helpLabel').textContent = open ? 'Fechar guia' : 'Como funciona';
    };
  }

  /* ---------- Inicialização ---------- */
  function init() {
    $('build').onclick = build;
    $('input').addEventListener('input', countIds);
    $('next').onclick = function () { openBatch(state.nextIdx); };
    $('resetActions').onclick = reset;
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.onclick = function () { ui.copyText(btn.dataset.copy, btn, 'Copiado'); };
    });
    if (!$('size').value) $('size').value = cfg.DEFAULT_BATCH;
    wireTabToggle();
    wireHelp();
    countIds();
    render();
    renderTracker();
  }

  M.app = { init: init, state: state };   // `state` exposto para depuração e testes
  init();
})(window);
