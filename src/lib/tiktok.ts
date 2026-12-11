// TikTok tutorials you add by pasting a link. Stored in tutorial_favorites as
// video_id = "tiktok:<numeric id>", title = "<creator> · <caption>", category = "tiktok".

export const TIKTOK_PREFIX = "tiktok:";

export const isTikTokRow = (videoId: string) => videoId.startsWith(TIKTOK_PREFIX);
export const tiktokIdFromRow = (videoId: string) => videoId.slice(TIKTOK_PREFIX.length);

// The numeric video id from a full TikTok URL, e.g. https://www.tiktok.com/@edan/video/7554...
export function videoIdFromUrl(url: string): string | null {
  const m = url.match(/\/(?:video|photo|v)\/(\d{8,25})/);
  return m ? m[1] : null;
}

// TikTok's official embed player.
export const tiktokPlayerUrl = (id: string) =>
  `https://www.tiktok.com/player/v1/${id}?autoplay=1&music_info=0&description=1&rel=0`;
export const tiktokPageUrl = (id: string) => `https://www.tiktok.com/video/${id}`;
