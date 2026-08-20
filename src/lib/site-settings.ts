import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type SiteSetting = {
  key: string;
  value: string;
  label: string;
  description: string | null;
  category: string;
  source_url: string | null;
  sort_order: number;
  updated_at: string;
};

export type FigureMap = Record<string, string>;

/** Fallbacks used during SSR and before the live values load. */
export const DEFAULT_FIGURES: FigureMap = {
  "visa.proof_of_resources_monthly": "877.50",
  "visa.visa_fee_eur": "50",
  "visa.ofii_tax_eur": "50",
  "visa.cvec_eur": "105",
  "visa.work_hours_per_year": "964",
  "visa.tuition_design_min": "10,000",
  "visa.idf_scholarship_amount": "10,500",
  "transport.idf_navigo_monthly": "90",
  "transport.idf_imagine_r_monthly": "33",
  "transport.region_student_monthly": "35",
};

const formatEur = (n: number) => n.toLocaleString("en-GB");

/** Values that are computed from the editable figures. */
function withDerived(figures: FigureMap): FigureMap {
  const monthly = Number(figures["visa.proof_of_resources_monthly"] ?? 0);
  return {
    ...figures,
    "visa.proof_of_resources_annual": Number.isFinite(monthly)
      ? formatEur(Math.round(monthly * 12))
      : "",
  };
}

/** Replaces {{figure.key}} tokens in editorial copy with the current values. */
export function applyFigures(text: string, figures: FigureMap): string {
  if (!text) return "";
  const all = withDerived({ ...DEFAULT_FIGURES, ...figures });
  return text.replace(/\{\{([\w.]+)\}\}/g, (match, key: string) => all[key] ?? match);
}

export function figure(figures: FigureMap, key: string, fallback = ""): string {
  return { ...DEFAULT_FIGURES, ...figures }[key] ?? fallback;
}

export function figureNumber(figures: FigureMap, key: string, fallback: number): number {
  const raw = Number(figure(figures, key, String(fallback)).replace(/[^\d.]/g, ""));
  return Number.isFinite(raw) && raw > 0 ? raw : fallback;
}

let cache: SiteSetting[] | null = null;

export async function fetchSiteSettings(): Promise<SiteSetting[]> {
  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .order("sort_order", { ascending: true });
  cache = (data as SiteSetting[]) ?? [];
  return cache;
}

export function toFigureMap(rows: SiteSetting[]): FigureMap {
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

/** Live, admin-editable figures. Falls back to DEFAULT_FIGURES until loaded. */
export function useSiteFigures() {
  const [rows, setRows] = useState<SiteSetting[]>(cache ?? []);
  const [loading, setLoading] = useState(cache === null);

  useEffect(() => {
    let active = true;
    void fetchSiteSettings().then((next) => {
      if (!active) return;
      setRows(next);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { rows, figures: { ...DEFAULT_FIGURES, ...toFigureMap(rows) }, loading };
}
