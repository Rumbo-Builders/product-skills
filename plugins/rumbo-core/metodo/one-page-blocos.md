# Método: os blocos do one page

O one page nasceu para time de produto, e por isso fixou a forma dele: roadmap em
faixas, indicadores, ação e decisão. Times de marketing, jurídico, financeiro e
comercial precisam de outra forma, e quando não a encontram montam a página à mão,
fora da régua, sem versão e sem ligação com os objetivos da casa. Este arquivo é o
catálogo que resolve isso sem abrir mão da régua: **um núcleo que todo one page
tem, e blocos tipados que cada time escolhe.**

O que é um bom one page continua em `one-page.md`. Aqui mora só a forma.

## O núcleo

Todo one page, de qualquer time, tem:

- **o insight**, a frase do que mudou nesta versão;
- **objetivos**, com a leitura de cada resultado-chave e o status com o motivo do
  dono;
- **ação e decisão**, de três a quatro itens centrais, nos seis gêneros;
- **procedência** em todo número.

O núcleo não sai de nenhum desenho. Um time pode mudar o nome da aba onde ele
mora, nunca tirá-lo.

## O desenho de um time

O desenho diz quais abas a página tem, em que ordem, que blocos cada aba mostra e
com que título:

```json
{ "tipo": "marketing",
  "abas": [ { "slug": "one-page", "titulo": "One page",
              "blocos": [ { "tipo": "nucleo" }, { "tipo": "indicadores", "titulo": "Leitura da semana" } ] } ] }
```

- **É do time, e muda raramente.** Com o sistema da casa, é configuração do squad,
  e o servidor congela o vigente em cada versão publicada. Sem servidor, mora em
  `.rumbo/one-page.config.json` e viaja em `meta.desenho` de cada versão. Nos dois,
  a versão antiga mostra o desenho que tinha.
- **A primeira aba tem o núcleo**: `insight`, `objetivos` e `decisoes`, juntos no
  atalho `nucleo` ou soltos, para caber outro bloco entre eles (o preset de produto
  põe o roadmap e os indicadores ali no meio).
- **Bloco só entra se alguém do time o lê toda semana.** Bloco que ninguém atualiza
  vira "a definir" permanente, e o leitor aprende a pular a página.
- **O título é do time; o que o bloco exige, não.** "Leitura da semana" no lugar de
  "Indicadores que importam" é escolha de registro. A régua do bloco é a mesma.
- **Um bloco aparece uma vez**, exceto o roadmap, que pode aparecer nos dois cortes,
  e os blocos livres (`texto`, `html`, `cartoes`, `aviso`), que aparecem quantas
  vezes o time quiser, cada um com o seu `ref`.
- No máximo seis abas e vinte blocos por aba.

Desenhos de partida por tipo de time estão em
`skills/rumbo-one-page/scripts/desenhos.json`: produto, marketing, comercial,
jurídico, financeiro, operações e outro. São ponto de partida para a conversa,
nunca imposição.

## O catálogo

