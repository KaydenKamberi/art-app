// Reference photos for gesture practice (Unsplash). Shared types live here; the
// API key is only ever read on the server (see app/api/references).

export type Reference = {
  id: string;
  imageUrl: string; // hotlinked Unsplash URL (required by their guidelines)
  thumbUrl: string;
  width: number;
  height: number;
  alt: string;
  photographerName: string;
  photographerUrl: string; // Unsplash profile, with UTM tags
  photoPageUrl: string; // the photo on Unsplash, with UTM tags
  downloadLocation: string; // pinged when the photo is used (guideline)
  category: string;
};

export const REFERENCE_CATEGORIES = [
  { value: "mixed", label: "Mixed" },
  { value: "dance", label: "Dancers", query: "dancer full body pose" },
  { value: "sport", label: "Athletes", query: "athlete action full body" },
  { value: "sitting", label: "Sitting", query: "person sitting full body" },
  { value: "yoga", label: "Yoga", query: "yoga pose full body" },
  { value: "street", label: "Walking", query: "person walking full body street" },
  { value: "martial", label: "Martial arts", query: "martial arts kick" },
] as const;

export type CategoryValue = (typeof REFERENCE_CATEGORIES)[number]["value"];

// Portrait practice uses its own search (not shown as a gesture category).
export const PORTRAIT_CATEGORY = { value: "portrait", label: "Portraits", query: "portrait face dramatic side lighting" } as const;

// Gross mode: face close-ups for caricature practice and feature studies.
export const FACE_CATEGORIES = [
  { value: "caricature", label: "Faces", query: "expressive face close up portrait" },
  { value: "teeth", label: "Teeth & gums", query: "big smile teeth close up" },
  { value: "eyebags", label: "Eye bags", query: "tired eyes close up old man" },
  { value: "wrinkles", label: "Wrinkles", query: "elderly wrinkled face close up" },
  { value: "noses", label: "Noses", query: "face profile nose close up" },
  { value: "necks", label: "Necks", query: "neck tendons portrait side" },
] as const;

export const UTM = "utm_source=sketch_practice&utm_medium=referral";

export function withUtm(url: string) {
  return url + (url.includes("?") ? "&" : "?") + UTM;
}

export const UNSPLASH_HOME = withUtm("https://unsplash.com/");

type UnsplashPhoto = {
  id: string;
  width: number;
  height: number;
  alt_description?: string | null;
  description?: string | null;
  urls: { regular: string; small: string };
  links: { html: string; download_location: string };
  user: { name: string; links: { html: string } };
};

export function toReference(p: UnsplashPhoto, category: string): Reference {
  return {
    id: p.id,
    imageUrl: p.urls.regular,
    thumbUrl: p.urls.small,
    width: p.width,
    height: p.height,
    alt: p.alt_description || p.description || "Reference photo",
    photographerName: p.user.name,
    photographerUrl: withUtm(p.user.links.html),
    photoPageUrl: withUtm(p.links.html),
    downloadLocation: p.links.download_location,
    category,
  };
}
