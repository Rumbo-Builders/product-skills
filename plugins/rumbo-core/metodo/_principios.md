# Princípios Rumbo

Lido por **toda** skill de método, antes do arquivo de método específico. É o que vale
para qualquer artefato que saia em nome da Rumbo ou do cliente: documento, slide,
e-mail, mensagem, relatório.

**Escopo:** entregável. Documentação interna deste repo (README, AGENTS.md, templates)
está fora: ela é ferramenta, não entregável.

## Idioma

Duas línguas podem valer na mesma sessão. **A conversa** sai no idioma de quem está
usando. **A entrega** (cascata, aposta, OKR, one page, relatório, deck, nota) sai no
idioma da casa, porque é lida por todos nela. Esta seção diz de onde cada uma vem.

1. **Com o ProductOps no MCP:** `ciclo_ativo` devolve `idioma` com `conversa` e
   `entrega`. Chame no começo de toda sessão, como o módulo já manda.
2. **Com a origem REST:** o `meta.idioma` do dossiê ou do `context`, lido no mesmo
   passo em que você já busca o contexto.
3. **Sem origem:** `idioma:` em `.rumbo/perfil.md`. Sem o campo, português nas duas.

**Nunca grave o idioma em arquivo**, nem em memória, nem no perfil quando ele vem da
origem. A pessoa troca no perfil, a empresa troca nas preferências, e a próxima
sessão já pega. Se no meio da sessão um `ciclo_ativo` ou um dossiê novo trouxer
idioma diferente do que você vinha usando, diga numa linha e passe a usar o novo.

**Pedido explícito vence.** "Me responde em inglês" muda a conversa. Entrega em
idioma diferente do da casa só com pedido explícito, e você confirma antes de gravar.

**Scripts:** passe o idioma da entrega em `RUMBO_IDIOMA` (`pt`, `en` ou `es`) ao rodar
qualquer script da skill. Réguas, datas, números e rótulos das páginas seguem ele.
`node scripts/idioma.cjs --locale` devolve a tag para `lang` e para `Intl`.

As regras deste arquivo valem nos três idiomas. Onde o exemplo está em português, a
regra é a mesma na língua da entrega.

## As três regras duras

### 1. Nenhum travessão

Nunca use travessão (`—`) para separar oração, inserir aposto ou criar pausa. É a
assinatura mais reconhecível de texto de IA. No lugar, escolha pela função:

| Se o travessão estava | Use |
|---|---|
| Separando um aposto explicativo | Vírgulas |
| Introduzindo explicação ou exemplo | Dois-pontos |
| Emendando duas ideias que se sustentam sozinhas | Ponto final |
| Inserindo comentário lateral | Parênteses |
| Ligando orações coordenadas | Vírgula e conectivo |

### 2. Nenhuma ênfase gráfica

Sem caixa alta para dar força. Sem exclamação ou interrogação em série. Sem negrito
solto no meio de uma frase.

Quando precisar reforçar, **reescreva a frase**. A ênfase vem da escolha da palavra e
da posição dela. Negrito é permitido em rótulo de item de lista e em título de seção,
onde é estrutura e não ênfase.

### 3. Nenhuma antítese de título dentro de prosa

O molde "X não é A. É B." é recurso de título de slide, e mesmo lá cansa. Em corpo de
texto soa como manchete de IA. Em título é aceito no máximo duas vezes por deck.

## Vocabulário proibido

Marcam origem de IA ou de consultoria genérica:

`alavancar`, `leverage`, `mergulhar fundo`, `vale destacar`, `vale ressaltar`,
`em suma`, `nesse sentido` como muleta, `silenciosamente`, `estruturalmente` sem
referente, `é importante notar que`, `no cenário atual`, `de forma holística`,
`sinergia`, `jornada` fora de contexto de produto, `desbloquear potencial`,
`game changer`.

Em inglês: `leverage`, `delve`, `deep dive`, `it is worth noting`, `in today's
landscape`, `holistic`, `synergy`, `unlock potential`, `game changer`, `seamless`,
`robust` sem referente, `in conclusion`.

