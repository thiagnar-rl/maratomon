import { revalidateTag } from "next/cache";

/**
 * Também renova o catálogo do TCG (coleções e cartas novas) uma vez por dia.
 *
 * Mantém o banco (Supabase grátis) acordado: o plano gratuito pausa o projeto após 7 dias sem uso,
 * e aí ninguém consegue entrar na conta. A Vercel chama esta rota uma vez por dia (vercel.json › crons).
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Não autorizado", { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return Response.json({ ok: false, motivo: "Supabase não configurado" }, { status: 500 });
  const started = Date.now();
  // Catálogo do TCG: coleções lançadas e cartas novas aparecem no máximo um dia depois (além do ciclo de 6 h)
  revalidateTag("tcg-catalog", "max");
  try {
    const r = await fetch(`${url}/rest/v1/card_price_history?select=day&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" });
    return Response.json({ ok: r.ok, status: r.status, ms: Date.now() - started }, { status: r.ok ? 200 : 502 });
  } catch (e) {
    return Response.json({ ok: false, erro: e instanceof Error ? e.message : "falhou" }, { status: 502 });
  }
}
