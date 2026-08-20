import { ListingCard } from "./ListingCard";
import { EmptyState } from "./EmptyState";
import { SkeletonGrid } from "./SkeletonGrid";
import type { Database } from "@/integrations/supabase/types";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type MarketplaceLanguage = "en" | "fr";

export function ListingGrid({
  listings,
  loading = false,
  language,
  query,
  userId,
  favoriteIds,
  verifiedSellerIds,
  onToggleFavorite,
  onOpenGallery,
  onOpenDetail,
}: {
  listings: Listing[];
  loading?: boolean;
  language: MarketplaceLanguage;
  query: string;
  userId?: string;
  favoriteIds: string[];
  verifiedSellerIds: Set<string>;
  onToggleFavorite: (listingId: string) => void;
  onOpenGallery: (listing: Listing, index: number) => void;
  onOpenDetail: (listing: Listing) => void;
}) {
  if (loading) {
    return <SkeletonGrid />;
  }

  if (!listings.length) {
    return <EmptyState language={language} query={query} />;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          language={language}
          isFavorite={favoriteIds.includes(listing.id)}
          isOwner={userId === listing.seller_id}
          sellerVerified={verifiedSellerIds.has(listing.seller_id)}
          onToggleFavorite={() => onToggleFavorite(listing.id)}
          onOpenGallery={() => onOpenGallery(listing, 0)}
          onOpenDetail={() => onOpenDetail(listing)}
          staggerIndex={index}
        />
      ))}
    </div>
  );
}
