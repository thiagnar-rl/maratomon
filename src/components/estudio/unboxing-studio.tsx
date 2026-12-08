"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { fetchPrices } from "@/lib/price-alerts";
import { readCardPhoto } from "@/lib/collection-io";
import { addCards, createCollection, listCollections } from "@/lib/collection";
import { refreshCollection } from "@/lib/collection-store";
import { useProgress } from "@/lib/progress/hooks";
import { normName, normNumber } from "@/lib/tcg/card-ref";
import { formatMoney } from "@/lib/tcg/prices";
import type { PricedCard } from "@/lib/tcg/types";
import { siteConfig } from "@/lib/site";
import { TikTokIcon } from "@/components/footer";

/**
 * Estúdio de unboxing: monta o placar do vídeo (valor de cada carta, total, lucro/prejuízo),
 * a legenda com hashtags e a capa vertical. Tudo fica salvo no aparelho até começar outro.
 */
type SetOption = { id: string; name: string; namePt?: string; code?: string; releaseDate?: string; serie: string };
type SetCard = { id: string; localId: string; name: string; image: string | null };
type Pull = SetCard & { key: string; setName: string };

const PRODUCTS = ["Booster", "Booster Bundle", "Elite Trainer Box", "Box de coleção", "Lata", "Blister", "Booster Box", "Outro"];
const STORE = "forja:estudio:v1";
const HANDLE = "forja:estudio:handle";

