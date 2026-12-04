import "server-only";
import { unstable_cache } from "next/cache";
import { normName, normNumber } from "./card-ref";
import { knownExternalSet } from "./missing-images";
import type { CardBrief, CardDetail, Pricing, SetDetail } from "./types";

/**
 * Segunda fonte de dados: Pokémon TCG API (pokemontcg.io), que costuma ter as coleções novas completas
 * no dia do lançamento. Usada só para COMPLETAR o que a TCGdex ainda não tem (cartas e imagens),
 * automaticamente, sem precisar mexer no código a cada coleção nova.
 */
const API = "https://api.pokemontcg.io/v2";
const SIX_HOURS = 60 * 60 * 6;

export type PtcgSet = { id: string; name: string; series: string; printedTotal?: number; total: number; ptcgoCode?: string; releaseDate: string };
export type PtcgCard = {
  id: string;
  name: string;
  number: string;
  supertype: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  rarity?: string;
  artist?: string;
  nationalPokedexNumbers?: number[];
  regulationMark?: string;
  images: { small: string; large: string };
  tcgplayer?: { updatedAt: string; prices?: Record<string, { low?: number | null; mid?: number | null; high?: number | null; market?: number | null; directLow?: number | null }> };
  cardmarket?: { updatedAt: string; prices?: { averageSellPrice?: number; lowPrice?: number; trendPrice?: number; avg1?: number; avg7?: number; avg30?: number } };
};

/** Busca na API; erro vira exceção para NÃO ficar guardado no cache (a próxima visita tenta de novo). */
async function fetchJson<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {};
  if (process.env.POKEMONTCG_API_KEY) headers["X-Api-Key"] = process.env.POKEMONTCG_API_KEY;
  let last = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`${API}/${path}`, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (r.ok) return (await r.json()) as T;
      last = `HTTP ${r.status}`;
    } catch (e) {
      last = e instanceof Error ? e.message : "falhou";
    }
    await new Promise((ok) => setTimeout(ok, 500 * (attempt + 1)));
  }
  throw new Error(`Pokémon TCG API: ${last}`);
}

/** A API às vezes cai por instantes: só respostas boas ficam em cache (6 h, renovado também pelo agendamento diário). */
async function get<T>(path: string): Promise<T | null> {
  try {
    return await unstable_cache(() => fetchJson<T>(path), ["ptcg-v1", path], { revalidate: SIX_HOURS, tags: ["tcg-catalog"] })();
  } catch {
    return null;
  }
}

export async function ptcgSets(): Promise<PtcgSet[]> {
  const data = await get<{ data: PtcgSet[] }>("sets?pageSize=250&select=id,name,series,printedTotal,total,ptcgoCode,releaseDate");
  return data?.data ?? [];
}

/** Acha a coleção equivalente: tabela conhecida, mesmo nome, mesma sigla + total ou mesma data + total. */
export async function ptcgSetFor(set: Pick<SetDetail, "id" | "name" | "releaseDate" | "cardCount" | "abbreviation">): Promise<PtcgSet | null> {
  const sets = await ptcgSets();
  if (!sets.length) return null;
  const known = knownExternalSet(set.id);
  const date = (set.releaseDate ?? "").replace(/-/g, "/");
  const code = set.abbreviation?.official?.toUpperCase();
  return (
    (known && sets.find((s) => s.id === known)) ||
    sets.find((s) => normName(s.name) === normName(set.name)) ||
    (code && sets.find((s) => s.ptcgoCode?.toUpperCase() === code && s.total === set.cardCount.total)) ||
    (date && sets.find((s) => s.releaseDate === date && s.total === set.cardCount.total)) ||
    null
  );
}

export async function ptcgCards(ptcgSetId: string): Promise<PtcgCard[]> {
  const out: PtcgCard[] = [];
  const select = "id,name,number,supertype,subtypes,hp,types,rarity,artist,nationalPokedexNumbers,regulationMark,images,tcgplayer,cardmarket";
  for (let page = 1; page <= 6; page++) {
    const data = await get<{ data: PtcgCard[]; totalCount: number }>(`cards?q=set.id:${encodeURIComponent(ptcgSetId)}&pageSize=250&page=${page}&select=${select}`);
    if (!data) break;
    out.push(...data.data);
    if (out.length >= data.totalCount || !data.data.length) break;
  }
  return out;
}

/** Formata o número no mesmo padrão da coleção (ex.: "7" → "007" se as outras cartas usam 3 dígitos). */
function likeSet(number: string, sample?: string) {
  if (!sample || !/^\d+$/.test(number) || !/^\d+$/.test(sample)) return number;
  return number.padStart(sample.length, "0");
}

/**
 * Completa uma coleção da TCGdex: põe imagem nas cartas sem imagem e acrescenta as cartas que faltam.
 * Só busca na segunda fonte quando falta algo (coleções completas não fazem chamada nenhuma).
 */
