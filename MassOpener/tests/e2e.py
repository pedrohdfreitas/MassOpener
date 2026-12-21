#!/usr/bin/env python3
"""Testes ponta a ponta do MassOpener (Playwright + Chromium).

Rode a partir da raiz do projeto:
    pip install playwright && playwright install chromium
    python3 tests/e2e.py

Testa a versão modular (index.html), a versão independente (MassOpen-single.html)
e o atalho de compatibilidade (MassOpen.html). Também compara o comportamento com a
versão oficial original guardada em tests/fixtures/official-00033.html.
"""
import pathlib
import random
import shutil
import sys
import tempfile

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OFFICIAL = ROOT / 'tests' / 'fixtures' / 'official-00033.html'
TARGETS = ['index.html', 'MassOpen-single.html']

results = []


def check(name, cond, extra=''):
    results.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + (f'  [{extra}]' if extra and not cond else ''))


def ids(n, start=41000000000):
    return [str(start + i) for i in range(n)]


# window.open e clipboard simulados: contam aberturas, permitem simular bloqueio de pop-ups
INIT = """
window.__opened = []; window.__ret = []; window.__limit = Infinity; window.__clip = null; window.__clipFail = false;
window.open = (url) => {
  if (window.__opened.length >= window.__limit) return null;
  window.__opened.push(url); const w = {opener: 'original'}; window.__ret.push(w); return w;
};
Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {
  writeText: async (t) => { if (window.__clipFail) throw new Error('negado'); window.__clip = t; }
}});
"""


def new_page(browser, errors, width=1280, height=900):
    page = browser.new_page(viewport={'width': width, 'height': height})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.add_init_script(INIT)
    return page


def txt(page, sel):
    return page.inner_text(sel).strip()


def fill(page, text, shop='1573761197'):
    page.fill('#input', text)
    page.fill('#defShop', shop)


def tracker_text(page):
    return page.eval_on_selector('#tracker .block-text', 'e => e.value') if page.query_selector('#tracker .block-text') else ''