const brl = (n: number | null | undefined) => (n == null ? "—" : formatMoney(n, "BRL"));
const parseMoney = (s: string) => {
  const n = Number(s.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};
const tagify = (s: string) => "#" + normName(s).replace(/ /g, "");

export function UnboxingStudio() {
  const { email } = useProgress();
  const [sets, setSets] = useState<SetOption[]>([]);
  const [setId, setSetId] = useState("");
  const [setCards, setSetCards] = useState<SetCard[]>([]);
  const [product, setProduct] = useState("Booster");
  const [packs, setPacks] = useState(1);
  const [paidText, setPaidText] = useState("");
  const [pulls, setPulls] = useState<Pull[]>([]);
  const [prices, setPrices] = useState<Record<string, PricedCard>>({});
  const [q, setQ] = useState("");
  const [handle, setHandle] = useState("@forja.arcanatcg");
  const [caption, setCaption] = useState("");
  const [captionEdited, setCaptionEdited] = useState(false);
  const [scoreboard, setScoreboard] = useState(false);
  const [cover, setCover] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const photoRef = useRef<HTMLInputElement>(null);
  const loaded = useRef(false);

  // coleções, da mais nova para a mais antiga
  useEffect(() => {
    void fetch("/api/tcg/sets")
      .then((r) => r.json())
      .then(({ sets: list }: { sets: SetOption[] }) => setSets(list.filter((s) => !s.id.startsWith("tcgp") && !/^[AB]\d/.test(s.id)).sort((a, b) => (b.releaseDate ?? "").localeCompare(a.releaseDate ?? ""))))
      .catch(() => {});
  }, []);

  // sessão salva no aparelho
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { setId: string; product: string; packs: number; paidText: string; pulls: Pull[] } | null;
      const h = localStorage.getItem(HANDLE);
      const t = setTimeout(() => {
        if (saved) {
          setSetId(saved.setId);
          setProduct(saved.product);
          setPacks(saved.packs);
          setPaidText(saved.paidText);
          setPulls(saved.pulls);
        }
        if (h) setHandle(h);
        loaded.current = true;
      }, 0);
      return () => clearTimeout(t);
    } catch {
      loaded.current = true;
    }
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ setId, product, packs, paidText, pulls }));
      localStorage.setItem(HANDLE, handle);
    } catch {
      // ignorado
    }
  }, [setId, product, packs, paidText, pulls, handle]);

  useEffect(() => {
    if (!setId) return;
    let active = true;
    void fetch(`/api/tcg/sets/${encodeURIComponent(setId)}`)
      .then((r) => r.json())
      .then((d: { cards?: SetCard[] }) => active && setSetCards(d.cards ?? []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [setId]);

  // preços das cartas que saíram (Brasil quando houver)
  const ids = pulls.map((p) => p.id).join(",");
  useEffect(() => {
    const missing = pulls.map((p) => p.id).filter((id) => !prices[id]);
    if (!missing.length) return;
    let active = true;
    void fetchPrices(missing).then((p) => active && setPrices((prev) => ({ ...prev, ...p })));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const set = sets.find((s) => s.id === setId);
  const setLabel = set ? set.namePt ?? set.name : "";
  const paid = parseMoney(paidText);
  const valueOf = (p: Pull) => prices[p.id]?.brl ?? null;
  const total = pulls.reduce((n, p) => n + (valueOf(p) ?? 0), 0);
  const diff = paid != null ? total - paid : null;
  const ranked = useMemo(() => [...pulls].sort((a, b) => (prices[b.id]?.brl ?? 0) - (prices[a.id]?.brl ?? 0)), [pulls, prices]);
  const pricesReady = pulls.every((p) => prices[p.id]);

  const matches = useMemo(() => {
    const term = q.trim();
    if (!term || !setCards.length) return [];
    const num = /^\d+$/.test(term) ? normNumber(term) : null;
    const name = normName(term);
    const found = setCards.filter((c) => (num ? normNumber(c.localId).startsWith(num) : normName(c.name).includes(name)));
    // número exato primeiro (digitar "5" acha a #005 antes da #057)
    if (num) found.sort((a, b) => Number(normNumber(b.localId) === num) - Number(normNumber(a.localId) === num));
    return found.slice(0, 12);
  }, [q, setCards]);

  function add(c: SetCard, setName = setLabel) {
    setPulls((ps) => [...ps, { ...c, setName, key: `${c.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }]);
    setQ("");
    setCover(null);
  }

  async function fromPhoto(file: File | undefined) {
    if (!file) return;
    setBusy("Lendo a carta…");
    try {
      const r = await readCardPhoto(file);
      const params = new URLSearchParams(Object.entries({ name: r.name, number: r.number, total: r.total, setCode: r.setCode }).filter(([, v]) => v) as [string, string][]);
      if (set && !r.setCode && !r.total) params.set("setName", set.name);
      const { candidates } = (await fetch(`/api/tcg/identify?${params}`).then((x) => x.json())) as { candidates: { id: string; localId: string; name: string; image: string | null; setName: string }[] };
      if (!candidates.length) setToast("Não reconheci a carta. Digite o número dela.");
      else {
        add(candidates[0], candidates[0].setName);
        setToast(`✓ ${candidates[0].name} adicionada`);
      }
    } catch {
      setToast("Não consegui ler a foto.");
    } finally {
      setBusy("");
    }
  }

  // legenda automática (até a pessoa editar)
  const autoCaption = useMemo(() => {
    const hits = ranked.filter((p) => valueOf(p) != null).slice(0, 3);
    const lines = [
      diff == null
        ? `Abri ${packs > 1 ? `${packs}x ` : ""}${product}${setLabel ? ` de ${setLabel}` : ""} e saiu isso 👀`
        : diff >= 0
          ? `Paguei ${brl(paid)} e tirei ${brl(total)} em cartas 🔥 ${product}${setLabel ? ` de ${setLabel}` : ""}`
          : `Paguei ${brl(paid)}… e saiu só ${brl(total)} 😭 ${product}${setLabel ? ` de ${setLabel}` : ""}`,
      "",
      ...hits.map((p, i) => `${["🥇", "🥈", "🥉"][i]} ${p.name} #${p.localId} — ${brl(valueOf(p))}`),
      hits.length ? "" : null,
      "Valeu a pena? Comenta 👇",
      "Preços do Brasil no link da bio.",
      "",
      ["#pokemon", "#pokemontcg", "#cartaspokemon", "#pokemonbrasil", "#unboxing", "#tcg", setLabel && tagify(setLabel), set?.name && set.name !== setLabel && tagify(set.name), "#forjaarcana"].filter(Boolean).join(" "),
    ].filter((l) => l !== null);
    return lines.join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranked, prices, paid, total, diff, product, packs, setLabel, set]);
  const text = captionEdited ? caption : autoCaption;

  async function makeCover() {
    setBusy("Gerando a capa…");
    try {
      const r = await fetch("/api/estudio/capa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: `${packs > 1 ? `${packs}x ` : ""}${product}${setLabel ? ` · ${setLabel}` : ""}`,
          paid,
          total,
          handle,
          cards: ranked.slice(0, 3).map((p) => ({ name: p.name, image: p.image, value: valueOf(p) })),
        }),
      });
      if (!r.ok) throw new Error();
      const blob = await r.blob();
      if (cover) URL.revokeObjectURL(cover.url);
      setCover({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setToast("Não foi possível gerar a capa.");
    } finally {
      setBusy("");
    }
  }

  async function shareCover() {
    if (!cover) return;
    const file = new File([cover.blob], "capa-unboxing.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text }).catch(() => {});
    else {
      const a = document.createElement("a");
      a.href = cover.url;
      a.download = "capa-unboxing.png";
      a.click();
    }
  }

  async function saveToCollection() {
    if (!pulls.length) return;
    setBusy("Guardando na coleção…");
    try {
      const cols = await listCollections();
      const folder = cols.find((c) => c.kind === "pasta" && c.name === "Unboxings") ?? (await createCollection({ kind: "pasta", name: "Unboxings" }));
      await addCards(
        pulls.map((p) => ({ collection_id: folder.id, card_id: p.id, card_name: p.name, set_name: p.setName, image: p.image, quantity: 1, added_brl: valueOf(p) })),
      );
      void refreshCollection();
      setToast(`✓ ${pulls.length} cartas na pasta "Unboxings"`);
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy("");
    }
  }

  function reset() {
    if (pulls.length && !window.confirm("Começar um unboxing novo? As cartas deste serão apagadas da tela.")) return;
    setPulls([]);
    setPaidText("");
    setCaptionEdited(false);
    setCover(null);
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-accent">Para TikTok, Reels e Shorts</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Estúdio de unboxing</h1>
          <p className="mt-1 max-w-xl text-ink-soft">Adicione as cartas que saíram: o placar, a legenda e a capa do vídeo ficam prontos na hora.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={siteConfig.tiktok.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-bg transition hover:-translate-y-0.5">
            <TikTokIcon /> {siteConfig.tiktok.handle}
          </a>
          <button type="button" onClick={reset} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold">↺ Novo unboxing</button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-6">
          {/* 1. produto */}
          <section className="space-y-3 rounded-[1.75rem] border border-line bg-surface p-5">
            <h2 className="font-display text-xl font-extrabold">1 · O que você abriu</h2>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
              <label className="text-sm font-bold">
                Coleção
                <select value={setId} onChange={(e) => (setSetId(e.target.value), setCover(null))} className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-normal">
                  <option value="">Escolha a coleção…</option>
                  {sets.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.namePt ?? s.name} {s.code ? `(${s.code})` : ""} · {s.serie}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold">
                Produto
                <div className="mt-1 flex gap-2">
                  <input type="number" min={1} max={99} value={packs} onChange={(e) => setPacks(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} className="w-16 rounded-xl border border-line bg-bg px-2 py-2.5 font-normal" aria-label="Quantidade" />
                  <select value={product} onChange={(e) => setProduct(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 py-2.5 font-normal">
                    {PRODUCTS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </label>
              <label className="text-sm font-bold">
                Quanto pagou (total)
                <span className="mt-1 flex items-center rounded-xl border border-line bg-bg px-3">
                  R$&nbsp;
                  <input inputMode="decimal" value={paidText} onChange={(e) => setPaidText(e.target.value)} placeholder="0,00" className="w-full bg-transparent py-2.5 font-normal outline-none" />
                </span>
              </label>
              <label className="text-sm font-bold">
                Seu @ (vai na capa)
                <input value={handle} onChange={(e) => setHandle(e.target.value.slice(0, 30))} className="mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-normal" />
              </label>
            </div>
          </section>

          {/* 2. cartas */}
          <section className="space-y-3 rounded-[1.75rem] border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">2 · Cartas que saíram ({pulls.length})</h2>
              <button type="button" onClick={() => photoRef.current?.click()} disabled={!!busy} className="rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                📷 Foto da carta
              </button>
              <input ref={photoRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => (void fromPhoto(e.target.files?.[0]), (e.target.value = ""))} />
            </div>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              disabled={!setId}
              placeholder={setId ? "Digite o número (ex.: 57) ou o nome da carta" : "Escolha a coleção primeiro"}
              aria-label="Buscar carta da coleção"
              className="w-full rounded-full border border-line bg-bg px-5 py-3 text-base outline-none focus:border-accent disabled:opacity-60"
            />
            {matches.length > 0 && (
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {matches.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => add(c)} className="group w-full rounded-xl p-1 text-left transition hover:bg-surface-2" title={`Adicionar ${c.name}`}>
                      {c.image ? <img src={c.image} alt="" loading="lazy" className="aspect-[5/7] w-full rounded-lg object-cover shadow transition group-hover:scale-[1.03]" /> : <span className="grid aspect-[5/7] place-items-center rounded-lg bg-surface-2 text-xs">{c.name}</span>}
                      <span className="mt-1 block truncate text-xs font-bold">#{c.localId} {c.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {pulls.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">As cartas aparecem aqui com o valor em reais. Adicione só as que importam (as raras e as que quer mostrar) ou todas.</p>
            ) : (
              <ul className="divide-y divide-line">
                {ranked.map((p, i) => (
                  <li key={p.key} className="flex items-center gap-3 py-2">
                    <span className="w-6 text-center text-sm font-black text-ink-soft">{i + 1}</span>
                    {p.image ? <img src={p.image} alt="" className="aspect-[5/7] w-10 rounded object-cover" /> : <span className="w-10" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{p.name}</span>
                      <span className="block truncate text-xs text-ink-soft">{p.setName} · #{p.localId}</span>
                    </span>
                    <span className="text-right font-display font-extrabold tabular-nums">
                      {prices[p.id] ? brl(valueOf(p)) : "…"}
                      {prices[p.id]?.br && <span className="block text-[10px] font-bold text-good">BRASIL</span>}
                    </span>
                    <button type="button" onClick={() => (setPulls((ps) => ps.filter((x) => x.key !== p.key)), setCover(null))} className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2" aria-label={`Remover ${p.name}`}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 3. legenda */}
          <section className="space-y-3 rounded-[1.75rem] border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-extrabold">3 · Legenda e hashtags</h2>
              <div className="flex gap-2">
                {captionEdited && (
                  <button type="button" onClick={() => setCaptionEdited(false)} className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-bold">↺ Automática</button>
                )}
                <button type="button" onClick={() => navigator.clipboard?.writeText(text).then(() => setToast("Legenda copiada!"))} className="rounded-full bg-accent px-4 py-1.5 text-sm font-bold text-white">
                  Copiar
                </button>
              </div>
            </div>
            <textarea
              value={text}
              onChange={(e) => (setCaption(e.target.value), setCaptionEdited(true))}
              rows={9}
              className="w-full rounded-2xl border border-line bg-bg p-4 text-sm outline-none focus:border-accent"
              aria-label="Legenda do vídeo"
            />
            <p className="text-xs text-ink-soft">{text.length} caracteres · a legenda se atualiza sozinha enquanto você adiciona cartas, até você editá-la.</p>
          </section>
        </div>

        {/* placar e capa */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="night-card rounded-[2rem] p-6 shadow-[0_30px_80px_-30px_rgb(37_47_120/0.9)] ring-1 ring-white/10">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-white/60">Placar do unboxing</p>
            <p className="mt-2 font-display text-5xl font-extrabold tabular-nums text-amber-300">{pricesReady ? brl(total) : "…"}</p>
            <p className="text-sm text-white/60">{pulls.length} cartas · valor no Brasil quando houver</p>
            {diff != null && pricesReady && (
              <p className={`mt-3 inline-block rounded-full px-4 py-1.5 text-lg font-black ${diff >= 0 ? "bg-emerald-500" : "bg-rose-600"}`}>
                {diff >= 0 ? `Lucro +${brl(diff)}` : `Prejuízo −${brl(Math.abs(diff))}`}
              </p>
            )}
            {ranked[0] && pricesReady && (
              <p className="mt-3 text-sm text-white/75">
                Melhor carta: <strong className="text-white">{ranked[0].name}</strong> · {brl(valueOf(ranked[0]))}
              </p>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setScoreboard(true)} disabled={!pulls.length} className="rounded-2xl bg-white px-3 py-3 font-extrabold text-[#121a3a] disabled:opacity-50">🎬 Modo placar</button>
              <button type="button" onClick={makeCover} disabled={!pulls.length || !!busy || !pricesReady} className="rounded-2xl bg-blue-500 px-3 py-3 font-extrabold text-white disabled:opacity-50">🖼️ Gerar capa</button>
            </div>
            {email ? (
              <button type="button" onClick={saveToCollection} disabled={!pulls.length || !!busy} className="mt-2 w-full rounded-2xl bg-white/10 px-3 py-2.5 text-sm font-bold disabled:opacity-50">
                Guardar as cartas na minha coleção
              </button>
            ) : (
              <Link href="/entrar" className="mt-2 block rounded-2xl bg-white/10 px-3 py-2.5 text-center text-sm font-bold">Entre para guardar as cartas na coleção</Link>
            )}
          </section>
          {busy && <p className="rounded-2xl bg-surface-2 px-4 py-2 text-sm font-bold">{busy}</p>}
          {cover && (
            <section className="space-y-3 rounded-[1.75rem] border border-line bg-surface p-4">
              <img src={cover.url} alt="Capa do vídeo" className="mx-auto aspect-[9/16] w-48 rounded-2xl object-cover shadow-xl" />
              <div className="grid grid-cols-2 gap-2">
                <a href={cover.url} download="capa-unboxing.png" className="rounded-xl bg-surface-2 py-2 text-center text-sm font-bold">Salvar</a>
                <button type="button" onClick={shareCover} className="rounded-xl bg-accent py-2 text-sm font-bold text-white">Enviar</button>
              </div>
              <p className="text-xs text-ink-soft">No TikTok: ao postar, toque em “Editar capa” › “Enviar” e escolha esta imagem.</p>
            </section>
          )}
        </aside>
      </div>

      {scoreboard && (
        <div className="fixed inset-0 z-[90] flex flex-col items-center overflow-y-auto bg-[radial-gradient(circle_at_50%_25%,#3b2a8a,#151033_55%,#07051a)] px-6 py-10 text-white" role="dialog" aria-label="Placar para filmar">
          <button type="button" onClick={() => setScoreboard(false)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/15 text-2xl" aria-label="Fechar placar">×</button>
          <p className="text-sm font-black tracking-[0.3em] text-amber-300">FORJA ARCANA</p>
          <p className="mt-2 text-center font-display text-3xl font-extrabold">{`${packs > 1 ? `${packs}x ` : ""}${product}`}{setLabel && <span className="block text-xl text-white/70">{setLabel}</span>}</p>
          <ul className="mt-6 w-full max-w-md space-y-2">
            {ranked.slice(0, 6).map((p, i) => (
              <li key={p.key} className="flex items-center gap-3 rounded-2xl bg-white/10 p-2 pr-4 motion-safe:animate-[sheet_.4s_ease-out_both]" style={{ animationDelay: `${(Math.min(5, ranked.length - 1) - i) * 250}ms` }}>
                {p.image && <img src={p.image} alt="" className="aspect-[5/7] w-14 rounded-lg object-cover" />}
                <span className="min-w-0 flex-1 truncate text-lg font-bold">{p.name}</span>
                <span className="font-display text-2xl font-extrabold tabular-nums text-amber-300">{brl(valueOf(p))}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-sm font-black uppercase tracking-[0.2em] text-white/60">Total em cartas</p>
          <p className="font-display text-7xl font-extrabold tabular-nums text-amber-300">{brl(total)}</p>
          {diff != null && (
            <p className={`mt-3 rounded-full px-6 py-2 text-2xl font-black ${diff >= 0 ? "bg-emerald-500" : "bg-rose-600"}`}>{diff >= 0 ? `LUCRO +${brl(diff)}` : `PREJUÍZO −${brl(Math.abs(diff))}`}</p>
          )}
          <p className="mt-auto pt-8 text-sm text-white/50">{handle} · preços do Brasil em forja-arcana.vercel.app</p>
        </div>
      )}

      {toast && <div role="status" className="fixed inset-x-4 bottom-6 z-[95] mx-auto max-w-sm rounded-2xl bg-emerald-500 px-4 py-3 text-center font-bold text-white shadow-2xl">{toast}</div>}
    </div>
  );
}
