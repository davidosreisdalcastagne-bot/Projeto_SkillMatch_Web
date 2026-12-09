export class Candidato {
  constructor(nome, areaInteresse, habilidades, experiencia) {
    this.nome = nome;
    this.areaInteresse = areaInteresse;
    this.habilidades = Array.isArray(habilidades)
      ? habilidades.map(hab => hab.trim().toLowerCase()).filter(Boolean)
      : [];
    this.experiencia = Number(experiencia) || 0;
  }

  possuiHabilidade(habilidade) {
    return this.habilidades.includes(habilidade.trim().toLowerCase());
  }

  resumirPerfil() {
    return `${this.nome} (${this.experiencia} ano(s) de experiência) — Interesse: ${this.areaInteresse}`;
  }
}

export class Vaga {
  constructor(empresa, cargo, requisitos, experienciaMinima = 0) {
    this.empresa = empresa;
    this.cargo = cargo;
    this.requisitos = requisitos;
    this.experienciaMinima = Number(experienciaMinima) || 0;
  }

  calcularCompatibilidade(candidato) {
    let requisitosAtendidos = 0;

    this.requisitos.forEach(requisito => {
      if (candidato.possuiHabilidade(requisito)) {
        requisitosAtendidos++;
      }
    });

    const porcentagem = this.requisitos.length > 0
      ? (requisitosAtendidos / this.requisitos.length) * 100
      : 0;

    const habilidadesFaltantes = this.requisitos.filter(
      requisito => !candidato.possuiHabilidade(requisito)
    );

    let classificacao = "Baixa";
    if (porcentagem >= 80) {
      classificacao = "Alta";
    } else if (porcentagem >= 50) {
      classificacao = "Média";
    }

    return {
      empresa: this.empresa,
      cargo: this.cargo,
      porcentagem,
      porcentagemFormatada: `${porcentagem.toFixed(0)}%`,
      classificacao,
      faltantes: habilidadesFaltantes
    };
  }
}

export class VagaFrontEnd extends Vaga {
  constructor(empresa, cargo, requisitos, experienciaMinima = 0, stackPrincipal = "Front-End") {
    super(empresa, cargo, requisitos, experienciaMinima);
    this.stackPrincipal = stackPrincipal;
  }

  calcularCompatibilidade(candidato) {
    const analiseBase = super.calcularCompatibilidade(candidato);
    let porcentagemFinal = analiseBase.porcentagem;

    const atendeExperiencia = candidato.experiencia >= this.experienciaMinima;
    if (atendeExperiencia && this.experienciaMinima > 0) {
      porcentagemFinal = Math.min(100, porcentagemFinal + 10);
    }

    const matchDeCargo =
      candidato.areaInteresse.trim().toLowerCase() === this.cargo.trim().toLowerCase();
    if (matchDeCargo) {
      porcentagemFinal = Math.min(100, porcentagemFinal + 5);
    }

    let classificacaoFinal = "Baixa";
    if (porcentagemFinal >= 80) {
      classificacaoFinal = "Alta";
    } else if (porcentagemFinal >= 50) {
      classificacaoFinal = "Média";
    }

    return {
      ...analiseBase,
      stack: this.stackPrincipal,
      atendeExperiencia,
      porcentagem: porcentagemFinal,
      porcentagemFormatada: `${porcentagemFinal.toFixed(0)}%`,
      classificacao: classificacaoFinal
    };
  }
}