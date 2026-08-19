import { Badge } from "@/components/ui/badge";

type MarketplaceLanguage = "en" | "fr";

export function BoostBadge({
  boostLevel,
  boostExpiresAt,
  language,
}: {
  boostLevel: string | null;
  boostExpiresAt: string | null;
  language: MarketplaceLanguage;
}) {
  if (!boostLevel || boostLevel === "none") return null;

  const isActive = !boostExpiresAt || new Date(boostExpiresAt) > new Date();
  if (!isActive) return null;

  const remaining = boostExpiresAt
    ? Math.max(0, Math.ceil((new Date(boostExpiresAt).getTime() - Date.now()) / (1000 * 60 * 60)))
    : null;

  const labelMap: Record<string, { en: string; fr: string }> = {
    standard: { en: "Boosted", fr: "Boosté" },
    featured: { en: "Featured", fr: "Vedette" },
    premium: { en: "Premium", fr: "Premium" },
  };

  const label = labelMap[boostLevel]?.[language] ?? (language === "fr" ? "Boost actif" : "Boosted");
  const isPremium = boostLevel === "premium";
  const isFeatured = boostLevel === "featured";

  return (
    <Badge
      className={`inline-flex items-center gap-1.5 border text-xs font-medium ${
        isPremium
          ? "badge-featured"
          : isFeatured
            ? "badge-boosted"
            : "badge-boosted"
      }`}
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-50" />
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {label}
      {remaining !== null && remaining < 48 ? (
        <span className="text-[10px] opacity-70">
          {remaining}h
        </span>
      ) : null}
    </Badge>
  );
}