def run_functional(browser, label, url):
    P = lambda n: f'[{label}] {n}'
    errors = []
    page = new_page(browser, errors)
    page.goto(url)

    def reset():
        page.click('#resetActions')
        page.evaluate('window.__opened=[];window.__ret=[];window.__limit=Infinity;window.__clipFail=false')

    check(P('lote padrão = 20'), page.input_value('#size') == '20')
    check(P('estado inicial'), txt(page, '#stateBadge') == 'Aguardando processamento' and page.is_disabled('#next'))
    check(P('stepper inicial na etapa 1'), page.evaluate("document.querySelector('#stepper li.active').dataset.step") == '1')

    # ----- quantidades, lotes e regra dos 19 do Case Tracker
    for n, nb in [(1, 1), (19, 1), (20, 1), (25, 2), (45, 3), (100, 5)]:
        reset(); fill(page, '\n'.join(ids(n)))
        check(P(f'{n} IDs: contadores ao vivo'), txt(page, '#sFound') == str(n) and txt(page, '#sValid') == str(n) and txt(page, '#sDup') == '0')
        page.click('#build')
        check(P(f'{n} IDs: total e lotes'), txt(page, '#sTotal') == str(n) and txt(page, '#sBatches') == str(nb))
        check(P(f'{n} IDs: links cobrem TODOS os IDs'), page.eval_on_selector_all('#batches li', 'e => e.length') == n)
        check(P(f'{n} IDs: Case Tracker = {min(n, 19)} primeiros, em um único campo'),
              page.eval_on_selector_all('#tracker .block', 'e => e.length') == 1 and tracker_text(page).split('; ') == ids(n)[:19])
    reset(); fill(page, '\n'.join(ids(3))); page.click('#build')
    check(P("Case Tracker no formato 'ID; ID; ID'"), tracker_text(page) == '; '.join(ids(3)))
    check(P('Case Tracker: um único botão Copiar IDs, sem blocos extras'),
          page.eval_on_selector_all('#tracker button', 'e => e.length') == 1 and 'Caso' not in page.inner_text('#card3'))
    reset(); fill(page, '\n'.join(ids(25))); page.click('#build')
    check(P('aviso de 6 excedentes (25 IDs)'), '6 IDs excedentes' in txt(page, '#trackerNote'))
    reset(); fill(page, '\n'.join(ids(20))); page.click('#build')
    check(P('aviso singular (1 excedente)'), '1 ID excedente não entra' in txt(page, '#trackerNote'))
    reset(); fill(page, '\n'.join(ids(19))); page.click('#build')
    check(P('sem aviso com 19 IDs'), not page.is_visible('#trackerNote'))

    # ----- duplicados e inválidos
    reset(); fill(page, '\n'.join(ids(3) + ids(2) + ['123', 'abc', '412345678901234']))
    check(P('ao vivo: duplicados 2, válidos 3, inválidos 3'),
          (txt(page, '#sDup'), txt(page, '#sValid'), txt(page, '#sInvalid')) == ('2', '3', '3') and page.is_visible('#pInvalid'))
    page.click('#build')
    check(P('repetidos removidos = 2, total = 3'), txt(page, '#sRemoved') == '2' and txt(page, '#sTotal') == '3')
    e = txt(page, '#err')
    check(P('entradas inválidas listadas'), all(s in e for s in ['123', 'abc', '412345678901234']))
    reset(); fill(page, '\n'.join(f'1000000000{i:02d}' for i in range(15)))
    page.click('#build')
    check(P('lista de inválidos limitada a 10 + "e mais N"'), '… e mais 5' in txt(page, '#err'))
    reset(); page.click('#build')
    check(P('gerar sem nada: mensagem de erro'), 'Nenhum Item ID encontrado' in txt(page, '#err') and txt(page, '#sTotal') == '0')
    reset(); fill(page, '123'); page.click('#build')
    check(P('só inválidos: mensagem específica'), 'Nenhum Item ID válido' in txt(page, '#err'))
    reset(); fill(page, '41724460599', shop=''); page.click('#build')
    check(P('sem Shop ID: avisa mas gera o link'), 'Shop ID não informado' in txt(page, '#err') and txt(page, '#sTotal') == '1')

    # ----- formatos de entrada e Info/Logs
    reset()
    fill(page, 'https://shopee.com.br/produto-legal-i.999888777.41724460599\n'
               'https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=555&itemId=41724460600\n'
               '41724460601\n1573761197 41724460602\nItem ID: 41724460603')
    page.click('#build')
    urls = page.evaluate("[...document.querySelectorAll('#batches a')].map(a => a.href)")
    base = 'https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=%s&itemId=%s'
    check(P('formatos: link da Shopee, do Admin, ID puro, Shop+Item, rótulo'),
          urls == [base % ('999888777', '41724460599'), base % ('555', '41724460600'), base % ('1573761197', '41724460601'),
                   base % ('1573761197', '41724460602'), base % ('1573761197', '41724460603')], str(urls))
    page.click("#tabSeg button[data-tab='Log']"); page.click('#build')
    u = page.evaluate("[...document.querySelectorAll('#batches a')].map(a => a.href)")
    check(P('Logs gera tab=Log'), all('tab=Log&' in x for x in u))
    check(P('seletor: só Logs ativo + aria-pressed'),
          page.evaluate("[...document.querySelectorAll('#tabSeg button')].map(b => b.classList.contains('active') + ':' + b.getAttribute('aria-pressed'))") == ['false:false', 'true:true'])
    page.click("#tabSeg button[data-tab='Info']"); page.click('#build')
    check(P('Info gera tab=Info'), all('tab=Info&' in x for x in page.evaluate("[...document.querySelectorAll('#batches a')].map(a => a.href)")))
    reset(); fill(page, 'Shop ID: 777\n41724460599\n1573761197 41724460600\n41724460601', shop='999'); page.click('#build')
    check(P('prioridade da loja: própria > linha Shop ID > formulário'),
          [x.split('shopId=')[1].split('&')[0] for x in page.evaluate("[...document.querySelectorAll('#batches a')].map(a => a.href)")] == ['777', '1573761197', '777'])
    reset(); fill(page, '\n'.join(ids(5))); page.fill('#size', '2'); page.click('#build')
    check(P('lote 2: 3 lotes [2,2,1]'), page.eval_on_selector_all('.batch', "e => e.map(b => b.querySelectorAll('li').length)") == [2, 2, 1])
    for bad in ['', '0', '-3']:
        page.fill('#size', bad); page.click('#build')
        check(P(f"lote '{bad}' usa o padrão 20"), txt(page, '#sBatches') == '1')

    # ----- abertura em lotes
    reset(); fill(page, '\n'.join(ids(45))); page.fill('#size', '20'); page.click('#build')
    check(P('estado Pronto para abrir'), txt(page, '#stateBadge') == 'Pronto para abrir' and 'Abrir lote 1 de 3 (20)' in txt(page, '#next'))
    page.click('#next')
    check(P('lote 1 abre 20'), page.evaluate('__opened.length') == 20 and txt(page, '#sOpened') == '20')
    check(P('estado Processando após lote parcial da lista'), txt(page, '#stateBadge') == 'Processando')
    page.click('#next'); page.click('#next')
    op = page.evaluate('__opened')
    check(P('3 lotes abrem 45 sem repetir'), len(op) == 45 and len(set(op)) == 45)
    check(P('estado Concluído, botão desabilitado'), txt(page, '#stateBadge') == 'Concluído' and page.is_disabled('#next') and 'Todos abertos' in txt(page, '#next'))
    check(P('stepper: 3 etapas concluídas ao final'), page.evaluate("document.querySelectorAll('#stepper li.done').length") == 3)
    check(P('barra de progresso 100%'), page.get_attribute('#progress', 'aria-valuenow') == '100')
    check(P('Abrir de novo reabre o lote inteiro'), (page.click('.batch:nth-child(3) .btn'), page.evaluate('__opened.length'))[1] == 50)
    check(P('abertas com opener = null (segurança)'), all(r['opener'] is None for r in page.evaluate('__ret')))

    reset(); fill(page, '\n'.join(ids(30))); page.fill('#size', '10'); page.click('#build')
    page.click('.batch:nth-child(3) .btn')
    check(P('lote fora de ordem: 10 abertos e próximo continua o lote 1'), txt(page, '#sOpened') == '10' and 'Abrir lote 1 de 3' in txt(page, '#next'))
    page.click('#next'); page.click('#next')
    check(P('fora de ordem: conclui sem repetir'), txt(page, '#stateBadge') == 'Concluído' and len(set(page.evaluate('__opened'))) == 30)

    # ----- pop-ups bloqueados e recuperação
    reset(); fill(page, '\n'.join(ids(30))); page.fill('#size', '30'); page.click('#build')
    page.evaluate('window.__limit = 7'); page.click('#next')
    check(P('bloqueio: 7 abertos'), page.evaluate('__opened.length') == 7 and txt(page, '#sOpened') == '7')
    check(P('bloqueio: aviso, selo e mensagem'), page.is_visible('#popupFix') and txt(page, '#stateBadge') == 'Pop-ups bloqueados' and 'Abriu 7, o Chrome bloqueou 23' in txt(page, '#status'))
    check(P('bloqueio: botão Abrir restantes (23)'), 'Abrir restantes (23)' in txt(page, '#next'))
    page.evaluate('window.__limit = Infinity'); page.click('#next')
    op = page.evaluate('__opened')
    check(P('recuperação: 30 abertos, nenhum perdido ou repetido'), len(op) == 30 and len(set(op)) == 30)
    check(P('recuperação: aviso some e fica Concluído'), not page.is_visible('#popupFix') and txt(page, '#stateBadge') == 'Concluído')

    reset(); fill(page, '\n'.join(ids(40))); page.fill('#size', '20'); page.click('#build')
    page.click('#next'); page.evaluate('window.__limit = 25'); page.click('#next')
    check(P('bloqueio no lote 2: 25 abertos'), page.evaluate('__opened.length') == 25 and txt(page, '#stateBadge') == 'Pop-ups bloqueados')
    page.evaluate('window.__limit = Infinity'); page.click('#next')
    check(P('lote 2 recuperado: 40 únicos'), len(set(page.evaluate('__opened'))) == 40)

    # CORREÇÃO 2: o aviso de pop-ups não pode ficar órfão
    reset(); fill(page, '\n'.join(ids(30))); page.fill('#size', '30'); page.click('#build')
    page.evaluate('window.__limit = 5'); page.click('#next')
    check(P('aviso visível após o bloqueio'), page.is_visible('#popupFix'))
    page.evaluate('window.__limit = Infinity'); page.click('#build')
    check(P('CORREÇÃO: Gerar links de novo esconde o aviso de pop-ups'), not page.is_visible('#popupFix') and txt(page, '#stateBadge') == 'Pronto para abrir')
    page.evaluate('window.__limit = 5'); page.click('#next'); page.click('#resetActions')
    check(P('Reset esconde o aviso de pop-ups'), not page.is_visible('#popupFix'))

    # ----- cópia
    reset(); fill(page, '\n'.join(ids(45))); page.click('#build')
    btn = page.locator('#tracker .block button'); btn.click(); page.wait_for_timeout(120)
    check(P('copiar IDs: 19 primeiros'), page.evaluate('window.__clip') == '; '.join(ids(45)[:19]))
    check(P('copiar IDs: botão mostra Copiado'), 'Copiado' in btn.inner_text())
    check(P('copiar IDs: toast de confirmação'), '19 IDs copiados' in txt(page, '#toast'))
    # CORREÇÃO 1: duplo clique não trava o botão
    btn.click(); page.wait_for_timeout(200); btn.click(); page.wait_for_timeout(1900)
    check(P("CORREÇÃO: dois cliques rápidos não prendem o botão em 'Copiado'"), btn.inner_text().strip() == 'Copiar IDs' and 'copied' not in (btn.get_attribute('class') or ''), btn.inner_text())
    # CORREÇÃO 4: não confirma cópia que falhou
    page.evaluate('window.__clip = null; window.__clipFail = true')
    page.evaluate("document.execCommand = () => false")
    btn.click(); page.wait_for_timeout(200)
    check(P("CORREÇÃO: cópia que falha mostra erro e NÃO diz 'Copiado'"),
          'Não foi possível copiar' in txt(page, '#toast') and 'Copiado' not in btn.inner_text())
    page.evaluate('window.__clipFail = false')
    page.evaluate('window.__opened = []'); page.evaluate('window.__limit = 3'); page.fill('#size', '30'); page.click('#build'); page.click('#next')
    check(P('botões Copiar do aviso de pop-ups'), page.is_visible('#popupFix'))
    page.click('#popupFix .btn-mini >> nth=1'); page.wait_for_timeout(120)
    check(P('copiar file:///*'), page.evaluate('window.__clip') == 'file:///*')

    # ----- Reset
    reset(); fill(page, '\n'.join(ids(45))); page.fill('#size', '20'); page.click('#build'); page.click('#next')
    page.click("#tabSeg button[data-tab='Log']")
    check(P('botões antigos removidos (Limpar, Copiar links, Recomeçar)'), all(page.query_selector(x) is None for x in ('#clear', '#copy', '#reset')))
    page.click('#resetActions')
    check(P('Reset: campos, resultados e Case Tracker limpos'),
          page.input_value('#input') == '' and page.input_value('#defShop') == '' and txt(page, '#sTotal') == '0' and txt(page, '#sOpened') == '0'
          and page.eval_on_selector_all('#tracker .block', 'e => e.length') == 0 and txt(page, '#stateBadge') == 'Aguardando processamento')
    check(P('Reset: volta para Info'), page.evaluate("document.querySelector('#tabSeg button.active').dataset.tab") == 'Info')
    check(P('Reset: lote continua 20 e cursor na caixa'), page.input_value('#size') == '20' and page.evaluate('document.activeElement.id') == 'input')
    check(P('Reset: etapa 1 e contadores zerados'),
          page.evaluate("document.querySelector('#stepper li.active').dataset.step") == '1' and (txt(page, '#sFound'), txt(page, '#sValid')) == ('0', '0') and not page.is_visible('#pInvalid'))

    # ----- stepper e guia
    reset(); fill(page, '\n'.join(ids(5))); page.click('#build')
    check(P('stepper: após gerar, etapa 2 ativa e etapa 1 feita'),
          page.evaluate("document.querySelector('#stepper li.active').dataset.step") == '2' and page.evaluate("document.querySelectorAll('#stepper li.done').length") == 1)
    page.click('#helpToggle')
    check(P('guia abre com 6 etapas'), page.is_visible('#helpPanel') and page.eval_on_selector_all('.guide-steps li', 'e => e.length') == 6 and 'Fechar guia' in txt(page, '#helpLabel'))
    check(P('guia: animação de pop-ups presente'), page.evaluate("getComputedStyle(document.querySelector('.gdlg')).animationName") == 'gshow')
    page.click('#helpToggle')
    check(P('guia fecha'), not page.is_visible('#helpPanel') and txt(page, '#helpLabel') == 'Como funciona')

    # ----- marca e rodapé
    check(P('título, subtítulo e rodapé'), page.title() == 'Abertura em Massa Anúncios'
          and txt(page, '.sub') == 'Abra anúncios em massa no Admin Listing e prepare os IDs para o Case Tracker.'
          and txt(page, '.footer') == 'Developed by Pedro Freitas © 2026')
    check(P('logo carregada'), page.evaluate("document.querySelector('.brand-logo img').naturalWidth > 0"))

    check(P('sem erros de JavaScript'), not errors, '; '.join(errors))
    page.close()