export async function completeSet(set: SetDetail, cards: CardBrief[]): Promise<CardBrief[]> {
  const missingCards = cards.length < (set.cardCount?.total ?? 0);
  const missingImages = cards.some((c) => !c.image);
  if (!missingCards && !missingImages) return cards;
  const match = await ptcgSetFor(set);
  if (!match) return cards;
  const extra = await ptcgCards(match.id);
  if (!extra.length) return cards;
  const byNumber = new Map(extra.map((c) => [normNumber(c.number), c]));
  const filled = cards.map((c) => (c.image ? c : { ...c, image: byNumber.get(normNumber(c.localId))?.images.small ?? c.image }));
  if (!missingCards) return filled;
  const have = new Set(filled.map((c) => normNumber(c.localId)));
  const sample = cards.find((c) => /^\d+$/.test(c.localId))?.localId;
  const added = extra
    .filter((c) => !have.has(normNumber(c.number)))
    .map((c) => {
      const localId = likeSet(c.number, sample);
      return { id: `${set.id}-${localId}`, localId, name: c.name, image: c.images.small } satisfies CardBrief;
    });
  return [...filled, ...added].sort((a, b) => normNumber(a.localId).localeCompare(normNumber(b.localId), undefined, { numeric: true }));
}

/** Monta a página de uma carta que só existe na segunda fonte (preços do TCGplayer e da Cardmarket incluídos). */
export function cardFromPtcg(c: PtcgCard, set: SetDetail, localId: string): CardDetail {
  const tp = c.tcgplayer?.prices;
  const cm = c.cardmarket?.prices;
  const pricing: Pricing = {
    tcgplayer: tp
      ? {
          updated: c.tcgplayer!.updatedAt,
          unit: "USD",
          ...Object.fromEntries(
            Object.entries(tp).map(([k, v]) => [
              k.replace(/([a-z])([A-Z])/g, "$1-$2").replace(/^1st/, "1st").toLowerCase(),
              { lowPrice: v.low ?? null, midPrice: v.mid ?? null, highPrice: v.high ?? null, marketPrice: v.market ?? null, directLowPrice: v.directLow ?? null },
            ]),
          ),
        }
      : null,
    cardmarket: cm
      ? { updated: c.cardmarket!.updatedAt, unit: "EUR", avg: cm.averageSellPrice ?? null, low: cm.lowPrice ?? null, trend: cm.trendPrice ?? null, avg1: cm.avg1 ?? null, avg7: cm.avg7 ?? null, avg30: cm.avg30 ?? null }
      : null,
  };
  return {
    id: `${set.id}-${localId}`,
    localId,
    name: c.name,
    image: c.images.small,
    category: c.supertype === "Pokémon" ? "Pokemon" : c.supertype === "Energy" ? "Energy" : "Trainer",
    illustrator: c.artist,
    rarity: c.rarity,
    hp: c.hp ? Number(c.hp) : undefined,
    types: c.types,
    dexId: c.nationalPokedexNumbers,
    regulationMark: c.regulationMark,
    set: { id: set.id, name: set.name, logo: set.logo, symbol: set.symbol, cardCount: set.cardCount },
    pricing,
  };
}

/** Uma carta que a TCGdex não tem, procurada pelo número na coleção equivalente. */
export async function ptcgCard(set: SetDetail, localId: string): Promise<CardDetail | null> {
  const match = await ptcgSetFor(set);
  if (!match) return null;
  const card = (await ptcgCards(match.id)).find((c) => normNumber(c.number) === normNumber(localId));
  return card ? cardFromPtcg(card, set, localId) : null;
}

/* ------------- coleções que a TCGdex ainda não tem (recém-lançadas) ------------- */

export const PTCG_PREFIX = "ptcg-";

/** Coleções dos últimos 12 meses que só existem na Pokémon TCG API, para aparecerem no site no dia do lançamento. */
export async function ptcgOnlySets(known: { name: string; releaseDate?: string; total: number; code?: string }[]): Promise<PtcgSet[]> {
  const sets = await ptcgSets();
  const since = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10).replace(/-/g, "/");
  return sets.filter(
    (p) =>
      p.releaseDate >= since &&
      !known.some(
        (k) =>
          normName(k.name) === normName(p.name) ||
          (p.ptcgoCode && k.code === p.ptcgoCode.toUpperCase() && k.total === p.total) ||
          ((k.releaseDate ?? "").replace(/-/g, "/") === p.releaseDate && k.total === p.total),
      ),
  );
}

/** Monta uma coleção inteira a partir da Pokémon TCG API (id "ptcg-<id>"). */
export async function ptcgSetDetail(id: string): Promise<SetDetail | null> {
  const pid = id.slice(PTCG_PREFIX.length);
  const meta = (await ptcgSets()).find((s) => s.id === pid);
  if (!meta) return null;
  const cards = await ptcgCards(pid);
  const width = String(meta.printedTotal ?? meta.total).length;
  return {
    id,
    name: meta.name,
    serie: { id: normName(meta.series).replace(/ /g, "-"), name: meta.series },
    releaseDate: meta.releaseDate.replace(/\//g, "-"),
    abbreviation: meta.ptcgoCode ? { official: meta.ptcgoCode } : undefined,
    cardCount: { total: meta.total, official: meta.printedTotal ?? meta.total },
    cards: cards
      .map((c) => {
        const localId = /^\d+$/.test(c.number) ? c.number.padStart(Math.max(width, 3), "0") : c.number;
        return { id: `${id}-${localId}`, localId, name: c.name, image: c.images.small };
      })
      .sort((a, b) => normNumber(a.localId).localeCompare(normNumber(b.localId), undefined, { numeric: true })),
  };
}