| Bloco | O que mostra | Alças | O que exige |
|---|---|---|---|
| `insight` | a frase do que mudou | `insight` do envelope | obrigatório ao publicar |
| `objetivos` | os KRs, agrupados por objetivo | `okr` | o que `okr.md` pede do KR; `payload.objetivo { slug, titulo }` agrupa |
| `decisoes` | ação e decisão | `decisao` | os seis gêneros de `one-page.md` |
| `nucleo` | atalho: insight, objetivos e decisões, nessa ordem | | |
| `indicadores` | a tabela das leituras, com a origem | leituras sem categoria `saude` | origem em toda leitura; número só pelo marcador no corpo |
| `saude` | indicadores de saúde, com a série | leituras com `categoria: "saude"` | a mesma regra das leituras |
| `trilha_mensal` | a meta de cada mês de cada KR, e o realizado | `meta_mes` | `kr` que existe, `periodo` AAAA-MM, `alvo` número ou "a definir"; realizado com fonte |
| `roadmap` | o roadmap publicado, `corte: "enxuto"` ou `"detalhado"` | o artefato de roadmap | o que `one-page.md` já pede |
| `acoes` | as ações para chegar lá | `acao` | prazo, status no vocabulário fechado, e o `okr` que ela move |
| `verba` | aprovado contra realizado, por período | `verba` | aprovado numérico e fonte, sempre |
| `checklist` | itens de conformidade ou de implantação | `checklist` | dono e prazo; `feito` verdadeiro ou falso |
| `funil` | estágios de um pipeline | `funil` | `ordem`, a `regra` do que conta, `contagem` numérica |
| `outras_frentes` | o que anda e não serve objetivo nenhum | `frente` | curto; se cresce, falta um objetivo |
| `texto` | sem `ref`, o corpo em prosa; com `ref`, um texto do time | `body_md`, ou o item `texto` | `payload.md`; marcador para todo número |
| `html` | o HTML pronto do time, intacto, numa caixa isolada | `html` | `ref`; `payload.html`, `fonte` e `data` AAAA-MM-DD |
| `cartoes` | números de resumo em cartões | `cartoes` | `ref`; `payload.cartoes[] { rotulo, valor, subtexto? }`, valor pelo marcador |
| `aviso` | uma nota destacada | `aviso` | `ref`; `payload.md` e `tom` `info` ou `atencao` |

### Objetivos e KRs

- Cada alça `okr` é um resultado-chave medido: baseline, meta, unidade, direção e o
  atual. `payload.objetivo` agrupa os KRs do mesmo objetivo; quando os OKRs vêm do
  sistema da casa, é o objetivo de lá, e eles não se redigitam.
- O status do objetivo é `rota` (`no_ritmo`, `em_risco`, `fora_de_rota`) com
  `rota_motivo`, na voz do dono, como em `okr.md`.
- **A trilha mensal** (`meta_mes`, uma alça por KR e por mês) diz se o KR está na
  rota mês a mês.
- **"A definir" é lacuna, não célula.** Exatamente essa string, no alvo ou na meta.
  Ela aparece na página e entra no briefing como pergunta, com o dono. Página com
  quase tudo "a definir" precisa de uma conversa antes de uma publicação.

### Ações para chegar lá

- Uma ação tem **prazo** (AAAA-MM-DD ou AAAA-MM), **status** e o **KR que ela move**
  (`kr`, o slug da alça `okr`). Ação que não move KR nenhum é outra frente.
- O status tem vocabulário fechado: `realizado`, `confirmado`, `em_andamento`,
  `planejado`, `a_propor`, `negociado`, `bloqueado`, `cancelado`. Palavra fora da
  lista reprova, porque é por ela que o leitor separa o que está de pé do que é
  intenção. Cancelada fica visível, riscada: a decisão de largar é informação.
- Ação vencida sem status novo é o primeiro sinal da semana.

### Verba

- Uma alça por rubrica e por período: `periodo` AAAA-MM, `aprovado` numérico,
  `realizado` quando houver, e **fonte sempre** (de onde vem o aprovado, ou o
  extrato do realizado).
- `meta.verba_total`, quando declarado, fecha com a soma do aprovado, com
  tolerância de um centavo. Total que não fecha reprova: é o número que alguém vai
  repetir em reunião.

### Checklist

- Item, dono e prazo. Feito ou não feito, sem meio-termo; "em andamento" é ação, e
  vai para o bloco de ações. Item vencido e não feito é sinal.

### Indicadores

- A tabela mostra só as colunas que alguma linha usa: anterior, atual, meta, prazo,
  status, as colunas do desenho, o que diz.
- Na leitura: `meta { valor, rotulo, regra }`. `valor` é o número que a barra usa;
  `rotulo` é como a meta se lê na coluna ("48 contas"), e sem ele sai o valor;
  `regra` é texto livre (`acima_de` e `abaixo_de` viram ≥ e ≤). `baseline` faz a
  barra medir do ponto de partida até a meta. `prazo` é texto ("dez/26").
- `legenda` é o status em palavras ("Em andamento", "A apurar"): sem número, só
  ela aparece, sem barra. A barra é sempre calculada, nunca digitada.
