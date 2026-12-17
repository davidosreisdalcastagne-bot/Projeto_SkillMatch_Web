export function exibirEstadoCarregando(mensagem = "Carregando catálogo de vagas...") {
  const containerStatus = document.getElementById("status-vagas");
  const listaVagas = document.getElementById("lista-vagas");

  if (listaVagas) listaVagas.innerHTML = "";
  if (containerStatus) {
    containerStatus.innerHTML = `<p class="estado-carregando" role="status" aria-live="polite">${mensagem}</p>`;
  }
}

export function exibirEstadoVazio(mensagem = "Nenhuma vaga disponível no momento.") {
  const containerStatus = document.getElementById("status-vagas");
  const listaVagas = document.getElementById("lista-vagas");

  if (listaVagas) listaVagas.innerHTML = "";
  if (containerStatus) {
    containerStatus.innerHTML = `<p class="estado-vazio" role="status" aria-live="polite">${mensagem}</p>`;
  }
}

export function exibirEstadoErro(mensagem = "Não foi possível carregar as vagas. Tente novamente mais tarde.") {
  const containerStatus = document.getElementById("status-vagas");
  const listaVagas = document.getElementById("lista-vagas");

  if (listaVagas) listaVagas.innerHTML = "";
  if (containerStatus) {
    containerStatus.innerHTML = `<p class="estado-erro" role="alert" aria-live="assertive">${mensagem}</p>`;
  }
}

export function limparEstadoStatus() {
  const containerStatus = document.getElementById("status-vagas");
  if (containerStatus) containerStatus.innerHTML = "";
}

export function atualizarContadorSessao(total) {
  const elementoContador = document.getElementById("contador-analises");
  if (elementoContador) {
    elementoContador.textContent = `Análises realizadas nesta sessão: ${total}`;
  }
}

export function renderizarResultados(vagasAnalisadas, melhorVaga, recomendacao) {
  limparEstadoStatus();

  const containerDestaque = document.getElementById("container-destaque");
  const listaVagas = document.getElementById("lista-vagas");

  // .filter() na interface para contar vagas com compatibilidade Alta ou Média
  const vagasRecomendadas = vagasAnalisadas.filter(
    vaga => vaga.classificacao === "Alta" || vaga.classificacao === "Média"
  );

  if (containerDestaque && melhorVaga) {
    containerDestaque.innerHTML = `
      <div class="card-destaque">
        <span class="badge">Melhor Compatibilidade (${melhorVaga.porcentagemFormatada})</span>
        <h3>${melhorVaga.cargo} — ${melhorVaga.empresa}</h3>
        <p><strong>Classificação:</strong> ${melhorVaga.classificacao} | <strong>Modalidade:</strong> ${melhorVaga.modalidade} | <strong>Salário:</strong> R$ ${melhorVaga.salario}</p>
        <p><strong>Vagas com aderência Alta/Média:</strong> ${vagasRecomendadas.length} de ${vagasAnalisadas.length}</p>
        <p class="recomendacao"><strong>Recomendação de estudo:</strong> ${recomendacao}</p>
      </div>
    `;
  }

  if (listaVagas) {
    // .map() na interface para gerar os cards dinamicamente
    listaVagas.innerHTML = vagasAnalisadas
      .map(vaga => {
        const tagsEncontradas = vaga.encontradas
          .map(skill => `<span class="tag-ok">${skill}</span>`)
          .join(" ");
        const tagsFaltantes = vaga.faltantes
          .map(skill => `<span class="tag-falta">${skill}</span>`)
          .join(" ");

        return `
          <article class="card-vaga">
            <h4>${vaga.cargo} (${vaga.empresa})</h4>
            <p><strong>Compatibilidade:</strong> ${vaga.porcentagemFormatada} (${vaga.classificacao})</p>
            <p><strong>Requisitos atendidos:</strong> ${tagsEncontradas || "Nenhum"}</p>
            <p><strong>Requisitos faltantes:</strong> ${tagsFaltantes || "Nenhum"}</p>
          </article>
        `;
      })
      .join("");
  }
}
export function exibirErrosFormulario(erros) {
  limparErrosFormulario();

  Object.entries(erros).forEach(([campo, mensagem]) => {
    const input = document.getElementById(campo);
    const spanErro = document.getElementById(
      campo === "area-interesse" ? "erro-area" : `erro-${campo}`
    );

    if (input) {
      input.setAttribute("aria-invalid", "true");
    }
    if (spanErro) {
      spanErro.textContent = mensagem;
    }
  });
}

export function limparErrosFormulario() {
  const campos = ["nome", "area-interesse", "habilidades", "experiencia"];

  campos.forEach(campo => {
    const input = document.getElementById(campo);
    const spanErro = document.getElementById(
      campo === "area-interesse" ? "erro-area" : `erro-${campo}`
    );

    if (input) {
      input.removeAttribute("aria-invalid");
    }
    if (spanErro) {
      spanErro.textContent = "";
    }
  });
}