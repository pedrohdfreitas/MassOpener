/*
 * MassOpener · utilitários de interface
 * Pequenos helpers de DOM: atalho $, toast, mensagens e cópia para a área de transferência.
 */
(function (root) {
  'use strict';

  var cfg = root.MassOpener.config;

  function $(id) { return document.getElementById(id); }

  /* ---------- Toast (aviso temporário no rodapé da tela) ---------- */
  var toastTimer;
  function toast(text, kind) {
    var t = $('toast');
    t.textContent = text;
    t.classList.toggle('error', kind === 'error');
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, cfg.TOAST_MS);
  }
  function hideToast() {
    clearTimeout(toastTimer);
    var t = $('toast');
    t.classList.remove('show', 'error');
    t.textContent = '';
  }

  /* ---------- Mensagem do card 1 (avisos e erros de validação) ---------- */
  function showMsg(text, kind) {
    var el = $('err');
    if (!text) { el.hidden = true; el.textContent = ''; el.className = 'msg'; return; }
    el.hidden = false;
    el.textContent = text;
    el.className = 'msg' + (kind ? ' ' + kind : '');
  }

  /* ---------- Selo de estado do card 2 ---------- */
  function setState(cls, text) {
    var s = $('stateBadge');
    s.className = 'state ' + cls;
    s.textContent = text;
  }

  /* ---------- Copiar ---------- */
  var ICON_CHECK = '<svg class="i" aria-hidden="true"><use href="#i-check"/></svg>';

  /** Tenta copiar. Resolve true/false: só confirma "Copiado" se realmente copiou. */
  function writeClipboard(text) {
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  /**
   * Copia `text` e dá feedback no botão e no toast.
   * O rótulo original do botão é guardado uma única vez, então cliques repetidos
   * não deixam o botão preso em "Copiado".
   */
  function copyText(text, btn, okLabel) {
    return writeClipboard(text).then(function (ok) {
      if (!ok) { toast('Não foi possível copiar. Selecione o texto e use Ctrl+C.', 'error'); return false; }
      if (btn) {
        if (btn.dataset.orig === undefined) btn.dataset.orig = btn.innerHTML;
        btn.innerHTML = ICON_CHECK + '<span>Copiado</span>';
        btn.classList.add('copied');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () {
          btn.innerHTML = btn.dataset.orig;
          delete btn.dataset.orig;
          btn.classList.remove('copied');
        }, cfg.COPY_FEEDBACK_MS);
      }
      toast(okLabel || 'Copiado para a área de transferência');
      return true;
    });
  }

  root.MassOpener.ui = {
    $: $, toast: toast, hideToast: hideToast, showMsg: showMsg, setState: setState, copyText: copyText
  };
})(window);