def run_responsive(browser, label, url):
    P = lambda n: f'[{label}] {n}'
    widths = [320, 360, 390, 414, 600, 768, 900, 1024, 1280, 1600, 1920]
    for w in widths:
        errors = []
        page = new_page(browser, errors, width=w)
        page.goto(url)
        page.fill('#defShop', '1573761197'); page.fill('#input', '\n'.join(ids(45)) + '\n12345')
        page.click('#build'); page.click('#next')
        page.evaluate('window.__limit = window.__opened.length + 3'); page.click('#next')
        page.click('#helpToggle'); page.wait_for_timeout(200)
        r = page.evaluate("""(() => {
          const W = document.documentElement.clientWidth, bad = [];
          document.querySelectorAll('body *').forEach(e => {
            const r = e.getBoundingClientRect();
            if (r.width && (r.right > W + 1 || r.left < -1) && !e.closest('.batches,textarea') && getComputedStyle(e).position !== 'fixed')
              bad.push((e.className || e.tagName) + ':' + Math.round(r.right));
          });
          return [document.documentElement.scrollWidth > W, bad.slice(0, 4)];
        })()""")
        check(P(f'{w}px: sem rolagem horizontal nem elementos fora da tela'), not r[0] and not r[1], str(r))
        page.close()
    # alvos de toque no celular
    errors = []
    page = new_page(browser, errors, width=390)
    page.goto(url)
    small = page.evaluate("""[...document.querySelectorAll('.btn:not(.btn-mini)')].filter(b => b.offsetParent && b.getBoundingClientRect().height < 38).map(b => b.id || b.textContent.trim())""")
    check(P('390px: botões principais com altura de toque >= 38px'), not small, str(small))
    page.close()


