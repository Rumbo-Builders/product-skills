#!/usr/bin/env node
/**
 * Renderizador do artefato de produto: envelope entra, pagina de duas abas sai.
 *
 * Este e o destino SEM SERVIDOR. Quem publica depois e o proprio agente, numa
 * pagina hospedada, com a URL do artefato anterior para manter o link. Existe um
 * segundo destino, `publicar.mjs`, para quem tem uma origem que fala o contrato
 * do dossie. O envelope e a regua sao os mesmos nos dois.
 *
 * O que este script existe para impedir:
 *
 * 1. A GRADE REDIGITADA. O corte enxuto do one page e GERADO do envelope de
 *    roadmap, aqui. Roadmap mantido em dois lugares diverge em semanas, e a
 *    divergencia so aparece quando alguem decide com base no errado.
 * 2. O NUMERO DIGITADO. A tabela de indicadores e montada das leituras, e o
 *    marcador {{identificador}} no corpo e substituido aqui, pela leitura
 *    congelada na versao. O modelo explica numero; nao produz numero.
 * 3. A VERSAO ANTIGA QUE MUDA SOZINHA. Cada versao de one page guarda uma copia
 *    do roadmap que projetou. Publicar um roadmap novo nao pode alterar o que uma
 *    versao ja publicada mostra.
 *
 * Uso:
 *   node render.mjs --one-page envelope.json [--roadmap envelope-roadmap.json]
 *                   [--anterior .rumbo/anterior.json]
 *                   [--marca .rumbo/marca.json] [--tema .rumbo/tema.css]
 *                   [--config .rumbo/one-page.config.json]
 *                   [--saida .rumbo/artefato.html]
 *
 * Omitir --roadmap significa "o roadmap nao mudou nesta semana": o one page
 * aponta a mesma versao de novo, e o contador dele nao anda.
 *
 * O que toda pagina do core tem (esqueleto, seletor de versao, marca, tema,
 * markdown, insight, painel de acao e decisao) vem de `scripts/pagina.mjs`, no
 * plugin. Aqui fica o que so o one page sabe desenhar: a serie de leituras, a
 * grade do roadmap nos dois cortes, e a cadeia com o roadmap projetado.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { preset } from "./blocos.mjs";
import { blocoLivre, blocoFunil, celulaStatus, progressoDaMeta, OUVE_ALTURA } from "./livres.mjs";
import {
  args, lerJson, esc, nada, num, sinal, data, md,
  blocoInsight, blocoProsa, decisoes, linkDeFontes,
  carregarCasa, blocoMarca, trilha, avisoVersao, montarPagina, urlSegura,
} from "../../../scripts/pagina.mjs";
import idioma from "../../../scripts/idioma.cjs";

/** O texto fixo da pagina no idioma da entrega (RUMBO_IDIOMA), lido uma vez. O que
 *  vem do envelope e do time e nao se traduz. */
