export async function GET(
  request: Request,
  { params }: { params: Promise<{ cnpj: string }> }
) {
  const { cnpj } = await params;
  const cleanCnpj = cnpj.replace(/\D/g, "");

  if (cleanCnpj.length !== 14) {
    return Response.json({ error: "CNPJ deve ter 14 dígitos" }, { status: 400 });
  }

  try {
    const res = await fetch(`https://publica.cnpj.ws/cnpj/${cleanCnpj}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      if (res.status === 404) {
        return Response.json({ error: "CNPJ não encontrado" }, { status: 404 });
      }
      if (res.status === 429) {
        return Response.json(
          { error: "Limite de consultas atingido. Aguarde um instante e tente novamente." },
          { status: 429 }
        );
      }
      throw new Error(`cnpj.ws error: ${res.status}`);
    }

    const data = await res.json();
    const est = data.estabelecimento ?? {};

    return Response.json({
      cnpj: est.cnpj,
      razao_social: data.razao_social,
      nome_fantasia: est.nome_fantasia,
      situacao_cadastral: est.situacao_cadastral,
      data_abertura: est.data_inicio_atividade,
      capital_social: Number(data.capital_social ?? 0),
      endereco: {
        logradouro: [est.tipo_logradouro, est.logradouro].filter(Boolean).join(" "),
        numero: est.numero,
        complemento: est.complemento,
        bairro: est.bairro,
        municipio: est.cidade?.nome,
        uf: est.estado?.sigla,
        cep: est.cep,
      },
      inscricoes_estaduais: (est.inscricoes_estaduais ?? []).map((ie: any) => ({
        inscricao_estadual: ie.inscricao_estadual,
        ativo: ie.ativo,
        uf: ie.estado?.sigla,
      })),
      cnae_fiscal: est.atividade_principal?.descricao,
      cnaes_secundarios: (est.atividades_secundarias ?? []).map(
        (c: any) => c.descricao
      ),
      natureza_juridica: data.natureza_juridica?.descricao,
      porte: data.porte?.descricao,
    });
  } catch (err) {
    console.error("CNPJ lookup error:", err);
    return Response.json(
      { error: "Erro ao consultar CNPJ. Tente novamente." },
      { status: 500 }
    );
  }
}