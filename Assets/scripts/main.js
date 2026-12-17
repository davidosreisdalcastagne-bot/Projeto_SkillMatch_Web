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
  atualizarContadorSessao,
  exibirErrosFormulario,
  limparErrosFormulario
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

function validarFormulario(dados) {
  const erros = {};

  if (!dados.nome || dados.nome.length < 4) {
    erros.nome = "Informe seu nome completo (mínimo 4 caracteres).";
  }

  if (!dados.areaInteresse) {
    erros["area-interesse"] = "Selecione uma área de interesse.";
  }

  if (dados.habilidades.length === 0) {
    erros.habilidades = "Informe pelo menos uma habilidade técnica.";
  }

  if (Number.isNaN(dados.experiencia) || dados.experiencia < 0 || dados.experiencia > 50) {
    erros.experiencia = "Informe um tempo de experiência válido (entre 0 e 50 anos).";
  }

  return erros;
}

function aoEnviarFormulario(evento) {
  evento.preventDefault();

  const dadosFormulario = {
    nome: document.getElementById("nome").value.trim(),
    areaInteresse: document.getElementById("area-interesse").value,
    habilidades: document
      .getElementById("habilidades")
      .value.split(",")
      .map(skill => skill.trim())
      .filter(Boolean),
    experiencia: parseFloat(document.getElementById("experiencia").value)
  };

  const erros = validarFormulario(dadosFormulario);

  if (Object.keys(erros).length > 0) {
    exibirErrosFormulario(erros);
    const primeiroCampoComErro = Object.keys(erros)[0];
    document.getElementById(primeiroCampoComErro)?.focus();
    return;
  }

  limparErrosFormulario();
  executarAnalisePerfil(dadosFormulario);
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

  const formPerfil = document.getElementById("form-perfil");
  if (formPerfil) {
    formPerfil.addEventListener("submit", aoEnviarFormulario);
  }
});