const LOCALE = idioma.localeDe();
const T = idioma.rotulos({
  leituraAusente: { pt: "leitura ausente", en: "missing reading", es: "lectura ausente" },
  semIndicador: { pt: "Nenhum indicador registrado nesta versão.", en: "No indicators recorded in this version.", es: "Ningún indicador registrado en esta versión." },
  meta: { pt: "meta", en: "target", es: "meta" },
  origem: { pt: "origem:", en: "source:", es: "origen:" },
  thIndicador: { pt: "Indicador", en: "Indicator", es: "Indicador" },
  thAnterior: { pt: "Anterior", en: "Previous", es: "Anterior" },
  thAtual: { pt: "Atual", en: "Current", es: "Actual" },
  thDiz: { pt: "O que ela diz", en: "What it says", es: "Qué dice" },
  thMeta: { pt: "Meta", en: "Target", es: "Meta" },
  estacionamento: { pt: "Estacionamento", en: "Parking lot", es: "Estacionamiento" },
  estacionamentoSub: { pt: "Não priorizado neste trimestre, e ainda assim vivo o bastante para voltar à conversa.", en: "Not prioritized this quarter, and still alive enough to come back to the conversation.", es: "No priorizado este trimestre, y aun así lo bastante vivo para volver a la conversación." },
  semTipo: { pt: "sem tipo", en: "no type", es: "sin tipo" },
  semRoadmapGrade: { pt: "Nenhum roadmap publicado ainda. A grade aparece quando houver um.", en: "No roadmap published yet. The grid shows up once there is one.", es: "Ningún roadmap publicado todavía. La cuadrícula aparece cuando haya uno." },
  concluiQuando: { pt: "Conclui quando:", en: "Done when:", es: "Termina cuando:" },
  vazio: { pt: "Vazio.", en: "Empty.", es: "Vacío." },
  agora: { pt: "Agora", en: "Now", es: "Ahora" },
  proximo: { pt: "Proximo", en: "Next", es: "Después" },
  depois: { pt: "Depois", en: "Later", es: "Más adelante" },
  semFaixas: { pt: "Roadmap em linha do tempo sem faixas ou colunas declaradas.", en: "Timeline roadmap with no lanes or columns declared.", es: "Roadmap en línea de tiempo sin carriles ni columnas declarados." },
  faixa: { pt: "Faixa", en: "Lane", es: "Carril" },
  objetivosDestaque: { pt: "Objetivos em destaque", en: "Featured objectives", es: "Objetivos destacados" },
  abandonado: { pt: "Abandonado no trimestre", en: "Dropped this quarter", es: "Abandonado en el trimestre" },
  porExtenso: {
    pt: ["nenhum", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"],
    en: ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
    es: ["ningún", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"],
  },
  indicador: { pt: "indicador", en: "indicator", es: "indicador" },
  indicadores: { pt: "indicadores", en: "indicators", es: "indicadores" },
  aMaoUm: { pt: ", apurado à mão", en: ", measured by hand", es: ", medido a mano" },
  aMaoTodos: { pt: ", todos apurados à mão", en: ", all measured by hand", es: ", todos medidos a mano" },
  deOrigemUm: { pt: ", de origem", en: ", from", es: ", de origen" },
  deOrigemTodos: { pt: ", todos de origem", en: ", all from", es: ", todos de origen" },
  tituloIndicadorRe: { pt: "[Ii]ndicador", en: "[Ii]ndicator", es: "[Ii]ndicador" },
  indicadoresQueImportam: { pt: "Indicadores que importam", en: "Indicators that matter", es: "Indicadores que importan" },
  congelados: { pt: "Valores congelados nesta versão. Não mudam quando a leitura mudar depois.", en: "Values frozen in this version. They do not change when the reading changes later.", es: "Valores congelados en esta versión. No cambian cuando la lectura cambie después." },
  acaoDecisao: { pt: "Ação e decisão", en: "Action and decision", es: "Acción y decisión" },
  acaoDecisaoSub: { pt: "O que se decidiu, o que trava, e o que precisa de resposta.", en: "What was decided, what is blocked, and what needs an answer.", es: "Lo que se decidió, lo que traba y lo que necesita respuesta." },
  corteEnxuto: { pt: "Roadmap, corte enxuto", en: "Roadmap, short view", es: "Roadmap, vista resumida" },
  corteDetalhado: { pt: "Roadmap, corte detalhado", en: "Roadmap, detailed view", es: "Roadmap, vista detallada" },
  por: { pt: "por", en: "by", es: "por" },
  semRoadmap: { pt: "Nenhum roadmap publicado ainda.", en: "No roadmap published yet.", es: "Ningún roadmap publicado todavía." },
  tObjetivos: { pt: "Objetivos", en: "Objectives", es: "Objetivos" },
  tSaude: { pt: "Indicadores de saúde", en: "Health indicators", es: "Indicadores de salud" },
  tTrilha: { pt: "Meta mês a mês", en: "Month by month target", es: "Meta mes a mes" },
  tRoadmap: { pt: "Roadmap", en: "Roadmap", es: "Roadmap" },
  tAcoes: { pt: "Ações para chegar lá", en: "Actions to get there", es: "Acciones para llegar" },
  tVerba: { pt: "Verba", en: "Budget", es: "Presupuesto" },
  tChecklist: { pt: "Checklist", en: "Checklist", es: "Checklist" },
  tFunil: { pt: "Funil", en: "Funnel", es: "Embudo" },
  tFrentes: { pt: "Outras frentes", en: "Other fronts", es: "Otros frentes" },
  noRitmo: { pt: "no ritmo", en: "on track", es: "en ritmo" },
  emRisco: { pt: "em risco", en: "at risk", es: "en riesgo" },
  foraDeRota: { pt: "fora de rota", en: "off track", es: "fuera de rumbo" },
  realizado: { pt: "realizado", en: "done", es: "realizado" },
  confirmado: { pt: "confirmado", en: "confirmed", es: "confirmado" },
  emAndamento: { pt: "em andamento", en: "in progress", es: "en curso" },
  planejado: { pt: "planejado", en: "planned", es: "planificado" },
  aPropor: { pt: "a propor", en: "to propose", es: "por proponer" },
  negociado: { pt: "negociado", en: "negotiated", es: "negociado" },
  bloqueado: { pt: "bloqueado", en: "blocked", es: "bloqueado" },
  cancelado: { pt: "cancelado", en: "cancelled", es: "cancelado" },
  meses: {
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  aDefinir: { pt: "a definir", en: "to be defined", es: "por definir" },
  atual: { pt: "atual", en: "current", es: "actual" },
  semMetaMes: { pt: "Nenhuma meta mensal nesta versão.", en: "No monthly targets in this version.", es: "Ninguna meta mensual en esta versión." },
  deMeta: { pt: "de", en: "of", es: "de" },
  resultadoChave: { pt: "Resultado-chave", en: "Key result", es: "Resultado clave" },
  trilhaSub: { pt: "Realizado sobre a meta de cada mês. Sem realizado, a célula mostra só a meta.", en: "Actual against each month's target. With no actual, the cell shows only the target.", es: "Realizado sobre la meta de cada mes. Sin realizado, la celda muestra solo la meta." },
  semAcao: { pt: "Nenhuma ação nesta versão.", en: "No actions in this version.", es: "Ninguna acción en esta versión." },
  semKr: { pt: "sem KR", en: "no KR", es: "sin KR" },
  thAcao: { pt: "Ação", en: "Action", es: "Acción" },
  thPrazo: { pt: "Prazo", en: "Due", es: "Plazo" },
  thMove: { pt: "Move", en: "Moves", es: "Mueve" },
  thStatus: { pt: "Status", en: "Status", es: "Estado" },
  semVerba: { pt: "Nenhuma verba nesta versão.", en: "No budget in this version.", es: "Ningún presupuesto en esta versión." },
  realizadoVerba: { pt: "realizado", en: "spent", es: "ejecutado" },
  thRubrica: { pt: "Rubrica", en: "Budget line", es: "Partida" },
  thTotal: { pt: "Total", en: "Total", es: "Total" },
  totalAprovado: { pt: "Total aprovado", en: "Total approved", es: "Total aprobado" },
  fonte: { pt: "Fonte:", en: "Source:", es: "Fuente:" },
  semItem: { pt: "Nenhum item nesta versão.", en: "No items in this version.", es: "Ningún elemento en esta versión." },
  feito: { pt: "feito", en: "done", es: "hecho" },
  pendente: { pt: "pendente", en: "pending", es: "pendiente" },
  ate: { pt: "até", en: "by", es: "hasta" },
  semEstagio: { pt: "Nenhum estágio nesta versão.", en: "No stages in this version.", es: "Ninguna etapa en esta versión." },
  semFrente: { pt: "Nenhuma outra frente nesta versão.", en: "No other fronts in this version.", es: "Ningún otro frente en esta versión." },
  semSaude: { pt: "Nenhum indicador de saúde nesta versão.", en: "No health indicators in this version.", es: "Ningún indicador de salud en esta versión." },
  abaNaoExistia: { pt: "Esta aba não existia nesta versão.", en: "This tab did not exist in this version.", es: "Esta pestaña no existía en esta versión." },
  abaOnePage: { pt: "One page", en: "One-pager", es: "One page" },
  abaRoadmap: { pt: "Roadmap detalhado", en: "Detailed roadmap", es: "Roadmap detallado" },
  esqueleto: { pt: "Esqueleto", en: "Skeleton", es: "Esqueleto" },
  esqueletoAviso: { pt: "O desenho proposto, com dado de exemplo. Nenhum número aqui é do time.", en: "The proposed layout, with sample data. No number here belongs to the team.", es: "El diseño propuesto, con datos de ejemplo. Ningún número aquí es del equipo." },
  imutavel: { pt: "Ela e imutavel, e mostra o desenho e o roadmap que tinha na epoca.", en: "It cannot be changed, and it shows the layout and the roadmap it had at the time.", es: "Es inmutable, y muestra el diseño y el roadmap que tenía en ese momento." },
  trimestre: { pt: "Q", en: "Q", es: "T" },
  tituloOnePage: { pt: "One Page", en: "One-pager", es: "One page" },
  doProduto: { pt: "do Produto", en: "for product", es: "de producto" },
  assinatura: { pt: "Feito com o método Rumbo", en: "Made with the Rumbo method", es: "Hecho con el método Rumbo" },
});

/** Dia e mes curtos, na ordem do idioma: 12/11 em pt e es, 11/12 em en. */
const diaMes = (d, m) => (LOCALE === "en-US" ? `${m}/${d}` : `${d}/${m}`);

// ---------------------------------------------------------------------------
// argumentos e arquivos
// ---------------------------------------------------------------------------

const opts = args(process.argv);
const saida = opts.saida || ".rumbo/artefato.html";

/** O CSS que e so deste artefato, resolvido a partir deste script. */
const onePageCss = readFileSync(new URL("./one-page.css", import.meta.url), "utf8");

/** Identidade da casa (marca, tema, simbolo) e o ajuste que e so deste artefato. */
const { marca, config, tema, simbolo, paginaCss } = carregarCasa(opts, {
  configPadrao: ".rumbo/one-page.config.json",
  rotulo: "render",
});

/* --esqueleto <tipo>: o desenho proposto, com dado de exemplo, para a pessoa ver a
   pagina antes de qualquer numero (modo desenhar). O desenho e o do config, quando
   ja ha um, ou o de partida do tipo; o dado e o do exemplo mais proximo. Nada aqui
   e versao: a pagina sai sem historico, e com o aviso de que e esqueleto. */
const esqueleto = typeof opts.esqueleto === "string" ? opts.esqueleto : null;
function envelopeDeEsqueleto(tipo) {
  const exemplo = ["marketing", "juridico"].includes(tipo) ? `exemplo-envelope-${tipo}.json`
    : tipo === "financeiro" ? "exemplo-envelope-juridico.json"
    : tipo === "produto" ? "exemplo-envelope.json" : "exemplo-envelope-marketing.json";
  const env = JSON.parse(readFileSync(new URL(`./${exemplo}`, import.meta.url), "utf8"));
  env.meta = { ...(env.meta ?? {}), desenho: config.desenho ?? preset(tipo) ?? preset("produto") };
  env.squad = tipo;
  // O funil nao tem exemplo proprio: tres estagios de mostra, so para o esqueleto.
  const usa = (t) => env.meta.desenho.abas.some((a) => a.blocos.some((b) => b.tipo === t));
  if (usa("funil") && !env.itens.some((i) => i.kind === "funil"))
    env.itens.push(
      { kind: "funil", slug: "f-contato", texto: "Contato feito", payload: { ordem: 1, contagem: 23, regra: "reunião marcada com o decisor" } },
      { kind: "funil", slug: "f-proposta", texto: "Proposta enviada", payload: { ordem: 2, contagem: 8, regra: "proposta com preço entregue" } },
      { kind: "funil", slug: "f-fechado", texto: "Contrato assinado", payload: { ordem: 3, contagem: 2, regra: "contrato assinado pelas duas partes" } },
    );
  return env;
}
const novoOnePage = esqueleto ? envelopeDeEsqueleto(esqueleto) : lerJson(opts["one-page"], true);
const novoRoadmap = esqueleto ? null : lerJson(opts.roadmap);
// --anterior pedido e ausente falha: virar v1 em silencio apagaria o historico da pagina.
const anterior = esqueleto ? {} : (typeof opts.anterior === "string" ? lerJson(opts.anterior, true) : null) ?? {};

// ---------------------------------------------------------------------------
// leituras: a serie de cada indicador, com a variacao apurada
// ---------------------------------------------------------------------------

/**
 * Junta as leituras desta versao com as ja congeladas nas anteriores. O marcador
 * precisa resolver mesmo quando a leitura veio numa versao passada, senao a
 * pagina publica um buraco no lugar do numero.
 */
function serieDeLeituras(envelope, historicoOnePage) {
  const todas = [];
  for (const v of historicoOnePage) todas.push(...((v.envelope ?? v).leituras ?? []));
  todas.push(...(envelope.leituras ?? []));

  const porSlug = new Map();
  for (const l of todas) {
    if (!l?.slug) continue;
    const lista = porSlug.get(l.slug) ?? [];
    // Mesma leitura reenviada numa versao nova sobrescreve a antiga.
    const i = lista.findIndex((x) => x.periodo === l.periodo);
    if (i >= 0) lista[i] = l; else lista.push(l);
    porSlug.set(l.slug, lista);
  }
  for (const [, lista] of porSlug)
    lista.sort((a, b) => String(b.periodo).localeCompare(String(a.periodo)));
  return porSlug;
}

/** A direcao e semantica, e sai do cruzamento com sobe_e_bom. Nunca do sinal cru. */
function variacao(serie) {
  const [a, b] = serie;
  if (!a || !b || a.valor_num == null || b.valor_num == null) return null;
  const d = a.valor_num - b.valor_num;
  const pct = b.valor_num !== 0 ? (d / Math.abs(b.valor_num)) * 100 : null;
  const melhor = a.sobe_e_bom ?? b.sobe_e_bom ?? true;
  return {
    delta: d,
    pct,
    direcao: d === 0 ? "estavel" : d > 0 === !!melhor ? "melhorou" : "piorou",
    dias: Math.round((new Date(a.periodo) - new Date(b.periodo)) / 86400000) || null,
  };
}

/**
 * A unidade chega como palavra na leitura ("percent", "dias", "horas"), porque
 * quem a informa e a origem e nao o documento. Colada no numero ela saia como
 * "63percent", que nao e portugues nem notacao.
 *
 * Simbolo gruda, palavra ganha espaco. A lista cobre o que aparece; o que nao
 * estiver nela cai no caso geral, que e o certo para "dias", "horas", "pedidos".
 */
const SIMBOLOS = { percent: "%", pct: "%", "%": "%", brl: " R$", usd: " US$", graus: "°" };

function comUnidade(valor, unidade) {
  const u = String(unidade ?? "").trim();
  if (!u) return valor;
  const s = SIMBOLOS[u.toLowerCase()];
  return s ? `${valor}${esc(s)}` : `${valor} ${esc(u)}`;
}

/* Duas casas no valor exibido. Com uma so, uma leitura de 78,95% saia como 79%
   na tabela, e o documento passava a mostrar um numero que ninguem informou. */
const valorDe = (l) => (l?.texto ? esc(l.texto) : comUnidade(num(l?.valor_num, 2), l?.unidade));

/**
 * Substitui {{identificador}} e {{identificador.delta_pct}} pela leitura congelada.
 * Roda DEPOIS do markdown, sobre HTML ja escapado, e por isso injeta marcacao.
 */
function marcadores(html, porSlug) {
  return html.replace(/\{\{\s*([a-z0-9][a-z0-9-]*)(?:\.([a-z_]+))?\s*\}\}/gi, (todo, slug, campo) => {
    const serie = porSlug.get(slug);
    if (!serie?.length) return `<span class="marcador" title="${T.leituraAusente}">${esc(todo)}</span>`;
    const v = variacao(serie);
    let saida;
    if (!campo) saida = valorDe(serie[0]);
    else if (campo === "delta_pct") saida = v?.pct != null ? `${sinal(v.pct)}%` : nada;
    else if (campo === "delta") saida = v ? comUnidade(sinal(v.delta), serie[0].unidade) : nada;
    else if (campo === "periodo") saida = esc(serie[0].periodo ?? nada);
    else saida = valorDe(serie[0]);
    return `<span class="marcador">${saida}</span>`;
  });
}

/**
 * A tabela das leituras, com as colunas que alguma linha usa, na mesma ordem do
 * ProductOps: anterior, atual, meta, prazo, status, as colunas do desenho, o que
 * diz. A meta mora na coluna dela: `meta.rotulo` e como ela se le ("48 contas");
 * sem rotulo, sai o valor com o sinal da regra.
 */
function tabelaIndicadores(porSlug, extras = []) {
  if (!porSlug.size) return `<p class="vazio">${T.semIndicador}</p>`;

  /** Data curta sob o valor: cada linha diz quando foi medida, mesmo quando uma
   *  metrica fecha no mes e a vizinha fecha na semana. */
  const dia = (p) => {
    if (!p) return "";
    const d = new Date(p);
    if (Number.isNaN(d.getTime())) return `<span class="quando">(${esc(p)})</span>`;
    return `<span class="quando">(${diaMes(String(d.getUTCDate()).padStart(2, "0"), String(d.getUTCMonth() + 1).padStart(2, "0"))})</span>`;
  };
  const tem = (v) => (typeof v === "string" ? v.trim() !== "" : v !== null && v !== undefined);
  const meta = (l) => {
    const m = l?.meta;
    if (!m) return "";
    if (tem(m.rotulo)) return esc(m.rotulo);
    if (m.valor == null) return "";
    const s = m.regra === "acima_de" ? "≥ " : m.regra === "abaixo_de" ? "≤ " : "";
    return `${s}${comUnidade(num(m.valor, 2), l.unidade)}`;
  };
  /* A variacao e parenteses dentro do atual: o sinal carrega a direcao sozinho,
     e a regra da casa proibe estado que dependa SO de cor. */
  const atual = (serie) => {
    const v = variacao(serie);
    const d = v ? ` <span class="delta dir ${v.direcao}">(${comUnidade(sinal(v.delta), serie[0].unidade)})</span>` : "";
    return `<span class="atual">${valorDe(serie[0])}</span>${d}<br>${dia(serie[0].periodo)}`;
  };
  const colunas = [
    { th: T.thAnterior, usada: () => true, td: (s) => (s[1] ? `${valorDe(s[1])}<br>${dia(s[1].periodo)}` : `<span class="def">${nada}</span>`) },
    { th: T.thAtual, usada: () => true, td: atual },
    { th: T.thMeta, usada: (s) => meta(s[0]) !== "", td: (s) => meta(s[0]) },
    { th: T.thPrazo, usada: (s) => tem(s[0].prazo), td: (s) => esc(s[0].prazo ?? "") },
    { th: T.thStatus, usada: (s) => tem(s[0].legenda) || progressoDaMeta({ valor: s[0].valor_num, meta: s[0].meta?.valor, baseline: s[0].baseline, sobeEBom: s[0].sobe_e_bom }) !== null, td: (s) => celulaStatus(s[0]) },
    ...extras.map((c) => ({ th: esc(c.titulo), usada: (s) => tem(s[0].colunas?.[c.slug]), td: (s) => esc(s[0].colunas?.[c.slug] ?? "") })),
  ];
  const series = [...porSlug];
  const visiveis = colunas.filter((c) => series.some(([, s]) => c.usada(s)));

  const linhas = series.map(([slug, serie]) => {
    const a = serie[0];
    return `<tr>
      <td><span class="nome">${esc(a.nome || slug)}</span>${a.subtexto ? `<span class="sub">${esc(a.subtexto)}</span>` : ""}${a.definicao ? `<span class="def">${esc(a.definicao)}</span>` : ""}</td>
      ${visiveis.map((c) => `<td class="n">${c.td(serie)}</td>`).join("")}
      <td class="obs">${esc(a.observacao ?? "")}${a.fonte ? `<span class="def">${T.origem} ${esc(a.fonte)}</span>` : ""}</td>
    </tr>`;
  });

  return `<div class="rolagem"><table class="indicadores">
    <thead><tr><th>${T.thIndicador}</th>${visiveis.map((c) => `<th>${c.th}</th>`).join("")}<th>${T.thDiz}</th></tr></thead>
    <tbody>${linhas.join("")}</tbody>
  </table></div>`;
}

// ---------------------------------------------------------------------------
// roadmap
// ---------------------------------------------------------------------------

const alca = (i) => i.payload ?? i;

function chips(item) {
  const issues = alca(item).issues ?? [];
  if (!issues.length) return "";
  return `<span class="chips">${issues
    .map((q) => {
      const critica = /urgent|high|p0|p1/i.test(q.prioridade ?? "");
      const fechada = !!q.concluida_em || /done|closed|completed/i.test(q.estado ?? "");
      const classes = ["chip", critica ? "critica" : "", fechada ? "fechada" : ""].filter(Boolean).join(" ");
      const titulo = esc(`${q.titulo ?? ""}${q.prioridade ? ` (${q.prioridade})` : ""}${q.estado ? `, ${q.estado}` : ""}`);
      const url = urlSegura(q.url);
      return url
        ? `<a class="${classes}" href="${esc(url)}" target="_blank" rel="noopener" title="${titulo}">${esc(q.id ?? "")}</a>`
        : `<span class="${classes}" title="${titulo}">${esc(q.id ?? "")}</span>`;
    })
    .join("")}</span>`;
}

/**
 * Tres tons, e nenhum deles e decoracao:
 *   risco    o que a conversa da semana discute, com barra de atencao
 *   previsto planejado e ainda nao comecado, em italico apagado
 *   cortado  o que saiu do escopo, riscado e apagado
 *
 * "cortado" nao apaga o item da grade de proposito. A decisao de largar e
 * informacao, e costuma ser a mais valiosa do trimestre: some com a linha e
 * some com o registro de que alguem decidiu.
 */
const TONS = { risco: "risco", previsto: "previsto", cortado: "cortado" };

function celula(item, comChips) {
  const a = alca(item);
  const tom = TONS[a.destaque] ?? TONS[a.tom] ?? "";
  /* O alvo da celula e o que transforma a barra de risco em afirmacao verificavel:
     sem ele, "risco" e opiniao; com ele, e o acumulado ficando abaixo do numero. */
  const alvo = a.alvo ? `<span class="alvo">${esc(a.alvo)}</span>` : "";
  return `<div class="celula${tom ? " " + tom : ""}">${esc(item.texto)}${alvo}${comChips ? chips(item) : ""}</div>`;
}

function estacionamento(itens) {
  const parados = itens.filter((i) => alca(i).estadoNnl === "parking");
  if (!parados.length) return "";
  return `<div class="bloco">
    <h2>${T.estacionamento}</h2>
    <p class="subtitulo">${T.estacionamentoSub}</p>
    <ul class="estacionamento">${parados
      .map((i) => {
        const p = alca(i);
        const e = p.estacionamento ?? {};
        return `<li>
          <span class="tipo">${esc(e.tipo ?? T.semTipo)}</span>
          <span class="parado-corpo">
            <b>${esc(i.texto)}</b>
            ${p.descricao ? `<span class="parado-desc">${esc(p.descricao)}</span>` : ""}
            ${e.motivo ? `<span class="criterio">${esc(e.motivo)}</span>` : ""}
          </span>
        </li>`;
      })
      .join("")}</ul>
  </div>`;
}

/**
 * A grade. `comChips` e a unica diferenca entre o corte detalhado (aba Roadmap) e
 * o enxuto (dentro do one page). O enxuto e gerado do mesmo dado, nunca redigitado:
 * e por isso que os dois nao podem divergir.
 */
function grade(env, comChips) {
  if (!env) return `<p class="vazio">${T.semRoadmapGrade}</p>`;
  const meta = env.meta ?? {};
  const itens = (env.itens ?? []).filter((i) => alca(i).estadoNnl !== "parking");

  if (meta.modo === "now_next_later") {
    const grupos = { now: [], next: [], later: [] };
    for (const i of itens) (grupos[alca(i).estadoNnl] ?? grupos.later).push(i);
    const bloco = (titulo, lista) => `<div class="coluna-nnl">
      <h3>${titulo}</h3>
      ${lista.length
        ? `<ul>${lista.map((i) => `<li>${esc(i.texto)}${alca(i).criterio ? `<span class="criterio">${T.concluiQuando} ${esc(alca(i).criterio)}</span>` : ""}${comChips ? chips(i) : ""}</li>`).join("")}</ul>`
        : `<p class="vazio">${T.vazio}</p>`}
    </div>`;
    return `<div class="nnl">${bloco(T.agora, grupos.now)}${bloco(T.proximo, grupos.next)}${bloco(T.depois, grupos.later)}</div>`;
  }

  const faixas = meta.faixas ?? [];
  const semanas = meta.colunas ?? [];
  if (!faixas.length || !semanas.length)
    return `<p class="vazio">${T.semFaixas}</p>`;

  /* O corte enxuto NAO e um segundo roadmap: ele e o detalhado agrupado. Cada
     coluna declara em que grupo cai, e o enxuto renderiza os grupos. E isso que
     permite a semana no detalhado e a quinzena no one page sem manter duas
     grades, que divergiriam em semanas.

     Sem grupos declarados, os dois cortes usam as mesmas colunas, que e o
     comportamento de antes. */
  const grupos = meta.grupos ?? [];
  const agrupar = !comChips && grupos.length > 0;
  const colunas = agrupar ? grupos : semanas;
  const grupoDe = new Map(semanas.map((c) => [c.slug, c.grupo]));
  const naColuna = (i, c) =>
    agrupar ? grupoDe.get(alca(i).coluna) === c.slug : alca(i).coluna === c.slug;

  const cabecalho = colunas
    .map((c) => `<th scope="col" class="${c.atual ? "agora" : ""}">${esc(c.rotulo)}</th>`)
    .join("");

  const corpo = faixas
    .map((f) => {
      const celulas = colunas
        .map((c) => {
          let achados = itens.filter((i) => alca(i).faixa === f.slug && naColuna(i, c));
          /* Agrupar semanas junta o esforco que atravessa a quinzena, e o mesmo
             texto aparecia duas vezes na celula. No enxuto isso e ruido: quem le
             a quinzena quer saber que a frente esta em curso, nao quantas semanas
             ela ocupa. O detalhado continua mostrando semana a semana. */
          if (agrupar) {
            const vistos = new Set();
            achados = achados.filter((i) => !vistos.has(i.texto) && vistos.add(i.texto));
          }
          return `<td class="${c.atual ? "agora" : ""}">${achados.map((i) => celula(i, comChips)).join("")}</td>`;
        })
        .join("");
      const outros = f.tipo === "outros" ? " outros" : "";
      return `<tr><th scope="row" class="faixa${outros}">${esc(f.titulo)}${
        f.aposta ? `<span class="aposta">${esc(f.aposta)}</span>` : ""
      }</th>${celulas}</tr>`;
    })
    .join("");

  /* A largura minima acompanha o numero de colunas, e o passo depende do corte.
     O DETALHADO pode rolar: ele e a tela de discussao, as celulas levam chips de
     ocorrencia, e quem abre aquela aba esta disposto a rolar de lado.
     O ENXUTO nao pode. Ele e o documento, lido de relance, e a grade cortada
     escondia justamente a coluna do periodo atual, que e onde o olho vai
     primeiro. Com passo menor as seis quinzenas cabem na folha inteira, e o
     texto da celula, que ali e curto, aguenta a coluna mais estreita.

     Isto foi achado olhando um print, e nao pela regua: largura que corta nao
     aparece em nenhuma checagem de texto. */
  const passo = comChips ? 10.5 : 7.5;
  return `<div class="rolagem"><table class="grade" style="min-width: calc(12rem + ${colunas.length} * ${passo}rem)">
    <thead><tr><th scope="col">${T.faixa}</th>${cabecalho}</tr></thead>
    <tbody>${corpo}</tbody>
  </table></div>`;
}

// ---------------------------------------------------------------------------
// one page
// ---------------------------------------------------------------------------

function objetivos(itens) {
  const okrs = itens.filter((i) => i.kind === "okr");
  if (!okrs.length) return "";
  return `<div class="bloco">
    <h2>${T.objetivosDestaque}</h2>
    <ul class="objetivos" data-n="${okrs.length}">${okrs
      .map((o) => {
        const p = o.payload ?? {};
        const abandonado = p.estado === "abandonado";
        return `<li class="objetivo${abandonado ? " abandonado" : ""}">
          <span class="valor">${esc(p.destaque ?? nada)}</span>
          <span class="enunciado">${esc(o.texto)}</span>
          ${abandonado ? `<span class="nota">${T.abandonado}</span>` : ""}
        </li>`;
      })
      .join("")}</ul>
  </div>`;
}

/**
 * Indicadores e acao e decisao ocupam a linha inteira, uma sob a outra. A
 * tabela cabe sem espremer a observacao, e os cartoes de decisao usam a largura.
 *
 * O titulo da secao pertence a este bloco. Se o corpo trouxer uma secao chamada
 * "Indicadores", o titulo dela sai, senao a tela mostra o mesmo titulo duas vezes.
 */
const porExtenso = (n) => T.porExtenso[n] ?? String(n);

/**
 * O subtitulo conta os indicadores e diz de onde eles vieram, e as duas coisas
 * saem dos dados. Ele ja esteve escrito a mao aqui, dizendo "quatro leituras" em
 * um documento que mostrava tres: numero que ninguem informou e exatamente o que
 * a regua reprova no corpo, e nao pode entrar pela porta do renderizador.
 */
function subtituloIndicadores(porSlug) {
  const n = porSlug.size;
  if (!n) return "";
  const fontes = new Set();
  for (const [, serie] of porSlug) for (const l of serie) if (l?.fonte) fontes.add(l.fonte);
  const so = fontes.size === 1 ? [...fontes][0] : null;
  /* Concordancia com "indicador", que e masculino: singular apurado, plural todos
     apurados. Escrever a frase inteira nos dois generos e mais barato do que
     montar concordancia por pedaco. */
  const um = n === 1;
  const origem =
    so === "manual"
      ? um ? T.aMaoUm : T.aMaoTodos
      : so
        ? `${um ? T.deOrigemUm : T.deOrigemTodos} ${esc(so)}`
        : "";
  return `${porExtenso(n)} ${um ? T.indicador : T.indicadores}${origem}.`;
}

function secoesFinais(prosa, tabela, itensDecisao, porSlug) {
  const limpa = prosa.replace(new RegExp(`<h3>[^<]*${T.tituloIndicadorRe}[^<]*<\\/h3>`, "g"), "");
  const sub = subtituloIndicadores(porSlug);
  return `${blocoProsa(limpa)}
    <div class="bloco">
      <h2>${T.indicadoresQueImportam}</h2>
      ${sub ? `<p class="subtitulo">${sub.charAt(0).toUpperCase()}${sub.slice(1)}</p>` : ""}
      ${tabela}
      <p class="legenda">${T.congelados}</p>
    </div>
    <div class="bloco">
      <h2>${T.acaoDecisao}</h2>
      <p class="subtitulo">${T.acaoDecisaoSub}</p>
      ${decisoes(itensDecisao)}
    </div>`;
}

function painelOnePage(env, roadmapProjetado, porSlug) {
  const corpo = marcadores(md(env.body_md ?? ""), porSlug);
  return `<section class="painel" role="tabpanel" data-alvo="one-page" aria-labelledby="aba-one-page">
    ${blocoInsight(env.insight)}
    ${objetivos(env.itens ?? [])}
    <div class="bloco">
      <h2>${T.corteEnxuto}${roadmapProjetado ? ` (v${Number(roadmapProjetado.__versao ?? env.meta?.roadmapVersao) || "?"})` : ""}</h2>
      ${grade(roadmapProjetado, false)}
    </div>
    ${secoesFinais(corpo, tabelaIndicadores(porSlug), env.itens ?? [], porSlug)}
  </section>`;
}

function painelRoadmap(env) {
  if (!env)
    return `<section class="painel" role="tabpanel" data-alvo="roadmap" aria-labelledby="aba-roadmap" hidden>
      <p class="vazio">${T.semRoadmap}</p>
    </section>`;
  return `<section class="painel" role="tabpanel" data-alvo="roadmap" aria-labelledby="aba-roadmap" hidden>
    ${env.insight ? `<div class="bloco insight-cerca"><p class="insight">${esc(env.insight)}</p></div>` : ""}
    <div class="bloco">
      <h2>${T.corteDetalhado}${env.meta?.granularidade ? `, ${T.por} ${esc(env.meta.granularidade)}` : ""}</h2>
      ${grade(env, true)}
    </div>
    ${estacionamento(env.itens ?? [])}
    ${blocoProsa(md(env.body_md ?? ""))}
  </section>`;
}


// ---------------------------------------------------------------------------
// o desenho do time: abas e blocos que o time escolheu
// ---------------------------------------------------------------------------
//
// Envelope com meta.desenho e desenhado bloco a bloco, na ordem do time. Sem ele,
// o caminho e o de sempre, logo abaixo, e a pagina de produto sai identica. O
// catalogo e a regua estao em blocos.mjs e em metodo/one-page-blocos.md.

const TITULO_PADRAO = {
  objetivos: T.tObjetivos, decisoes: T.acaoDecisao, indicadores: T.indicadoresQueImportam,
  saude: T.tSaude, trilha_mensal: T.tTrilha, roadmap: T.tRoadmap,
  acoes: T.tAcoes, verba: T.tVerba, checklist: T.tChecklist,
  funil: T.tFunil, outras_frentes: T.tFrentes,
};
const ROTULO_ROTA = { no_ritmo: T.noRitmo, em_risco: T.emRisco, fora_de_rota: T.foraDeRota };
const ROTULO_STATUS = {
  realizado: T.realizado, confirmado: T.confirmado, em_andamento: T.emAndamento, planejado: T.planejado,
  a_propor: T.aPropor, negociado: T.negociado, bloqueado: T.bloqueado, cancelado: T.cancelado,
};
const MESES = T.meses;
const mesCurto = (per) => {
  const [a, m] = String(per ?? "").split("-").map(Number);
  return m && MESES[m - 1] ? `${MESES[m - 1]}/${esc(String(a).slice(2))}` : esc(per ?? nada);
};
/** Prazo legivel: mes vira "nov/26", dia vira "12/11". */
const prazoTexto = (v) => {
  const [a, m, d] = String(v ?? "").split("-");
  if (d) return esc(diaMes(d, m));
  return m ? mesCurto(`${a}-${m}`) : esc(v ?? nada);
};
const reais = (v) => (typeof v === "number" ? `R$ ${v.toLocaleString(LOCALE, { maximumFractionDigits: 2 })}` : nada);
const aDefinir = (v) => typeof v === "string" && ["a definir", T.aDefinir].includes(v.trim().toLowerCase());
const alvoTexto = (v) => (aDefinir(v) ? `<span class="a-definir">${T.aDefinir}</span>` : esc(v ?? nada));
const bloco = (titulo, corpo, sub = "") =>
  `<div class="bloco">
      <h2>${esc(titulo)}</h2>${sub ? `\n      <p class="subtitulo">${sub}</p>` : ""}
      ${corpo}
    </div>`;

/** KRs agrupados por objetivo. Sem payload.objetivo em nenhum, vale o card de sempre. */
function blocoObjetivos(itens, titulo) {
  const okrs = itens.filter((i) => i.kind === "okr");
  if (!okrs.some((o) => o.payload?.objetivo)) return objetivos(itens).replace(`<h2>${T.objetivosDestaque}</h2>`, `<h2>${esc(titulo)}</h2>`);
  const grupos = new Map();
  for (const o of okrs) {
    const ob = o.payload?.objetivo ?? { slug: o.slug, titulo: o.texto };
    if (!grupos.has(ob.slug)) grupos.set(ob.slug, { ob, krs: [] });
    grupos.get(ob.slug).krs.push(o);
  }
  const html = [...grupos.values()].map(({ ob, krs }, n) => {
    const rota = krs.find((k) => k.payload?.rota)?.payload;
    return `<section class="objetivo-grupo">
        <header class="objetivo-cab">
          <span class="objetivo-cod">O${n + 1}</span>
          <h3 class="objetivo-titulo">${esc(ob.titulo)}</h3>
          ${rota?.rota ? `<span class="rota ${esc(rota.rota)}">${esc(ROTULO_ROTA[rota.rota] ?? rota.rota)}</span>` : ""}
        </header>
        ${rota?.rota_motivo ? `<p class="rota-motivo">${esc(rota.rota_motivo)}</p>` : ""}
        <ul class="krs">${krs.map((k) => {
          const p = k.payload ?? {};
          return `<li class="kr">
            <span class="kr-nome">${esc(k.texto)}</span>
            <span class="kr-meta"><span class="de">${esc(p.baseline ?? nada)}</span><span class="seta" aria-hidden="true">→</span><span class="para">${alvoTexto(p.meta)}</span></span>
            <span class="kr-unidade">${esc(p.unidade ?? "")}${p.atual != null ? ` · ${T.atual} <b>${esc(p.atual)}</b>` : ""}</span>
          </li>`;
        }).join("")}</ul>
      </section>`;
  }).join("");
  return bloco(titulo, `<div class="objetivos-grupos">${html}</div>`);
}

/** A meta de cada mes de cada KR, com o realizado. "a definir" aparece escrito, nunca vazio. */
function blocoTrilha(itens, titulo) {
  const metas = itens.filter((i) => i.kind === "meta_mes");
  if (!metas.length) return bloco(titulo, `<p class="vazio">${T.semMetaMes}</p>`);
  const meses = [...new Set(metas.map((m) => m.payload?.periodo))].sort();
  const krs = [...new Set(metas.map((m) => m.payload?.kr))];
  const nome = (slug) => itens.find((i) => i.slug === slug)?.texto ?? slug;
  const linhas = krs.map((kr) => `<tr><th scope="row">${esc(nome(kr))}</th>${meses.map((mes) => {
    const m = metas.find((x) => x.payload?.kr === kr && x.payload?.periodo === mes)?.payload;
    if (!m) return `<td class="n">${nada}</td>`;
    const real = m.realizado != null ? `<span class="real-mes">${esc(m.realizado)}</span>` : "";
    return `<td class="n">${real}${real ? `<span class="de-meta">${T.deMeta} ${alvoTexto(m.alvo)}</span>` : alvoTexto(m.alvo)}</td>`;
  }).join("")}</tr>`).join("");
  return bloco(titulo, `<div class="rolagem"><table class="trilha">
      <thead><tr><th>${T.resultadoChave}</th>${meses.map((m) => `<th class="n">${mesCurto(m)}</th>`).join("")}</tr></thead>
      <tbody>${linhas}</tbody>
    </table></div>`, T.trilhaSub);
}

function blocoAcoes(itens, titulo) {
  const acoes = itens.filter((i) => i.kind === "acao");
  if (!acoes.length) return bloco(titulo, `<p class="vazio">${T.semAcao}</p>`);
  const nome = (slug) => itens.find((i) => i.slug === slug)?.texto;
  const linhas = acoes.map((a) => {
    const p = a.payload ?? {};
    return `<tr class="acao-linha st-${esc(p.status ?? "")}">
        <td class="acao-txt"><b>${esc(a.texto)}</b>${p.dono ? `<span>${esc(p.dono)}</span>` : ""}</td>
        <td class="n">${prazoTexto(p.prazo)}</td>
        <td class="kr-ref">${p.kr ? esc(curtoTexto(nome(p.kr) ?? p.kr)) : `<span class="vazio">${T.semKr}</span>`}</td>
        <td><span class="status ${esc(p.status ?? "")}">${esc(ROTULO_STATUS[p.status] ?? p.status ?? nada)}</span></td>
      </tr>`;
  }).join("");
  return bloco(titulo, `<div class="rolagem"><table class="acoes">
      <thead><tr><th>${T.thAcao}</th><th>${T.thPrazo}</th><th>${T.thMove}</th><th>${T.thStatus}</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table></div>`);
}

function blocoVerba(env, titulo) {
  const verbas = (env.itens ?? []).filter((i) => i.kind === "verba");
  if (!verbas.length) return bloco(titulo, `<p class="vazio">${T.semVerba}</p>`);
  const meses = [...new Set(verbas.map((v) => v.payload?.periodo))].sort();
  const rubricas = [...new Set(verbas.map((v) => v.texto))];
  const de = (r, m) => verbas.find((v) => v.texto === r && v.payload?.periodo === m)?.payload;
  const linhas = rubricas.map((r) => `<tr><th scope="row">${esc(r)}</th>${meses.map((m) => {
    const p = de(r, m);
    if (!p) return `<td class="n">${nada}</td>`;
    return `<td class="n">${reais(p.aprovado)}${p.realizado != null ? `<span class="de-meta">${T.realizadoVerba} ${reais(p.realizado)}</span>` : ""}</td>`;
  }).join("")}<td class="n total">${reais(verbas.filter((v) => v.texto === r).reduce((s, v) => s + (v.payload?.aprovado ?? 0), 0))}</td></tr>`).join("");
  const porMes = meses.map((m) => reais(verbas.filter((v) => v.payload?.periodo === m).reduce((s, v) => s + (v.payload?.aprovado ?? 0), 0)));
  const total = verbas.reduce((s, v) => s + (v.payload?.aprovado ?? 0), 0);
  const fontes = [...new Set(verbas.map((v) => v.payload?.fonte).filter(Boolean))];
  return bloco(titulo, `<div class="rolagem"><table class="verba">
      <thead><tr><th>${T.thRubrica}</th>${meses.map((m) => `<th class="n">${mesCurto(m)}</th>`).join("")}<th class="n">${T.thTotal}</th></tr></thead>
      <tbody>${linhas}</tbody>
      <tfoot><tr><td>${T.totalAprovado}</td>${porMes.map((v) => `<td class="n">${v}</td>`).join("")}<td class="n">${reais(total)}</td></tr></tfoot>
    </table></div>
    ${fontes.length ? `<p class="legenda">${T.fonte} ${fontes.map(esc).join("; ")}.</p>` : ""}`);
}

function blocoChecklist(itens, titulo) {
  const lista = itens.filter((i) => i.kind === "checklist");
  if (!lista.length) return bloco(titulo, `<p class="vazio">${T.semItem}</p>`);
  return bloco(titulo, `<ul class="checklist">${lista.map((c) => {
    const p = c.payload ?? {};
    return `<li class="${p.feito ? "feito" : "pendente"}">
        <span class="marca-check" aria-hidden="true">${p.feito ? "✓" : ""}</span>
        <span class="check-corpo"><b>${esc(c.texto)}</b><span>${p.feito ? T.feito : T.pendente} · ${esc(p.dono ?? nada)} · ${T.ate} ${prazoTexto(p.prazo)}</span></span>
      </li>`;
  }).join("")}</ul>`);
}

function blocoFrentes(itens, titulo) {
  const frentes = itens.filter((i) => i.kind === "frente");
  if (!frentes.length) return bloco(titulo, `<p class="vazio">${T.semFrente}</p>`);
  return bloco(titulo, `<ul class="frentes">${frentes.map((f) => `<li><b>${esc(f.texto)}</b>${f.payload?.dono ? `<span>${esc(f.payload.dono)}</span>` : ""}</li>`).join("")}</ul>`);
}

/** Leituras de saude: o nome, o valor de agora e os ultimos da serie. */
function blocoSaude(porSlug, titulo) {
  const series = [...porSlug.values()].filter((s) => s[0]?.categoria === "saude");
  if (!series.length) return bloco(titulo, `<p class="vazio">${T.semSaude}</p>`);
  return bloco(titulo, `<ul class="saude">${series.map((s) => `<li>
      <span class="nome">${esc(s[0].nome ?? s[0].slug)}</span>
      <span class="valor">${valorDe(s[0])}</span>
      <span class="trilha-saude">${s.slice(0, 4).reverse().map((l) => `${esc(String(l.periodo ?? ""))} <b>${valorDe(l)}</b>`).join(" · ")}</span>
      <span class="det">${T.origem} ${esc(s[0].fonte ?? nada)}</span>
    </li>`).join("")}</ul>`);
}

const curtoTexto = (t) => (String(t).length > 48 ? `${String(t).slice(0, 45)}…` : String(t));

/** Um bloco do desenho, desenhado com o dado da versao. */
function desenharBloco(b, env, rm, porSlug, corpo) {
  const titulo = b.titulo ?? TITULO_PADRAO[b.tipo] ?? b.tipo;
  const itens = env.itens ?? [];
  switch (b.tipo) {
    case "insight": return blocoInsight(env.insight);
    case "objetivos": return blocoObjetivos(itens, b.titulo ?? T.tObjetivos);
    case "decisoes": return bloco(titulo, decisoes(itens), T.acaoDecisaoSub);
    case "indicadores": {
      const sem = new Map([...porSlug].filter(([, s]) => s[0]?.categoria !== "saude"));
      const sub = subtituloIndicadores(sem);
      return bloco(titulo, `${tabelaIndicadores(sem, b.colunas ?? [])}
      <p class="legenda">${T.congelados}</p>`, sub ? `${sub.charAt(0).toUpperCase()}${sub.slice(1)}` : "");
    }
    case "saude": return blocoSaude(porSlug, titulo);
    case "trilha_mensal": return blocoTrilha(itens, titulo);
    case "roadmap": {
      const det = b.corte === "detalhado";
      const t = b.titulo ?? `${det ? T.corteDetalhado : T.corteEnxuto}${rm ? ` (v${Number(rm.__versao ?? env.meta?.roadmapVersao) || "?"})` : ""}`;
      return `${bloco(t, rm ? grade(rm, det) : `<p class="vazio">${T.semRoadmap}</p>`)}${det && rm ? estacionamento(rm.itens ?? []) : ""}`;
    }
    case "acoes": return blocoAcoes(itens, titulo);
    case "verba": return blocoVerba(env, titulo);
    case "checklist": return blocoChecklist(itens, titulo);
    case "funil": return blocoFunil(itens, titulo, b, env.meta?.funil ?? {});
    case "outras_frentes": return blocoFrentes(itens, titulo);
    case "texto": return b.ref ? blocoLivre(b, itens, (h) => marcadores(h, porSlug)) : blocoProsa(corpo);
    case "html": case "cartoes": case "aviso": return blocoLivre(b, itens, (h) => marcadores(h, porSlug));
    default: return "";
  }
}

/** Os paineis de uma versao, um por aba do desenho DELA, e um aviso nas abas que ela nao tinha. */
function paineisDoDesenho(env, rm, porSlug, slugsAtuais) {
  const corpo = marcadores(md(env.body_md ?? ""), porSlug);
  const desenho = env.meta.desenho;
  const proprias = (desenho.abas ?? []).map((aba, n) => {
    const blocos = aba.blocos.flatMap((b) => (b.tipo === "nucleo" ? [{ tipo: "insight" }, { tipo: "objetivos" }, { tipo: "decisoes" }] : [b]));
    return `<section class="painel" role="tabpanel" data-alvo="${esc(aba.slug)}" aria-labelledby="aba-${esc(aba.slug)}"${n ? " hidden" : ""}>
    ${blocos.map((b) => desenharBloco(b, env, rm, porSlug, corpo)).join("\n    ")}
  </section>`;
  });
  const faltam = slugsAtuais.filter((s) => !(desenho.abas ?? []).some((a) => a.slug === s));
  return [...proprias, ...faltam.map((s) => `<section class="painel" role="tabpanel" data-alvo="${esc(s)}" hidden>
    <p class="vazio">${T.abaNaoExistia}</p>
  </section>`)].join("\n    ");
}

// ---------------------------------------------------------------------------
// cadeia de versoes
// ---------------------------------------------------------------------------

const antesOnePage = trilha(anterior, "one_page");
const antesRoadmap = trilha(anterior, "roadmap");
const agora = new Date();

// Sem --roadmap, o roadmap nao mudou: reaproveita o publicado e o contador nao anda.
const roadmapAtual = novoRoadmap
  ? { versao: antesRoadmap.versao + 1, publicado_em: agora.toISOString(), envelope: novoRoadmap }
  : antesRoadmap.atual;

if (!roadmapAtual && !novoRoadmap) {
  console.error("[render] aviso: nenhum roadmap, nem novo nem anterior. A aba de roadmap vai declarar a ausencia.");
}

// O apontamento nao e formalidade: sem ele a leitura cai no roadmap mais recente,
// e publicar um roadmap novo mudaria a grade de um documento ja publicado.
const versaoRoadmapApontada = novoOnePage.meta?.roadmapVersao ?? roadmapAtual?.versao ?? null;
if (roadmapAtual && versaoRoadmapApontada !== roadmapAtual.versao) {
  console.error(
    `[render] aviso: o one page aponta meta.roadmapVersao ${versaoRoadmapApontada}, e o roadmap desta publicacao e v${roadmapAtual.versao}.`,
  );
}

/** Copia do roadmap projetado, dentro da versao. E o que congela a projecao. */
const projetado = roadmapAtual
  ? { ...JSON.parse(JSON.stringify(roadmapAtual.envelope)), __versao: roadmapAtual.versao }
  : null;

const onePageAtual = {
  versao: antesOnePage.versao + 1,
  publicado_em: agora.toISOString(),
  envelope: novoOnePage,
  roadmap_projetado: projetado,
};

const cadeia = {
  one_page: {
    atual: onePageAtual,
    historico: [...antesOnePage.historico, ...(antesOnePage.atual ? [antesOnePage.atual] : [])],
  },
  roadmap: {
    atual: roadmapAtual,
    historico: novoRoadmap
      ? [...antesRoadmap.historico, ...(antesRoadmap.atual ? [antesRoadmap.atual] : [])]
      : antesRoadmap.historico,
  },
};

// Da mais nova para a mais antiga: quem abre quer a de agora.
const versoes = [cadeia.one_page.atual, ...cadeia.one_page.historico].sort((a, b) => b.versao - a.versao);

/* As abas da pagina sao as do desenho da versao mais nova. Versao antiga com
   outro desenho mostra as dela, e um aviso nas abas que nao tinha. */
const desenhoAtual = novoOnePage.meta?.desenho;
const abasDaPagina = desenhoAtual
  ? desenhoAtual.abas.map((a) => ({ id: a.slug, rotulo: a.titulo }))
  : [
      { id: "one-page", rotulo: T.abaOnePage },
      { id: "roadmap", rotulo: T.abaRoadmap },
    ];
/* Versao antiga sem desenho, sob uma pagina com desenho, ainda precisa das abas
   de sempre para ser lida. */
for (const v of [...cadeia.one_page.historico])
  if (desenhoAtual && !(v.envelope ?? v).meta?.desenho)
    for (const a of [{ id: "one-page", rotulo: T.abaOnePage }, { id: "roadmap", rotulo: T.abaRoadmap }])
      if (!abasDaPagina.some((x) => x.id === a.id)) abasDaPagina.push(a);

const blocos = versoes
  .map((v) => {
    const env = v.envelope ?? v;
    const rm = v.roadmap_projetado ?? projetado;
    const porSlug = serieDeLeituras(
      env,
      cadeia.one_page.historico.filter((h) => h.versao < v.versao),
    );
    const antiga = v.versao !== onePageAtual.versao;
    // Versao com desenho sai bloco a bloco, no desenho que ela congelou; sem desenho, o layout de sempre.
    const paineis = env.meta?.desenho
      ? paineisDoDesenho(env, rm, porSlug, abasDaPagina.map((x) => x.id))
      : `${painelOnePage(env, rm, porSlug)}
    ${painelRoadmap(rm)}`;
    const avisoEsqueleto = esqueleto
      ? `<div class="aviso-versao"><b>${T.esqueleto}</b><span>${T.esqueletoAviso}</span></div>`
      : "";
    return `  <div class="versao" data-versao="${v.versao}"${antiga ? " hidden" : ""}>
    ${avisoEsqueleto}${antiga ? avisoVersao(v.versao, v.publicado_em, T.imutavel) : ""}
    ${paineis}
  </div>`;
  })
  .join("\n");

const opcoes = versoes
  .map((v) => `<option value="${v.versao}">v${v.versao} · ${data(v.publicado_em)}</option>`)
  .join("");

const periodo = novoOnePage.year && novoOnePage.quarter ? `${novoOnePage.year} ${T.trimestre}${novoOnePage.quarter}` : "";

/* O titulo nomeia a aba e o cartao na galeria, e por isso e o nome da casa e nao
   uma frase. Ele fica estavel entre republicacoes: titulo que muda le como pagina
   outra. */
/* Com desenho de outro time, o padrao leva o nome do time, e nao "do Produto". */
const tituloDoArtefato =
  opts.titulo || config.titulo ||
  (desenhoAtual && desenhoAtual.tipo !== "produto"
    ? `${T.tituloOnePage} ${novoOnePage.squad ? novoOnePage.squad.charAt(0).toUpperCase() + novoOnePage.squad.slice(1) : desenhoAtual.tipo} ${marca.nome ?? ""}`.trim()
    : `${T.tituloOnePage} ${marca.nome ?? marca.casa ?? T.doProduto}`);

/* A assinatura da Rumbo, discreta, no rodape. O link que circula e da casa, e e a
   marca dela que ele mostra; a linha so diz de onde veio, e a casa desliga com
   "assinatura": false no one-page.config.json ou no marca.json. */
function assinatura() {
  if (config.assinatura === false || marca.assinatura === false) return "";
  return `<footer class="assinatura">${T.assinatura}</footer>`;
}

/* UMA URL, DUAS ABAS, e a ordem importa. One page primeiro, porque e o
   documento. O detalhado depois, porque e o que menos gente abre e o que mais
   rola de lado. */
const html = montarPagina({
  titulo: tituloDoArtefato,
  fontes: linkDeFontes(marca.fontes),
  estilo: `${tema}\n\n${paginaCss}\n\n${onePageCss}`,
  marcaHtml: blocoMarca(marca, simbolo),
  opcoes,
  periodo,
  abas: abasDaPagina,
  versoesHtml: blocos,
  rodape: `${assinatura()}\n${OUVE_ALTURA}`,
  envelopes: cadeia,
});

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, html, "utf8");

console.log(`[render] ${saida}`);
console.log(
  `[render] one page v${onePageAtual.versao}` +
    `, roadmap v${roadmapAtual?.versao ?? "nenhum"}${novoRoadmap ? "" : " (inalterado)"}`,
);
console.log(
  `[render] label sugerido: "one page v${onePageAtual.versao} · roadmap v${roadmapAtual?.versao ?? 0}"`,
);
console.log(`[render] ${versoes.length} versao(oes) na pagina, ${(html.length / 1024).toFixed(0)} KB`);
console.log(`[render] ao publicar: titulo "${tituloDoArtefato}", favicon ${marca.favicon ?? "(escolha um)"}`);
