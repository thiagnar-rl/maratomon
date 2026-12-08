import Link from "next/link";
import { Logo } from "./logo";
import { siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-bg-elevated">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-prose text-sm leading-relaxed text-ink-soft">{siteConfig.disclaimer}</p>
          <a
            href={siteConfig.tiktok.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-accent"
          >
            <TikTokIcon /> Siga no TikTok <span className="font-normal text-ink-soft">{siteConfig.tiktok.handle}</span>
          </a>
        </div>
        <nav aria-label="Rodapé" className="grid grid-cols-2 gap-2 text-sm font-semibold">
          <Link className="text-ink-soft hover:text-ink" href="/temporadas">Anime</Link>
          <Link className="text-ink-soft hover:text-ink" href="/tcg">TCG</Link>
          <Link className="text-ink-soft hover:text-ink" href="/colecao">Minha coleção</Link>
          <Link className="text-ink-soft hover:text-ink" href="/minha-jornada">Minha jornada</Link>
          <Link className="text-ink-soft hover:text-ink" href="/estudio">Estúdio de unboxing</Link>
          <Link className="text-ink-soft hover:text-ink" href="/sobre">Sobre o projeto</Link>
          <Link className="text-ink-soft hover:text-ink" href="/termos">Termos de uso</Link>
          <Link className="text-ink-soft hover:text-ink" href="/privacidade">Privacidade (LGPD)</Link>
        </nav>
      </div>
    </footer>
  );
}

export function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.4-2.47V9.67a5.68 5.68 0 0 0-.8-.05A5.72 5.72 0 0 0 4.14 15.3 5.72 5.72 0 0 0 9.86 21a5.72 5.72 0 0 0 5.72-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.28-1.48Z" />
    </svg>
  );
}
