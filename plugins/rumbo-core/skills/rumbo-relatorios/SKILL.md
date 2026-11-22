---
name: rumbo-relatorios
description: >-
  Gera relatórios sobre o que a casa registrou no ProductOps, em PDF: o trimestral,
  o painel e o mergulho num tema. Use quando pedirem "relatório trimestral", "fecha
  o trimestre em relatório", "relatório do ciclo", "painel", "dashboard", "como
  estamos", "um resumo para o conselho", "mergulho em", "drill down", "aprofunda o
  tema", "tudo o que temos sobre", ou "relatório de <tema>". Não é para notas de
  versão do produto (isso é a rumbo-release-notes) nem para o one page semanal (a
  rumbo-one-page). Skill genérica: se o pedido for de uma casa específica e existir
  skill derivada dela, ela é que roda.
---

# rumbo-relatorios

> **Onde estão os arquivos.** `${CLAUDE_PLUGIN_ROOT}` é a raiz do plugin rumbo-core:
> a pasta que contém `metodo/`, `scripts/` e `skills/`, duas acima deste SKILL.md.
> O Claude Code a define. Em outro agente (o Codex, por exemplo), troque pela raiz
> real ao ler um caminho e ao rodar um comando, ou defina a variável no mesmo
> comando: `CLAUDE_PLUGIN_ROOT=<raiz> node ...`.

Skill de método. Lê, não grava: nenhum relatório escreve no ProductOps.

## Antes de qualquer coisa

Leia, nesta ordem:

1. `${CLAUDE_PLUGIN_ROOT}/metodo/_principios.md`, inclusive "Idioma",
   e `${CLAUDE_PLUGIN_ROOT}/metodo/conducao.md`
2. `${CLAUDE_PLUGIN_ROOT}/metodo/relatorios.md`
3. `${CLAUDE_PLUGIN_ROOT}/metodo/release-notes.md`, só "Estrutura do documento" e
   "Janela longa", porque o PDF segue a mesma forma
4. `${CLAUDE_PLUGIN_ROOT}/modulos/productops/MODULO.md`

## A origem

Este relatório lê o ProductOps pelo MCP. Ligado (qualquer tool do ProductOps na
sessão), chame `ciclo_ativo` primeiro: ele traz a empresa, o ciclo e o `idioma`.
Converse em `idioma.conversa`; o relatório sai em `idioma.entrega`.

Sem o módulo, não há de onde ler. Peça à pessoa o material (export, one pages,
planilha) e diga que o relatório vai valer só o que ela colar. O painel, sem dado,
não sai: diga isso e pare.

## O perfil da casa

Procure `.rumbo/perfil.md` e `.rumbo/tema.css` na pasta de trabalho, como nas outras
skills. O tema dá a cor e a fonte do PDF; o perfil, o tom e quem lê. Precedência:
binding da derivada, depois o perfil, depois o default. O tom ajusta o registro e
não suspende a régua.

## Conduzir como conversa

Siga `metodo/conducao.md`. O roteiro é o mapa:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/rumbo-relatorios/scripts/estado.mjs --time <id>
node ${CLAUDE_PLUGIN_ROOT}/skills/rumbo-relatorios/scripts/estado.mjs --time <id> --concluir tipo
```

## Fluxo

1. **Tipo.** Trimestral, painel ou mergulho num tema. Se o pedido já disse, confirme
   numa linha e siga.
2. **Escopo.** Empresa ou squad (`squads_listar`), o ciclo (`ciclos_listar`; sem
   dizer, o vigente) e, no mergulho, a pergunta nas palavras da pessoa.
3. **Coletar.** As tools do tipo, listadas em `metodo/relatorios.md`. Guarde a data
   de cada leitura junto do número. Diga em uma linha o que leu e o que não veio.
4. **Manchete.** Proponha a afirmação do período ou a resposta curta do tema, e
   espere a pessoa aceitar ou reescrever.
5. **Montar** as seções do tipo, só com o que foi lido. O que faltou vira "não
   registrado".
6. **Mostrar antes de gerar.** O rascunho em texto, no idioma da entrega, e espere
   convergência. PDF de texto não aprovado é desperdício.
7. **Gerar o PDF.** Monte o HTML a partir de `modelo.html` desta skill, com o
   `base.css` das release notes e o `tema.css` da casa ao lado, e o atributo `lang`
   de `node ${CLAUDE_PLUGIN_ROOT}/scripts/idioma.cjs --locale` (com
   `RUMBO_IDIOMA=<entrega>`). Depois:

   ```bash
   cp ${CLAUDE_PLUGIN_ROOT}/skills/rumbo-release-notes/scripts/base.css .
   bash ${CLAUDE_PLUGIN_ROOT}/skills/rumbo-release-notes/scripts/gerar.sh relatorio.html Relatorio.pdf
   ```

8. **Conferir.** Leia `render/p-*.jpg` página a página e passe a régua de
   `metodo/relatorios.md`. Sem `pdftoppm`, o PDF sai mas não foi conferido: diga isso.

## Limites

- Lê o ciclo, não um intervalo de datas qualquer: o ProductOps filtra por ciclo e
  por squad. Relatório de "últimos 45 dias" vira o ciclo que os contém, e você diz.
- Os KRs não têm leitura própria fora do one page: o progresso vem do one page de
  cada squad, com a data dele.
- Requer Chrome ou Chromium para o PDF.
- Não publica nem envia. O relatório sai como arquivo, e quem manda é a pessoa.

## Nunca

- Nunca inventar número, status ou decisão que a leitura não trouxe.
- Nunca completar o mergulho com o que o modelo sabe do mundo: só o que a casa
  registrou.
- Nunca entregar em idioma diferente do da casa sem pedido explícito e confirmado.
