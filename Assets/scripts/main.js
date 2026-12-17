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
const CHAVE_STORAGE_PERFIL = "skillmatch_perfil_candidato";

function salvarPerfilLocalStorage(dadosPerfil) {
  localStorage.setItem(CHAVE_STORAGE_PERFIL, JSON.stringify(dadosPerfil));
}

function carregarPerfilLocalStorage() {
  const dadosSalvos = localStorage.getItem(CHAVE_STORAGE_PERFIL);

  if (!dadosSalvos) {
    return null;
  }

  try {
    return JSON.parse(dadosSalvos);
  } catch (erro) {
    console.warn("Dados salvos no localStorage estavam corrompidos:", erro);
    return null;
  }
}

function limparPerfilLocalStorage() {
  localStorage.removeItem(CHAVE_STORAGE_PERFIL);
}

function coletarDadosFormulario() {
  return {
    nome: document.getElementById("nome").value.trim(),
    areaInteresse: document.getElementById("area-interesse").value,
    habilidades: document
      .getElementById("habilidades")
      .value.split(",")
      .map(skill => skill.trim())
      .filter(Boolean),
    experiencia: parseFloat(document.getElementById("experiencia").value)
  };
}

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

function preencherFormulario(dados) {
  document.getElementById("nome").value = dados.nome ?? "";
  document.getElementById("area-interesse").value = dados.areaInteresse ?? "";
  document.getElementById("habilidades").value = Array.isArray(dados.habilidades)
    ? dados.habilidades.join(", ")
    : "";
  document.getElementById("experiencia").value =
    dados.experiencia !== null && dados.experiencia !== undefined && !Number.isNaN(dados.experiencia)
      ? dados.experiencia
      : "";
}

function aoEnviarFormulario(evento) {
  evento.preventDefault();

  const dadosFormulario = coletarDadosFormulario();
  const erros = validarFormulario(dadosFormulario);

  if (Object.keys(erros).length > 0) {
    exibirErrosFormulario(erros);
    const primeiroCampoComErro = Object.keys(erros)[0];
    document.getElementById(primeiroCampoComErro)?.focus();
    return;
  }

  limparErrosFormulario();
  salvarPerfilLocalStorage(dadosFormulario);
  executarAnalisePerfil(dadosFormulario);
}

function aoLimparPerfil() {
  limparPerfilLocalStorage();
  limparErrosFormulario();

  const formPerfil = document.getElementById("form-perfil");
  if (formPerfil) formPerfil.reset();

  const containerDestaque = document.getElementById("container-destaque");
  const listaVagas = document.getElementById("lista-vagas");
  if (containerDestaque) containerDestaque.innerHTML = "";
  if (listaVagas) listaVagas.innerHTML = "";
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

    const perfilSalvo = carregarPerfilLocalStorage();
    if (perfilSalvo) {
      preencherFormulario(perfilSalvo);

      if (Object.keys(validarFormulario(perfilSalvo)).length === 0) {
        executarAnalisePerfil(perfilSalvo);
      }
    }
  } catch (erro) {
    exibirEstadoErro("Erro ao carregar o catálogo de vagas. Verifique sua conexão ou o servidor local (Live Server).");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarAplicacao();

  const formPerfil = document.getElementById("form-perfil");
  if (formPerfil) {
    formPerfil.addEventListener("submit", aoEnviarFormulario);

    const salvarRascunho = () => {
      salvarPerfilLocalStorage(coletarDadosFormulario());
    };

    formPerfil.addEventListener("input", salvarRascunho);
    formPerfil.addEventListener("change", salvarRascunho);
  }

  const btnLimpar = document.getElementById("btn-limpar");
  if (btnLimpar) {
    btnLimpar.addEventListener("click", aoLimparPerfil);
  }
});