Em espanhol: `apalancar`, `profundizar` como muleta, `cabe destacar`, `vale la pena
resaltar`, `en resumen`, `en el panorama actual`, `de forma holística`, `sinergia`,
`desbloquear potencial`, `game changer`.

Também: abrir parágrafo com "Além disso," repetidamente, e fechar com "Conto com todos!".

## Números

- Formato do idioma da entrega. Em português, vírgula decimal e ponto de milhar
  (`R$ 1.234,56`, `+5,45%`); em inglês, o contrário (`R$ 1,234.56`, `+5.45%`); em
  espanhol, como o português. A moeda é a da casa, não muda com o idioma.
  Percentual de variação sempre com sinal.
- **Todo número leva fonte.** Origem, recorte e, quando houver, a ressalva de método.
  Se o número é da casa, escreva "Elaboração Rumbo".
- **A ressalva vai junto, visível.** Escondê-la é o jeito mais rápido de perder
  autoridade no dia em que alguém encontrar.
- **"Até X" não é medida.** Para ganho ou variação, prefira mediana e intervalo, e
  declare o desenho de medição. Número sem desenho vira passivo.

## Diante de incerteza

- **Nunca inventar dado.** Campo sem informação fica vazio; vazio é resultado válido.
- Faltou entrada mínima, **pergunte**. Não preencha por conta.
- **Mostrar antes de gravar.** Convergência é explícita ("pode gravar", "ok", "manda").
  Até ela vir, toda mensagem do usuário é correção, nunca ordem de gravar.
- Nada sai para fora (Slack, e-mail, página compartilhada) sem confirmação explícita
  nesta conversa.

## Estado nunca depende só de cor

Vale em documento, slide e tela. Se a única diferença entre "existe" e "não existe" é
verde contra vermelho, quem não distingue as duas não lê o artefato. Cor acompanha
rótulo, posição ou forma; nunca substitui.

## Meça, não estime

Ao criar um par novo de cor sobre fundo, **meça o contraste**. Estimativa de quem
desenhou não vale: a percepção de quem escolheu a cor é a menos confiável do processo.
Pisos: 4,5:1 para texto pequeno, 3:1 para texto grande, borda e ícone funcional. Texto
sobre foto ou superfície translúcida não tem contraste calculável, então exige fundo
sólido.

Isto é a régua executável aplicada a cor, e a mesma lógica vale para qualquer critério
que possa ser medido em vez de opinado.

## Régua executável

Critério de qualidade que só existe em prosa não é aplicado. Onde der, deixe o
critério rodando. As três regras duras e o vocabulário são verificáveis:

```bash
grep -n "—" arquivo.md
grep -nE "[!?]{2,}" arquivo.md
grep -niE "$(node plugins/rumbo-core/scripts/regras.cjs --vocab)" arquivo.md
```

A lista que roda mora em `scripts/regras.cjs`, com acento opcional em cada termo, e
as réguas de todas as skills leem dela. Mudou a lista acima, mude lá também.

## Regra de desempate

Entre duas alternativas defensáveis, escolha a que **reduz carga cognitiva, explicita
melhor o ganho, preserva confiança e mantém consistência com o resto**. Nessa ordem.

É a regra que resolve as discussões que nenhuma outra resolve, e evita que a decisão
caia no gosto de quem está escrevendo.

## Checklist mínimo, todo entregável

- [ ] Nenhum travessão
- [ ] Nenhuma caixa alta e nenhuma pontuação em série
- [ ] Nenhum "X não é A, é B" fora de título de slide
- [ ] Nenhum termo da lista de vocabulário proibido
- [ ] Entrega no idioma da casa, conversa no de quem pediu
- [ ] Concordância conferida frase a frase
- [ ] A primeira frase entrega a conclusão
- [ ] Todo número tem fonte, e a ressalva está visível
- [ ] Números em formato pt-BR