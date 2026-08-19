import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Eye, MapPin, ShieldCheck } from "lucide-react";
import { BoostBadge } from "./BoostBadge";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type MarketplaceLanguage = "en" | "fr";

const CATEGORY_LABELS: Record<string, string> = {
  Furniture: "Meubles", Electronics: "Électronique", Books: "Livres",
  "Phones & Tablets": "Téléphones et tablettes", Computers: "Ordinateurs",
  "Bikes & Scooters": "Vélos et trottinettes", Fashion: "Mode",
  "Sports & Fitness": "Sport et fitness", "Home & Kitchen": "Maison et cuisine",
  "Beauty & Accessories": "Beauté et accessoires", "Music & Audio": "Musique et audio",
  Gaming: "Jeux vidéo", Tickets: "Billets", Services: "Services",
  Studio: "Studio", "Shared Room": "Chambre partagée",
  "Room in Flatshare": "Chambre en colocation", Apartment: "Appartement",
  House: "Maison", "Student Residence": "Résidence étudiante",
  "Short Stay": "Court séjour", Sublet: "Sous-location", Colocation: "Colocation",
  Furnished: "Meublé", Unfurnished: "Non meublé", Other: "Autre",
};

const CONDITION_LABELS: Record<string, string> = {
  Furnished: "Meublé", Unfurnished: "Non meublé",
  "New with tags": "Neuf avec étiquette", "New without tags": "Neuf sans étiquette",
  "Very good": "Très bon état", Good: "Bon état", Satisfactory: "État satisfaisant",
};

function categoryLabel(cat: string, lang: MarketplaceLanguage) {
  return lang === "fr" ? (CATEGORY_LABELS[cat] ?? cat) : cat;
}

function conditionLabel(cond: string, lang: MarketplaceLanguage) {
  return lang === "fr" ? (CONDITION_LABELS[cond] ?? cond) : cond;
}

function sanitizeContactInfo(text: string) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email hidden]")
    .replace(
      /(?:(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{2,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4})/g,
      "[phone hidden]",
    );
}

function parisDateTime(date: string, lang: MarketplaceLanguage) {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(date));
}

import { memo } from "react";

export const ListingCard = memo(function ListingCard({
  listing,
  language,
  isFavorite,
  isOwner,
  sellerVerified,
  onToggleFavorite,
  onOpenGallery,
  onOpenDetail,
  staggerIndex = 0,
}: {
  listing: Listing;
  language: MarketplaceLanguage;
  isFavorite: boolean;
  isOwner: boolean;
  sellerVerified?: boolean;
  onToggleFavorite: () => void;
  onOpenGallery: () => void;
  onOpenDetail: () => void;
  staggerIndex?: number;
}) {
  const title = language === "fr" && listing.title_fr ? listing.title_fr : listing.title;
  const description = sanitizeContactInfo(
    language === "fr" && listing.description_fr ? listing.description_fr : listing.description,
  );
  const isSold = listing.availability_status !== "available";
  const staggerClass = staggerIndex <= 5 ? `stagger-${staggerIndex + 1}` : "";

  return (
    <article
      className={`group animate-slide-up listing-card overflow-hidden rounded-2xl border border-border bg-card shadow-card ${staggerClass}`}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {listing.images[0] ? (
          <button
            type="button"
            className="block size-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            aria-label={`View photos for ${listing.title}`}
            onClick={onOpenGallery}
          >
            <img
              src={listing.images[0]}
              alt={title}
              width={640}
              height={400}
              className="listing-card-image size-full object-cover transition-transform duration-500"
              loading="lazy"
              decoding="async"
            />
          </button>
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            {language === "fr" ? "Aucune photo" : "No photo"}
          </div>
        )}

        {/* Overlay on hover */}
        <div className="listing-card-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300" />

        {/* Top-right badges */}
        <div className="absolute right-2.5 top-2.5 flex flex-col items-end gap-1.5">
          {isSold ? (
            <Badge className="badge-sold border text-xs font-semibold">
              {listing.availability_status === "sold"
                ? language === "fr" ? "Vendu" : "Sold"
                : language === "fr" ? "Loué" : "Rented"}
            </Badge>
          ) : null}
          <BoostBadge
            boostLevel={listing.boost_level}
            boostExpiresAt={listing.boost_expires_at}
            language={language}
          />
        </div>

        {/* Favorite button */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
          className={`absolute left-2.5 top-2.5 flex size-8 items-center justify-center rounded-full transition-all duration-200 ${
            isFavorite
              ? "bg-destructive/90 text-white shadow-lg"
              : "glass text-foreground opacity-0 group-hover:opacity-100"
          }`}
          aria-label={isFavorite ? "Remove from saved" : "Save listing"}
        >
          <Heart className={`size-4 ${isFavorite ? "fill-current" : ""}`} />
        </button>

        {/* Image count */}
        {listing.images.length > 1 ? (
          <div className="absolute bottom-2.5 right-2.5 glass flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-foreground">
            <Eye className="size-3" />
            {listing.images.length}
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="space-y-3 p-4">
        {/* Price + Title */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onOpenDetail}
              className="block text-left transition-colors hover:text-brand"
            >
              <h3 className="truncate text-base font-semibold leading-tight">{title}</h3>
            </button>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{listing.city}</span>
              {listing.region ? (
                <>
                  <span className="text-border">·</span>
                  <span className="truncate">{listing.region}</span>
                </>
              ) : null}
            </div>
          </div>
          <p className="shrink-0 text-lg font-bold text-brand tabular-nums">
            {listing.price_eur.toLocaleString()} €
          </p>
        </div>

        {/* Description preview */}
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{description}</p>

        {/* Badges row */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="text-[11px]">
            {categoryLabel(listing.category, language)}
          </Badge>
          {listing.condition ? (
            <Badge variant="secondary" className="text-[11px]">
              {conditionLabel(listing.condition, language)}
            </Badge>
          ) : null}
          {sellerVerified ? (
            <Badge className="badge-verified border text-[11px]">
              <ShieldCheck className="mr-0.5 size-3" />
              {language === "fr" ? "Vérifié" : "Verified"}
            </Badge>
          ) : null}
          {listing.is_housing && listing.caf_eligible ? (
            <Badge variant="secondary" className="text-[11px]">CAF</Badge>
          ) : null}
          {listing.is_housing && listing.visale_accepted ? (
            <Badge variant="secondary" className="text-[11px]">Visale</Badge>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <span>{parisDateTime(listing.created_at, language)}</span>
          <div className="flex items-center gap-3">
            {listing.view_count ? (
              <span className="flex items-center gap-1">
                <Eye className="size-3" /> {listing.view_count}
              </span>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenDetail}
              className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-brand"
            >
              <MessageCircle className="size-3" />
              {language === "fr" ? "Contacter" : "Contact"}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
});
