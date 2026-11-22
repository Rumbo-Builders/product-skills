#!/usr/bin/env node
/**
 * Onde a conversa do relatorio parou, e o que falta. O motor e o scripts/etapas.mjs do
 * plugin, o mesmo das outras skills; aqui mora so o mapa, que e o roteiro que a
 * pessoa ve antes da primeira pergunta (metodo/conducao.md).
 *
 * Uso:
 *   node estado.mjs --time <id>                   mostra o mapa e onde parou
 *   node estado.mjs --time <id> --concluir tipo
 *   node estado.mjs --time <id> --descartar       apaga, ao terminar
 */

import { rodar } from "../../../scripts/etapas.mjs";

const MAPA = [
  { id: "tipo", fase: "Preparar", titulo: "o tipo: trimestral, painel ou mergulho num tema", para: true },
  { id: "escopo", fase: "Preparar", titulo: "empresa ou squad, o ciclo, e o tema quando for mergulho", para: true },
  { id: "coletar", fase: "Montar", titulo: "as leituras do ProductOps, com a data de cada uma", para: false },
  { id: "manchete", fase: "Montar", titulo: "a manchete: o que o periodo ou o tema afirma", para: true },
  { id: "montar", fase: "Montar", titulo: "as secoes do tipo, so com o que foi lido", para: false },
  { id: "mostrar", fase: "Fechar", titulo: "o rascunho em texto, e esperar", para: true },
  { id: "gerar", fase: "Fechar", titulo: "o HTML na marca da casa, e o PDF", para: false },
  { id: "conferir", fase: "Fechar", titulo: "o render pagina a pagina, e a regua", para: true },
];

rodar({ mapa: MAPA, rotulo: "Relatorio", prefixo: "estado-relatorios", argv: process.argv });
