import { NextResponse } from "next/server";

const API_URL =
  "https://apis.totalexpress.com.br/ics-tracking-encomenda-lv/v1/tracking";

function dataBR(iso?: string | null) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso || "");
}

function dataCurta(iso?: string | null) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${m[3]}/${m[2]} ${m[4]}:${m[5]}` : String(iso || "");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const nf = (searchParams.get("nf") || "").replace(/\D/g, "");
  if (!nf) {
    return NextResponse.json({ ok: false, erro: "Informe o número da NF." }, { status: 400 });
  }

  const user = process.env.TOTAL_EXPRESS_USER || "";
  const pass = process.env.TOTAL_EXPRESS_PASS || "";
  if (!user || !pass) {
    return NextResponse.json(
      { ok: false, erro: "Rastreio não configurado (credenciais Total Express ausentes)." },
      { status: 500 }
    );
  }

  const auth = Buffer.from(`${user}:${pass}`).toString("base64");
  let res: Response;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Tulipa-Painel/1.0",
        Accept: "*/*",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({ notasFiscais: [nf], comprovanteEntrega: false }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { ok: false, erro: "Não foi possível conectar à Total Express." },
      { status: 502 }
    );
  }

  if (res.status === 404) {
    return NextResponse.json(
      { ok: false, erro: "Nenhuma encomenda encontrada para esta NF." },
      { status: 404 }
    );
  }
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, erro: `A Total Express retornou HTTP ${res.status}.` },
      { status: 502 }
    );
  }

  const json = await res.json().catch(() => null);
  const lista: any[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
  if (!lista.length) {
    return NextResponse.json(
      { ok: false, erro: "A API não retornou dados de rastreio." },
      { status: 404 }
    );
  }

  const resultados = lista.map((e) => ({
    awb: e.awb || "",
    pedido: e.pedido || "",
    notaFiscal: e.notaFiscal || nf,
    serie: e.notaFiscalSerie || "",
    previsao: dataBR(e.previsaoEntregaAtualizada || e.previsaoEntrega),
    rota: e.rota || "",
    recebedor: Array.isArray(e.dadosRecebedor)
      ? Object.assign({}, ...e.dadosRecebedor)
      : e.dadosRecebedor || null,
    eventos: (Array.isArray(e.tracking) ? e.tracking : [])
      .slice()
      .reverse()
      .map((ev: any) => ({
        data: dataCurta(ev.data),
        descricao: ev.descricao || "",
        cidade: ev.cidade || "",
        uf: ev.uf || "",
      })),
  }));

  return NextResponse.json({ ok: true, nf, resultados });
}
