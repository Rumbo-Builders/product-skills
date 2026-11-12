# Se você usa o ProductOps da Rumbo

O método é o mesmo nos três degraus. Este documento é para quem está no terceiro: a
casa tem o ProductOps, e as skills leem e gravam nele. É o roteiro de uma casa inteira,
do cadastro ao link público, na ordem em que as coisas dependem umas das outras.

As telas são de uma casa de demonstração, o Papo. **É ficção**: um aplicativo de idiomas
que não existe, com estratégia, apostas e métricas inspiradas no que o Duolingo publicou
e no relato de Jorge Mazal (2023). Pessoas e números são inventados. Os mesmos dados,
sem o sistema, estão em [`exemplo-papo/`](exemplo-papo/).

## O que muda com o sistema

| Sem o ProductOps | Com o ProductOps |
|---|---|
| apostas e OKRs viajam no envelope da estratégia | moram no sistema, e a estratégia só confere a amarração |
| o desenho do one page fica em `.rumbo/one-page.config.json` | é configuração do squad, e o servidor congela o vigente em cada versão |
| o histórico vai embutido na página | o servidor guarda as versões, o que mudou e quem publicou |
| a passada crítica é do agente | a análise da estratégia e a leitura de sinais ficam gravadas ao lado da versão |
| a página é publicada por você | cada artefato tem link público, aberto ou restrito por e-mail |

## 1. O que precisa existir antes

A chave de API não cria nada disto. É cadastro de tela, feito por um administrador:

- a **empresa**, com o identificador que os scripts vão usar em `--time`;
- o **ciclo**, com datas que incluam o dia de hoje (é assim que o sistema escolhe o vigente);
- os **squads**, cada um com tipo (produto, marketing, comercial, jurídico, financeiro, operações) e líder. O tipo decide o desenho de partida do one page;
- as **pessoas**, porque aposta e objetivo têm dono;
- uma **chave de API** com os escopos `artefatos`, `apostas`, `okrs` e `insights`. Sem um escopo, a parte que depende dele segue no degrau de baixo, e nada trava.

## 2. Ligar

A chave fica em variável de ambiente, nunca em arquivo versionado. São dois canais, com
a mesma chave:

- **a origem**, por onde entram estratégia, roadmap e one page: `RUMBO_ONEPAGE_API` com o endereço do sistema e `RUMBO_ONEPAGE_TOKEN` com a chave;
- **o MCP**, por onde entram apostas, OKRs, marca, desenho, análise e link público:

```json
{
  "mcpServers": {
    "productops": {
      "type": "http",
      "url": "https://<seu-endereco>/api/mcp",
      "headers": { "Authorization": "Bearer ${RUMBO_ONEPAGE_TOKEN}" }
    }
  }
}
```

No Codex: `codex mcp add productops --url <base>/api/mcp --bearer-token-env-var RUMBO_ONEPAGE_TOKEN`.

Para conferir, peça ao agente o ciclo ativo. A resposta traz a empresa e o ciclo da
chave. Se não for a casa da conversa, a chave é de outra casa.

## 3. A estratégia do ciclo

> me guia na estratégia do trimestre

A `rumbo-estrategia` conduz a cascata, grava como rascunho, devolve o endereço de
conferência e só publica com o seu sim. Versão publicada não se edita.

![A estratégia publicada, na página pública da casa](img/productops-estrategia.png)

Com o sistema, o envelope leva só a cascata, as premissas e os itens de ação e decisão.
Apostas e OKRs ficam fora dele.

## 4. Apostas e OKRs

> cria uma aposta para as ligas semanais
>
> define os OKRs do squad de Retenção

A `rumbo-apostas` e a `rumbo-okrs` montam o rascunho na conversa e gravam pelo MCP. A
aposta cita a escolha que serve, e o objetivo de squad aponta o objetivo da casa e a
aposta que mede.

![A matriz de apostas, por quadrante](img/productops-apostas.png)

![Os objetivos do ciclo, com o status e o motivo do dono](img/productops-okrs.png)

Mudança de status sempre leva o motivo, em uma frase, na voz de quem decidiu. É esse
histórico que conta por que uma aposta morreu.

## 5. O roadmap, e só depois o one page

> monta o one page do squad de Retenção dessa semana

O one page projeta o roadmap, não o copia. Por isso o roadmap é publicado primeiro, e o
one page aponta a versão dele.

![O roadmap do squad, em quinzenas](img/productops-roadmap.png)

O one page de cada time sai no desenho do tipo do squad. O de marketing traz a leitura
da semana, a meta mês a mês e os indicadores de saúde:

![O one page de um time de marketing](img/productops-one-page-marketing.png)

## 6. A segunda rodada

Uma casa com uma versão só de cada coisa mostra pouco. É na segunda publicação que
aparecem o que mudou, o histórico e a decisão de largar:

- o conselho seguinte publica a estratégia de novo, com a premissa testada, a escolha que mudou de redação e o elo mais fraco do mês;
- a semana seguinte publica o one page de novo, com a leitura nova ao lado da anterior;
- a aposta que morreu muda de status, com o motivo.

## 7. Análise, sinais e link público

- **Análise da estratégia**: o sistema lê a versão e devolve veredito, o elo que ele vê e a tensão por estágio. Fica gravada na aba Análise. As sugestões de ação e decisão são propostas: você adiciona ou ignora, uma a uma.
- **Sinais**: os riscos calculados sobre cascata, apostas, OKRs e one pages, por camada, e a leitura que escolhe os três a cinco que importam.
- **Link público**: estratégia, roadmap e one page podem ser abertos sem login, para todos ou só para os e-mails de uma lista. Só administrador abre e fecha.

## O que saber antes de começar

Coisas que só aparecem rodando, e que custam uma versão publicada a mais quando se
descobre tarde:

- **Confira o rascunho na tela antes de publicar.** A régua aprova o envelope, e não vê a página.
- **No corpo do one page, o marcador vira só o número.** Escreva a unidade no texto: `{{retencao-diaria}}%`, e não `{{retencao-diaria}}`. O render local faz o contrário e põe a unidade sozinho.
- **Pergunta com destinatário envia mensagem ao publicar.** Se a intenção é só registrar, use risco ou próximo passo.
- **Squad sem tipo fica no desenho de produto**, e o servidor recusa as alças de marketing, comercial ou jurídico. Defina o tipo antes do primeiro one page.
- **Squad com líder só aceita publicação do líder ou de um administrador.** A chave age com o papel de quem a criou.
- **Selecione a empresa pelo seletor do menu.** Entrar pelo endereço de outra empresa não troca a empresa ativa, e as telas de apostas e de OKRs aparecem vazias.
- **A marca do sistema não tem campo de ressalva.** Aviso que precisa acompanhar todo artefato vai no corpo do texto.
- **Guarde o vínculo depois de criar.** O identificador que o sistema devolve para cada aposta e objetivo vai para `.rumbo/productops.json`. Sem ele, a próxima conversa cria de novo em vez de atualizar.

O que cada tool faz, e o cuidado de cada uma, está em
[`plugins/rumbo-core/modulos/productops/MODULO.md`](../plugins/rumbo-core/modulos/productops/MODULO.md).
