import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/primitives";
import { routeSeo } from "@/lib/seo";
import { absoluteUrl } from "@/lib/deployment";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  TrendingUp,
  Globe,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

import {
  SearchBar,
  FilterPanel,
  ListingGrid,
  ListingDetail,
  SkeletonGrid,
} from "@/components/marketplace";
import type { FilterState } from "@/components/marketplace";
import { useMarketplace } from "@/hooks/useMarketplace";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Profile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];
type MarketplaceLanguage = "en" | "fr";

/* ── Copy ────────────────────────────────────────────────────────────────── */

const COPY = {
  en: {
    title: "Student Marketplace",
    subtitle: "Buy, sell & find housing",
    summary:
      "A trusted student marketplace with admin verification, messaging and reporting. Browse first, then post when you're ready.",
    buySell: "Buy / Sell",
    housing: "Housing",
    all: "All listings",
    search: "Search listings",
    post: "Post something",
    help: "Need help signing in?",
    english: "English",
    french: "Français",
  },
  fr: {
    title: "Marketplace étudiante",
    subtitle: "Acheter, vendre et trouver un logement",
    summary:
      "Une marketplace étudiante avec vérification, messagerie et signalement. Consultez les annonces avant de publier.",
    buySell: "Acheter / Vendre",
    housing: "Logement",
    all: "Toutes les annonces",
    search: "Rechercher une annonce",
    post: "Publier une annonce",
    help: "Besoin d'aide ?",
    english: "English",
    french: "Français",
  },
} as const;

/* ── Categories ──────────────────────────────────────────────────────────── */

const CATEGORY_LABELS: Record<string, string> = {
  All: "Toutes", Furniture: "Meubles", Electronics: "Électronique", Books: "Livres",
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

function categoryLabel(cat: string, lang: MarketplaceLanguage) {
  return lang === "fr" ? (CATEGORY_LABELS[cat] ?? cat) : cat;
}

const SELL_CATEGORIES = [
  "All", "Furniture", "Electronics", "Books", "Phones & Tablets", "Computers",
  "Bikes & Scooters", "Fashion", "Sports & Fitness", "Home & Kitchen",
  "Beauty & Accessories", "Music & Audio", "Gaming", "Tickets", "Services", "Other",
] as const;

const HOUSING_CATEGORIES = [
  "All", "Studio", "Shared Room", "Room in Flatshare", "Apartment", "House",
  "Student Residence", "Short Stay", "Sublet", "Colocation", "Furnished",
  "Unfurnished", "Other",
] as const;

const FRENCH_REGIONS = [
  "Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Bretagne",
  "Centre-Val de Loire", "Corse", "Grand Est", "Hauts-de-France",
  "Île-de-France", "Normandie", "Nouvelle-Aquitaine", "Occitanie",
  "Pays de la Loire", "Provence-Alpes-Côte d'Azur",
  "Guadeloupe", "Guyane", "Martinique", "Mayotte", "La Réunion",
] as const;

const ITEM_CONDITIONS = ["New with tags", "New without tags", "Very good", "Good", "Satisfactory"] as const;
const HOUSING_CONDITIONS = ["Furnished", "Unfurnished"] as const;
const CONDITION_LABELS: Record<string, string> = {
  Furnished: "Meublé", Unfurnished: "Non meublé",
  "New with tags": "Neuf avec étiquette", "New without tags": "Neuf sans étiquette",
  "Very good": "Très bon état", Good: "Bon état", Satisfactory: "État satisfaisant",
};

function conditionLabel(cond: string, lang: MarketplaceLanguage) {
  return lang === "fr" ? (CONDITION_LABELS[cond] ?? cond) : cond;
}

function containsContactInfo(text: string) {
  return /(@|https?:\/\/|www\.|[0-9][0-9 .()/-]{7,}[0-9])/i.test(text);
}

/* ── Route ───────────────────────────────────────────────────────────────── */

export const Route = createFileRoute("/marketplace")({
  head: () => ({
    ...routeSeo("/marketplace"),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": absoluteUrl("/marketplace#page"),
              url: absoluteUrl("/marketplace"),
              name: "France Student Hub Marketplace",
              description:
                "Student marketplace for items and housing with admin moderation, messaging and reporting.",
              isPartOf: { "@id": absoluteUrl("/#website") },
            },
            {
              "@type": "ItemList",
              "@id": absoluteUrl("/marketplace#listings"),
              name: "Marketplace listings",
              itemListOrder: "https://schema.org/ItemListOrderDescending",
              numberOfItems: 3,
            },
          ],
        }),
      },
    ],
  }),
  loader: async () => {
    const { data } = await supabase
      .from("marketplace_listings")
      .select(
        "id, created_at, updated_at, seller_id, listing_type, title, title_fr, description, description_fr, category, condition, city, region, price_eur, agency_fee_eur, is_housing, caf_eligible, visale_accepted, domicile_provided, minimum_stay_months, images, is_active, approved, availability_status, boost_level, boost_expires_at, boost_requested_at, view_count, marketplace_profiles(display_name, verified, photo_url)",
      )
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(60);
    return { listings: (data as Listing[]) ?? [] };
  },
  component: Page,
});

