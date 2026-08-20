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

            {/* Details Section */}
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-8">
                {/* Main Info */}
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand mb-2">
                    {listing.is_housing ? (
                      <span className="flex items-center gap-1">
                        <Home className="size-3" />
                        {language === "fr" ? "Logement" : "Housing"}
                      </span>
                    ) : (
                      <span>{categoryLabel(listing.category, language)}</span>
                    )}
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {parisDateTime(listing.created_at, language)}
                    </span>
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
                  <div className="mt-3 flex items-center gap-2 text-muted-foreground">
                    <MapPin className="size-4" />
                    <span className="text-sm font-medium">{listing.city}{listing.region ? `, ${listing.region}` : ""}</span>
                  </div>
                </div>

                {/* Badges refined */}
                <div className="flex flex-wrap gap-2">
                  {sellerVerified && (
                    <Badge variant="outline" className="h-7 gap-1 border-success/30 bg-success/5 text-success">
                      <ShieldCheck className="size-3.5" />
                      {language === "fr" ? "Vendeur vérifié" : "Verified seller"}
                    </Badge>
                  )}
                  <BoostBadge boostLevel={listing.boost_level} boostExpiresAt={listing.boost_expires_at} language={language} />
                  {listing.condition && (
                    <Badge variant="secondary" className="h-7">
                      {listing.condition}
                    </Badge>
                  )}
                  {listing.view_count !== undefined && (
                    <Badge variant="outline" className="h-7 gap-1 text-muted-foreground">
                      <Eye className="size-3.5" />
                      {listing.view_count}
                    </Badge>
                  )}
                </div>

                {/* Description - Luxury Glassmorphism */}
                <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-secondary/10 p-6">
                  <div className="absolute top-0 right-0 p-4 opacity-5">
                    <Info className="size-12" />
                  </div>
                  <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-muted-foreground">
                    {language === "fr" ? "Description" : "Description"}
                  </h3>
                  <p className="whitespace-pre-wrap text-base leading-relaxed text-foreground/90">{description}</p>
                </div>

                {/* Attributes Grid */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {listing.is_housing && (
                    <>
                      {listing.caf_eligible && (
                        <div className="flex items-center gap-3 rounded-xl border border-border/50 p-3 bg-card">
                          <CheckCircle2 className="size-5 text-success" />
                          <div className="text-xs">
                            <p className="font-bold text-foreground">CAF</p>
                            <p className="text-muted-foreground">{language === "fr" ? "Éligible" : "Eligible"}</p>
                          </div>
                        </div>
                      )}
                      {listing.visale_accepted && (
                        <div className="flex items-center gap-3 rounded-xl border border-border/50 p-3 bg-card">
                          <CheckCircle2 className="size-5 text-success" />
                          <div className="text-xs">
                            <p className="font-bold text-foreground">Visale</p>
                            <p className="text-muted-foreground">{language === "fr" ? "Acceptée" : "Accepted"}</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Sidebar Actions */}
              <div className="space-y-6">
                <Card className="border-none bg-secondary/10 shadow-none">
                  <CardContent className="p-6">
                    <div className="mb-6">
                      <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
                        {language === "fr" ? "Prix" : "Price"}
                      </div>
                      <div className="text-4xl font-black text-brand tabular-nums">
                        {listing.price_eur.toLocaleString()} €
                      </div>
                      {listing.agency_fee_eur && (
                        <div className="mt-1 text-sm text-muted-foreground">
                          + {listing.agency_fee_eur} € {language === "fr" ? "frais d'agence" : "agency fees"}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {userId && !isOwner && isAvailable ? (
                        <>
                          <Button className="w-full h-12 gap-2 bg-brand text-brand-foreground shadow-lift transition-transform hover:scale-[1.02]" onClick={() => { document.getElementById("detail-message-input")?.focus(); }}>
                            <MessageCircle className="size-5" />
                            {language === "fr" ? "Contacter" : "Contact seller"}
                          </Button>
                          <Button variant="outline" className="w-full h-12 gap-2 border-border/50 bg-card/50 backdrop-blur-sm transition-transform hover:scale-[1.02]" onClick={() => setShowOffer(true)}>
                            <Zap className="size-4 text-brand" />
                            {language === "fr" ? "Faire une offre" : "Make offer"}
                          </Button>
                          <Button 
                            variant="ghost" 
                            className="w-full gap-2 text-muted-foreground hover:text-destructive" 
                            onClick={onToggleFavorite}
                          >
                            <Heart className={`size-4 ${isFavorite ? "fill-current text-destructive" : ""}`} />
                            {isFavorite ? (language === "fr" ? "Retirer des favoris" : "Remove from favorites") : (language === "fr" ? "Sauvegarder" : "Save for later")}
                          </Button>
                        </>
                      ) : isOwner ? (
                        <div className="rounded-xl bg-brand/5 p-4 text-center text-sm font-medium text-brand border border-brand/10">
                          {language === "fr" ? "Ceci est votre annonce" : "This is your listing"}
                        </div>
                      ) : !userId ? (
                        <Button className="w-full h-12 bg-muted text-muted-foreground cursor-not-allowed" disabled>
                          {language === "fr" ? "Connectez-vous pour contacter" : "Sign in to contact"}
                        </Button>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>

                {/* Safety Tips Card */}
                <Card className="border border-warning/20 bg-warning/5">
                  <CardContent className="p-4 flex gap-3">
                    <ShieldCheck className="size-5 text-warning shrink-0" />
                    <div className="text-xs leading-relaxed text-warning-foreground">
                      <p className="font-bold mb-1">{language === "fr" ? "Conseils de sécurité" : "Safety Tips"}</p>
                      <p>{language === "fr" 
                        ? "Ne payez jamais en avance sans avoir vu l'objet ou le logement. Privilégiez les lieux publics."
                        : "Never pay in advance without seeing the item or housing. Meet in public places."}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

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
