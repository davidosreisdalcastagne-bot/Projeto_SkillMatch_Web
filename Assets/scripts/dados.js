import { VagaFrontEnd } from "./motor.js";

const CAMINHO_VAGAS_JSON = "./Assets/data/vagas.json";

export async function carregarVagas() {
  try {
    const response = await fetch(CAMINHO_VAGAS_JSON);

    if (!response.ok) {
      throw new Error(`Falha ao carregar o catálogo de vagas (HTTP ${response.status}).`);
    }

    const dadosBrutos = await response.json();

    if (!Array.isArray(dadosBrutos) || dadosBrutos.length === 0) {
      return [];
    }

    return dadosBrutos.map(vaga => new VagaFrontEnd(vaga));
  } catch (erro) {
    console.error("Erro na requisição de vagas:", erro);
    throw erro;
  }
}