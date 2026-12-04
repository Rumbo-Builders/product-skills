/**
 * Os blocos que o render local desenha igual ao ProductOps: o HTML livre do time
 * numa caixa isolada, cartoes de resumo, aviso, texto de item, o funil em degraus
 * e a barra de progresso da meta. Puro: recebe o dado e uma funcao que resolve
 * marcadores, devolve HTML.
 *
 * O HTML livre e do time e entra intacto. Por isso ele nunca vai para o meio da
 * pagina: vai num iframe com srcdoc e sandbox="allow-scripts", sem
 * allow-same-origin, e com a mesma CSP do servidor. Sem rede, sem formulario, sem
 * tocar na pagina de fora. A unica coisa que a caixa conta para fora e a altura.
 */

import { esc, md, nada } from "../../../scripts/pagina.mjs";
import idioma from "../../../scripts/idioma.cjs";

const T = idioma.rotulos({
  criterios: { pt: "Critérios de cada etapa", en: "Criteria for each stage", es: "Criterios de cada etapa" },
  foraDoFunil: { pt: "fora do funil", en: "outside the funnel", es: "fuera del embudo" },
  semEstagio: { pt: "Nenhum estágio nesta versão.", en: "No stages in this version.", es: "Ninguna etapa en esta versión." },
  fonte: { pt: "Fonte:", en: "Source:", es: "Fuente:" },
  em: { pt: "em", en: "on", es: "el" },
});

/** A mesma politica do servidor (lib/artifacts/html-livre.ts no ProductOps). */
export const CSP_HTML_LIVRE = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";

const AJUSTE_ALTURA = `<script>(function(){var id=document.documentElement.getAttribute("data-bloco");function m(){parent.postMessage({tipo:"altura-html-livre",id:id,altura:document.documentElement.scrollHeight},"*")}new ResizeObserver(m).observe(document.body);addEventListener("load",m);m()})();</script>`;

/** O script da pagina de fora que ouve a altura e ajusta o iframe. Vai uma vez por pagina. */
export const OUVE_ALTURA = `<script>addEventListener("message",function(e){var d=e.data;if(!d||d.tipo!=="altura-html-livre")return;var f=document.querySelector('iframe[data-bloco="'+String(d.id).replace(/[^a-z0-9-]/gi,"")+'"]');if(f&&e.source===f.contentWindow)f.style.height=Math.min(20000,Math.max(40,Number(d.altura)||0))+"px"});</script>`;

function documentoIsolado(html, id) {
  return `<!DOCTYPE html><html lang="pt-BR" data-bloco="${esc(id)}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CSP_HTML_LIVRE}"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1a1a1a;font-size:15px;line-height:1.5}*{box-sizing:border-box}</style></head><body>${html}${AJUSTE_ALTURA}</body></html>`;
}

const item = (itens, b) => itens.find((i) => i.kind === b.tipo && i.slug === b.ref);
const casca = (titulo, corpo) => (titulo ? `<div class="bloco"><h2>${esc(titulo)}</h2>${corpo}</div>` : `<div class="bloco">${corpo}</div>`);

/**
 * `resolver(htmlEscapado)` troca {{slug}} pelo valor congelado, ja escapado.
 * No HTML livre ele roda sobre o HTML do time, e por isso so toca o marcador.
 */
export function blocoLivre(b, itens, resolver) {
  const i = item(itens, b);
  if (!i) return "";
  const p = i.payload ?? {};
  if (b.tipo === "html") {
    const html = resolver(String(p.html ?? ""));
    const fonte = p.fonte ? `<p class="legenda">${T.fonte} ${esc(p.fonte)}${p.data ? ` ${T.em} ${esc(p.data)}` : ""}</p>` : "";
    return casca(b.titulo, `<iframe class="html-livre" data-bloco="${esc(b.ref)}" title="${esc(b.titulo ?? b.ref)}" sandbox="allow-scripts" srcdoc="${esc(documentoIsolado(html, b.ref))}"></iframe>${fonte}`);
  }
  if (b.tipo === "cartoes") {
    const cartoes = Array.isArray(p.cartoes) ? p.cartoes : [];
    return casca(b.titulo, `<ul class="cartoes">${cartoes.map((c) => `<li>
        <span class="cartao-rotulo">${esc(c.rotulo ?? "")}</span>
        <span class="cartao-valor">${resolver(esc(c.valor ?? ""))}</span>${c.subtexto ? `<span class="cartao-sub">${resolver(esc(c.subtexto))}</span>` : ""}
      </li>`).join("")}</ul>`);
  }
  const corpo = resolver(md(p.md ?? ""));
  if (b.tipo === "aviso") return casca(b.titulo, `<div class="aviso-livre tom-${p.tom === "atencao" ? "atencao" : "info"}" role="note">${corpo}</div>`);
  return casca(b.titulo, `<div class="prosa prosa-larga">${corpo}</div>`);
}

