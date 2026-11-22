# Método: relatórios

Três relatórios sobre o que a casa já registrou: o **trimestral**, o **painel** e o
**mergulho num tema**. Nenhum deles cria dado. Eles leem o que está no ProductOps
(cascata, apostas, OKRs, one pages, sinais, cérebro) e contam numa página o que
aquilo significa. O valor está na seleção e na ordem, como nas release notes.

Lido depois de `_principios.md` e `conducao.md`. A forma do PDF é a mesma das
release notes (`release-notes.md`, "Estrutura do documento"); aqui mora o que muda
em cada tipo.

## Antes de qualquer tipo

- **Idioma.** O relatório é entrega: sai em `idioma.entrega`, o da empresa. A
  conversa sai em `idioma.conversa`. Ver `_principios.md`, "Idioma".
- **Escopo.** Empresa ou um squad, e qual ciclo. Sem ciclo dito, o vigente
  (`ciclo_ativo`). Relatório de squad lê só o que é do squad, e diz isso na capa.
- **Todo número vem de uma leitura, com a data.** O ProductOps diz quando cada
  coisa foi lida (one page publicado em, leitura de sinais de, KR lido no one page
  de). O relatório repete a data. Número sem data é número que ninguém sabe se ainda
  vale.
- **O que não veio fica "não registrado".** Nunca estimado, nunca completado com
  bom senso. Uma seção inteira sem dado é resultado válido, e se declara numa linha.
- **A manchete é a afirmação do período**, não o nome do relatório. "O trimestre
  provou o canal médico e cancelou a aposta de volume" e não "Relatório do Q4".
- **Sem origem ProductOps**, o relatório depende do que a pessoa colar. O painel,
  sem dado, não sai: painel inventado é pior que painel nenhum. Diga isso e pare.

## Trimestral

Para o conselho ou a liderança fechar o ciclo. Até quatro páginas.

**O que ler:** `ciclo_ativo`; `estrategia_contexto` (a cascata, o que mudou,
premissas, decisões abertas); `estrategia_analise` (o veredito e o elo mais fraco,
se houver leitura); `apostas_listar` do ciclo; `okrs_listar` do ciclo;
`one_page_contexto` de cada squad (farol, indicadores e a leitura dos KRs);
`sinais_leitura`.

**Estrutura:**

```
Capa: empresa, ciclo em datas, a manchete do trimestre
Painel: três ou quatro números, cada um sustentado adiante
A estratégia em uma página: o que se escolheu, o que mudou desde o início do ciclo,
  e o elo mais fraco
Apostas: por quadrante e status; as canceladas com o motivo, as validadas com a prova
OKRs: cada objetivo com a leitura dos KRs e o one page de onde veio
Riscos: os três a cinco da leitura de sinais, com o que fazer e para quem
O que entra no próximo ciclo: decisões abertas, premissas a testar, apostas a manter
Rodapé: fontes e datas de leitura
```

**O que não fazer:** listar todas as apostas e todos os OKRs em tabela. O
trimestral escolhe; a lista completa mora no ProductOps, e o rodapé diz onde.

## Painel

Para olhar a casa de relance, em uma ou duas páginas. É o "como estamos".

**O que ler:** `ciclo_ativo`; `okrs_listar`; `apostas_listar`; `sinais_listar`;
`one_page_contexto` de cada squad (farol e indicadores).

**Estrutura:**

```
Capa curta: empresa ou squad, ciclo, data da leitura, uma linha de síntese
Saúde dos OKRs: quantos no ritmo, em risco, fora do ritmo, e o progresso lido
Apostas: quantas por status; as em risco ou bloqueadas, pelo nome
Farol por squad: a cor em palavra, o motivo declarado e a data do one page
Indicadores principais: o valor atual, o anterior e a origem
Sinais por camada: quantos em estratégica, tática e operacional, e os mais graves
Rodapé: de onde veio cada bloco e quando foi lido
```

**O que não fazer:** gráfico sem número ao lado, cor sem palavra (`_principios.md`,
"Estado nunca depende só de cor"), e comentário longo. O painel mostra; quem quiser
o porquê pede o trimestral ou o mergulho.

## Mergulho num tema

Para responder a uma pergunta sobre um assunto: um cliente, um canal, uma aposta,
uma capacidade. É o "drill down".

**O que ler:** `cerebro_perguntar` com a pergunta da pessoa; `cerebro_buscar` pelo
tema; `estrategia_contexto` (as escolhas e premissas que tocam o tema);
`apostas_listar` e `okrs_listar`, ficando com os que tocam o tema;
`sinais_listar`; `documentos_listar` e, quando for o caso, `documento_ler`.

**Estrutura:**

```
Capa: a pergunta, nas palavras de quem pediu, e a resposta curta
O que a casa decidiu e por quê: as notas do cérebro, com a fonte de cada afirmação
Onde o tema aparece: na cascata, nas apostas, nos OKRs, nos one pages
O que os sinais dizem sobre ele agora
O que não está registrado: o que alguém precisaria contar para responder melhor
Perguntas em aberto
Rodapé: notas e documentos lidos, com data
```

**O que não fazer:** responder com o que o modelo sabe do mundo. O mergulho só
afirma o que o cérebro, os documentos e os artefatos sustentam. O resto vai para
"o que não está registrado".

## Régua

Antes do PDF, além do checklist de `_principios.md`:

- [ ] A manchete afirma alguma coisa sobre o período ou o tema
- [ ] Todo número tem leitura e data
- [ ] Nada estimado; o que faltou está como "não registrado"
- [ ] O relatório está no idioma da entrega; a conversa, no de quem pediu
- [ ] Escopo e ciclo estão na capa
