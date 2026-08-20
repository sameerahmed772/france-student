import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
  X,
  Eye,
  Zap,
  Calendar,
  Home,
  CheckCircle2,
  Clock,
  Maximize2
} from "lucide-react";
import { BoostBadge } from "./BoostBadge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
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

function categoryLabel(cat: string, lang: MarketplaceLanguage) {
  return lang === "fr" ? (CATEGORY_LABELS[cat] ?? cat) : cat;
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
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(date));
}

export function ListingDetail({
  listing,
  language,
  userId,
  isFavorite,
  sellerVerified,
  onClose,
  onToggleFavorite,
}: {
  listing: Listing;
  language: MarketplaceLanguage;
  userId?: string;
  isFavorite: boolean;
  sellerVerified?: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
}) {
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [rulesAgreed, setRulesAgreed] = useState(() => {
    if (typeof window !== "undefined") {
      return window.localStorage.getItem("marketplace-chat-rules") === "yes";
    }
    return false;
  });
  const [showRules, setShowRules] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [showOffer, setShowOffer] = useState(false);

  const title = language === "fr" && listing.title_fr ? listing.title_fr : listing.title;
  const description = sanitizeContactInfo(
    language === "fr" && listing.description_fr ? listing.description_fr : listing.description,
  );
  const isOwner = userId === listing.seller_id;
  const isAvailable = listing.availability_status === "available";
  const images = listing.images;

  function navigateGallery(direction: number) {
    setGalleryIndex((prev) => {
      const next = prev + direction;
      if (next < 0) return images.length - 1;
      if (next >= images.length) return 0;
      return next;
    });
  }

  async function sendMessage() {
    if (!userId) { toast.error("Sign in first."); return; }
    if (!rulesAgreed) { setShowRules(true); return; }
    if (!message.trim()) { toast.error(language === "fr" ? "Écrivez un message." : "Write a message first."); return; }
    setSending(true);
    const { error } = await supabase.from("marketplace_messages").insert({
      listing_id: listing.id,
      sender_id: userId,
      recipient_id: listing.seller_id,
      body: sanitizeContactInfo(message.trim()),
    });
    setSending(false);
    if (error) { toast.error(error.message); return; }
    toast.success(language === "fr" ? "Message envoyé" : "Message sent");
    setMessage("");
  }

  function acceptRules() {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("marketplace-chat-rules", "yes");
    }
    setRulesAgreed(true);
    setShowRules(false);
    void sendMessage();
  }

  async function submitReport() {
    if (!userId) { toast.error("Sign in first."); return; }
    if (!reportReason.trim()) { toast.error("Add a reason."); return; }
    const { error } = await supabase.from("marketplace_reports").insert({
      listing_id: listing.id,
      reporter_id: userId,
      reason: reportReason.trim(),
    });
    if (error) { toast.error(error.message); return; }
    toast.success(language === "fr" ? "Signalement envoyé" : "Report sent");
    setReportReason("");
    setShowReport(false);
  }

  async function sendOffer() {
    if (!userId) { toast.error("Sign in first."); return; }
    const amount = Math.round(Number(offerAmount));
    if (!amount || amount < listing.price_eur * 0.4) {
      toast.error(language === "fr" ? "L'offre doit être ≥ 40% du prix." : "Offer must be ≥ 40% of price.");
      return;
    }
    const { error } = await supabase.from("marketplace_offers").insert({
      listing_id: listing.id, buyer_id: userId, seller_id: listing.seller_id,
      amount_eur: amount, message: "Custom offer",
    });
    if (error) { toast.error(error.message); return; }
    toast.success(language === "fr" ? "Offre envoyée" : "Offer sent");
    setOfferAmount("");
    setShowOffer(false);
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-4xl overflow-y-auto max-h-[90vh] p-0">
          {/* Enhanced Gallery */}
          <div className="group relative aspect-[16/10] overflow-hidden bg-background">
            {images.length > 0 ? (
              <div className="relative size-full">
                <img
                  src={images[galleryIndex] ?? images[0]}
                  alt={title}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full glass opacity-0 transition-all duration-300 hover:scale-110 group-hover:opacity-100"
                  aria-label="View fullscreen"
                >
                  <Maximize2 className="size-4" />
                </button>
              </div>
            ) : (
              <div className="flex size-full flex-col items-center justify-center space-y-2 text-muted-foreground">
                <Home className="size-10 opacity-20" />
                <span className="text-sm">{language === "fr" ? "Aucune photo disponible" : "No photos available"}</span>
              </div>
            )}

            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => navigateGallery(-1)}
                  className="absolute left-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full glass opacity-0 transition-all hover:scale-110 hover:bg-white/20 group-hover:opacity-100"
                  aria-label="Previous"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateGallery(1)}
                  className="absolute right-4 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full glass opacity-0 transition-all hover:scale-110 hover:bg-white/20 group-hover:opacity-100"
                  aria-label="Next"
                >
                  <ChevronRight className="size-5" />
                </button>
                
                {/* Modern Indicator */}
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full glass px-2 py-1">
                  <span className="text-[10px] font-medium tabular-nums">
                    {galleryIndex + 1} / {images.length}
                  </span>
                </div>
              </>
            ) : null}

            {/* Close button - refined */}
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full glass transition-transform hover:scale-110 hover:bg-destructive/20 hover:text-destructive"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Thumbnails */}
          {images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto px-6 pt-3">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setGalleryIndex(i)}
                  className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${i === galleryIndex ? "border-brand scale-105 shadow-lg" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <img src={img} alt="" className="size-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}

          {/* Details */}
          <div className="space-y-6 px-6 pb-8 pt-4">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold leading-tight">{title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="size-4 shrink-0" />
                  <span>{listing.city}</span>
                  {listing.region ? <><span>·</span><span>{listing.region}</span></> : null}
                  <span>·</span>
                  <Calendar className="size-3.5" />
                  <span>{parisDateTime(listing.created_at, language)}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-brand tabular-nums">{listing.price_eur.toLocaleString()} €</p>
                {listing.agency_fee_eur ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    + {listing.agency_fee_eur} € {language === "fr" ? "frais" : "fees"}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              {sellerVerified ? (
                <Badge className="badge-verified border gap-1">
                  <ShieldCheck className="size-3.5" />
                  {language === "fr" ? "Vendeur vérifié" : "Verified seller"}
                </Badge>
              ) : null}
              <BoostBadge boostLevel={listing.boost_level} boostExpiresAt={listing.boost_expires_at} language={language} />
              {listing.availability_status !== "available" ? (
                <Badge className="badge-sold border">
                  {listing.availability_status === "sold" ? (language === "fr" ? "Vendu" : "Sold") : (language === "fr" ? "Loué" : "Rented")}
                </Badge>
              ) : null}
              {listing.is_housing ? (
                <Badge variant="outline" className="gap-1"><Home className="size-3" />{language === "fr" ? "Logement" : "Housing"}</Badge>
              ) : null}
              {listing.caf_eligible ? <Badge variant="secondary">CAF</Badge> : null}
              {listing.visale_accepted ? <Badge variant="secondary">Visale</Badge> : null}
              {listing.domicile_provided ? <Badge variant="secondary">{language === "fr" ? "Domiciliation" : "Domicile"}</Badge> : null}
              {listing.condition ? <Badge variant="outline">{listing.condition}</Badge> : null}
              {listing.view_count ? (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <Eye className="size-3" /> {listing.view_count} {language === "fr" ? "vues" : "views"}
                </Badge>
              ) : null}
            </div>

            {/* Description */}
            <div className="rounded-2xl border border-border bg-secondary/20 p-5">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{description}</p>
            </div>

            {/* Housing details */}
            {listing.is_housing && listing.minimum_stay_months ? (
              <div className="rounded-xl border border-border bg-secondary/10 p-4 text-sm">
                <span className="font-medium">{language === "fr" ? "Séjour minimum" : "Minimum stay"}:</span>{" "}
                {listing.minimum_stay_months} {language === "fr" ? "mois" : "months"}
              </div>
            ) : null}

            {/* Action buttons */}
            {userId && !isOwner && isAvailable ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <Button className="gap-2 bg-brand-gradient text-brand-foreground" onClick={() => { document.getElementById("detail-message-input")?.focus(); }}>
                  <MessageCircle className="size-4" />
                  {language === "fr" ? "Contacter" : "Contact seller"}
                </Button>
                <Button variant="outline" className="gap-2" onClick={() => setShowOffer(true)}>
                  <Zap className="size-4" />
                  {language === "fr" ? "Faire une offre" : "Make offer"}
                </Button>
                <Button variant="outline" className="gap-2" onClick={onToggleFavorite}>
                  <Heart className={`size-4 ${isFavorite ? "fill-current text-destructive" : ""}`} />
                  {isFavorite ? (language === "fr" ? "Retiré" : "Saved") : (language === "fr" ? "Sauvegarder" : "Save")}
                </Button>
              </div>
            ) : null}

            {/* Message form */}
            {userId && !isOwner && isAvailable ? (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-card">
                <Label className="text-sm font-medium">
                  {language === "fr" ? "Envoyer un message" : "Send a message"}
                </Label>
                <Textarea
                  id="detail-message-input"
                  rows={3}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={language === "fr" ? "Votre message au vendeur…" : "Your message to the seller…"}
                  className="resize-none rounded-xl"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{message.length}/2000</span>
                  <Button onClick={sendMessage} disabled={sending} className="gap-1.5 bg-brand-gradient text-brand-foreground">
                    <MessageCircle className="size-3.5" />
                    {sending ? "…" : language === "fr" ? "Envoyer" : "Send"}
                  </Button>
                </div>
              </div>
            ) : null}

            {/* Report link */}
            {userId && !isOwner ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReport(true)}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-destructive"
                >
                  <Flag className="size-3" />
                  {language === "fr" ? "Signaler l'annonce" : "Report listing"}
                </button>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="lightbox-backdrop max-w-5xl border-none bg-transparent p-0 shadow-none">
          <DialogHeader className="sr-only">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{galleryIndex + 1} / {images.length}</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <img
              src={images[galleryIndex] ?? images[0]}
              alt={title}
              className="max-h-[85vh] w-full rounded-2xl object-contain"
            />
            {images.length > 1 ? (
              <>
                <button type="button" onClick={() => navigateGallery(-1)} className="absolute left-4 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full glass-strong" aria-label="Previous">
                  <ChevronLeft className="size-6" />
                </button>
                <button type="button" onClick={() => navigateGallery(1)} className="absolute right-4 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full glass-strong" aria-label="Next">
                  <ChevronRight className="size-6" />
                </button>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Chat rules dialog */}
      <Dialog open={showRules} onOpenChange={setShowRules}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "fr" ? "Règles du chat" : "Chat rules"}</DialogTitle>
            <DialogDescription>
              {language === "fr"
                ? "Gardez la conversation sur France Student Hub, évitez les demandes de paiement hors approbation admin et restez respectueux."
                : "Keep the conversation on France Student Hub, avoid payment requests outside admin approval, and stay respectful."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-xl border border-border p-4">
            <Checkbox checked={rulesAgreed} onCheckedChange={(c) => setRulesAgreed(c === true)} />
            <Label>{language === "fr" ? "J'accepte les règles" : "I agree to the rules"}</Label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRules(false)}>
              {language === "fr" ? "Annuler" : "Cancel"}
            </Button>
            <Button className="bg-brand-gradient text-brand-foreground" onClick={acceptRules} disabled={!rulesAgreed}>
              {language === "fr" ? "Continuer" : "Continue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report dialog */}
      <Dialog open={showReport} onOpenChange={setShowReport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "fr" ? "Signaler l'annonce" : "Report listing"}</DialogTitle>
          </DialogHeader>
          <Textarea
            rows={4}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder={language === "fr" ? "Motif du signalement…" : "Reason for reporting…"}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReport(false)}>
              {language === "fr" ? "Annuler" : "Cancel"}
            </Button>
            <Button variant="destructive" onClick={submitReport}>
              {language === "fr" ? "Envoyer" : "Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Offer dialog */}
      <Dialog open={showOffer} onOpenChange={setShowOffer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === "fr" ? "Faire une offre" : "Make an offer"}</DialogTitle>
            <DialogDescription>
              {language === "fr"
                ? `Prix demandé : ${listing.price_eur} €. L'offre minimum est de ${Math.ceil(listing.price_eur * 0.4)} €.`
                : `Asking price: ${listing.price_eur} €. Minimum offer is ${Math.ceil(listing.price_eur * 0.4)} €.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {[10, 15, 20].map((pct) => (
                <Button
                  key={pct}
                  variant="outline"
                  onClick={() => setOfferAmount(String(Math.round(listing.price_eur * (1 - pct / 100))))}
                >
                  -{pct}%
                </Button>
              ))}
            </div>
            <Input
              type="number"
              min={Math.ceil(listing.price_eur * 0.4)}
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              placeholder={language === "fr" ? "Montant en EUR" : "Amount EUR"}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOffer(false)}>
              {language === "fr" ? "Annuler" : "Cancel"}
            </Button>
            <Button className="bg-brand-gradient text-brand-foreground" onClick={sendOffer}>
              {language === "fr" ? "Envoyer l'offre" : "Send offer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
