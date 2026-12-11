// Shared helpers for sketch photos.

export const SKETCH_BUCKET = "sketches";

// Photos live at <user id>/<sketch id>.jpg so storage rules can check ownership.
export function sketchPhotoPath(userId: string, sketchId: string) {
  return `${userId}/${sketchId}.jpg`;
}

export function sketchThumbPath(userId: string, sketchId: string) {
  return `${userId}/${sketchId}_thumb.jpg`;
}

// Upload a file straight to Supabase Storage with progress updates.
// supabase-js doesn't report upload progress, so this uses XMLHttpRequest.
export function uploadWithProgress(opts: {
  supabaseUrl: string;
  apiKey: string;
  accessToken: string;
  path: string;
  file: Blob;
  onProgress?: (fraction: number) => void;
}): Promise<void> {
  const { supabaseUrl, apiKey, accessToken, path, file, onProgress } = opts;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const url = `${supabaseUrl}/storage/v1/object/${SKETCH_BUCKET}/${encodedPath}`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    xhr.setRequestHeader("apikey", apiKey);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.setRequestHeader("Content-Type", file.type || "image/jpeg");
    xhr.setRequestHeader("Cache-Control", "max-age=31536000");

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1);
        resolve();
      } else {
        let message = `Upload failed (${xhr.status}).`;
        try {
          const body = JSON.parse(xhr.responseText);
          if (body?.message) message = `Upload failed: ${body.message}`;
        } catch {
          // keep the generic message
        }
        reject(new Error(message));
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed: no connection. Check your signal and try again."));
    xhr.ontimeout = () => reject(new Error("Upload timed out. Try again on a better connection."));
    xhr.timeout = 120_000;
    xhr.send(file);
  });
}
