import "server-only";
import type { CardBrief, CardDetail, Rates, SerieDetail, SetBrief, SetDetail } from "./types";
import { completeSet, PTCG_PREFIX, ptcgCard, ptcgOnlySets, ptcgSetDetail } from "./ptcg";
import { extraImage } from "./missing-images";

/**
 * Dados do TCG: TCGdex (gratuita, sem chave). Preços: TCGplayer (EUA, atualizado de hora em hora)
 * e Cardmarket (Europa, diário), incluídos em cada carta.
 * ⚠️ Imagens das cartas são da The Pokémon Company: veja LEGAL.md antes de monetizar.
 */
const API = "https://api.tcgdex.net/v2";

/** Tempo de cache (segundos) por tipo de dado. */
/** Catálogo (coleções e cartas) a cada 6 h; além disso, o agendamento diário renova tudo (tag "tcg-catalog"). */
export const REVALIDATE = { catalog: 60 * 60 * 6, card: 60 * 60, rates: 60 * 30 } as const;

async function tcgdex<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const response = await fetch(`${API}/${path}`, { next: { revalidate, tags: ["tcg-catalog"] } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null; // sem rede no build ou API fora do ar: a página mostra um aviso
  }
}

/** Nomes das coleções em português (quando a coleção saiu no Brasil). */
async function portugueseNames(): Promise<Map<string, string>> {
  const sets = await tcgdex<SetBrief[]>("pt/sets", REVALIDATE.catalog);
  return new Map((sets ?? []).map((s) => [s.id, s.name]));
}

export type SetWithPt = SetBrief & { namePt?: string };
export type SerieWithSets = Omit<SerieDetail, "sets"> & { sets: SetWithPt[]; digital: boolean };