/* ── Create Listing Form ─────────────────────────────────────────────────── */

export function CreateListing({
  profile,
  language,
  fixedListingType,
  adminMode = false,
}: {
  profile: Profile | null;
  language: MarketplaceLanguage;
  fixedListingType?: "sell" | "housing";
  adminMode?: boolean;
}) {
  const { user } = useAuth();
  const [listingType, setListingType] = useState<"sell" | "housing">(fixedListingType ?? "sell");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Furniture");
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState("");
  const [cafEligible, setCafEligible] = useState(false);
  const [visaleAccepted, setVisaleAccepted] = useState(false);
  const [domicileProvided, setDomicileProvided] = useState(false);
  const [minimumStay, setMinimumStay] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (fixedListingType) {
      setListingType(fixedListingType);
      setCategory(fixedListingType === "housing" ? "Studio" : "Furniture");
    }
  }, [fixedListingType]);

  const verified = profile?.verified ?? false;

  async function submit() {
    if (!user) { toast.error("Sign in first."); return; }
    if (!adminMode && !verified) { toast.error("Your marketplace account must be verified first."); return; }
    if (!adminMode && profile?.banned) { toast.error("Your marketplace account is banned."); return; }
    if (!title.trim() || !region || !city.trim() || !description.trim()) { toast.error("Fill in the required fields."); return; }
    if (city.trim().length > 20) { toast.error("City must be 20 characters or fewer."); return; }
    if (containsContactInfo(title) || containsContactInfo(description)) { toast.error("No links, emails or phone numbers allowed."); return; }
    setPosting(true);
    const urls: string[] = [];
    for (const file of Array.from(files ?? [])) {
      if (file.size > 10 * 1024 * 1024) { setPosting(false); toast.error(`"${file.name}" is larger than 10MB.`); return; }
      const path = `marketplace/${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage.from("marketplace-photos").upload(path, file, { contentType: file.type });
      if (error) { setPosting(false); toast.error(error.message); return; }
      urls.push(supabase.storage.from("marketplace-photos").getPublicUrl(path).data.publicUrl);
    }
    const { error } = await supabase.from("marketplace_listings").insert({
      seller_id: user.id, listing_type: listingType, title: title.trim(),
      category: category.trim(), region, city: city.trim(), price_eur: Number(price || 0),
      description: description.trim(), condition: condition.trim() || null, images: urls,
      is_housing: listingType === "housing", caf_eligible: cafEligible,
      visale_accepted: visaleAccepted, domicile_provided: domicileProvided,
      minimum_stay_months: listingType === "housing" && minimumStay ? Number(minimumStay) : null,
      approved: adminMode,
    });
    setPosting(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Listing submitted. Admin will review it.");
  }

  return (
    <Card className="border-border bg-card shadow-card animate-slide-up">
      <CardHeader>
        <CardTitle className="text-lg">{COPY[language].post}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!user ? (
          <div className="rounded-xl border border-border bg-secondary/60 p-3 text-sm">
            {language === "fr"
              ? "N'importe qui peut consulter le marketplace. Créez un compte pour publier."
              : "Anyone can browse. Create an account to post items or housing."}
          </div>
        ) : !verified ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            {language === "fr"
              ? "Vérification admin requise avant de publier."
              : "You need admin verification before posting."}
          </div>
        ) : null}
        {!fixedListingType ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button variant={listingType === "sell" ? "default" : "outline"} onClick={() => { setListingType("sell"); setCategory("Furniture"); }}>
              {COPY[language].buySell}
            </Button>
            <Button variant={listingType === "housing" ? "default" : "outline"} onClick={() => { setListingType("housing"); setCategory("Studio"); }}>
              {COPY[language].housing}
            </Button>
          </div>
        ) : null}
        <div className="space-y-2">
          <Label>{language === "fr" ? "Titre" : "Title"}</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Catégorie" : "Category"}</Label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
            {(listingType === "sell" ? SELL_CATEGORIES : HOUSING_CATEGORIES).map((item) => (
              <option key={item} value={item}>{categoryLabel(item, language)}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Région" : "Region"}</Label>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="">{language === "fr" ? "Sélectionner" : "Select a region"}</option>
            {FRENCH_REGIONS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Ville" : "City"}</Label>
          <Input value={city} maxLength={20} onChange={(e) => setCity(e.target.value)} />
          <p className="text-xs text-muted-foreground">{city.length}/20</p>
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Prix (EUR)" : "Price (EUR)"}</Label>
          <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "État" : "Condition"}</Label>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="">{language === "fr" ? "Sélectionner" : "Select condition"}</option>
            {(listingType === "housing" ? HOUSING_CONDITIONS : ITEM_CONDITIONS).map((item) => (
              <option key={item} value={item}>{conditionLabel(item, language)}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <Textarea rows={5} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
          <p className="text-xs text-muted-foreground">{description.length}/1000</p>
        </div>
        {listingType === "housing" ? (
          <div className="space-y-3 rounded-xl border border-border p-3 text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2"><Checkbox className="rounded-full" checked={cafEligible} onCheckedChange={(c) => setCafEligible(c === true)} /> CAF</label>
              <label className="inline-flex cursor-pointer items-center gap-2"><Checkbox className="rounded-full" checked={visaleAccepted} onCheckedChange={(c) => setVisaleAccepted(c === true)} /> Visale</label>
              <label className="inline-flex cursor-pointer items-center gap-2"><Checkbox className="rounded-full" checked={domicileProvided} onCheckedChange={(c) => setDomicileProvided(c === true)} /> {language === "fr" ? "Domiciliation" : "Domicile"}</label>
            </div>
            <Input type="number" min="1" value={minimumStay} onChange={(e) => setMinimumStay(e.target.value)} placeholder={language === "fr" ? "Séjour minimum (mois)" : "Minimum stay (months)"} />
          </div>
        ) : null}
        <div className="space-y-2">
          <Label>Images</Label>
          <Input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
          <p className="text-xs text-muted-foreground">10MB max each</p>
        </div>
        {user ? (
          <Button onClick={submit} className="w-full bg-brand-gradient text-brand-foreground" disabled={posting}>
            {posting ? "…" : language === "fr" ? "Envoyer l'annonce" : "Submit listing"}
          </Button>
        ) : (
          <Button asChild className="w-full bg-brand-gradient text-brand-foreground">
            <Link to="/auth">{language === "fr" ? "Créer un compte" : "Create account to post"}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Main Page ───────────────────────────────────────────────────────────── */

function Page() {
  const { listings } = Route.useLoaderData();
  const { user } = useAuth();
  const [language, setLanguage] = useState<MarketplaceLanguage>("en");
  
  const {
    profile,
    verifiedSellerIds,
    query,
    setQuery,
    listingType,
    setListingType,
    activeCategory,
    setActiveCategory,
    favoriteIds,
    filters,
    setFilters,
    filteredListings: filtered,
    toggleFavorite,
    saveSearch,
    loading: loadingListings
  } = useMarketplace(listings, user?.id);

  const [detailListing, setDetailListing] = useState<Listing | null>(null);
  const [galleryListing, setGalleryListing] = useState<Listing | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const activeCategories = listingType === "housing" ? HOUSING_CATEGORIES : SELL_CATEGORIES;
  const topRegions = useMemo(() => [...new Set(listings.map((l) => l.region).filter(Boolean))].slice(0, 6) as string[], [listings]);

  return (
    <>
      {/* Hero */}
      <PageHero
        eyebrow="Marketplace"
        title={COPY[language].title}
        summary={COPY[language].summary}
        crumbs={[{ label: "Marketplace" }]}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, value: "100%", label: language === "fr" ? "Modérées" : "Moderated" },
            { icon: TrendingUp, value: "2.5%", label: language === "fr" ? "Frais clairs" : "Clear fees" },
            { icon: Sparkles, value: "24/7", label: language === "fr" ? "Outils" : "Always-on tools" },
          ].map((item) => (
            <div key={item.label} className="glass rounded-2xl p-4 shadow-card animate-slide-up">
              <item.icon className="mb-2 size-5 text-brand" />
              <p className="text-2xl font-bold text-brand tabular-nums">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
      </PageHero>

      <Section>
        <div className="space-y-6">
          {/* Language toggle */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2" role="group" aria-label="Marketplace language">
              <Button size="sm" variant={language === "en" ? "default" : "outline"} onClick={() => setLanguage("en")}>EN</Button>
              <Button size="sm" variant={language === "fr" ? "default" : "outline"} onClick={() => setLanguage("fr")}>FR</Button>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/login-help">{COPY[language].help}</Link>
            </Button>
          </div>

          {/* Type tabs + Categories */}
          <Card className="glass-strong border-brand/10 shadow-lift animate-slide-up">
            <CardContent className="space-y-4 p-5">
              {/* Type tabs */}
              <div className="grid gap-2 sm:grid-cols-3">
                {([
                  { label: COPY[language].buySell, value: "sell" },
                  { label: COPY[language].housing, value: "housing" },
                  { label: COPY[language].all, value: "all" },
                ] as const).map((item) => (
                  <Button
                    key={item.value}
                    variant={listingType === item.value ? "default" : "outline"}
                    onClick={() => { setListingType(item.value); setActiveCategory("All"); }}
                    className={`justify-start transition-all ${listingType === item.value ? "bg-brand-gradient text-brand-foreground shadow-lg" : ""}`}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>

              {/* Category pills */}
              <div className="flex flex-wrap gap-1.5">
                {activeCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    data-active={activeCategory === cat}
                    onClick={() => setActiveCategory(cat)}
                    className="filter-chip rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium transition-all"
                  >
                    {categoryLabel(cat, language)}
                  </button>
                ))}
              </div>

              {/* Trust signals */}
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Globe, title: language === "fr" ? "Consultez d'abord" : "Browse first", desc: language === "fr" ? "Parcourez meubles, électronique, studios et colocations." : "Look through furniture, electronics, studios and sublets." },
                  { icon: ShieldCheck, title: language === "fr" ? "Modérée" : "Moderated", desc: language === "fr" ? "Annonces vérifiées avant mise en ligne." : "Listings reviewed before going live." },
                  { icon: Sparkles, title: language === "fr" ? "Fiable" : "Professional", desc: language === "fr" ? "Frais clairs, règles de chat et signalement." : "Clear fees, chat rules and reporting tools." },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-border bg-secondary/30 p-4 transition-all hover:bg-secondary/50">
                    <item.icon className="mb-2 size-4 text-brand" />
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{item.title}</p>
                    <p className="mt-1.5 text-sm">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Region links */}
              {topRegions.length > 0 ? (
                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  {topRegions.map((region) => (
                    <Button key={region} asChild size="sm" variant="outline" className="gap-1 text-xs">
                      <Link to="/marketplace/region/$region" params={{ region }}>
                        {region} <ArrowRight className="size-3" />
                      </Link>
                    </Button>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Main content: filters + listings + create */}
          <div className="grid gap-6 lg:grid-cols-[280px_1fr_320px]">
            {/* Left: Filter panel (desktop) */}
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              language={language}
              listingType={listingType}
              onSaveSearch={user ? saveSearch : undefined as any}
            />

            {/* Center: Search + Grid */}
            <div className="space-y-5">
              {/* Mobile filter trigger + search */}
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <SearchBar
                    value={query}
                    onChange={setQuery}
                    language={language}
                    resultCount={filtered.length}
                  />
                </div>
                <div className="lg:hidden">
                  <FilterPanel
                    filters={filters}
                    onChange={setFilters}
                    language={language}
                    listingType={listingType}
                    onSaveSearch={user ? saveSearch : undefined as any}
                  />
                </div>
              </div>

              {/* Listing grid */}
              <ListingGrid
                listings={filtered}
                loading={loadingListings}
                language={language}
                query={query}
                userId={user?.id || ""}
                favoriteIds={favoriteIds}
                verifiedSellerIds={verifiedSellerIds}
                onToggleFavorite={toggleFavorite}
                onOpenGallery={(listing, index) => { setGalleryListing(listing); setGalleryIndex(index); }}
                onOpenDetail={(listing) => setDetailListing(listing)}
              />
            </div>

            {/* Right: Create listing */}
            <div className="hidden lg:block">
              <div className="sticky top-24">
                <CreateListing profile={profile} language={language} />
              </div>
            </div>
          </div>

          {/* Mobile: Create listing */}
          <div className="lg:hidden">
            <CreateListing profile={profile} language={language} />
          </div>
        </div>
      </Section>

      {/* Listing detail modal */}
      {detailListing ? (
        <ListingDetail
          listing={detailListing}
          language={language}
          userId={user?.id || ""}
          isFavorite={favoriteIds.includes(detailListing.id)}
          sellerVerified={verifiedSellerIds.has(detailListing.seller_id)}
          onClose={() => setDetailListing(null)}
          onToggleFavorite={() => { void toggleFavorite(detailListing.id); }}
        />
      ) : null}

      {/* Gallery lightbox (standalone from card click) */}
      {galleryListing ? (
        <ListingDetail
          listing={galleryListing}
          language={language}
          userId={user?.id || ""}
          isFavorite={favoriteIds.includes(galleryListing.id)}
          sellerVerified={verifiedSellerIds.has(galleryListing.seller_id)}
          onClose={() => setGalleryListing(null)}
          onToggleFavorite={() => { void toggleFavorite(galleryListing.id); }}
        />
      ) : null}
    </>
  );
}
