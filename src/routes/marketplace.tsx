import { createFileRoute, Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Profile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];
type MarketplaceLanguage = "en" | "fr";

const COPY = {
  en: {
    title: "Buy, sell and post housing",
    summary:
      "A student marketplace with admin verification, messaging and reporting built in. Browse first, then post when you are ready.",
    buySell: "Buy / Sell",
    housing: "Housing",
    all: "All listings",
    search: "Search listings",
    post: "Post something",
    message: "Message the lister",
    report: "Report listing",
    browseFirst: "Browse first",
    browseText: "Look through categories like furniture, electronics, studios and sublets.",
    moderated: "Moderated",
    moderatedText: "Listings are reviewed before going live to keep the marketplace cleaner.",
    professional: "Professional",
    professionalText: "Clear fees, chat rules and reporting tools help make it feel more reliable.",
    feeText:
      "To post items, the service fee is 2.5% of the final sale price. To post housing, the seller-paid middleman service fee is 50 EUR after a successful rental.",
    noPayment:
      "No payment is processed inside the site. Every sale or rental interaction is reviewed by admin before anything can proceed.",
    verifiedPost: "Users must make an account and be verified by admin before posting.",
    help: "Need help signing in?",
    noListings: "No listings found for this filter. Try another category or search term.",
    messagePlaceholder: "Message the lister",
    reportPlaceholder: "Report reason",
    noPhoto: "No photo added",
    available: "Available",
    sold: "Sold",
    rented: "Rented",
    english: "English",
    french: "Français",
  },
  fr: {
    title: "Acheter, vendre et publier un logement",
    summary:
      "Une marketplace étudiante avec vérification par l’administrateur, messagerie et signalement. Consultez les annonces avant de publier.",
    buySell: "Acheter / Vendre",
    housing: "Logement",
    all: "Toutes les annonces",
    search: "Rechercher une annonce",
    post: "Publier une annonce",
    message: "Contacter le vendeur",
    report: "Signaler l’annonce",
    browseFirst: "Consultez d’abord",
    browseText: "Parcourez les catégories comme meubles, électronique, studios et colocations.",
    moderated: "Modérée",
    moderatedText: "Les annonces sont vérifiées avant leur mise en ligne.",
    professional: "Fiable",
    professionalText:
      "Des frais clairs, des règles de messagerie et des outils de signalement renforcent la confiance.",
    feeText:
      "Pour publier un article, des frais de service de 2,5 % du prix final s’appliquent après une vente. Pour un logement, les frais de service d’intermédiation de 50 EUR sont payés par le vendeur après une location réussie.",
    noPayment:
      "Aucun paiement n’est traité sur le site. Chaque vente ou location est examinée par l’administrateur avant de continuer.",
    verifiedPost:
      "Un compte et une vérification par l’administrateur sont nécessaires pour publier.",
    help: "Besoin d’aide pour vous connecter ?",
    noListings: "Aucune annonce ne correspond. Essayez une autre catégorie ou recherche.",
    messagePlaceholder: "Contacter le vendeur",
    reportPlaceholder: "Motif du signalement",
    noPhoto: "Aucune photo",
    available: "Disponible",
    sold: "Vendu",
    rented: "Loué",
    english: "English",
    french: "Français",
  },
} as const;

const CATEGORY_LABELS: Record<string, string> = {
  All: "Toutes",
  Furniture: "Meubles",
  Electronics: "Électronique",
  Books: "Livres",
  "Phones & Tablets": "Téléphones et tablettes",
  Computers: "Ordinateurs",
  "Bikes & Scooters": "Vélos et trottinettes",
  Fashion: "Mode",
  "Sports & Fitness": "Sport et fitness",
  "Home & Kitchen": "Maison et cuisine",
  "Beauty & Accessories": "Beauté et accessoires",
  "Music & Audio": "Musique et audio",
  Gaming: "Jeux vidéo",
  Tickets: "Billets",
  Services: "Services",
  Studio: "Studio",
  "Shared Room": "Chambre partagée",
  "Room in Flatshare": "Chambre en colocation",
  Apartment: "Appartement",
  House: "Maison",
  "Student Residence": "Résidence étudiante",
  "Short Stay": "Court séjour",
  Sublet: "Sous-location",
  Colocation: "Colocation",
  Furnished: "Meublé",
  Unfurnished: "Non meublé",
  Other: "Autre",
};

function categoryLabel(category: string, language: MarketplaceLanguage) {
  return language === "fr" ? (CATEGORY_LABELS[category] ?? category) : category;
}

const SELL_CATEGORIES = [
  "All",
  "Furniture",
  "Electronics",
  "Books",
  "Phones & Tablets",
  "Computers",
  "Bikes & Scooters",
  "Fashion",
  "Sports & Fitness",
  "Home & Kitchen",
  "Beauty & Accessories",
  "Music & Audio",
  "Gaming",
  "Tickets",
  "Services",
  "Other",
] as const;

const HOUSING_CATEGORIES = [
  "All",
  "Studio",
  "Shared Room",
  "Room in Flatshare",
  "Apartment",
  "House",
  "Student Residence",
  "Short Stay",
  "Sublet",
  "Colocation",
  "Furnished",
  "Unfurnished",
  "Other",
] as const;