/** Todas as séries com suas coleções, da mais nova para a mais antiga. */
export async function getSeries(): Promise<SerieWithSets[]> {
  const list = await tcgdex<{ id: string; name: string }[]>("en/series", REVALIDATE.catalog);
  if (!list) return [];
  const [details, pt] = await Promise.all([
    Promise.all(list.map((s) => tcgdex<SerieDetail>(`en/series/${s.id}`, REVALIDATE.catalog))),
    portugueseNames(),
  ]);
  const series: SerieWithSets[] = details
    .filter((d): d is SerieDetail => Boolean(d && d.sets?.length))
    .map((d) => ({
      ...d,
      digital: d.id === "tcgp",
      sets: [...d.sets].reverse().map((s) => ({ ...s, namePt: pt.get(s.id) })),
    }));
  // Coleções lançadas que a TCGdex ainda não cadastrou: entram pela Pokémon TCG API, na série certa
  try {
    const { setIndex } = await import("./set-index");
    const known = (await setIndex()).map((s) => ({ name: s.name, releaseDate: s.releaseDate, total: s.total, code: s.code }));
    const extra = known.length ? await ptcgOnlySets(known) : [];
    for (const p of extra) {
      const serie = series.find((s) => s.name.toLowerCase() === p.series.toLowerCase());
      const brief = { id: `${PTCG_PREFIX}${p.id}`, name: p.name, cardCount: { total: p.total, official: p.printedTotal ?? p.total } };
      if (serie) serie.sets = [brief, ...serie.sets];
      else series.push({ id: `ptcg-${p.series}`, name: p.series, releaseDate: p.releaseDate.replace(/\//g, "-"), digital: false, sets: [brief] });
    }
  } catch {
    // segunda fonte fora do ar: segue só com a TCGdex
  }
  return series.sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""));
}

/** Idiomas em que a TCGdex às vezes tem a imagem que falta em inglês (mesma arte). */
const IMAGE_LANGS = ["es", "it", "de", "fr", "pt"] as const;

/**
 * Completa as imagens que a TCGdex não tem em inglês:
 * 1. Pokémon TCG API / Scrydex (tabela em missing-images.ts);
 * 2. a mesma carta em outro idioma na própria TCGdex.
 */
async function fillSetImages(setId: string, cards: CardBrief[]): Promise<CardBrief[]> {
  let filled = cards.map((c) => (c.image ? c : { ...c, image: extraImage(setId, c.localId) ?? undefined }));
  if (filled.every((c) => c.image)) return filled;
  const others = await Promise.all(
    IMAGE_LANGS.map((lang) => tcgdex<SetDetail>(`${lang}/sets/${encodeURIComponent(setId)}`, REVALIDATE.catalog)),
  );
  const byLocalId = new Map<string, string>();
  for (const other of others) for (const c of other?.cards ?? []) if (c.image && !byLocalId.has(c.localId)) byLocalId.set(c.localId, c.image);
  filled = filled.map((c) => (c.image ? c : { ...c, image: byLocalId.get(c.localId) }));
  return filled;
}

export async function getSet(id: string): Promise<(SetDetail & { namePt?: string }) | null> {
  if (id.startsWith(PTCG_PREFIX)) return ptcgSetDetail(id);
  const [set, pt] = await Promise.all([
    tcgdex<SetDetail>(`en/sets/${encodeURIComponent(id)}`, REVALIDATE.catalog),
    portugueseNames(),
  ]);
  if (!set) return null;
  // 1) imagens da tabela e de outros idiomas; 2) o que ainda faltar (cartas e imagens) vem da Pokémon TCG API
  const cards = await completeSet(set, await fillSetImages(set.id, set.cards ?? []));
  return { ...set, cards, namePt: pt.get(set.id) };
}

export async function getCard(id: string): Promise<CardDetail | null> {
  const card = await tcgdex<CardDetail>(`en/cards/${encodeURIComponent(id)}`, REVALIDATE.card);
  if (!card) {
    // carta que a TCGdex ainda não tem: monta pela Pokémon TCG API (coleções recém-lançadas)
    const i = id.lastIndexOf("-");
    if (i <= 0) return null;
    const setId = id.slice(0, i);
    const set = setId.startsWith(PTCG_PREFIX) ? await ptcgSetDetail(setId) : await tcgdex<SetDetail>(`en/sets/${encodeURIComponent(setId)}`, REVALIDATE.catalog);
    if (!set) return null;
    return ptcgCard(setId.startsWith(PTCG_PREFIX) ? { ...set, id: setId, name: set.name } : set, id.slice(i + 1));
  }
  if (card.image) return card;
  const extra = extraImage(card.set.id, card.localId);
  if (extra) return { ...card, image: extra };
  for (const lang of IMAGE_LANGS) {
    const other = await tcgdex<CardBrief>(`${lang}/cards/${encodeURIComponent(id)}`, REVALIDATE.catalog);
    if (other?.image) return { ...card, image: other.image };
  }
  return card;
}

export async function searchCards(query: string, limit = 60, lang: "en" | "pt" = "en"): Promise<CardBrief[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const results = await tcgdex<CardBrief[]>(
    `${lang}/cards?name=like:${encodeURIComponent(q)}&pagination:itemsPerPage=${limit}`,
    REVALIDATE.card,
  );
  return (results ?? []).map((c) => {
    if (c.image) return c;
    const setId = c.id.slice(0, c.id.length - c.localId.length - 1);
    return { ...c, image: extraImage(setId, c.localId) ?? undefined };
  });
}

/** Cotação do dólar e do euro em reais: AwesomeAPI, depois Frankfurter (BCE), depois um valor aproximado. */
export async function getRates(): Promise<Rates> {
  try {
    const response = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL", {
      next: { revalidate: REVALIDATE.rates },
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = (await response.json()) as Record<string, { bid: string; create_date: string; pctChange?: string }>;
    const usd = Number(data.USDBRL?.bid);
    const eur = Number(data.EURBRL?.bid);
    const pct = (v?: string) => (v != null && Number.isFinite(Number(v)) ? Number(v) : null);
    if (usd > 0 && eur > 0)
      return {
        USD: usd,
        EUR: eur,
        updated: data.USDBRL.create_date,
        fallback: false,
        USDchange: pct(data.USDBRL.pctChange),
        EURchange: pct(data.EURBRL.pctChange),
      };
    throw new Error("cotação inválida");
  } catch {
    try {
      // Últimos dias úteis do Banco Central Europeu: cotação de hoje e variação contra o dia anterior.
      const start = new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10);
      const response = await fetch(`https://api.frankfurter.dev/v1/${start}..?base=USD&symbols=BRL,EUR`, {
        next: { revalidate: REVALIDATE.rates },
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as { rates: Record<string, { BRL: number; EUR: number }> };
      const days = Object.keys(data.rates).sort();
      const last = data.rates[days.at(-1)!];
      const prev = days.length > 1 ? data.rates[days.at(-2)!] : null;
      const usd = last.BRL;
      const eur = last.BRL / last.EUR;
      const change = (now: number, before?: number) => (before ? ((now - before) / before) * 100 : null);
      return {
        USD: usd,
        EUR: eur,
        updated: days.at(-1)!,
        fallback: false,
        USDchange: change(usd, prev?.BRL),
        EURchange: change(eur, prev ? prev.BRL / prev.EUR : undefined),
      };
    } catch {
      return { USD: 5.6, EUR: 6.2, updated: "", fallback: true };
    }
  }
}
