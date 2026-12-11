// Saved reference poses (table: reference_favorites). Row Level Security keeps them private.
import type { Reference } from "@/lib/references";

export type FavoriteRow = {
  id: string;
  provider_photo_id: string;
  image_url: string;
  thumb_url: string | null;
  photographer_name: string | null;
  photographer_url: string | null;
  photo_page_url: string | null;
  category: string | null;
  created_at: string;
};

export const FAVORITE_COLUMNS =
  "id, provider_photo_id, image_url, thumb_url, photographer_name, photographer_url, photo_page_url, category, created_at";

export function favoriteFromReference(r: Reference) {
  return {
    provider: "unsplash",
    provider_photo_id: r.id,
    image_url: r.imageUrl,
    thumb_url: r.thumbUrl,
    photographer_name: r.photographerName,
    photographer_url: r.photographerUrl,
    photo_page_url: r.photoPageUrl,
    category: r.category,
  };
}

// Saved poses become references again for a practice session. They have no stored
// download link, so usage is reported by photo id instead (see /api/references/track).
export function referenceFromFavorite(f: FavoriteRow): Reference {
  return {
    id: f.provider_photo_id,
    imageUrl: f.image_url,
    thumbUrl: f.thumb_url ?? f.image_url,
    width: 0,
    height: 0,
    alt: "Saved reference pose",
    photographerName: f.photographer_name ?? "Unknown photographer",
    photographerUrl: f.photographer_url ?? "https://unsplash.com/",
    photoPageUrl: f.photo_page_url ?? "https://unsplash.com/",
    downloadLocation: "",
    category: "saved",
  };
}
