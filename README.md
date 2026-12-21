<div align="center">

<img src="MassOpener/assets/massopener-icon.png" alt="Logo do MassOpener" height="110">

# MassOpener

### Abertura de anúncios em massa

Cole seus Item IDs, gere os links do Admin Listing da Shopee, abra os anúncios em lotes<br>e prepare os IDs para o Case Tracker em poucos cliques.

![Plataforma](https://img.shields.io/badge/plataforma-Google%20Chrome-EE4D2D?style=flat-square&logo=googlechrome&logoColor=white)
![Tecnologia](https://img.shields.io/badge/HTML%20%C2%B7%20CSS%20%C2%B7%20JavaScript-sem%20depend%C3%AAncias-24292F?style=flat-square)
![Instalação](https://img.shields.io/badge/instala%C3%A7%C3%A3o-nenhuma-12B76A?style=flat-square)
![Licença](https://img.shields.io/badge/licen%C3%A7a-Apache--2.0-1D4ED8?style=flat-square)

<br>

<img src="MassOpener/docs/img/05-visao-geral-em-uso.png" alt="Interface do MassOpener durante uma abertura em lotes" width="880">

</div>

<br>

## Sumário

1. [Apresentação](#apresentação)
2. [Demonstração](#demonstração)
3. [Principais funcionalidades](#principais-funcionalidades)
4. [Como começar](#como-começar)
5. [Como utilizar](#como-utilizar)
6. [Formatos aceitos](#formatos-aceitos)
7. [Abertura em lotes](#abertura-em-lotes)
8. [Pop-ups do Chrome](#pop-ups-do-chrome)
9. [Case Tracker](#case-tracker)
10. [Perguntas frequentes](#perguntas-frequentes)
11. [Informações técnicas](#informações-técnicas)
12. [Para desenvolvedores](#para-desenvolvedores)
13. [Licença e créditos](#licença-e-créditos)

---

## Apresentação

Em um chamado de Listings, a lista de anúncios chega com dezenas, às vezes centenas, de Item IDs. Para analisar cada um é preciso montar o link do Admin Listing, abrir a aba certa e repetir o processo até o fim da lista.

O **MassOpener** automatiza essa etapa mecânica:

- você cola a lista de IDs uma única vez;
- a ferramenta valida, remove repetições e monta os links corretos;
- os anúncios são abertos em lotes que você controla;
- os IDs do Case Tracker ficam prontos para colar no In-house.

Não há instalação, servidor ou conta. Basta abrir um arquivo HTML no Chrome, e os dados nunca saem do seu navegador.

---

## Demonstração

<div align="center">
<img src="MassOpener/docs/img/fluxo-demo.gif" alt="Demonstração do fluxo completo: colar IDs, gerar links, abrir em lotes e copiar para o Case Tracker" width="760">
<br>
<sub>O fluxo completo: colar os IDs, gerar os links, abrir em lotes e copiar para o Case Tracker.</sub>
</div>

<br>

A interface é organizada em três cards, na ordem de uso. O indicador no topo mostra em qual etapa você está.

| 1. Inserir anúncios | 2. Abrir anúncios |
| :---: | :---: |
| <img src="MassOpener/docs/img/02-card1-inserir.png" alt="Card 1: Inserir anúncios" width="380"> | <img src="MassOpener/docs/img/03-card2-abrindo.png" alt="Card 2: Abrir anúncios" width="380"> |
| <sub>Aba de destino, Shop ID, lista de IDs e contadores ao vivo.</sub> | <sub>Indicadores, barra de progresso e abertura em lotes.</sub> |

<div align="center">
<img src="MassOpener/docs/img/06-card3-case-tracker.png" alt="Card 3: Preparar IDs para o Case Tracker" width="760">
<br>
<sub><b>3. Preparar IDs para o Case Tracker</b>: os 19 primeiros IDs, prontos para copiar.</sub>
</div>

---

## Principais funcionalidades

|  |  |
| --- | --- |
| **Abertura em massa**<br>Cole a lista inteira e abra os anúncios sem montar link por link. | **Info ou Logs (Reason Code)**<br>Escolha qual aba do anúncio será aberta no Admin Listing. |
| **Geração automática de links**<br>Cada Item ID vira o link correto, com o Shop ID aplicado. | **Abertura por lotes**<br>Defina quantos anúncios abrir por vez (padrão: 20). |
| **Identificação de duplicados**<br>Repetições são contadas e removidas automaticamente. | **Validação de Item IDs**<br>Todo Item ID precisa ter 11 dígitos; linhas inválidas são listadas. |
| **Recuperação de pop-ups bloqueados**<br>O que o Chrome barrou fica guardado e pode ser aberto depois. | **Preparação do Case Tracker**<br>Os 19 primeiros IDs válidos e únicos, separados por `;`. |

---

## Como começar

> [!TIP]
> Use o **`MassOpen-single.html`**. É um arquivo único e independente: já contém o visual, a lógica e as imagens, e funciona sem internet.

1. Abra o [`MassOpen-single.html`](MassOpener/MassOpen-single.html) aqui no GitHub e clique em **Download raw file** (ícone de download no canto superior direito do arquivo). Também é possível baixar o repositório inteiro em **Code → Download ZIP**.
2. Conecte a VPN e entre no **Admin Listing** no Google Chrome.
3. Dê dois cliques no arquivo baixado para abri-lo no Chrome.
4. Na primeira vez, [libere os pop-ups](#pop-ups-do-chrome) (configuração única, leva cerca de um minuto).

Ao abrir o arquivo, você verá esta tela, pronta para receber os IDs:

<div align="center">
<img src="MassOpener/docs/img/01-visao-geral-vazio.png" alt="Tela inicial do MassOpener" width="760">
</div>

> [!NOTE]
> A interface foi desenvolvida e testada para o **Google Chrome**, no computador.

---

## Como utilizar

O uso tem três etapas, que correspondem aos três cards da tela. Cada etapa tem uma função distinta:

| Etapa | O que faz | Botão principal |
| --- | --- | --- |
| **1. Inserir anúncios** | Lê, valida e gera os links | **Gerar links** |
| **2. Abrir anúncios** | Abre os links em lotes | **Abrir anúncios** |
| **3. Case Tracker** | Mostra os IDs para colar no In-house | **Copiar IDs** |

### 1. Inserir anúncios

<div align="center">
<img src="MassOpener/docs/img/07-seletor-info-logs.png" alt="Seletor segmentado entre Info e Logs (Reason Code)" width="300">
<br>
<sub>Seletor da aba de destino, aqui com <b>Logs (Reason Code)</b> escolhido.</sub>
</div>

1. Escolha a aba de destino:
   - **Info**: abre os detalhes do anúncio.
   - **Logs (Reason Code)**: abre direto a aba de log.
2. Preencha o **Shop ID**. Ele é aplicado a todos os anúncios que não trazem loja própria.
3. Cole os Item IDs em **Item IDs dos anúncios**, um por linha.
4. Defina **Anúncios por lote** (padrão: 20).
5. Clique em **Gerar links**.

Enquanto você digita, os contadores abaixo da caixa se atualizam:

| Contador | O que mostra |
| --- | --- |
| **IDs identificados** | Quantos IDs foram reconhecidos, contando repetições |
| **IDs duplicados** | Quantas repetições serão removidas |
| **IDs válidos** | Quantos IDs únicos serão usados |
| **Inválidos** | Linhas com problema. Só aparece quando existe alguma |

Ao clicar em **Gerar links**, as linhas inválidas são listadas abaixo do botão para que você possa corrigi-las. Se o Shop ID estiver vazio, a ferramenta avisa, mas ainda gera os links.

### 2. Abrir anúncios

Clique em **Abrir anúncios** para abrir o primeiro lote. O botão passa a indicar o próximo lote, por exemplo `Abrir lote 2 de 3 (20)`, até que tudo esteja aberto.

| Controle | Função |
| --- | --- |
| **Abrir anúncios** / **Abrir lote N** | Abre o próximo lote |
| **Abrir restantes (N)** | Aparece quando só parte do lote abriu. Continua de onde parou |
| **Abrir** / **Abrir de novo** | Botão de cada lote na lista. Abre ou reabre aquele lote |
| **Reset** | Limpa tudo e prepara uma nova abertura (veja abaixo) |

O botão **Reset** apaga Shop ID, IDs, links, progresso e Case Tracker, volta o seletor para **Info** e deixa o cursor pronto na caixa de IDs.

### 3. Preparar IDs para o Case Tracker

Os IDs aparecem em um único campo, já separados por ponto e vírgula. Clique em **Copiar IDs** e cole no In-house. Veja as regras em [Case Tracker](#case-tracker).

---

## Formatos aceitos

Você pode misturar formatos na mesma caixa. Cada linha é interpretada separadamente.

| Formato | Exemplo | Loja usada |
| --- | --- | --- |
| Item ID puro | `41724460599` | Shop ID do formulário |
| Shop ID e Item ID | `1573761197 41724460599` | A da própria linha |
| Link de produto da Shopee | `https://shopee.com.br/produto-exemplo-i.1573761197.41724460599` | A do link |
| Link do Admin Listing | `https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=1573761197&itemId=41724460599` | A do link |
| ID com rótulo | `Item ID: 41724460599` | Shop ID do formulário |
| Shop e Item com rótulo | `Shop ID: 1573761197 Item ID: 41724460599` | A da própria linha |

> [!TIP]
> Uma linha contendo **somente** `Shop ID: 1573761197` define a loja para os IDs das linhas seguintes que não trazem loja própria. A prioridade é: loja da própria linha, depois essa linha de Shop ID, depois o Shop ID do formulário.

**Link gerado** (aba **Info**):

```text
https://admin.listing.shopee.com/product/listing/detail?tab=Info&region=BR&shopId=1573761197&itemId=41724460599
```

Com a opção **Logs (Reason Code)**, o link usa `tab=Log` no lugar de `tab=Info`.

### IDs inválidos e duplicados

| Situação | Exemplo | O que acontece |
| --- | --- | --- |
| ID com menos de 11 dígitos | `4172446059` | Ignorado e listado como inválido |
| ID com mais de 11 dígitos | `417244605991` | Ignorado e listado como inválido |
| Linha sem número | `anuncio-sem-numero` | Ignorada e listada como inválida |
| ID repetido | `41724460599` duas vezes | Mantém a primeira ocorrência e soma em **Repetidos removidos** |

---

## Abertura em lotes

Abrir centenas de abas de uma vez pode travar o navegador. Por isso a lista é dividida em lotes do tamanho definido em **Anúncios por lote** (padrão 20; se o campo for deixado vazio ou em zero, vale 20).

<div align="center">
<img src="MassOpener/docs/img/11-indicadores-lotes.png" alt="Indicadores, barra de progresso e botão de abertura do card Abrir anúncios" width="400">
<br>
<sub>Indicadores, progresso e botão do próximo lote.</sub>
</div>

### Indicadores

| Indicador | Significado |
| --- | --- |
| **Total de anúncios** | IDs válidos e únicos que serão abertos |
| **Lotes** | Quantidade de lotes calculada |
| **Anúncios abertos** | Quantos já foram abertos |
| **Repetidos removidos** | Duplicados descartados na geração dos links |

A barra de progresso acompanha os anúncios abertos, e cada lote exibe um ✓ nos links já abertos.

### Estados

O selo no topo do card informa a situação atual:

| Selo | Quando aparece |
| --- | --- |
| **Aguardando processamento** | Ainda não há anúncios carregados |
| **Pronto para abrir** | Links gerados, nada aberto ainda |
| **Processando** | Há lotes abertos e outros por abrir |
| **Existem anúncios restantes** | O lote atual foi aberto apenas em parte |
| **Pop-ups bloqueados** | O Chrome bloqueou algumas abas |
| **Concluído** | Todos os anúncios foram abertos |

Quando o último lote é aberto, as três etapas do indicador superior ficam marcadas como concluídas.

---

## Pop-ups do Chrome

Por padrão, o Chrome pode permitir **apenas uma aba por clique**. Se isso acontecer, a ferramenta mostra o aviso **"O Chrome está bloqueando as abas"** e guarda os anúncios que não abriram. Nenhum link é perdido.

<div align="center">
<img src="MassOpener/docs/img/04-card2-popups-bloqueados.png" alt="Aviso de pop-ups bloqueados no card Abrir anúncios" width="400">
</div>

### Liberar pop-ups (uma única vez)

<div align="center">
<img src="MassOpener/docs/img/10-popups-animacao.gif" alt="Animação mostrando como adicionar file:///* aos pop-ups permitidos do Chrome" width="480">
<br>
<sub>O mesmo passo a passo está no botão <b>Como funciona</b>, dentro do programa.</sub>
</div>

<br>

1. Abra uma aba nova e acesse `chrome://settings/content/popups`.
2. Em **Permitido enviar pop-ups e usar redirecionamentos**, clique em **Adicionar**.
3. Cole `file:///*` e confirme.
4. Volte ao MassOpener.

O aviso na tela traz botões **Copiar** para os dois endereços.

### Continuar de onde parou

1. Com os pop-ups liberados, clique em **Abrir restantes (N)**.
2. Os anúncios que faltavam são abertos, sem repetir os que já abriram.

> [!IMPORTANT]
> Se aparecer **Pop-ups bloqueados** e você ainda não fez a liberação, não clique em **Reset**. Ele apaga o progresso e os links. Libere os pop-ups e use **Abrir restantes**.

---

## Case Tracker

O card **Preparar IDs para o Case Tracker** organiza os IDs para colar no In-house.

| Regra | Detalhe |
| --- | --- |
| Quais IDs entram | Os **19 primeiros IDs válidos e únicos** da lista |
| Formato | `ID; ID; ID`, separados por ponto e vírgula |
| Menos de 19 IDs | Usa apenas os disponíveis |
| Mais de 19 IDs | Os excedentes ficam de fora, **somente** do Case Tracker |
| Cópia | Um único campo e um único botão **Copiar IDs** |

> [!NOTE]
> O limite de 19 vale **apenas** para o Case Tracker. A geração dos links e a abertura dos anúncios continuam usando **todos** os IDs válidos.

Quando há excedentes, um aviso informa quantos ficaram de fora do Case Tracker.

**Exemplo com 25 IDs válidos e únicos**

| Parte | Resultado |
| --- | --- |
| Links gerados | 25 links |
| Abertura em lotes | 25 anúncios (com lote de 20: 2 lotes) |
| Case Tracker | Os 19 primeiros IDs |
| Aviso exibido | 6 IDs excedentes não entram no Case Tracker |

```text
Saída no Case Tracker:
41724460000; 41724460001; 41724460002; ...; 41724460018
```

---

## Perguntas frequentes

<details>
<summary><b>Qual arquivo eu devo abrir?</b></summary>
<br>

O **`MassOpen-single.html`**. Ele é independente e é o que deve ser enviado a outras pessoas. O `index.html` é a versão de desenvolvimento e só funciona junto das pastas `css/`, `js/` e `assets/`.

</details>

<details>
<summary><b>Preciso instalar algo ou ter internet?</b></summary>
<br>

Não. O `MassOpen-single.html` é um arquivo único e funciona sem internet. Para que os anúncios abram corretamente, o Chrome precisa estar com a VPN ativa e logado no Admin Listing.

</details>

<details>
<summary><b>Abriu só uma aba por clique. O que fazer?</b></summary>
<br>

O Chrome está bloqueando pop-ups. Faça a [liberação única](#pop-ups-do-chrome) e clique em **Abrir restantes**. Os anúncios que não abriram continuam guardados.

</details>

<details>
<summary><b>Meu ID foi ignorado. Por quê?</b></summary>
<br>

O Item ID precisa ter exatamente **11 dígitos**. A linha aparece listada abaixo do botão **Gerar links**, e o contador **Inválidos** mostra quantas foram ignoradas. IDs vindos do Excel em notação científica (como `4.17E+10`) também são recusados: formate a coluna como texto antes de copiar.

</details>

<details>
<summary><b>Por que o Case Tracker mostra menos IDs que a minha lista?</b></summary>
<br>

Ele usa apenas os **19 primeiros IDs válidos e únicos**. Os links e a abertura usam todos os IDs. Um aviso no card informa quantos ficaram de fora.

</details>

<details>
<summary><b>Qual a diferença entre Info e Logs (Reason Code)?</b></summary>
<br>

**Info** abre os detalhes do anúncio. **Logs (Reason Code)** abre direto a aba de log. A escolha vale para todos os links gerados em seguida.

</details>

<details>
<summary><b>Apareceu o aviso "Shop ID não informado". O que significa?</b></summary>
<br>

Há IDs sem loja própria e o campo **Shop ID** está vazio. Os links são gerados mesmo assim, mas sem a loja. Preencha o Shop ID e clique em **Gerar links** novamente.

</details>

<details>
<summary><b>Como começo uma lista nova?</b></summary>
<br>

Clique em **Reset**. Ele limpa Shop ID, IDs, links, progresso e Case Tracker.

</details>

<details>
<summary><b>O botão Copiar não funcionou.</b></summary>
<br>

Se o navegador negar o acesso à área de transferência, a ferramenta tenta um método alternativo. Se ainda assim não for possível, ela avisa com uma mensagem vermelha em vez de confirmar a cópia. Nesse caso, clique dentro do campo de IDs, use `Ctrl + A` e `Ctrl + C`.

</details>

<details>
<summary><b>Funciona em outros navegadores ou no celular?</b></summary>
<br>

O fluxo foi desenvolvido e testado para o Google Chrome no computador. A interface se adapta a telas pequenas, mas abrir muitas abas em lote é pensado para o computador.

<div align="center">
<img src="MassOpener/docs/img/09-mobile-inserir.png" alt="Interface no celular: card Inserir anúncios" width="230">
&nbsp;&nbsp;
<img src="MassOpener/docs/img/09-mobile-abrir.png" alt="Interface no celular: card Abrir anúncios" width="230">
</div>
</details>

---

## Informações técnicas

O projeto tem duas versões com o mesmo funcionamento:

|  | `MassOpen-single.html` | `index.html` |
| --- | --- | --- |
| **Uso** | Recomendada para usar e compartilhar | Versão modular, fonte de desenvolvimento |
| **Arquivos necessários** | Apenas ele | `css/`, `js/` e `assets/` |
| **Internet** | Não precisa | Não precisa |
| **Conteúdo** | Visual, lógica e imagens embutidos | Carrega os arquivos externos |
| **Como é gerada** | Automaticamente, pelo `build-single.py` | Editada diretamente |

Detalhes de funcionamento:

- Tecnologia: HTML, CSS e JavaScript puros, sem bibliotecas e sem etapa de compilação.
- Os dados são processados no próprio navegador. Nada é enviado a servidores.
- Os scripts são clássicos (não módulos ES) de propósito: o Chrome bloqueia módulos em `file://`, e assim o programa funciona com um duplo clique.
- Os links são montados no formato `https://admin.listing.shopee.com/product/listing/detail?tab=<Info|Log>&region=BR&shopId=<shop>&itemId=<item>`.
- Cada aba é aberta sem manter referência à janela original (`opener` zerado).

<div align="center">
<img src="MassOpener/docs/img/08-guia-como-funciona.png" alt="Guia Como funciona dentro do programa" width="760">
<br>
<sub>O botão <b>Como funciona</b> abre este guia dentro do próprio programa.</sub>
</div>

---

## Para desenvolvedores

### Estrutura do projeto

```text
MassOpener/
├── index.html              versão modular (fonte principal)
├── MassOpen-single.html    versão independente (GERADA, não edite à mão)
├── MassOpen.html           atalho que redireciona para o index.html
├── css/
│   ├── style.css           design tokens, layout e componentes
│   └── guide.css           guia "Como funciona" e animação de pop-ups
├── js/
│   ├── config.js           constantes de negócio (11 dígitos, 19 IDs, lote 20...)
│   ├── parser.js           leitura e validação dos IDs (lógica pura, testável)
│   ├── ui.js               toast, mensagens e cópia para a área de transferência
│   └── app.js              estado, renderização dos cards e eventos
├── assets/                 logo e favicons com fundo transparente
├── docs/img/               capturas e animações usadas neste README
├── tests/
│   ├── parser.test.js      testes do analisador (Node)
│   ├── e2e.py              testes ponta a ponta (Playwright)
│   └── fixtures/           versão oficial original, usada como referência
├── build-single.py         gera o MassOpen-single.html
├── package.json            atalhos de comandos
├── .github/workflows/      verificação automática (CI)
├── LICENSE                 Apache-2.0
└── .gitignore
```

A ordem dos scripts importa: `config.js` → `parser.js` → `ui.js` → `app.js`. Cada módulo se registra em `window.MassOpener`.

### Executar localmente

Não é necessário servidor: basta abrir o `index.html` no Chrome. Se preferir servir por HTTP:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000/index.html`. No Codespaces, abra a porta **8000** na aba **Portas**.

### Fluxo de trabalho

A versão modular é a fonte principal. O arquivo único é sempre derivado dela:

```bash
# 1. edite index.html, css/*, js/* ou assets/*
# 2. regenere o arquivo independente
python3 build-single.py

# 3. confira se está sincronizado (código de saída 1 se não estiver)
python3 build-single.py --check
```

O `build-single.py` incorpora CSS, JavaScript e imagens (base64) e falha se sobrar alguma referência local.

### Testes

```bash
# Analisador de IDs (Node, sem dependências)
node tests/parser.test.js

# Ponta a ponta (Chromium via Playwright)
pip install playwright && playwright install chromium
python3 tests/e2e.py
```

| Suíte | O que cobre |
| --- | --- |
| `parser.test.js` | Todos os formatos de entrada, duplicados, inválidos, lotes, prioridade da loja, regra dos 19 e **30.000 linhas aleatórias comparadas com a versão oficial** |
| `e2e.py` | Fluxo completo nas duas versões: lotes, pop-ups bloqueados e recuperação, Case Tracker, Reset, indicadores de etapa, guia, cópia, segurança, **11 larguras de tela** e **60 cenários aleatórios comparados com a versão oficial** |

No GitHub, o workflow `.github/workflows/ci.yml` executa o teste do analisador e a verificação de sincronização a cada push e pull request.

### O que mudou na reconstrução

O código foi reconstruído a partir da versão oficial (`00033.html`), preservando todas as funcionalidades e regras de negócio. Os testes confirmam que o comportamento é idêntico, exceto nas correções abaixo:

| Correção | Antes | Agora |
| --- | --- | --- |
| Botão **Copiar** | Dois cliques rápidos deixavam o botão preso em "Copiado" | Mantém o rótulo original e reinicia o temporizador |
| Aviso de **pop-ups** | Continuava na tela após **Gerar links** de novo | Sempre reflete o estado real |
| Falha ao copiar | Confirmava "Copiado" mesmo sem copiar | Só confirma quando a cópia funcionou; senão avisa o erro |
| Telas de **320 px** | Rolagem horizontal por causa dos endereços do aviso | Quebra de linha segura em todos os textos longos |
| **Celular** | Campos pequenos e botões difíceis de tocar | Campos em coluna, alvos de toque maiores, sem zoom indesejado |
| **Segurança** | Abas abertas mantinham referência à janela original | `opener` zerado em cada aba |
| **Acessibilidade** | Seletor Info/Logs e etapa atual sem marcação para leitores de tela | `aria-pressed`, `aria-current` e avisos `aria-live` |
| **Código** | Um único arquivo com lógica e DOM misturados | Quatro módulos; o analisador é puro e testável |

---

## Licença e créditos

Distribuído sob a licença **Apache-2.0**. Consulte o arquivo [`LICENSE`](LICENSE).

<div align="center">
<br>
<sub>Developed by Pedro Freitas © 2026</sub>
</div>
