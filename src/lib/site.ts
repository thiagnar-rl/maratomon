/** Endereço oficial do site no ar. */
export const PRODUCTION_URL = "https://forja-arcana.vercel.app";

export const siteConfig = {
  name: "Forja Arcana",
  description:
    "Forja Arcana — TCG e cultura nerd: anime Pokémon dublado em ordem, cartas com preços no Brasil, mercado ao vivo e sua coleção.",
  // No ar (Vercel produção) usa sempre o endereço novo; no computador, a variável de ambiente ou localhost.
  url: process.env.VERCEL_ENV === "production" ? PRODUCTION_URL : (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  tiktok: { handle: "@forja.arcanatcg", url: "https://www.tiktok.com/@forja.arcanatcg?origem=site" },
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contato@exemplo.com",
  disclaimer:
    "Forja Arcana é um projeto de fãs, independente e não oficial. Não tem ligação com Nintendo, Game Freak, Creatures ou The Pokémon Company. Pokémon e todos os nomes relacionados são marcas registradas de seus respectivos donos. Imagens de Pokémon e cartas vêm de PokeAPI e TCGdex. Não hospedamos episódios nem jogos.",
};