- `subtexto` vai sob o nome do indicador. Colunas próprias do time:
  `colunas: [{ slug, titulo }]` no bloco (até seis), e `colunas: { slug: "texto" }`
  na leitura.
- **A definição vale de novo a cada envio.** Reenviar `meta`, `prazo` ou `unidade`
  atualiza o indicador; campo que não vem fica como estava. Com o módulo,
  `indicador_editar` corrige sem publicar e `indicador_arquivar` tira da lista.

### Funil

- Cada estágio declara a **regra do que conta** ("proposta enviada com preço"), a
  ordem e a contagem. Contagem sem regra é número que cada um lê de um jeito.
- `exibicao: "funil"` no bloco desenha degraus que estreitam, numerados pela
  posição, com os critérios recolhidos embaixo; `"barras"` (o padrão) é a lista.
- `empresas: ["Acme", ...]` lista quem está no estágio; `unidade` por estágio, ou
  `meta.funil { unidade, legenda }` para o funil todo.
- `fora_do_funil: true` é a etapa que só tem critério (diagnóstico, perdido): pede
  `ordem` e `regra`, não pede contagem, e aparece só nos critérios.

### Blocos livres e material pronto do time

- **O material do time entra como veio.** Quando o time já tem a página montada (um
  HTML, uma planilha, um texto), ela não se reescreve, não se completa e não se
  resume: o HTML vai inteiro num bloco `html`, com `fonte` e `data`; o texto vai
  num item `texto` com `do_time: true`. A régua da casa (travessão, vocabulário,
  pontuação) não corrige palavra do time.
- **Bloco estruturado só para dado vivo.** OKRs, indicadores e funil vêm da origem
  e da leitura, e por isso viram blocos da casa; o resto do material fica livre.
- **O que não cabe vira lista para a pessoa, nunca texto no corpo.** Número sem
  leitura, campo que o servidor não guarda, parte que não tem bloco: diga na
  conversa, com o que falta para caber.
- Número em bloco livre continua pelo marcador `{{slug}}`, também dentro do HTML; o
  servidor congela o valor e o escapa. O HTML roda isolado: sem rede, sem
  formulário, sem acesso à página de fora; script dentro dele roda só na caixa.

### Markdown

Corpo e itens de texto aceitam título (`##`), lista, **negrito**, `código`, e nos
itens de texto também: tabela (`| a | b |`, com `|---|` opcional),
`:::detalhes Título` ... `:::` (recolhível) e `:::aviso info|atencao` ... `:::`.
Caixa pode ter caixa dentro. Tabela no corpo continua reprovada: o corpo é prosa.

### Cortes

Um corte (a foto de uma data) é uma versão. `meta.corte` (AAAA-MM-DD) faz o seletor
de versões mostrar a data do corte no lugar da data de publicação, e por isso um
corte atrasado entra no lugar certo da conversa.

## O que a régua confere

O `validar.sh` do one page reprova: bloco fora do catálogo; primeira aba sem
insight, objetivos e decisões; bloco repetido; alça de um tipo cujo bloco não está
no desenho; ação sem prazo ou com status fora da lista; ação ou meta do mês
apontando KR que não existe; meta do mês sem período AAAA-MM; verba sem aprovado
numérico ou sem fonte; total de verba declarado que não fecha; checklist sem dono
ou sem `feito`; funil sem regra ou sem contagem numérica; bloco livre sem `ref`;
item livre sem bloco que aponte para ele; html sem `fonte` ou `data`; aviso com tom
fora da lista; cartão sem rótulo ou valor; marcador sem leitura no corpo ou em item
livre; `empresas` que não é lista; `exibicao` fora de `barras` e `funil`;
`meta.corte` fora de AAAA-MM-DD. Avisa: "a definir";
ação sem KR; bloco do desenho sem nenhuma alça; número escrito à mão em item livre; prazo vencido em ação não
realizada ou em checklist não feito.

O que a máquina não vê: se o bloco é lido toda semana, se o título diz o que o
leitor procura, se o desenho cabe na pessoa que vai mantê-lo.
