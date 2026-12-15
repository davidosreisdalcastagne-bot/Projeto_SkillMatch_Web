import { carregarVagas } from "./dados.js";
import {
  Candidato,
  elegerMelhorVaga,
  gerarRecomendacaoEstudo,
  criarContadorAnalises
} from "./motor.js";
import {
  exibirEstadoCarregando,
  exibirEstadoVazio,
  exibirEstadoErro,
  limparEstadoStatus,
  renderizarResultados,
  atualizarContadorSessao
} from "./ui.js";

let catalogoVagas = [];
const registrarAnalise = criarContadorAnalises();

function aoConcluirAnalise({ candidato, melhorVaga, totalSessao }) {
  atualizarContadorSessao(totalSessao);
  console.info(
    `[Callback SkillMatch] Análise #${totalSessao} concluída para ${candidato.nome}. Melhor vaga: ${melhorVaga?.cargo ?? "Nenhuma"} (${melhorVaga?.porcentagemFormatada ?? "0%"}).`
  );
}

export function executarAnalisePerfil(dadosFormulario, callbackConclusao = aoConcluirAnalise) {
  if (catalogoVagas.length === 0) {
    exibirEstadoVazio("Nenhuma vaga carregada para realizar a análise.");
    return;
  }

  const candidato = new Candidato(
    dadosFormulario.nome,
    dadosFormulario.areaInteresse,
    dadosFormulario.habilidades,
    dadosFormulario.experiencia
  );

  const vagasAnalisadas = catalogoVagas.map(vaga =>
    vaga.calcularCompatibilidade(candidato)
  );

  const melhorVaga = elegerMelhorVaga(vagasAnalisadas, candidato);
  const recomendacao = melhorVaga
    ? gerarRecomendacaoEstudo(melhorVaga.faltantes)
    : "Nenhuma vaga disponível para análise.";

  renderizarResultados(vagasAnalisadas, melhorVaga, recomendacao);

  const totalSessao = registrarAnalise();
  if (typeof callbackConclusao === "function") {
    callbackConclusao({ candidato, vagasAnalisadas, melhorVaga, totalSessao });
  }
}

async function inicializarAplicacao() {
  exibirEstadoCarregando("Buscando oportunidades disponíveis...");

  try {
    catalogoVagas = await carregarVagas();

    if (catalogoVagas.length === 0) {
      exibirEstadoVazio("Nenhuma vaga encontrada no catálogo no momento.");
      return;
    }

    limparEstadoStatus();
  } catch (erro) {
    exibirEstadoErro("Erro ao carregar o catálogo de vagas. Verifique sua conexão ou o servidor local (Live Server).");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarAplicacao();
});