def run_independent_single(browser):
    """A versão single precisa funcionar sozinha, copiada para uma pasta vazia."""
    tmp = pathlib.Path(tempfile.mkdtemp())
    shutil.copy(ROOT / 'MassOpen-single.html', tmp / 'so-o-arquivo.html')
    errors = []
    page = new_page(browser, errors)
    page.goto((tmp / 'so-o-arquivo.html').as_uri())
    fill(page, '\n'.join(ids(25))); page.click('#build')
    ok = page.evaluate("document.querySelector('.brand-logo img').naturalWidth > 0")
    check('[single] funciona isolada em uma pasta vazia (logo e lógica)', ok and txt(page, '#sTotal') == '25' and not errors, str(errors))
    ext = page.evaluate("[...document.querySelectorAll('link[href],script[src],img[src]')].map(e => e.getAttribute('href') || e.getAttribute('src')).filter(u => !u.startsWith('data:'))")
    check('[single] nenhuma dependência externa', not ext, str(ext))
    page.close()
    shutil.rmtree(tmp, ignore_errors=True)


def run_redirect(browser):
    errors = []
    page = new_page(browser, errors)
    page.goto((ROOT / 'MassOpen.html').as_uri())
    page.wait_for_selector('#build')
    check('[MassOpen.html] redireciona para a versão modular', page.url.endswith('/index.html') and not errors)
    page.close()


