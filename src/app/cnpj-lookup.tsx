"use client";

import { useState, useCallback } from "react";

export interface CnpjData {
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

export function CopiarBtn({ texto }: { texto: string }) {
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

export function WppBtn({ texto }: { texto: string }) {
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

export function CnpjLookup() {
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