const FRENCH_REGIONS = [
  "Auvergne-Rhône-Alpes",
  "Bourgogne-Franche-Comté",
  "Bretagne",
  "Centre-Val de Loire",
  "Corse",
  "Grand Est",
  "Hauts-de-France",
  "Île-de-France",
  "Normandie",
  "Nouvelle-Aquitaine",
  "Occitanie",
  "Pays de la Loire",
  "Provence-Alpes-Côte d'Azur",
  "Guadeloupe",
  "Guyane",
  "Martinique",
  "Mayotte",
  "La Réunion",
] as const;

const ITEM_CONDITIONS = [
  "New with tags",
  "New without tags",
  "Very good",
  "Good",
  "Satisfactory",
] as const;
const HOUSING_CONDITIONS = ["Furnished", "Unfurnished"] as const;
const CONDITION_LABELS: Record<string, string> = {
  Furnished: "Meublé",
  Unfurnished: "Non meublé",
  "New with tags": "Neuf avec étiquette",
  "New without tags": "Neuf sans étiquette",
  "Very good": "Très bon état",
  Good: "Bon état",
  Satisfactory: "État satisfaisant",
  New: "Neuf",
  "Recently renovated": "Récemment rénové",
  "Needs renovation": "À rénover",
};

function conditionLabel(condition: string, language: MarketplaceLanguage) {
  return language === "fr" ? (CONDITION_LABELS[condition] ?? condition) : condition;
}

function parisDateTime(date: string, language: MarketplaceLanguage) {
  return new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(date));
}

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
        "id, created_at, updated_at, seller_id, listing_type, title, title_fr, description, description_fr, category, condition, city, region, price_eur, agency_fee_eur, is_housing, caf_eligible, visale_accepted, domicile_provided, minimum_stay_months, images, is_active, approved, availability_status, boost_level, boost_expires_at, boost_requested_at, view_count",
      )
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(60);
    return { listings: (data as Listing[]) ?? [] };
  },
  component: Page,
});

function MoneyNotice({
  type,
  language,
}: {
  type: "sell" | "housing";
  language: MarketplaceLanguage;
}) {
  return (
    <Card className="border-border bg-panel-gradient shadow-card">
      <CardContent className="p-5 text-sm leading-relaxed">
        {type === "sell" ? (
          language === "fr" ? (
            <>
              Des frais de service de <strong>2,5 %</strong> sur le prix final sont dus par le
              vendeur uniquement si l’article est vendu avec succès via ce site.
            </>
          ) : (
            <>
              A <strong>2.5%</strong> service fee based on the final sale price applies only if an
              item is successfully sold through this site. No payment is processed at the time of
              posting.
            </>
          )
        ) : language === "fr" ? (
          <>
            Des frais de service d’intermédiation de <strong>50 EUR</strong> sont payés par le
            vendeur uniquement si la location est conclue avec succès via ce site.
          </>
        ) : (
          <>
            A <strong>50 EUR</strong> middleman service fee is paid by the seller only if a rental
            is successfully arranged through this site. No payment is processed at the time of
            posting.
          </>
        )}
      </CardContent>
    </Card>
  );
}

function sanitizeContactInfo(text: string) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email hidden]")
    .replace(
      /(?:(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{2,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4})/g,
      "[phone hidden]",
    );
}

