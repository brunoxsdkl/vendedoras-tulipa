"use client";

import { useState, useCallback } from "react";

interface CnpjData {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  situacao_cadastral: string;
  data_abertura: string;
  capital_social: number;
  endereco: {
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    municipio: string;
    uf: string;
    cep: string;
  };
  inscricoes_estaduais: { inscricao_estadual: string; ativo: boolean; uf: string }[];
  cnae_fiscal: string;
  cnaes_secundarios: string[];
  natureza_juridica: string;
  porte: string;
}

const ramais = [
  { ramal: "2000", descricao: "Financeiro" },
  { ramal: "2001", descricao: "Balcão Loja Matriz" },
  { ramal: "2002", descricao: "Bruno (Sala E-commerce)" },
  { ramal: "2003", descricao: "Franciele" },
  { ramal: "2005", descricao: "Sr. Oscar" },
  { ramal: "2010", descricao: "Loja Centro" },
  { ramal: "2020", descricao: "Fábrica" },
];

const faturamento = [
  "Faturamento dos últimos 12 meses assinado pelo contador",
  "Referências bancárias",
  "Referências comerciais",
  "Cópia do contrato social e última alteração",
];

const empresa = {
  nome: "CUNHA AZEVEDO FO. LTDA",
  cnpj: "07.373.413/0001-60",
  endereco: "Rua Shirlei Boeira Souto, 305",
  bairro: "Mauá",
  cidade: "Colombo - PR",
  cep: "83413-740",
};

function CopiarBtn({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);

  const copiar = useCallback(() => {
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }, [texto]);

  return (
    <button className="btn-icon" onClick={copiar} aria-label="Copiar">
      {copiado ? "✓" : "📋"}
    </button>
  );
}

