# Exemplo: Papo

Uma casa inteira, do conselho à semana do squad, feita só com as skills e o `node`:
a estratégia do ciclo com apostas e OKRs, o roadmap de um squad de produto e o one
page de dois times, em duas versões cada.

**Tudo aqui é ficção.** O Papo é um aplicativo de idiomas que não existe. A estratégia,
as apostas e as métricas são inspiradas no que o Duolingo publicou (o prospecto de 2021
e o texto de estratégia de 2025) e no relato de Jorge Mazal, "How Duolingo reignited
user growth" (2023). Pessoas e números são inventados. O encaixe nas perguntas da
cascata é leitura nossa: a empresa nunca publicou a estratégia nesse formato.

## O que tem aqui

| Arquivo | O que é |
|---|---|
| `estrategia-v1.json` | o nascimento do ciclo: cascata, três premissas, quatro apostas e quatro objetivos |
| `estrategia-v2.json` | o conselho do mês seguinte: uma premissa confirmada, uma escolha revisada, uma aposta morta e o elo mais fraco trocado |
| `roadmap-retencao.json` | o roadmap do squad de Retenção, em quinzenas |
| `one-page-retencao-semana-1.json`, `-semana-2.json` | o one page de um time de produto |
| `one-page-marketing-semana-1.json`, `-semana-2.json` | o one page de um time de marketing, com meta mês a mês, ações e verba |

Neste exemplo as apostas e os OKRs viajam dentro do envelope da estratégia, que é o
caminho de quem não tem um sistema para eles. Com o ProductOps eles moram lá, e o
envelope leva só a cascata: veja [`../com-productops.md`](../com-productops.md).

## Para reconstruir

Numa pasta de trabalho vazia, com este repositório ao lado:

```bash
R=../product-skills/plugins/rumbo-core
X=../product-skills/docs/exemplo-papo

node $R/scripts/configurar.mjs --casa papo --nome "Papo" --acento "#0ff549" \
  --fonte-titulo "Space Grotesk" --fonte-corpo "Inter Tight" --favicon "💬"
```

A estratégia, em duas versões. A segunda lê a primeira da própria página:

```bash
node $R/skills/rumbo-estrategia/scripts/render.mjs --estrategia $X/estrategia-v1.json --saida .rumbo/estrategia.html
node $R/scripts/extrair.mjs .rumbo/estrategia.html
node $R/skills/rumbo-estrategia/scripts/render.mjs --estrategia $X/estrategia-v2.json \
  --anterior .rumbo/anterior-estrategia.json --saida .rumbo/estrategia.html
```

O one page de Retenção. O roadmap entra na primeira semana e não muda na segunda:

```bash
node $R/skills/rumbo-one-page/scripts/render.mjs --one-page $X/one-page-retencao-semana-1.json \
  --roadmap $X/roadmap-retencao.json --saida .rumbo/retencao.html
node $R/scripts/extrair.mjs .rumbo/retencao.html --saida .rumbo/anterior-retencao.json
node $R/skills/rumbo-one-page/scripts/render.mjs --one-page $X/one-page-retencao-semana-2.json \
  --anterior .rumbo/anterior-retencao.json --saida .rumbo/retencao.html
```

O de Marketing segue igual, sem `--roadmap`.

## Dois cuidados

- **O texto do corpo foi escrito para o render local**, que põe a unidade junto do número
  no lugar do marcador. Quem publica no ProductOps escreve a unidade no texto, porque lá o
  marcador vira só o número.
- **O aviso de ficção está no corpo de cada envelope**, e não no rodapé. Se reaproveitar um
  destes arquivos, leve o aviso junto.