function containsContactInfo(text: string) {
  return /(@|https?:\/\/|www\.|[0-9][0-9 .()/-]{7,}[0-9])/i.test(text);
}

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
  const imageNotice = "Images must be 10MB max each.";

  async function submit() {
    if (!user) {
      toast.error("Sign in first.");
      return;
    }
    if (!adminMode && !verified) {
      toast.error("Your marketplace account must be verified by an admin before posting.");
      return;
    }
    if (!adminMode && profile?.banned) {
      toast.error("Your marketplace account is banned.");
      return;
    }
    if (!title.trim() || !region || !city.trim() || !description.trim()) {
      toast.error("Fill in the required fields.");
      return;
    }
    if (city.trim().length > 20) {
      toast.error("City must be 20 characters or fewer.");
      return;
    }
    if (containsContactInfo(title) || containsContactInfo(description)) {
      toast.error("Descriptions and titles cannot contain links, emails, or phone numbers.");
      return;
    }
    setPosting(true);
    const urls: string[] = [];
    for (const file of Array.from(files ?? [])) {
      if (file.size > 10 * 1024 * 1024) {
        setPosting(false);
        toast.error(`"${file.name}" is larger than 10MB.`);
        return;
      }
      const path = `marketplace/${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage
        .from("marketplace-photos")
        .upload(path, file, { contentType: file.type });
      if (error) {
        setPosting(false);
        toast.error(error.message);
        return;
      }
      urls.push(supabase.storage.from("marketplace-photos").getPublicUrl(path).data.publicUrl);
    }
    const { error } = await supabase.from("marketplace_listings").insert({
      seller_id: user.id,
      listing_type: listingType,
      title: title.trim(),
      category: category.trim(),
      region,
      city: city.trim(),
      price_eur: Number(price || 0),
      description: description.trim(),
      condition: condition.trim() || null,
      images: urls,
      is_housing: listingType === "housing",
      caf_eligible: cafEligible,
      visale_accepted: visaleAccepted,
      domicile_provided: domicileProvided,
      minimum_stay_months: listingType === "housing" && minimumStay ? Number(minimumStay) : null,
      approved: adminMode,
    });
    setPosting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing submitted. An admin will review it before it goes live.");
  }

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader>
        <CardTitle className="text-lg">{COPY[language].post}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!user ? (
          <p className="rounded-xl border border-border bg-secondary/60 p-3 text-sm">
            Anyone can browse the marketplace. Create an account to post items or housing, then wait
            for admin approval before your listing goes live.
          </p>
        ) : !verified ? (
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
            You need admin verification before posting. Once approved, your listings can go live.
          </p>
        ) : null}
        {!fixedListingType ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant={listingType === "sell" ? "default" : "outline"}
              onClick={() => {
                setListingType("sell");
                setCategory("Furniture");
              }}
            >
              {COPY[language].buySell}
            </Button>
            <Button
              variant={listingType === "housing" ? "default" : "outline"}
              onClick={() => {
                setListingType("housing");
                setCategory("Studio");
              }}
            >
              {COPY[language].housing}
            </Button>
          </div>
        ) : null}
        <MoneyNotice type={listingType} language={language} />
        <div className="space-y-2">
          <Label>{language === "fr" ? "Titre" : "Title"}</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Catégorie" : "Category"}</Label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {(listingType === "sell" ? SELL_CATEGORIES : HOUSING_CATEGORIES).map((item) => (
              <option key={item} value={item}>
                {categoryLabel(item, language)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Région" : "Region"}</Label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">
              {language === "fr" ? "Sélectionner une région" : "Select a region"}
            </option>
            {FRENCH_REGIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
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
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">
              {language === "fr" ? "Sélectionner l’état" : "Select condition"}
            </option>
            {(listingType === "housing" ? HOUSING_CONDITIONS : ITEM_CONDITIONS).map((item) => (
              <option key={item} value={item}>
                {conditionLabel(item, language)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label>{language === "fr" ? "Description" : "Description"}</Label>
          <Textarea
            rows={5}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">{description.length}/1000</p>
        </div>
        {listingType === "housing" ? (
          <div className="space-y-3 rounded-xl border border-border p-3 text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap">
                <Checkbox
                  className="rounded-full"
                  checked={cafEligible}
                  onCheckedChange={(checked) => setCafEligible(checked === true)}
                />{" "}
                <span>{language === "fr" ? "CAF éligible" : "CAF eligible"}</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap">
                <Checkbox
                  className="rounded-full"
                  checked={visaleAccepted}
                  onCheckedChange={(checked) => setVisaleAccepted(checked === true)}
                />{" "}
                <span>{language === "fr" ? "Visale accepté" : "Visale accepted"}</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap">
                <Checkbox
                  className="rounded-full"
                  checked={domicileProvided}
                  onCheckedChange={(checked) => setDomicileProvided(checked === true)}
                />{" "}
                <span>{language === "fr" ? "Domiciliation fournie" : "Domicile provided"}</span>
              </label>
            </div>
            <Input
              type="number"
              min="1"
              value={minimumStay}
              onChange={(e) => setMinimumStay(e.target.value)}
              placeholder="Minimum stay in months"
            />
          </div>
        ) : null}
        <div className="space-y-2">
          <Label>{language === "fr" ? "Images" : "Images"}</Label>
          <Input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
        </div>
        <p className="text-xs text-muted-foreground">{imageNotice}</p>
        {user ? (
          <Button
            onClick={submit}
            className="w-full bg-brand-gradient text-brand-foreground"
            disabled={posting}
          >
            {posting
              ? language === "fr"
                ? "Publication…"
                : "Posting…"
              : language === "fr"
                ? "Envoyer l’annonce"
                : "Submit listing"}
          </Button>
        ) : (
          <Button asChild className="w-full bg-brand-gradient text-brand-foreground">
            <Link to="/auth">
              {language === "fr" ? "Créer un compte pour publier" : "Create account to post"}
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function OfferBox({
  listing,
  userId,
  language,
}: {
  listing: Listing;
  userId: string | undefined;
  language: MarketplaceLanguage;
}) {
  const [customOffer, setCustomOffer] = useState("");
  const [sending, setSending] = useState(false);

  async function sendOffer(percent: number | "custom") {
    if (!userId) {
      toast.error("Sign in first.");
      return;
    }
    const basePrice = Number(listing.price_eur || 0);
    const offerAmount =
      percent === "custom" ? Number(customOffer || 0) : Math.round(basePrice * (1 - percent / 100));
    if (!offerAmount) {
      toast.error("Enter a valid offer amount.");
      return;
    }
    if (offerAmount < basePrice * 0.6) {
      toast.error("Custom offers must be at least 40% of the listing value.");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("marketplace_offers").insert({
      listing_id: listing.id,
      buyer_id: userId,
      seller_id: listing.seller_id,
      amount_eur: offerAmount,
      message: percent === "custom" ? "Custom offer" : `${percent}% below asking price`,
    });
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Offer sent");
    setCustomOffer("");
  }

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-secondary/30 p-3">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {language === "fr" ? "Faire une offre" : "Make an offer"}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" disabled={sending} onClick={() => void sendOffer(15)}>
          {language === "fr" ? "-15 %" : "15% less"}
        </Button>
        <Button variant="outline" disabled={sending} onClick={() => void sendOffer(20)}>
          {language === "fr" ? "-20 %" : "20% less"}
        </Button>
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input
          type="number"
          min="0"
          value={customOffer}
          onChange={(e) => setCustomOffer(e.target.value)}
          placeholder={language === "fr" ? "Offre personnalisée en EUR" : "Custom offer EUR"}
        />
        <Button variant="default" disabled={sending} onClick={() => void sendOffer("custom")}>
          {language === "fr" ? "Envoyer" : "Send"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {language === "fr"
          ? "Une offre personnalisée ne peut pas être inférieure à 40 % de la valeur de l’annonce."
          : "Custom offers cannot go below 40% of the listing value."}
      </p>
    </div>
  );
}

const BOOST_PACKAGES = [
  { key: "standard", label: { en: "Standard boost", fr: "Boost standard" }, days: 3, fee: 15 },
  { key: "featured", label: { en: "Featured boost", fr: "Boost vedette" }, days: 7, fee: 30 },
  { key: "premium", label: { en: "Premium boost", fr: "Boost premium" }, days: 14, fee: 60 },
] as const;

function BoostRequestBox({
  listing,
  userId,
  language,
}: {
  listing: Listing;
  userId: string | undefined;
  language: MarketplaceLanguage;
}) {
  const [packageKey, setPackageKey] = useState<(typeof BOOST_PACKAGES)[number]["key"] | "auto">(
    "standard",
  );
  const [budget, setBudget] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  async function requestBoost() {
    if (!userId) {
      toast.error("Sign in first.");
      return;
    }
    const budgetValue = Math.round(Number(budget || 0));
    if (!Number.isFinite(budgetValue) || budgetValue <= 0) {
      toast.error("Enter a valid boost budget.");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("marketplace_boost_requests").insert({
      listing_id: listing.id,
      seller_id: userId,
      budget_eur: budgetValue,
      request_note: note.trim() || null,
      package_key: packageKey,
    });
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Boost request sent to admins");
    setBudget("");
    setNote("");
  }

  return (
    <div className="space-y-2 rounded-2xl border border-brand/20 bg-brand/5 p-3">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
        {language === "fr" ? "Booster l’annonce" : "Boost listing"}
      </p>
      <select
        value={packageKey}
        onChange={(e) => setPackageKey(e.target.value as typeof packageKey)}
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
      >
        {BOOST_PACKAGES.map((pkg) => (
          <option key={pkg.key} value={pkg.key}>
            {pkg.label[language]} · {pkg.days}d · {pkg.fee} EUR
          </option>
        ))}
        <option value="auto">{language === "fr" ? "Auto (admin)" : "Auto (admin)"}</option>
      </select>
      <Input
        type="number"
        min="1"
        value={budget}
        onChange={(e) => setBudget(e.target.value)}
        placeholder={language === "fr" ? "Budget de boost en EUR" : "Boost budget EUR"}
      />
      <Textarea
        rows={2}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={language === "fr" ? "Note pour l’administrateur" : "Note for admin"}
      />
      <Button
        variant="default"
        className="w-full bg-brand-gradient text-brand-foreground"
        onClick={requestBoost}
        disabled={sending}
      >
        {sending
          ? language === "fr"
            ? "Envoi…"
            : "Sending…"
          : language === "fr"
            ? "Demander un boost"
            : "Request boost"}
      </Button>
      <p className="text-xs text-muted-foreground">
        {language === "fr"
          ? "L’administrateur choisira l’option de boost adaptée à votre budget."
          : "Admins choose the boost package that fits your budget."}
      </p>
    </div>
  );
}

function Page() {
  const { listings } = Route.useLoaderData();
  const { user } = useAuth();
  const [language, setLanguage] = useState<MarketplaceLanguage>("en");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [query, setQuery] = useState("");
  const [listingType, setListingType] = useState<"all" | "sell" | "housing">("all");
  const [activeCategory, setActiveCategory] = useState("All");
  const [messageDrafts, setMessageDrafts] = useState<Record<string, string>>({});
  const [reportDrafts, setReportDrafts] = useState<Record<string, string>>({});
  const [rulesOpen, setRulesOpen] = useState(false);
  const [pendingListing, setPendingListing] = useState<Listing | null>(null);
  const [galleryListing, setGalleryListing] = useState<Listing | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [acceptedRules, setAcceptedRules] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [cityFilter, setCityFilter] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState<"all" | "available" | "sold" | "rented">(
    "available",
  );
  const [cafOnly, setCafOnly] = useState(false);
  const [visaleOnly, setVisaleOnly] = useState(false);
  const [domicileOnly, setDomicileOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"recent" | "price_asc" | "price_desc" | "relevant">(
    "recent",
  );

  useEffect(() => {
    if (!user) return;
    void supabase
      .from("marketplace_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => setProfile((data as Profile) ?? null));
    void supabase
      .from("marketplace_favorites")
      .select("listing_id")
      .eq("user_id", user.id)
      .then(({ data }: { data: { listing_id: string }[] | null }) =>
        setFavoriteIds((data ?? []).map((favorite) => favorite.listing_id)),
      );
    if (typeof window !== "undefined") {
      setAcceptedRules(window.localStorage.getItem("marketplace-chat-rules") === "yes");
    }
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const viewed = new Set(
      JSON.parse(window.sessionStorage.getItem("marketplace-viewed-listings") ?? "[]") as string[],
    );
    const unseen = listings.filter(
      (listing) => listing.availability_status === "available" && !viewed.has(listing.id),
    );
    if (!unseen.length) return;
    unseen.forEach((listing) => viewed.add(listing.id));
    window.sessionStorage.setItem("marketplace-viewed-listings", JSON.stringify([...viewed]));
    unseen.forEach(
      (listing) =>
        void supabase.rpc("record_marketplace_listing_view", { target_listing_id: listing.id }),
    );
  }, [listings]);

  async function sendMessage(listing: Listing) {
    if (!user) {
      toast.error("Sign in first.");
      return;
    }
    if (!acceptedRules) {
      setPendingListing(listing);
      setRulesOpen(true);
      return;
    }
    const body = sanitizeContactInfo((messageDrafts[listing.id] ?? "").trim());
    if (!body) {
      toast.error("Write a message first.");
      return;
    }
    const { error } = await supabase.from("marketplace_messages").insert({
      listing_id: listing.id,
      sender_id: user.id,
      recipient_id: listing.seller_id,
      body,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Message sent");
    setMessageDrafts((d) => ({ ...d, [listing.id]: "" }));
  }

  function openRules(listing: Listing) {
    setPendingListing(listing);
    setAgreed(false);
    setRulesOpen(true);
  }

  function acceptRules() {
    window.localStorage.setItem("marketplace-chat-rules", "yes");
    setAcceptedRules(true);
    setRulesOpen(false);
    if (pendingListing) {
      void sendMessage(pendingListing);
    }
  }

  async function reportListing(listing: Listing) {
    if (!user) {
      toast.error("Sign in first.");
      return;
    }
    const reason = (reportDrafts[listing.id] ?? "").trim();
    if (!reason) {
      toast.error("Add a reason for the report.");
      return;
    }
    const { error } = await supabase.from("marketplace_reports").insert({
      listing_id: listing.id,
      reporter_id: user.id,
      reason,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Report sent to admins");
    setReportDrafts((d) => ({ ...d, [listing.id]: "" }));
  }

  async function callAdmin(listing: Listing) {
    if (!user) {
      toast.error("Sign in first.");
      return;
    }
    if (user.id !== listing.seller_id) {
      toast.error("Only the seller can call admin to finalize the deal.");
      return;
    }
    const { error } = await supabase.from("marketplace_reports").insert({
      listing_id: listing.id,
      reporter_id: user.id,
      reason: "Seller requested admin call to finalize the deal",
      details: `Finalization requested for listing ${listing.title} in ${listing.city}.`,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Admin alert sent");
  }

  async function toggleFavorite(listingId: string) {
    if (!user) {
      toast.error("Sign in to save listings.");
      return;
    }
    const isFavorite = favoriteIds.includes(listingId);
    const { error } = isFavorite
      ? await supabase
          .from("marketplace_favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("listing_id", listingId)
      : await supabase
          .from("marketplace_favorites")
          .insert({ user_id: user.id, listing_id: listingId });
    if (error) {
      toast.error(error.message);
      return;
    }
    setFavoriteIds((ids) =>
      isFavorite ? ids.filter((id) => id !== listingId) : [...ids, listingId],
    );
    toast.success(isFavorite ? "Removed from saved listings" : "Listing saved");
  }

  async function saveSearch() {
    if (!user) {
      toast.error("Sign in to save a search.");
      return;
    }
    const name = window.prompt(
      "Name this saved search",
      cityFilter ? `Homes in ${cityFilter}` : "My marketplace search",
    );
    if (!name?.trim()) return;
    const { error } = await supabase.from("marketplace_saved_searches").insert({
      user_id: user.id,
      name: name.trim(),
      query,
      listing_type: listingType,
      city: cityFilter.trim() || null,
      min_price_eur: minPrice ? Number(minPrice) : null,
      max_price_eur: maxPrice ? Number(maxPrice) : null,
      filters: {
        region: regionFilter,
        condition: conditionFilter,
        availability,
        cafOnly,
        visaleOnly,
        domicileOnly,
        sortBy,
      },
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Search saved. You can manage it in My account.");
  }

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return listings
      .filter((l) => {
        const matchesQuery =
          !term ||
          [l.title, l.category, l.city, l.description].some((v) => v.toLowerCase().includes(term));
        const matchesType = listingType === "all" || l.listing_type === listingType;
        const matchesCategory = activeCategory === "All" || l.category === activeCategory;
        const matchesCity =
          !cityFilter.trim() || l.city.toLowerCase().includes(cityFilter.trim().toLowerCase());
        const matchesRegion = regionFilter === "all" || l.region === regionFilter;
        const matchesCondition = conditionFilter === "all" || l.condition === conditionFilter;
        const matchesMin = !minPrice || l.price_eur >= Number(minPrice);
        const matchesMax = !maxPrice || l.price_eur <= Number(maxPrice);
        const matchesAvailability =
          availability === "all" || l.availability_status === availability;
        const matchesHousing =
          (!cafOnly || l.caf_eligible) &&
          (!visaleOnly || l.visale_accepted) &&
          (!domicileOnly || l.domicile_provided);
        return (
          matchesQuery &&
          matchesType &&
          matchesCategory &&
          matchesCity &&
          matchesRegion &&
          matchesCondition &&
          matchesMin &&
          matchesMax &&
          matchesAvailability &&
          matchesHousing
        );
      })
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.price_eur - b.price_eur;
        if (sortBy === "price_desc") return b.price_eur - a.price_eur;
        if (sortBy === "relevant") {
          const score = (listing: Listing) =>
            (listing.title.toLowerCase().includes(term) ? 4 : 0) +
            (listing.city.toLowerCase().includes(term) ? 2 : 0) +
            (listing.view_count ?? 0) / 1000;
          return (
            score(b) - score(a) ||
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [
    activeCategory,
    availability,
    cafOnly,
    cityFilter,
    conditionFilter,
    domicileOnly,
    listingType,
    listings,
    maxPrice,
    minPrice,
    query,
    regionFilter,
    sortBy,
    visaleOnly,
  ]);

  const activeCategories = listingType === "housing" ? HOUSING_CATEGORIES : SELL_CATEGORIES;
  const topViewed = useMemo(
    () => [...listings].sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0)).slice(0, 3),
    [listings],
  );
  const topRegions = useMemo(
    () =>
      [...new Set(listings.map((listing) => listing.region).filter(Boolean))].slice(
        0,
        6,
      ) as string[],
    [listings],
  );

  return (
    <>
      <PageHero
        eyebrow="Marketplace"
        title={COPY[language].title}
        summary={COPY[language].summary}
        crumbs={[{ label: "Marketplace" }]}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { value: "2.5%", label: language === "fr" ? "Frais clairs" : "Clear fees" },
            {
              value: "100%",
              label: language === "fr" ? "Annonces modérées" : "Moderated listings",
            },
            { value: "24/7", label: language === "fr" ? "Accès aux outils" : "Always-on tools" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-border bg-card/75 p-4 shadow-card backdrop-blur"
            >
              <p className="text-2xl font-semibold text-brand">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
      </PageHero>
      <Section>
        <div className="space-y-6">
          <div className="flex justify-end gap-2" role="group" aria-label="Marketplace language">
            <Button
              size="sm"
              variant={language === "en" ? "default" : "outline"}
              onClick={() => setLanguage("en")}
            >
              {COPY[language].english}
            </Button>
            <Button
              size="sm"
              variant={language === "fr" ? "default" : "outline"}
              onClick={() => setLanguage("fr")}
            >
              {COPY[language].french}
            </Button>
          </div>
          <Card className="border-brand/15 bg-card shadow-lift">
            <CardContent className="space-y-4 p-5">
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  { label: COPY[language].buySell, value: "sell" },
                  { label: COPY[language].housing, value: "housing" },
                  { label: COPY[language].all, value: "all" },
                ].map((item) => (
                  <Button
                    key={item.value}
                    variant={listingType === item.value ? "default" : "outline"}
                    onClick={() => {
                      setListingType(item.value as typeof listingType);
                      setActiveCategory("All");
                    }}
                    className="justify-start"
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeCategories.map((cat) => (
                  <Button
                    key={cat}
                    variant={activeCategory === cat ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveCategory(cat)}
                  >
                    {categoryLabel(cat, language)}
                  </Button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-secondary/40 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {COPY[language].browseFirst}
                  </p>
                  <p className="mt-2 text-sm">{COPY[language].browseText}</p>
                </div>
                <div className="rounded-2xl border border-border bg-secondary/40 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {COPY[language].moderated}
                  </p>
                  <p className="mt-2 text-sm">{COPY[language].moderatedText}</p>
                </div>
                <div className="rounded-2xl border border-border bg-secondary/40 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {COPY[language].professional}
                  </p>
                  <p className="mt-2 text-sm">{COPY[language].professionalText}</p>
                </div>
                <div className="rounded-2xl border border-border bg-secondary/40 p-4 sm:col-span-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {language === "fr" ? "Signaux de confiance" : "Trust signals"}
                  </p>
                  <p className="mt-2 text-sm">
                    {language === "fr"
                      ? "Les annonces populaires, les vendeurs vérifiés et les annonces marquées vendu/loué aident les visiteurs à juger rapidement la fiabilité."
                      : "Popular listings, verified sellers and sold/rented badges help visitors judge trust quickly."}
                  </p>
                  {topViewed.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {topViewed.map((listing) => (
                        <Badge key={listing.id} variant="secondary">
                          {listing.title} · {listing.view_count ?? 0} views
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="rounded-2xl border border-border bg-secondary/40 p-4 sm:col-span-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {language === "fr" ? "Pages locales" : "Local pages"}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {topRegions.map((region) => (
                      <Button key={region} asChild size="sm" variant="outline">
                        <Link to="/marketplace/region/$region" params={{ region }}>
                          {region}
                        </Link>
                      </Button>
                    ))}
                    <Button asChild size="sm" variant="outline">
                      <Link to="/city-guides">
                        {language === "fr" ? "Guides des villes" : "City guides"}
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
            <div className="space-y-4">
              <Card className="border-border bg-card shadow-card">
                <CardContent className="space-y-3 p-5 text-sm leading-relaxed">
                  <p>{COPY[language].feeText}</p>
                  <p>{COPY[language].noPayment}</p>
                  <p>{COPY[language].verifiedPost}</p>
                </CardContent>
              </Card>
              <div className="flex gap-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={COPY[language].search}
                />
                <Button variant="outline" asChild>
                  <Link to="/login-help">{COPY[language].help}</Link>
                </Button>
              </div>
              <Card className="border-border bg-secondary/20 shadow-none">
                <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="all">
                      {language === "fr" ? "Toutes les régions" : "All regions"}
                    </option>
                    {FRENCH_REGIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <Input
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    placeholder={language === "fr" ? "Ville" : "City"}
                  />
                  <Input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={language === "fr" ? "Prix min. EUR" : "Min price EUR"}
                  />
                  <Input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={language === "fr" ? "Prix max. EUR" : "Max price EUR"}
                  />
                  {listingType === "housing" ? (
                    <select
                      value={conditionFilter}
                      onChange={(e) => setConditionFilter(e.target.value)}
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="all">
                        {language === "fr" ? "Toutes les conditions" : "All conditions"}
                      </option>
                      {HOUSING_CONDITIONS.map((item) => (
                        <option key={item} value={item}>
                          {conditionLabel(item, language)}
                        </option>
                      ))}
                    </select>
                  ) : null}
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as typeof availability)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="available">{COPY[language].available}</option>
                    <option value="all">
                      {language === "fr" ? "Toutes disponibilités" : "Any availability"}
                    </option>
                    <option value="sold">{COPY[language].sold}</option>
                    <option value="rented">{COPY[language].rented}</option>
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="recent">
                      {language === "fr" ? "Plus récentes" : "Most recent"}
                    </option>
                    <option value="relevant">
                      {language === "fr" ? "Pertinence" : "Relevant"}
                    </option>
                    <option value="price_asc">
                      {language === "fr" ? "Prix croissant" : "Price: low to high"}
                    </option>
                    <option value="price_desc">
                      {language === "fr" ? "Prix décroissant" : "Price: high to low"}
                    </option>
                  </select>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={cafOnly}
                      onCheckedChange={(checked) => setCafOnly(checked === true)}
                    />{" "}
                    {language === "fr" ? "CAF éligible" : "CAF eligible"}
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={visaleOnly}
                      onCheckedChange={(checked) => setVisaleOnly(checked === true)}
                    />{" "}
                    {language === "fr" ? "Visale accepté" : "Visale accepted"}
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={domicileOnly}
                      onCheckedChange={(checked) => setDomicileOnly(checked === true)}
                    />{" "}
                    {language === "fr" ? "Domiciliation fournie" : "Domicile provided"}
                  </label>
                  <Button variant="outline" onClick={() => void saveSearch()}>
                    {language === "fr" ? "Enregistrer la recherche" : "Save search"}
                  </Button>
                </CardContent>
              </Card>
              <div className="grid gap-4 md:grid-cols-2">
                {filtered.map((listing) => (
                  <Card
                    key={listing.id}
                    className="group overflow-hidden border-border bg-card shadow-card card-hover"
                  >
                    <div className="aspect-[16/10] bg-muted">
                      {listing.images[0] ? (
                        <button
                          type="button"
                          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                          aria-label={`View photos for ${listing.title}`}
                          onClick={() => {
                            setGalleryListing(listing);
                            setGalleryIndex(0);
                          }}
                        >
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            width={640}
                            height={400}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            loading="lazy"
                            decoding="async"
                          />
                        </button>
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                          {COPY[language].noPhoto}
                        </div>
                      )}
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <CardTitle className="text-base">
                          {language === "fr" && listing.title_fr ? listing.title_fr : listing.title}
                        </CardTitle>
                        <Button
                          size="sm"
                          variant={favoriteIds.includes(listing.id) ? "default" : "outline"}
                          onClick={() => void toggleFavorite(listing.id)}
                        >
                          {favoriteIds.includes(listing.id) ? "Saved" : "Save"}
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {categoryLabel(listing.category, language)} · {listing.city} ·{" "}
                        {listing.price_eur} EUR
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {listing.region ??
                          (language === "fr"
                            ? "Région non renseignée"
                            : "Region not specified")}{" "}
                        · {parisDateTime(listing.created_at, language)}{" "}
                        {language === "fr" ? "(heure de Paris)" : "(Paris time)"}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {sanitizeContactInfo(
                          language === "fr" && listing.description_fr
                            ? listing.description_fr
                            : listing.description,
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <Badge>
                          {listing.listing_type === "housing"
                            ? COPY[language].housing
                            : COPY[language].buySell}
                        </Badge>
                        {listing.is_housing ? (
                          <Badge variant="secondary">{COPY[language].housing}</Badge>
                        ) : null}
                        {listing.condition ? (
                          <Badge variant="outline">
                            {conditionLabel(listing.condition, language)}
                          </Badge>
                        ) : null}
                        {listing.availability_status !== "available" ? (
                          <Badge variant="destructive">
                            {COPY[language][listing.availability_status as "sold" | "rented"]}
                          </Badge>
                        ) : null}
                        {listing.approved ? (
                          <Badge className="bg-success/15 text-success">Approved</Badge>
                        ) : (
                          <Badge variant="outline">Pending</Badge>
                        )}
                        {listing.boost_level &&
                        listing.boost_level !== "none" &&
                        (!listing.boost_expires_at ||
                          new Date(listing.boost_expires_at) > new Date()) ? (
                          <Badge className="bg-brand/15 text-brand">
                            {language === "fr" ? "Boost actif" : "Boosted"}
                          </Badge>
                        ) : null}
                      </div>
                      {user &&
                      user.id !== listing.seller_id &&
                      listing.availability_status === "available" ? (
                        <OfferBox listing={listing} userId={user.id} language={language} />
                      ) : null}
                      {user?.id === listing.seller_id ? (
                        <BoostRequestBox listing={listing} userId={user.id} language={language} />
                      ) : null}
                      <div className="space-y-2">
                        <Textarea
                          rows={3}
                          placeholder={COPY[language].messagePlaceholder}
                          value={messageDrafts[listing.id] ?? ""}
                          onChange={(e) =>
                            setMessageDrafts((d) => ({ ...d, [listing.id]: e.target.value }))
                          }
                        />
                        {user ? (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => openRules(listing)}
                          >
                            {COPY[language].message}
                          </Button>
                        ) : (
                          <Button asChild variant="outline" className="w-full">
                            <Link to="/auth">
                              {language === "fr" ? "Connectez-vous pour écrire" : "Sign in to chat"}
                            </Link>
                          </Button>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Textarea
                          rows={2}
                          placeholder={COPY[language].reportPlaceholder}
                          value={reportDrafts[listing.id] ?? ""}
                          onChange={(e) =>
                            setReportDrafts((d) => ({ ...d, [listing.id]: e.target.value }))
                          }
                        />
                        {user ? (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => void reportListing(listing)}
                          >
                            {COPY[language].report}
                          </Button>
                        ) : (
                          <Button asChild variant="outline" className="w-full">
                            <Link to="/auth">
                              {language === "fr"
                                ? "Connectez-vous pour signaler"
                                : "Sign in to report"}
                            </Link>
                          </Button>
                        )}
                      </div>
                      {user?.id === listing.seller_id ? (
                        <Button
                          variant="secondary"
                          className="w-full"
                          onClick={() => void callAdmin(listing)}
                        >
                          Call admin to finalize deal
                        </Button>
                      ) : null}
                    </CardContent>
                  </Card>
                ))}
                {!filtered.length ? (
                  <Card className="border-border bg-card shadow-card md:col-span-2">
                    <CardContent className="p-6 text-sm text-muted-foreground">
                      {COPY[language].noListings}
                    </CardContent>
                  </Card>
                ) : null}
              </div>
            </div>
            <CreateListing profile={profile} language={language} />
          </div>
        </div>
      </Section>
      <Dialog open={rulesOpen} onOpenChange={setRulesOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chat rules</DialogTitle>
            <DialogDescription>
              Before sending a message, both sides must keep the conversation inside France Student
              Hub, avoid payment requests outside admin approval, and stay respectful. This is a
              middle-man service, not a checkout system.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-xl border border-border p-4">
            <Checkbox checked={agreed} onCheckedChange={(checked) => setAgreed(checked === true)} />
            <Label>I agree to the chat rules</Label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRulesOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-brand-gradient text-brand-foreground"
              onClick={acceptRules}
              disabled={!agreed}
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(galleryListing)}
        onOpenChange={(open) => !open && setGalleryListing(null)}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{galleryListing?.title}</DialogTitle>
            <DialogDescription>
              {galleryListing ? `${galleryIndex + 1} / ${galleryListing.images.length}` : ""}
            </DialogDescription>
          </DialogHeader>
          {galleryListing ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl bg-muted">
                <img
                  src={galleryListing.images[galleryIndex] ?? galleryListing.images[0]}
                  alt={galleryListing.title}
                  width={1200}
                  height={750}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>
              {galleryListing.images.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Photo thumbnails">
                  {galleryListing.images.map((image, index) => (
                    <button
                      key={image}
                      type="button"
                      aria-label={`View photo ${index + 1}`}
                      aria-current={index === galleryIndex}
                      className={`size-16 shrink-0 overflow-hidden rounded-md border-2 ${index === galleryIndex ? "border-brand" : "border-transparent"}`}
                      onClick={() => setGalleryIndex(index)}
                    >
                      <img
                        src={image}
                        alt=""
                        width={96}
                        height={60}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