def run_equivalence(browser):
    """Mesma entrada na versão oficial e na reconstruída: resultados idênticos."""
    rng = random.Random(7)
    lens = [9, 10, 11, 11, 11, 11, 12]

    def dg(n):
        return ''.join(str(rng.randint(0, 9)) for _ in range(n))

    def line():
        item, shop = dg(rng.choice(lens)), dg(rng.choice([8, 9, 10]))
        return rng.choice([
            lambda: item, lambda: f'{shop} {item}', lambda: f'https://shopee.com.br/x-i.{shop}.{item}',
            lambda: f'detail?tab=Log&region=BR&shopId={shop}&itemId={item}', lambda: f'Item ID: {item}',
            lambda: f'Shop ID: {shop}', lambda: f'Shop ID: {shop} Item ID: {item}', lambda: '', lambda: 'lixo', lambda: item + ' ' + item,
        ])()

    def run(url, cfg):
        e = []
        pg = new_page(browser, e)
        pg.goto(url)
        pg.fill('#input', cfg['text']); pg.fill('#defShop', cfg['shop']); pg.fill('#size', cfg['size'])
        pg.click(f"#tabSeg button[data-tab='{cfg['tab']}']"); pg.click('#build')
        out = {
            'urls': pg.evaluate("[...document.querySelectorAll('#batches a')].map(a => a.href)"),
            'counts': [txt(pg, s) for s in ('#sTotal', '#sBatches', '#sRemoved', '#sFound', '#sDup', '#sValid', '#sInvalid')],
            'sizes': pg.eval_on_selector_all('.batch', "e => e.map(b => b.querySelectorAll('li').length)"),
            'tracker': tracker_text(pg), 'err': txt(pg, '#err') if pg.is_visible('#err') else '',
            'next': txt(pg, '#next'), 'state': txt(pg, '#stateBadge'),
        }
        pg.evaluate('window.__limit = 4'); pg.click('#next') if not pg.is_disabled('#next') else None
        out['after_open'] = [pg.evaluate('__opened.length'), txt(pg, '#stateBadge'), txt(pg, '#next')]
        pg.close()
        return out

    same, diff = 0, []
    for i in range(60):
        cfg = {'text': '\n'.join(line() for _ in range(rng.randint(0, 40))), 'shop': rng.choice(['', dg(10), 'x' + dg(9)]),
               'size': rng.choice(['', '0', '3', '7', '20', '50']), 'tab': rng.choice(['Info', 'Log'])}
        a, b = run(OFFICIAL.as_uri(), cfg), run((ROOT / 'index.html').as_uri(), cfg)
        if a == b:
            same += 1
        else:
            diff.append((i, [k for k in a if a[k] != b[k]]))
    check(f'equivalência com a versão oficial: {same}/60 cenários aleatórios idênticos', not diff, str(diff[:3]))


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for t in TARGETS:
            print(f'\n===== {t} =====')
            run_functional(browser, t, (ROOT / t).as_uri())
            run_responsive(browser, t, (ROOT / t).as_uri())
        print('\n===== extras =====')
        run_independent_single(browser)
        run_redirect(browser)
        run_equivalence(browser)
        browser.close()
    failed = [n for n, ok in results if not ok]
    print(f'\n{len(results) - len(failed)}/{len(results)} verificações passaram')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
