"use client";

import { useState } from "react";

type Evento = { data: string; descricao: string; cidade: string; uf: string };
type Resultado = {
  awb: string;
  pedido: string;
  notaFiscal: string;
  serie: string;
  previsao: string;
  rota: string;
  recebedor: Record<string, string> | null;
  eventos: Evento[];
};

const card = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  border: "1px solid #e2e8f0",
} as const;

function Linha({ rotulo, valor }: { rotulo: string; valor?: string }) {
  if (!valor) return null;
  return (
    <div style={{ display: "flex", gap: 8, padding: "6px 0", borderBottom: "1px solid #f1f5f9" }}>
      <span style={{ minWidth: 150, fontSize: "0.85rem", color: "#64748b", fontWeight: 600 }}>{rotulo}</span>
      <span style={{ fontSize: "0.9rem", color: "#2d3748", fontWeight: 600 }}>{valor}</span>
    </div>
  );
}

export default function RastreioPage() {
  const [nf, setNf] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [resultados, setResultados] = useState<Resultado[] | null>(null);

  async function buscar() {
    const limpo = nf.replace(/\D/g, "");
    if (!limpo) {
      setErro("Digite o número da NF.");
      return;
    }
    setLoading(true);
    setErro("");
    setResultados(null);
    try {
      const res = await fetch(`/api/rastreio?nf=${limpo}`);
      const data = await res.json();
      if (!data.ok) setErro(data.erro || "Falha ao consultar o rastreio.");
      else setResultados(data.resultados);
    } catch {
      setErro("Erro de conexão ao consultar o rastreio.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="header no-print">
        <div className="container header-inner">
          <a href="/" className="back-btn">← Voltar</a>
          <img src="/logo.jpg" alt="Tulipa" className="header-logo" />
          <div className="header-text">
            <h1>📦 Rastreio por NF</h1>
            <p>Consulte a encomenda na Total Express pelo número da nota fiscal</p>
          </div>
        </div>
      </div>
      <main style={{ minHeight: "calc(100vh - 60px)" }}>
        <div className="container" style={{ maxWidth: 860, margin: "0 auto", padding: "24px 20px" }}>
          <div style={{ ...card, marginBottom: 24 }}>
            <p style={{ fontWeight: 700, fontSize: "1rem", color: "#0d5e35", marginBottom: 14 }}>
              🧾 Número da NF
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Ex.: 284"
                value={nf}
                onChange={(e) => setNf(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
                style={{ flex: 1, minWidth: 180, padding: "14px 18px", border: "2px solid #e2e8f0", borderRadius: 14, fontSize: "1rem" }}
              />
              <button className="btn btn-primary" onClick={buscar} disabled={loading}>
                {loading ? "Buscando..." : "Rastrear"}
              </button>
            </div>
            {erro && <p style={{ marginTop: 14, color: "#c0392b", fontSize: "0.9rem", fontWeight: 600 }}>{erro}</p>}
          </div>

          {resultados?.map((r, i) => (
            <div key={i} style={{ ...card, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <h2 style={{ fontSize: "1.05rem", color: "#0d5e35", fontWeight: 700 }}>
                  NF {r.notaFiscal}{r.serie ? ` · Série ${r.serie}` : ""}
                </h2>
                <span style={{ background: "#e8f5ee", color: "#0d5e35", padding: "4px 14px", borderRadius: 20, fontWeight: 600, fontSize: "0.82rem" }}>
                  {r.previsao ? `Previsão ${r.previsao}` : "Em trânsito"}
                </span>
              </div>
              <Linha rotulo="🚚 AWB" valor={r.awb} />
              <Linha rotulo="📋 Pedido" valor={r.pedido} />
              <Linha rotulo="🛣️ Rota" valor={r.rota} />
              {r.recebedor &&
                Object.entries(r.recebedor).map(([k, v]) => (
                  <Linha key={k} rotulo={`👤 ${k}`} valor={String(v)} />
                ))}

              {r.eventos.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0d5e35", marginBottom: 10 }}>
                    📍 Últimos eventos
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {r.eventos.map((ev, j) => (
                      <div key={j} style={{ display: "flex", gap: 12, background: "#f8fafc", borderRadius: 12, padding: "10px 14px", border: "1px solid #e2e8f0" }}>
                        <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600, whiteSpace: "nowrap", minWidth: 88 }}>{ev.data}</span>
                        <div>
                          <p style={{ fontSize: "0.88rem", color: "#2d3748", fontWeight: 600 }}>{ev.descricao}</p>
                          {(ev.cidade || ev.uf) && (
                            <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{ev.cidade}{ev.uf ? `/${ev.uf}` : ""}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {resultados && resultados.length === 0 && (
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Nenhum resultado.</p>
          )}
        </div>
      </main>
    </div>
  );
}