function WppBtn({ texto }: { texto: string }) {
  const encoded = encodeURIComponent(texto);
  return (
    <a
      className="btn-icon wpp"
      href={`https://wa.me/?text=${encoded}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enviar no WhatsApp"
    >
      💬
    </a>
  );
}

export default function InformacoesUteis() {
  return (
    <>
      <Header />
      <main className="home-shell">
        <div className="container">
          <div className="page-head">
            <a href="/" className="back-btn">← Voltar</a>
            <div>
              <h1 className="page-title">Informações Úteis</h1>
              <p className="page-subtitle">
                Ramais, documentos e dados da empresa sempre à mão.
              </p>
            </div>
          </div>

          <section className="info-section">
            <h2 className="info-section-title">📞 Ramais</h2>
            <p className="info-obs">
              Para qualquer ligação digitar <strong>041 + DDD + Número</strong> (mesmo sendo local).
            </p>
            <div className="ramal-list">
              {ramais.map((r) => {
                const texto = `Ramal ${r.descricao}: ${r.ramal}`;
                return (
                  <div key={r.ramal} className="ramal-item">
                    <div className="ramal-info">
                      <span className="ramal-num">{r.ramal}</span>
                      <span className="ramal-desc">{r.descricao}</span>
                    </div>
                    <div className="ramal-actions">
                      <WppBtn texto={texto} />
                      <CopiarBtn texto={texto} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="info-section">
            <h2 className="info-section-title">📄 Para Faturamento</h2>
            <p className="info-obs">
              Exigências para compor cadastro (compra no boleto):
            </p>
            <div className="doc-bloco">
              <div className="doc-bloco-texto">
                {faturamento.map((doc, i) => (
                  <span key={i}>{i + 1}. {doc}</span>
                ))}
              </div>
              <div className="doc-bloco-actions">
                <WppBtn texto={`*EXIGÊNCIAS PARA CADASTRO (COMPRA NO BOLETO)*\n\n1. ${faturamento[0]}\n2. ${faturamento[1]}\n3. ${faturamento[2]}\n4. ${faturamento[3]}`} />
                <CopiarBtn texto={`EXIGÊNCIAS PARA CADASTRO (COMPRA NO BOLETO)\n\n1. ${faturamento[0]}\n2. ${faturamento[1]}\n3. ${faturamento[2]}\n4. ${faturamento[3]}`} />
              </div>
            </div>
          </section>

          <section className="info-section">
            <h2 className="info-section-title">🏢 CNPJ da Empresa</h2>
            <div className="cnpj-card">
              <div className="cnpj-linha">
                <span className="cnpj-label">Razão Social</span>
                <div className="cnpj-val">
                  <span>{empresa.nome}</span>
                  <div className="ramal-actions">
                    <WppBtn texto={empresa.nome} />
                    <CopiarBtn texto={empresa.nome} />
                  </div>
                </div>
              </div>
              <div className="cnpj-linha">
                <span className="cnpj-label">CNPJ</span>
                <div className="cnpj-val">
                  <span>{empresa.cnpj}</span>
                  <div className="ramal-actions">
                    <WppBtn texto={empresa.cnpj} />
                    <CopiarBtn texto={empresa.cnpj} />
                  </div>
                </div>
              </div>
              <div className="cnpj-linha">
                <span className="cnpj-label">Endereço</span>
                <div className="cnpj-val">
                  <span>{empresa.endereco}, {empresa.bairro} - {empresa.cidade} — CEP: {empresa.cep}</span>
                  <div className="ramal-actions">
                    <WppBtn texto={`${empresa.endereco}, ${empresa.bairro} - ${empresa.cidade} — CEP: ${empresa.cep}`} />
                    <CopiarBtn texto={`${empresa.endereco}, ${empresa.bairro} - ${empresa.cidade} — CEP: ${empresa.cep}`} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="info-section">
            <h2 className="info-section-title">🔍 Consulta de CNPJ</h2>
            <p className="info-obs">
              Digite um CNPJ para buscar dados cadastrais, endereço e inscrição estadual (via BrasilAPI).
            </p>
            <CnpjLookup />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function CnpjLookup() {
  const [cnpj, setCnpj] = useState("");
  const [data, setData] = useState<CnpjData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cleanCnpj = cnpj.replace(/\D/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanCnpj.length !== 14) {
      setError("CNPJ deve ter 14 dígitos");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/cnpj/${cleanCnpj}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erro ao consultar CNPJ");
        setData(null);
      } else {
        setData(json);
        setError(null);
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCnpj = (v: string) => {
    const n = v.replace(/\D/g, "");
    if (n.length <= 14) {
      return n.replace(
        /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
        "$1.$2.$3/$4-$5"
      );
    }
    return v;
  };

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  const formatDate = (d: string) => {
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="cnpj-form">
        <div className="cnpj-input-group">
          <label htmlFor="cnpj-input" className="cnpj-input-label">
            CNPJ
          </label>
          <div className="cnpj-input-wrapper">
            <input
              id="cnpj-input"
              type="text"
              placeholder="00.000.000/0000-00"
              value={formatCnpj(cnpj)}
              onChange={(e) => setCnpj(e.target.value)}
              maxLength={18}
              className="cnpj-input"
              disabled={loading}
            />
            <button
              type="submit"
              className="btn btn-primary cnpj-submit"
              disabled={loading || cleanCnpj.length !== 14}
            >
              {loading ? "Consultando..." : "Consultar"}
            </button>
          </div>
        </div>
        {error && <p className="cnpj-error">{error}</p>}
      </form>

      {data && (
        <div className="cnpj-result">
          <div className="cnpj-result-header">
            <h3 className="cnpj-result-title">Resultado da Consulta</h3>
            <div className="cnpj-result-actions">
              <WppBtn texto={formatCnpjResult(data)} />
              <CopiarBtn texto={formatCnpjResult(data)} />
            </div>
          </div>

          <div className="cnpj-grid">
            <div className="cnpj-field">
              <span className="cnpj-field-label">Razão Social</span>
              <span className="cnpj-field-value">{data.razao_social}</span>
            </div>
            {data.nome_fantasia && (
              <div className="cnpj-field">
                <span className="cnpj-field-label">Nome Fantasia</span>
                <span className="cnpj-field-value">{data.nome_fantasia}</span>
              </div>
            )}
            <div className="cnpj-field">
              <span className="cnpj-field-label">CNPJ</span>
              <span className="cnpj-field-value">{formatCnpj(data.cnpj)}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Situação Cadastral</span>
              <span className="cnpj-field-value situacao">
                {data.situacao_cadastral}
              </span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Data de Abertura</span>
              <span className="cnpj-field-value">{formatDate(data.data_abertura)}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Capital Social</span>
              <span className="cnpj-field-value">{formatCurrency(data.capital_social)}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Porte</span>
              <span className="cnpj-field-value">{data.porte}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Natureza Jurídica</span>
              <span className="cnpj-field-value">{data.natureza_juridica}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">CNAE Principal</span>
              <span className="cnpj-field-value">{data.cnae_fiscal}</span>
            </div>
            {data.cnaes_secundarios.length > 0 && (
              <div className="cnpj-field cnpj-field-full">
                <span className="cnpj-field-label">CNAEs Secundários</span>
                <span className="cnpj-field-value">
                  {data.cnaes_secundarios.join(", ")}
                </span>
              </div>
            )}
          </div>

          <div className="cnpj-section-divider" />

          <h4 className="cnpj-subsection-title">📍 Endereço</h4>
          <div className="cnpj-grid">
            <div className="cnpj-field">
              <span className="cnpj-field-label">Logradouro</span>
              <span className="cnpj-field-value">
                {data.endereco.logradouro}{" "}
                {data.endereco.numero &&
                  `${data.endereco.numero}${data.endereco.complemento ? `, ${data.endereco.complemento}` : ""}`}
              </span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Bairro</span>
              <span className="cnpj-field-value">{data.endereco.bairro}</span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">Cidade / UF</span>
              <span className="cnpj-field-value">
                {data.endereco.municipio} / {data.endereco.uf}
              </span>
            </div>
            <div className="cnpj-field">
              <span className="cnpj-field-label">CEP</span>
              <span className="cnpj-field-value">{data.endereco.cep}</span>
            </div>
          </div>

          <div className="cnpj-section-divider" />

          <h4 className="cnpj-subsection-title">📋 Inscrições Estaduais</h4>
          {data.inscricoes_estaduais.length === 0 ? (
            <div className="cnpj-field inscricao-destaque">
              <span className="cnpj-field-label">Inscrição Estadual</span>
              <span className="cnpj-field-value inscricao-valor">
                — Não possui inscrição estadual cadastrada
              </span>
            </div>
          ) : (
            <div className="cnpj-grid">
              {data.inscricoes_estaduais.map((ie, i) => (
                <div
                  key={`${ie.uf}-${i}`}
                  className="cnpj-field inscricao-destaque"
                >
                  <span className="cnpj-field-label">
                    Inscrição Estadual ({ie.uf})
                    {ie.ativo ? (
                      <span className="ie-badge ativo">Ativa</span>
                    ) : (
                      <span className="ie-badge inativo">Inativa</span>
                    )}
                  </span>
                  <span className="cnpj-field-value inscricao-valor">
                    {ie.inscricao_estadual}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function formatCnpjResult(data: CnpjData): string {
  const ie =
    data.inscricoes_estaduais.length > 0
      ? data.inscricoes_estaduais
          .map((i) => `${i.inscricao_estadual} (${i.uf}${i.ativo ? "" : " - inativa"})`)
          .join(", ")
      : "Não possui";
  const lines = [
    `*CONSULTA CNPJ*`,
    `Razão Social: ${data.razao_social}`,
    data.nome_fantasia ? `Nome Fantasia: ${data.nome_fantasia}` : "",
    `CNPJ: ${data.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")}`,
    `Situação: ${data.situacao_cadastral}`,
    `IE: ${ie}`,
    `Endereço: ${data.endereco.logradouro}, ${data.endereco.numero} - ${data.endereco.bairro}, ${data.endereco.municipio}/${data.endereco.uf} - CEP: ${data.endereco.cep}`,
  ].filter(Boolean);
  return lines.join("\n");
}

function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <img src="/logo.jpg" alt="Tulipa" className="header-logo" />
        <div className="header-text">
          <span>Sistema interno</span>
          <h1>VENDEDORAS - TULIPA</h1>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} VENDEDORAS - TULIPA · Feito para facilitar seu dia a dia 🌷</p>
    </footer>
  );
}
