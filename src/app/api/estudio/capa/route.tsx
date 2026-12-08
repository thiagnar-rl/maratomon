import { ImageResponse } from "next/og";

/** Capa vertical (1080×1920) do vídeo de unboxing: produto, cartas que saíram, total e lucro/prejuízo. */
type Body = { product?: string; paid?: number | null; total?: number; cards?: { name: string; image: string | null; value: number | null }[]; handle?: string };

const ALLOWED = /^https:\/\/(assets\.tcgdex\.net|images\.pokemontcg\.io|images\.scrydex\.com)\//;
const money = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: n >= 100 ? 0 : 2 });

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return new Response("JSON inválido", { status: 400 });
  }
  const product = String(body.product ?? "Unboxing").slice(0, 48);
  const total = Math.max(0, Number(body.total) || 0);
  const paid = typeof body.paid === "number" && body.paid > 0 ? body.paid : null;
  const diff = paid != null ? total - paid : null;
  const cards = (Array.isArray(body.cards) ? body.cards : []).slice(0, 3).map((c) => ({
    name: String(c.name ?? "").slice(0, 22),
    image: typeof c.image === "string" && ALLOWED.test(c.image) ? c.image.replace(/\/low\.webp$/, "/high.webp") : null,
    value: typeof c.value === "number" ? c.value : null,
  }));
  const handle = String(body.handle ?? "@forja.arcanatcg").slice(0, 30);
  const big = cards[0];
  const rest = cards.slice(1);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "90px 70px", color: "white", fontFamily: "sans-serif", background: "radial-gradient(circle at 50% 30%, #3b2a8a 0%, #151033 55%, #07051a 100%)" }}>
        <span style={{ fontSize: 34, letterSpacing: 10, color: "#ffcb05", fontWeight: 800 }}>FORJA ARCANA</span>
        <span style={{ fontSize: 66, fontWeight: 900, marginTop: 18, textAlign: "center", lineHeight: 1.05 }}>{product}</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 26, marginTop: 50 }}>
          {rest[0] && <Card c={rest[0]} w={250} tilt={-8} />}
          {big && <Card c={big} w={430} tilt={0} />}
          {rest[1] && <Card c={rest[1]} w={250} tilt={8} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "auto" }}>
          <span style={{ fontSize: 36, color: "#b9b4e6", fontWeight: 800 }}>VALOR DAS CARTAS</span>
          <span style={{ fontSize: 150, fontWeight: 900, color: "#ffcb05", lineHeight: 1 }}>{money(total)}</span>
          {diff != null && (
            <span style={{ marginTop: 22, padding: "14px 34px", borderRadius: 999, fontSize: 48, fontWeight: 900, background: diff >= 0 ? "#10b981" : "#e11d48" }}>
              {diff >= 0 ? `LUCRO +${money(diff)}` : `PREJUÍZO −${money(Math.abs(diff))}`}
            </span>
          )}
          {paid != null && <span style={{ marginTop: 16, fontSize: 34, color: "#b9b4e6" }}>paguei {money(paid)}</span>}
          <span style={{ marginTop: 40, fontSize: 34, color: "#8f8ac0" }}>{handle} · preços do Brasil em forja-arcana.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1080, height: 1920 },
  );
}

function Card({ c, w, tilt }: { c: { name: string; image: string | null; value: number | null }; w: number; tilt: number }) {
  const h = Math.round(w * 1.395);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `rotate(${tilt}deg)` }}>
      <div style={{ display: "flex", width: w, height: h, borderRadius: w / 18, overflow: "hidden", background: "rgba(255,255,255,0.1)", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
        {c.image ? <img src={c.image} width={w} height={h} alt="" style={{ objectFit: "cover" }} /> : <span style={{ margin: "auto", fontSize: 30 }}>{c.name}</span>}
      </div>
      {c.value != null && (
        <span style={{ marginTop: 16, padding: "8px 22px", borderRadius: 999, background: "rgba(0,0,0,0.55)", fontSize: w > 300 ? 44 : 30, fontWeight: 900 }}>{money(c.value)}</span>
      )}
    </div>
  );
}
