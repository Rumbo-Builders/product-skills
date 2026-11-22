/**
 * O idioma da entrega, num lugar so. A skill descobre o idioma na origem (no
 * ProductOps, `ciclo_ativo.idioma.entrega`; sem origem, `idioma:` do
 * .rumbo/perfil.md) e passa aos scripts por RUMBO_IDIOMA. Sem a variavel, pt.
 *
 * CommonJS pelo mesmo motivo do regras.cjs: os .sh rodam o node pelo stdin, e la
 * `require` e o que funciona; os .mjs importam o default.
 */

const IDIOMAS = ["pt", "en", "es"];
const LOCALE = { pt: "pt-BR", en: "en-US", es: "es-ES" };

/** O idioma da entrega: pt, en ou es. Valor desconhecido vira pt, com aviso no stderr. */
function idiomaAtual(env = process.env) {
  const pedido = String(env.RUMBO_IDIOMA ?? "").trim().toLowerCase().slice(0, 2);
  if (!pedido) return "pt";
  if (IDIOMAS.includes(pedido)) return pedido;
  process.stderr.write(`aviso: RUMBO_IDIOMA="${env.RUMBO_IDIOMA}" fora de ${IDIOMAS.join(", ")}; usando pt\n`);
  return "pt";
}

/** A tag BCP 47 para Intl, toLocaleString e o atributo lang. */
const localeDe = (idioma = idiomaAtual()) => LOCALE[idioma] ?? LOCALE.pt;

/**
 * Escolhe o texto do idioma num dicionario { pt, en, es }. Falta o idioma pedido,
 * cai no pt: rotulo que esqueceram de traduzir aparece, em vez de sumir.
 */
const textoEm = (dicionario, idioma = idiomaAtual()) => dicionario[idioma] ?? dicionario.pt;

/** Um dicionario de rotulos { chave: { pt, en, es } } achatado no idioma atual. */
const rotulos = (tabela, idioma = idiomaAtual()) => Object.fromEntries(Object.entries(tabela).map(([k, v]) => [k, textoEm(v, idioma)]));

if (require.main === module && process.argv.includes("--locale")) process.stdout.write(localeDe());
if (require.main === module && process.argv.includes("--idioma")) process.stdout.write(idiomaAtual());

module.exports = { IDIOMAS, idiomaAtual, localeDe, textoEm, rotulos };
