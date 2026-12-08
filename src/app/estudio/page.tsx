import type { Metadata } from "next";
import { UnboxingStudio } from "@/components/estudio/unboxing-studio";

export const metadata: Metadata = {
  title: "Estúdio de unboxing",
  description: "Monte o placar do seu unboxing: valor de cada carta em reais, lucro ou prejuízo, legenda e capa prontas para TikTok e Instagram.",
};

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <UnboxingStudio />
    </div>
  );
}
