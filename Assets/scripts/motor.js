const SUGESTOES_ESTUDO = {
  html: "Curso de HTML5 Semântico e Acessibilidade (MDN Web Docs / Curso em Vídeo)",
  css: "Formação CSS Grid, Flexbox e Responsividade (Alura / Origamid)",
  javascript: "Curso de JavaScript Moderno ES6+ e Assincronismo (MDN / Origamid)",
  react: "Documentação Oficial do React (react.dev) e Curso React Completo",
  typescript: "TypeScript Handbook Oficial ou Curso TypeScript do Zero",
  git: "Curso prático de Git e GitHub para Controle de Versão (Curso em Vídeo)",
  acessibilidade: "Guia WCAG e Acessibilidade na Web (MDN Web Docs / W3C)"
};

export class Candidato {
  constructor(nome, areaInteresse, habilidades, experiencia) {
    this.nome = nome.trim();
    this.areaInteresse = areaInteresse.trim();
    const listaLimpa = Array.isArray(habilidades)
      ? habilidades.map(hab => hab.trim().toLowerCase()).filter(Boolean)
      : [];
    this.habilidadesSet = new Set(listaLimpa);
    this.habilidades = Array.from(this.habilidadesSet);
    this.experiencia = Number(experiencia) || 0;
  }

  possuiHabilidade(habilidade) {
    return this.habilidadesSet.has(habilidade.trim().toLowerCase());
  }
}

export class Vaga {
  constructor({ id, empresa, cargo, senioridade, requisitos, salario, modalidade, experienciaMinima = 0 }) {
    this.id = id;
    this.empresa = empresa;
    this.cargo = cargo;
    this.senioridade = senioridade || "Júnior";
    this.requisitos = requisitos;
    this.salario = salario;
    this.modalidade = modalidade;
    this.experienciaMinima = Number(experienciaMinima) || 0;
  }

  calcularCompatibilidade(candidato) {
    const encontradas = this.requisitos.filter(req => candidato.possuiHabilidade(req));
    const faltantes = this.requisitos.filter(req => !candidato.possuiHabilidade(req));

    const porcentagem = this.requisitos.length > 0
      ? (encontradas.length / this.requisitos.length) * 100
      : 0;

    return {
      id: this.id,
      empresa: this.empresa,
      cargo: this.cargo,
      senioridade: this.senioridade,
      salario: this.salario,
      modalidade: this.modalidade,
      experienciaMinima: this.experienciaMinima,
      encontradas,
      faltantes,
      porcentagem,
      porcentagemFormatada: `${porcentagem.toFixed(0)}%`,
      classificacao: classificarPorcentagem(porcentagem)
    };
  }
}

export class VagaFrontEnd extends Vaga {
  constructor(dadosVaga) {
    super(dadosVaga);
    this.stackPrincipal = dadosVaga.stack || "Front-End";
  }

  calcularCompatibilidade(candidato) {
    const analiseBase = super.calcularCompatibilidade(candidato);
    let porcentagemFinal = analiseBase.porcentagem;

    const atendeExperiencia = candidato.experiencia >= this.experienciaMinima;
    if (atendeExperiencia && this.experienciaMinima > 0) {
      porcentagemFinal = Math.min(100, porcentagemFinal + 10);
    }

    const matchDeCargo =
      candidato.areaInteresse.toLowerCase() === this.cargo.trim().toLowerCase();
    if (matchDeCargo) {
      porcentagemFinal = Math.min(100, porcentagemFinal + 5);
    }

    return {
      ...analiseBase,
      stack: this.stackPrincipal,
      atendeExperiencia,
      porcentagem: porcentagemFinal,
      porcentagemFormatada: `${porcentagemFinal.toFixed(0)}%`,
      classificacao: classificarPorcentagem(porcentagemFinal)
    };
  }
}

export function classificarPorcentagem(porcentagem) {
  if (porcentagem >= 80) return "Alta";
  if (porcentagem >= 50) return "Média";
  return "Baixa";
}

export function gerarRecomendacaoEstudo(faltantes) {
  if (!faltantes || faltantes.length === 0) {
    return "Parabéns! Você atende a todos os requisitos técnicos desta vaga. Continue praticando projetos reais.";
  }

  const trilhas = faltantes.map(skill => {
    const chave = skill.trim().toLowerCase();
    const curso = SUGESTOES_ESTUDO[chave] || `Estudar documentação oficial e projetos práticos de ${skill}`;
    return `${skill}: ${curso}`;
  });

  return `Para alcançar 100% de aderência, priorize: ${trilhas.join(" | ")}`;
}

export function elegerMelhorVaga(vagasAnalisadas, candidato) {
  if (!vagasAnalisadas || vagasAnalisadas.length === 0) return null;

  return vagasAnalisadas.reduce((melhor, atual) => {
    if (atual.porcentagem > melhor.porcentagem) {
      return atual;
    }

    if (atual.porcentagem === melhor.porcentagem) {
      const atualAtendeExp = candidato.experiencia >= atual.experienciaMinima;
      const melhorAtendeExp = candidato.experiencia >= melhor.experienciaMinima;

      if (atualAtendeExp && !melhorAtendeExp) return atual;
      if (atualAtendeExp && melhorAtendeExp && atual.experienciaMinima > melhor.experienciaMinima) {
        return atual;
      }
    }

    return melhor;
  });
}

export function criarContadorAnalises() {
  let totalAnalises = 0;

  return function registrarAnalise() {
    totalAnalises++;
    return totalAnalises;
  };
}