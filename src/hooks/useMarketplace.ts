import { useMemo, useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";
import type { FilterState } from "@/components/marketplace/FilterPanel";

type Listing = Database["public"]["Tables"]["marketplace_listings"]["Row"];
type Profile = Database["public"]["Tables"]["marketplace_profiles"]["Row"];

export function useMarketplace(
  initialListings: Listing[],
  userId: string | undefined
) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [verifiedSellerIds, setVerifiedSellerIds] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [listingType, setListingType] = useState<"all" | "sell" | "housing">("all");
  const [activeCategory, setActiveCategory] = useState("All");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState<FilterState>({
    regionFilter: "all",
    cityFilter: "",
    conditionFilter: "all",
    minPrice: "",
    maxPrice: "",
    availability: "available",
    sortBy: "recent",
    cafOnly: false,
    visaleOnly: false,
    domicileOnly: false,
  });

  // Load user profile & favorites
  useEffect(() => {
    if (!userId) return;
    
    async function loadUserData() {
      setLoading(true);
      const [profileRes, favRes] = await Promise.all([
        supabase.from("marketplace_profiles").select("*").eq("user_id", userId as string).maybeSingle(),
        supabase.from("marketplace_favorites").select("listing_id").eq("user_id", userId as string)
      ]);
      
      if (profileRes.data) setProfile(profileRes.data as Profile);
      if (favRes.data) setFavoriteIds((favRes.data as { listing_id: string }[]).map(f => f.listing_id));
      setLoading(false);
    }
    
    void loadUserData();
  }, [userId]);

  // Load verified sellers
  useEffect(() => {
    const sellerIds = [...new Set(initialListings.map((l) => l.seller_id))];
    if (!sellerIds.length) return;
    
    void supabase
      .from("marketplace_profiles")
      .select("user_id")
      .eq("verified", true)
      .in("user_id", sellerIds)
      .then(({ data }) => {
        if (data) setVerifiedSellerIds(new Set(data.map((p) => p.user_id)));
      });
  }, [initialListings]);

  useEffect(() => {
    if (initialListings.length > 0) {
      setLoading(false);
    }
  }, [initialListings]);

  // Record views once per session
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const viewedKey = "marketplace-viewed-listings";
    let viewed: Set<string>;
    try {
      viewed = new Set(JSON.parse(window.sessionStorage.getItem(viewedKey) || "[]"));
    } catch {
      viewed = new Set();
    }
    
    const unseen = initialListings.filter(
      (l) => l.availability_status === "available" && !viewed.has(l.id)
    );
    
    if (unseen.length === 0) return;
    
    unseen.forEach((l) => viewed.add(l.id));
    window.sessionStorage.setItem(viewedKey, JSON.stringify([...viewed]));
    
    // Optimistically fire RPC calls without waiting
    unseen.forEach((l) => {
      void supabase.rpc("record_marketplace_listing_view", { target_listing_id: l.id });
    });
  }, [initialListings]);

  // Filter & sort derived state
  const filteredListings = useMemo(() => {
    const term = query.trim().toLowerCase();
    
    return initialListings
      .filter((l) => {
        // Basic active check
        if (!l.is_active && !l.approved) return false;

        // Text search
        if (term && ![l.title, l.category, l.city, l.description].some((v) => v?.toLowerCase().includes(term))) {
          return false;
        }
        
        // Type & Category
        if (listingType !== "all" && l.listing_type !== listingType) return false;
        if (activeCategory !== "All" && l.category !== activeCategory) return false;
        
        // Filters
        if (filters.cityFilter.trim() && !l.city.toLowerCase().includes(filters.cityFilter.trim().toLowerCase())) return false;
        if (filters.regionFilter !== "all" && l.region !== filters.regionFilter) return false;
        if (filters.conditionFilter !== "all" && l.condition !== filters.conditionFilter) return false;
        if (filters.minPrice && l.price_eur < Number(filters.minPrice)) return false;
        if (filters.maxPrice && l.price_eur > Number(filters.maxPrice)) return false;
        
        // Availability: If "all" is NOT selected, we filter by status. Default is "available".
        if (filters.availability !== "all" && l.availability_status !== filters.availability) return false;
        
        // Housing specifics
        if (filters.cafOnly && !l.caf_eligible) return false;
        if (filters.visaleOnly && !l.visale_accepted) return false;
        if (filters.domicileOnly && !l.domicile_provided) return false;
        
        return true;
      })
      .sort((a, b) => {
        // Boosted listings always come first
        if (a.boost_level !== b.boost_level) {
          const levels: Record<string, number> = { high: 3, medium: 2, low: 1, none: 0 };
          return (levels[b.boost_level] || 0) - (levels[a.boost_level] || 0);
        }

        switch (filters.sortBy) {
          case "price_asc": return a.price_eur - b.price_eur;
          case "price_desc": return b.price_eur - a.price_eur;
          case "trending": return (b.view_count ?? 0) - (a.view_count ?? 0);
          case "relevant": {
            const score = (l: Listing) => 
              (l.title.toLowerCase().includes(term) ? 40 : 0) + 
              (l.city.toLowerCase().includes(term) ? 20 : 0) + 
              (l.category.toLowerCase().includes(term) ? 10 : 0) +
              ((l.view_count ?? 0) / 100);
            return score(b) - score(a) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          case "recent":
          default:
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
      });
  }, [initialListings, query, listingType, activeCategory, filters]);

  // Actions
  const toggleFavorite = useCallback(async (listingId: string) => {
    if (!userId) {
      toast.error("Sign in to save listings.");
      return;
    }
    
    const isFav = favoriteIds.includes(listingId);
    
    // Optimistic UI update
    setFavoriteIds((ids) => isFav ? ids.filter((id) => id !== listingId) : [...ids, listingId]);
    
    const { error } = isFav
      ? await supabase.from("marketplace_favorites").delete().eq("user_id", userId).eq("listing_id", listingId)
      : await supabase.from("marketplace_favorites").insert({ user_id: userId, listing_id: listingId });
      
    if (error) {
      toast.error(error.message);
      // Revert optimistic update
      setFavoriteIds((ids) => isFav ? [...ids, listingId] : ids.filter((id) => id !== listingId));
      return;
    }
    
    toast.success(isFav ? "Removed from saved" : "Saved listing");
  }, [userId, favoriteIds]);

  const saveSearch = useCallback(async () => {
    if (!userId) {
      toast.error("Sign in to save a search.");
      return;
    }
    
    const defaultName = filters.cityFilter ? `Search in ${filters.cityFilter}` : "My saved search";
    const name = window.prompt("Name this saved search", defaultName);
    
    if (!name?.trim()) return;
    
    const { error } = await supabase.from("marketplace_saved_searches").insert({
      user_id: userId,
      name: name.trim(),
      query,
      listing_type: listingType,
      city: filters.cityFilter.trim() || null,
      min_price_eur: filters.minPrice ? Number(filters.minPrice) : null,
      max_price_eur: filters.maxPrice ? Number(filters.maxPrice) : null,
      filters: { 
        region: filters.regionFilter, 
        condition: filters.conditionFilter, 
        ...filters 
      },
    });
    
    if (error) {
      toast.error(error.message);
      return;
    }
    
    toast.success("Search saved successfully");
  }, [userId, filters, query, listingType]);

  return {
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
    filteredListings,
    toggleFavorite,
    saveSearch,
    loading
  };
}
