"use client";

import { useEffect } from "react";

/** Guarda de onde a pessoa chegou (?origem=tiktok no link da bio) para contar contas criadas por rede social. */
export function OriginTracker() {
  useEffect(() => {
    try {
      const o = new URLSearchParams(location.search).get("origem");
      if (o && /^[a-z0-9_-]{2,30}$/i.test(o) && !localStorage.getItem("forja:origem")) localStorage.setItem("forja:origem", o.toLowerCase());
    } catch {
      // ignorado
    }
  }, []);
  return null;
}
