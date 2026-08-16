import { CreateListing } from "@/routes/marketplace";

export function AdminAccommodationPosting() {
  return <CreateListing profile={null} language="en" fixedListingType="housing" adminMode />;
}