/** O funil: degraus que estreitam (exibicao "funil") ou a lista de sempre, empresas e criterios. */
export function blocoFunil(itens, titulo, b, meta = {}) {
  const todos = itens.filter((i) => i.kind === "funil").sort((x, y) => (x.payload?.ordem ?? 0) - (y.payload?.ordem ?? 0));
  const dentro = todos.filter((e) => e.payload?.fora_do_funil !== true);
  if (!todos.length) return `<div class="bloco"><h2>${esc(titulo)}</h2><p class="vazio">${T.semEstagio}</p></div>`;
  const unidade = (e) => e.payload?.unidade ?? meta.unidade ?? "";
  const empresas = (e) => (Array.isArray(e.payload?.empresas) && e.payload.empresas.length
    ? `<span class="funil-empresas">${e.payload.empresas.map((n) => `<span>${esc(n)}</span>`).join("")}</span>` : "");
  const degraus = b?.exibicao === "funil";
  const n = dentro.length;
  const lista = dentro.map((e, i) => {
    const largura = degraus ? ` style="--largura:${Math.round(100 - (i * 50) / Math.max(1, n - 1))}%"` : "";
    return `<li${largura}>
      <span class="funil-n">${esc(e.payload?.contagem ?? nada)}${unidade(e) ? ` <small>${esc(unidade(e))}</small>` : ""}</span>
      <span class="funil-corpo"><b>${degraus ? `${i + 1}. ` : ""}${esc(e.texto)}</b>${degraus ? "" : `<span>${esc(e.payload?.regra ?? "")}</span>`}${empresas(e)}</span>
    </li>`;
  }).join("");
  const criterios = degraus ? `<details class="funil-criterios"><summary>${T.criterios}</summary><dl>${todos.map((e) =>
    `<dt>${esc(e.texto)}${e.payload?.fora_do_funil ? ` <small>(${T.foraDoFunil})</small>` : ""}</dt><dd>${esc(e.payload?.regra ?? "")}</dd>`).join("")}</dl></details>` : "";
  const legenda = meta.legenda ? `<p class="legenda">${esc(meta.legenda)}</p>` : "";
  return `<div class="bloco"><h2>${esc(titulo)}</h2><ol class="funil${degraus ? " degraus" : ""}">${lista}</ol>${legenda}${criterios}</div>`;
}

/** O mesmo calculo do servidor (lib/artifacts/progresso-meta.ts). */
export function progressoDaMeta({ valor, meta, baseline, sobeEBom }) {
  const ok = (v) => typeof v === "number" && Number.isFinite(v);
  if (!ok(valor) || !ok(meta)) return null;
  const limitar = (x) => Math.max(0, Math.min(1, x));
  if (ok(baseline)) return meta === baseline ? (valor === meta ? 1 : 0) : limitar((valor - baseline) / (meta - baseline));
  if (sobeEBom === false) return valor <= 0 ? 1 : limitar(meta / valor);
  return meta === 0 ? (valor >= 0 ? 1 : 0) : limitar(valor / meta);
}

/** A celula de status: barra calculada com a legenda livre; sem numero, so o texto. */
export function celulaStatus(l) {
  const pct = progressoDaMeta({ valor: l.valor_num, meta: l.meta?.valor, baseline: l.baseline, sobeEBom: l.sobe_e_bom });
  if (pct === null) return esc(l.legenda ?? l.texto ?? nada);
  const p = Math.round(pct * 100);
  return `<span class="progresso" data-progresso="${p}"><span class="barra"><span style="width:${p}%"></span></span><span class="det"><b>${p}%</b>${l.legenda ? ` · ${esc(l.legenda)}` : ""}</span></span>`;
}
